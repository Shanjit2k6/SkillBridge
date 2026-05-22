const db = require("../config/db");
const AIEngine = require("../utils/tf_engine");
const { sendAcceptanceEmail, sendRejectionEmail } = require('../utils/email.service');
exports.create = (req, res) => {
    const { client_id, category, title, description, budget, deadline } = req.body;
    db.query("INSERT INTO job_posts(client_id, category, title, description, budget, deadline) VALUES (?,?,?,?,?,?)",
        [client_id, category, title, description, budget, deadline],
        (err, result) => {
            if (err) {
                console.error("Job Creation DB Error:", err);
                return res.status(500).json({ message: `Error creating job: ${err.message}` });
            }
            res.json({ message: "Job created", id: result.insertId });
        });
};
exports.all = (req, res) => {
    const query = `
        SELECT j.*, u.full_name as client_name, u.profile_picture as client_image, 
               cp.industry, cp.location, cp.latitude, cp.longitude
        FROM job_posts j
        JOIN users u ON j.client_id = u.user_id
        LEFT JOIN client_profile cp ON u.user_id = cp.client_id
        WHERE u.status = 'Active'
        ORDER BY j.created_at DESC
    `;
    db.query(query, (e, r) => res.json(r));
};

exports.getAIRecommendedFreelancers = (req, res) => {
    const { jobId } = req.params;
    db.query("SELECT * FROM job_posts WHERE job_id = ?", [jobId], (err, jobs) => {
        if (err || jobs.length === 0) return res.status(404).json({ message: "Job not found" });

        const job = jobs[0];
        const jobText = `${job.title} ${job.description} ${job.requirements || ""}`;

        const query = "SELECT u.user_id, u.full_name, u.profile_picture, u.bio, u.skills FROM users u WHERE u.role = 'freelancer' AND u.is_fake = FALSE";
        db.query(query, async (err2, freelancers) => {
            if (err2) return res.status(500).json({ message: "Error fetching freelancers" });

            const ranked = await AIEngine.rankItems(jobText, freelancers, (f) => `${f.bio} ${f.skills}`);
            res.json(ranked);
        });
    });
};

exports.getAIPersonalizedJobs = (req, res) => {
    const { freelancerId } = req.params;
    db.query("SELECT * FROM users WHERE user_id = ?", [freelancerId], (err, users) => {
        if (err || users.length === 0) return res.status(404).json({ message: "Freelancer not found" });

        const user = users[0];
        
        // Fetch verified skills from certificates
        db.query("SELECT extracted_skills FROM certificates WHERE freelancer_id = ? AND verified_status = 'verified'", [freelancerId], async (errCert, certs) => {
            let verifiedSkills = [];
            if (!errCert && certs) {
                certs.forEach(c => {
                    try {
                        const skills = JSON.parse(c.extracted_skills);
                        verifiedSkills = [...new Set([...verifiedSkills, ...skills])];
                    } catch (e) {}
                });
            }

            const userText = `${user.bio} ${user.skills} ${verifiedSkills.join(' ')}`;

            db.query("SELECT * FROM job_posts", async (err2, jobs) => {
                if (err2) return res.status(500).json({ message: "Error fetching jobs" });

                const ranked = await AIEngine.rankItems(userText, jobs, (j) => {
                    let jobText = `${j.title} ${j.description} ${j.requirements || ""}`;
                    // Boost jobs that match verified skills
                    verifiedSkills.forEach(vSkill => {
                        if (jobText.toLowerCase().includes(vSkill.toLowerCase())) {
                            jobText += ` ${vSkill} ${vSkill}`; // Artificial boost for semantic engine
                        }
                    });
                    return jobText;
                });
                res.json(ranked);
            });
        });
    });
};

