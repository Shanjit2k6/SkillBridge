const db = require("../config/db");
const AIEngine = require("../utils/tf_engine");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Tesseract = require("tesseract.js");
const pdfParse = require("pdf-parse");

// Configure storage for certificates
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = "uploads/certificates";
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, `cert_${Date.now()}_${file.originalname}`);
    }
});
const upload = multer({ storage });
exports.uploadMiddleware = upload.single("certificate");

exports.create = (req, res) => {
    const { freelancer_id, bio, experience_years, hourly_rate, languages } = req.body;
    db.query("INSERT INTO freelancer_profile VALUES (?,?,?,?,?)",
        [freelancer_id, bio, experience_years, hourly_rate, languages],
        (err) => {
            if (err) return res.status(500).json({ message: "Error creating profile" });
            res.json({ message: "Profile created" });
        });
};

exports.get = (req, res) => {
    const query = `
        SELECT 
            u.user_id, u.full_name, u.email, u.profile_picture, u.skills, u.role, u.created_at,
            fp.bio, fp.experience_years AS experience, fp.hourly_rate, fp.languages, fp.location, fp.latitude, fp.longitude
        FROM users u
        LEFT JOIN freelancer_profile fp ON u.user_id = fp.freelancer_id
        WHERE u.user_id = ?
    `;
    db.query(query, [req.params.id], (e, r) => res.json(r[0]));
};

exports.all = (req, res) => {
    const query = `
        SELECT 
            u.user_id, u.full_name, u.email, u.profile_picture, u.skills,
            fp.bio, fp.experience_years AS experience, fp.hourly_rate, fp.languages, fp.location, fp.latitude, fp.longitude
        FROM users u
        LEFT JOIN freelancer_profile fp ON u.user_id = fp.freelancer_id
        WHERE u.role = 'freelancer'
          AND (u.is_fake = FALSE OR u.is_fake IS NULL)
          AND u.status = 'Active'
    `;
    db.query(query, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Error fetching freelancers" });
        }
        res.json(result);
    });
};

exports.getPerformancePrediction = (req, res) => {
    const { id } = req.params;
    db.query("SELECT status, COUNT(*) as count FROM orders WHERE freelancer_id = ? GROUP BY status", [id], (err, results) => {
        if (err) return res.status(500).json({ message: "Error calculating performance" });

        let completed = 0;
        let total = 0;

        results.forEach(row => {
            if (row.status === 'completed') completed += row.count;
            if (row.status !== 'pending') total += row.count; // Only count finished ones
        });

        const probability = total === 0 ? 0.75 : (completed / total); // Default 75% for new users
        res.json({
            successProbability: Math.round(probability * 100),
            totalProjects: total,
            predictionLabel: probability > 0.8 ? "Highly Reliable" : (probability > 0.5 ? "Reliable" : "High Risk")
        });
    });
};

exports.uploadCertificate = async (req, res) => {
    const { freelancer_id, title, issued_by } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ message: "No file uploaded" });

    // Read real file content
    let extractedText = "";
    try {
        if (file.mimetype === "application/pdf") {
            const dataBuffer = fs.readFileSync(file.path);
            const data = await pdfParse(dataBuffer);
            extractedText = data.text;
        } else if (file.mimetype.startsWith("image/")) {
            const result = await Tesseract.recognize(file.path, "eng");
            extractedText = result.data.text;
        }
    } catch (parseError) {
        console.error("OCR Error:", parseError);
    }
    
    // AI Verification using actual text
    const textToAnalyze = `${title} ${issued_by} ${extractedText}`;
    
    try {
        const userQuery = "SELECT full_name, skills FROM users WHERE user_id = ?";
        db.query(userQuery, [freelancer_id], async (err, users) => {
            if (err || users.length === 0) return res.status(404).json({ message: "User not found" });

            const user = users[0];
            const aiResult = await AIEngine.verifyCertificate(textToAnalyze, user.full_name, user.skills);

            const query = "INSERT INTO certificates (freelancer_id, title, file_path, issued_by, verified_status, extracted_skills, ai_score) VALUES (?,?,?,?,?,?,?)";
            const values = [
                freelancer_id,
                title,
                file.path.replace(/\\/g, '/'),
                issued_by,
                aiResult.isVerified ? 'verified' : 'rejected',
                JSON.stringify(aiResult.extractedSkills),
                aiResult.score
            ];

            db.query(query, values, (err2) => {
                if (err2) return res.status(500).json({ message: "Error saving certificate" });
                res.json({ 
                    message: aiResult.reason || "Certificate uploaded and analyzed", 
                    verified: aiResult.isVerified,
                    extractedSkills: aiResult.extractedSkills,
                    score: Math.round(aiResult.score * 100)
                });
            });
        });
    } catch (e) {
        res.status(500).json({ message: "AI Analysis Failed" });
    }
};

exports.getCertificates = (req, res) => {
    const { id } = req.params;
    db.query("SELECT * FROM certificates WHERE freelancer_id = ?", [id], (err, results) => {
        if (err) return res.status(500).json({ message: "Error fetching certificates" });
        res.json(results);
    });
};