exports.applyJob = (req, res) => {
    const { job_id, freelancer_id, proposal } = req.body;
    if (!job_id || !freelancer_id) return res.status(400).json({ message: "Missing required fields" });
    
    // Check if already applied
    db.query("SELECT * FROM applications WHERE job_id = ? AND freelancer_id = ?", [job_id, freelancer_id], (err, existing) => {
        if (err) return res.status(500).json({ message: "Database Error" });
        if (existing.length > 0) return res.status(400).json({ message: "You have already applied for this job." });

        db.query("INSERT INTO applications (job_id, freelancer_id, proposal, status) VALUES (?, ?, ?, 'pending')", 
        [job_id, freelancer_id, proposal || ""], (err2, result) => {
            if (err2) return res.status(500).json({ message: "Failed to submit application: " + err2.message });
            res.json({ message: "Application submitted successfully!" });
        });
    });
};

exports.getProposals = (req, res) => {
    const { jobId } = req.params;
    const sql = `
        SELECT a.application_id, a.proposal, a.status, a.freelancer_id,
               u.full_name, u.profile_picture, u.skills, u.experience,
               fp.location as freelancer_location
        FROM applications a
        JOIN users u ON a.freelancer_id = u.user_id
        LEFT JOIN freelancer_profile fp ON a.freelancer_id = fp.freelancer_id
        WHERE a.job_id = ?
        ORDER BY a.application_id DESC
    `;
    db.query(sql, [jobId], (err, results) => {
        if (err) return res.status(500).json({ message: "Error fetching proposals: " + err.message });
        res.json(results);
    });
};

exports.updateProposalStatus = (req, res) => {
    const { appId } = req.params;
    const { status } = req.body;
    const allowed = ['accepted', 'rejected', 'pending'];
    if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });

    db.query("UPDATE applications SET status = ? WHERE application_id = ?", [status, appId], (err) => {
        if (err) return res.status(500).json({ message: "Failed to update: " + err.message });

        if (status === 'accepted') {
            // Fetch freelancer email, name, job title and client name to send notification
            const sql = `
                SELECT u.email, u.full_name AS freelancer_name,
                       j.title AS job_title, j.job_id,
                       c.full_name AS client_name, a.freelancer_id
                FROM applications a
                JOIN users u ON a.freelancer_id = u.user_id
                JOIN job_posts j ON a.job_id = j.job_id
                JOIN users c ON j.client_id = c.user_id
                WHERE a.application_id = ?
            `;
            db.query(sql, [appId], (err2, rows) => {
                if (!err2 && rows.length > 0) {
                    const { email, freelancer_name, job_title, client_name, freelancer_id, job_id } = rows[0];
                    // Send email notification
                    sendAcceptanceEmail(email, freelancer_name, job_title, client_name);
                    // Create an active order so Active Projects stat updates
                    db.query(
                        "INSERT IGNORE INTO orders (freelancer_id, status) VALUES (?, 'active')",
                        [freelancer_id],
                        (err3) => { if (err3) console.error('Order insert error:', err3.message); }
                    );

                    // Insert into real notifications
                    db.query(
                        "INSERT INTO notifications (user_id, text, type) VALUES (?, ?, ?)",
                        [freelancer_id, `🎉 Your application for '${job_title}' was accepted!`, 'success'],
                        (errN) => { if(errN) console.error('Notification error:', errN.message); }
                    );
                }
            });
        }

        if (status === 'rejected') {
            const sql = `
                SELECT u.email, u.full_name AS freelancer_name, j.title AS job_title, a.freelancer_id
                FROM applications a
                JOIN users u ON a.freelancer_id = u.user_id
                JOIN job_posts j ON a.job_id = j.job_id
                WHERE a.application_id = ?
            `;
            db.query(sql, [appId], (err2, rows) => {
                if (!err2 && rows.length > 0) {
                    const { email, freelancer_name, job_title, freelancer_id } = rows[0];
                    sendRejectionEmail(email, freelancer_name, job_title);

                    // Insert into real notifications
                    db.query(
                        "INSERT INTO notifications (user_id, text, type) VALUES (?, ?, ?)",
                        [freelancer_id, `📝 Update on your application for '${job_title}'.`, 'info'],
                        (errN) => { if(errN) console.error('Notification error:', errN.message); }
                    );
                }
            });
        }
        res.json({ message: `Application ${status} successfully.` });
    });
};


