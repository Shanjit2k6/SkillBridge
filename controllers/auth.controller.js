const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { 
    sendWelcomeEmail, sendLoginEmail, sendOTPEmail, sendBanEmail, sendUnbanEmail,
    sendDeactivationEmail, sendDeletionEmail 
} = require("../utils/email.service");
const AIEngine = require("../utils/tf_engine");

/**
 * OOP-ABSTRACTION: This controller method abstracts the database schema and 
 * registration logic. The client only needs to call /register without knowing 
 * how the data is stored or how the hash is generated.
 */
exports.register = (req, res) => {
    const { full_name, email, password, role } = req.body;
    const hash = bcrypt.hashSync(password, 8);
    db.query("INSERT INTO users(full_name,email,password,role) VALUES (?,?,?,?)",
        [full_name, email, hash, role], (err, result) => {
            if (err) {
                console.error(err);
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ message: "Email already registered" });
                }
                return res.status(500).json({ message: "Error registering user" });
            }
            // Send welcome email
            sendWelcomeEmail(email, full_name);

            // Get the inserted user to return
            db.query("SELECT * FROM users WHERE user_id = ?", [result.insertId], (e, r) => {
                if (e || r.length === 0) {
                    return res.json({ message: "Registered", id: result.insertId });
                }
                const token = jwt.sign({ id: r[0].user_id }, "skillbridge_secret", { expiresIn: "1d" });
                res.json({ message: "Registered", token, user: { ...r[0], isNewUser: true } });
            });
        });
};

exports.login = (req, res) => {
    const { email, password } = req.body;
    db.query("SELECT * FROM users WHERE email=?", [email], (e, r) => {
        if (r.length == 0) return res.status(404).json({ message: "Not found" });
        
        // Block banned users
        if (r[0].status === 'Banned') {
            return res.status(403).json({ 
                message: "This account has been suspended due to violations of our community guidelines.",
                suspended: true 
            });
        }

        // Block deleted users
        if (r[0].status === 'Deleted') {
            return res.status(403).json({ 
                message: "This account has been deleted.",
                deleted: true 
            });
        }

        if (!bcrypt.compareSync(password, r[0].password))
            return res.status(401).json({ message: "Wrong password" });

        // Auto-reactivate if account was deactivated
        if (r[0].status === 'Deactivated') {
            db.query("UPDATE users SET status = 'Active' WHERE user_id = ?", [r[0].user_id]);
            r[0].status = 'Active'; // Update local object for response
        }

        const token = jwt.sign({ id: r[0].user_id }, "skillbridge_secret", { expiresIn: "1d" });

        // Send login notification email
        sendLoginEmail(r[0].email, r[0].full_name);

        res.json({ token, user: r[0] });
    });
};

exports.adminLogin = (req, res) => {
    const { email, password } = req.body;
    db.query("SELECT * FROM admin WHERE email=?", [email], (e, r) => {
        if (e) return res.status(500).json({ message: "Database error" });
        if (r.length == 0) return res.status(404).json({ message: "Admin not found" });

        const admin = r[0];
        // Check password (try bcrypt first, then plain text for legacy/manual inserts)
        let isValid = false;
        try {
            isValid = bcrypt.compareSync(password, admin.password);
        } catch (err) { }

        if (!isValid && password === admin.password) {
            isValid = true; // Allow plain text matching if bcrypt failed (for manual DB inserts)
        }

        if (!isValid) return res.status(401).json({ message: "Wrong password" });

        const token = jwt.sign({ id: admin.email, role: 'admin' }, "skillbridge_secret", { expiresIn: "1d" });
        res.json({ token, user: { ...admin, role: 'admin' } });
    });
};

exports.forgotPassword = (req, res) => {
    const { email } = req.body;
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
        if (err || result.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const user = result[0];
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

        db.query("UPDATE users SET reset_otp = ?, otp_expiry = ? WHERE email = ?",
            [otp, expiry, email], (updErr) => {
                if (updErr) {
                    console.error(updErr);
                    return res.status(500).json({ message: "Error generating OTP" });
                }

                sendOTPEmail(email, user.full_name, otp);
                res.json({ message: "OTP sent to your email" });
            });
    });
};

exports.updateProfile = async (req, res) => {
    const { 
        user_id, full_name, email, bio, skills, experience, languages, 
        portfolio, social_links, profile_picture, role,
        location, industry, latitude, longitude 
    } = req.body;

    // AI Check: Fake Profile Detection
    let isFake = false;
    if (bio && bio.length > 20) {
        try {
            const existingProfiles = await new Promise((resolve) => {
                db.query("SELECT bio FROM users WHERE user_id != ? AND bio IS NOT NULL", [user_id], (err, rows) => {
                    resolve(rows ? rows.map(r => r.bio) : []);
                });
            });

            const anomalyScore = await AIEngine.checkAnomaly(bio, existingProfiles);
            if (anomalyScore > 0.85) {
                console.log(`[AI] Potential fake profile detected for user ${user_id}. Similarity: ${anomalyScore}`);
                isFake = true;
            }
        } catch (aiErr) {
            console.error("AI Anomaly Detection Error:", aiErr);
        }
    }

    const query = `
        UPDATE users 
        SET full_name = ?, email = ?, bio = ?, skills = ?, experience = ?, languages = ?, portfolio = ?, social_links = ?, profile_picture = ?, is_fake = ?
        WHERE user_id = ?
    `;

    const values = [
        full_name,
        email,
        bio || '',
        Array.isArray(skills) ? JSON.stringify(skills) : (typeof skills === 'string' ? skills : '[]'),
        experience || 0,
        Array.isArray(languages) ? JSON.stringify(languages) : (typeof languages === 'string' ? languages : '[]'),
        JSON.stringify(portfolio || []),
        JSON.stringify(social_links || {}),
        profile_picture !== undefined ? profile_picture : (req.body.profile_picture_fallback || null),
        isFake,
        user_id
    ];

    db.query(query, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Error updating base profile" });
        }

        // Update secondary profile tables based on role
        if (role === 'freelancer') {
            const fQuery = "INSERT INTO freelancer_profile (freelancer_id, location, latitude, longitude) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE location = ?, latitude = ?, longitude = ?";
            db.query(fQuery, [user_id, location, latitude, longitude, location, latitude, longitude]);
        } else if (role === 'client') {
            const cQuery = "INSERT INTO client_profile (client_id, industry, location, latitude, longitude) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE industry = ?, location = ?, latitude = ?, longitude = ?";
            db.query(cQuery, [user_id, industry, location, latitude, longitude, industry, location, latitude, longitude]);
        }

        // Fetch updated user with profile data
        const fetchQuery = role === 'freelancer' ? 
            "SELECT u.*, fp.location, fp.latitude, fp.longitude FROM users u LEFT JOIN freelancer_profile fp ON u.user_id = fp.freelancer_id WHERE u.user_id = ?" :
            "SELECT u.*, cp.industry, cp.location, cp.latitude, cp.longitude FROM users u LEFT JOIN client_profile cp ON u.user_id = cp.client_id WHERE u.user_id = ?";

        db.query(fetchQuery, [user_id], (e, r) => {
            if (e || r.length === 0) {
                return res.json({ message: "Profile updated" });
            }
            res.json({ message: "Profile updated successfully", user: r[0], is_fake: isFake });
        });
    });
};

exports.getAllUsers = (req, res) => {
    const query = `
        SELECT 
            u.user_id, u.full_name, u.email, u.role, u.created_at, u.profile_picture, u.status,
            COALESCE(ai.fraud_risk_score, 0) as fraud_risk,
            (SELECT COUNT(*) FROM reports WHERE reported_id = u.user_id AND status = 'Resolved') as report_count
        FROM users u
        LEFT JOIN ai_scores ai ON u.user_id = ai.freelancer_id
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Error fetching users" });
        }
        
        // Calculate dynamic rating for each user
        const usersWithRating = results.map(user => {
            // Formula: Start with 5.0, subtract based on fraud risk and reports
            // Fraud risk is 0 to 1, multiply by 2 to penalize up to 2.0 stars
            // Each resolved report penalizes 0.5 stars
            let rating = 5.0 - (user.fraud_risk * 2.0) - (user.report_count * 0.5);
            
            // Ensure rating stays between 1.0 and 5.0
            rating = Math.max(1.0, Math.min(5.0, rating));
            
            return {
                ...user,
                rating: rating.toFixed(1)
            };
        });
        
        res.json(usersWithRating);
    });
};

exports.verifyOTP = (req, res) => {
    const { email, otp } = req.body;
    db.query("SELECT * FROM users WHERE email = ? AND reset_otp = ?", [email, otp], (err, result) => {
        if (err || result.length === 0) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        const user = result[0];
        if (new Date() > new Date(user.otp_expiry)) {
            return res.status(400).json({ message: "OTP has expired" });
        }

        res.json({ message: "OTP verified correctly" });
    });
};

exports.resetPassword = (req, res) => {
    const { email, otp, password } = req.body;
    db.query("SELECT * FROM users WHERE email = ? AND reset_otp = ?", [email, otp], (err, result) => {
        if (err || result.length === 0) {
            return res.status(400).json({ message: "Invalid session" });
        }

        const user = result[0];
        if (new Date() > new Date(user.otp_expiry)) {
            return res.status(400).json({ message: "OTP has expired" });
        }

        const hash = bcrypt.hashSync(password, 8);
        db.query("UPDATE users SET password = ?, reset_otp = NULL, otp_expiry = NULL WHERE email = ?",
            [hash, email], (updErr) => {
                if (updErr) {
                    return res.status(500).json({ message: "Error resetting password" });
                }
                res.json({ message: "Password reset successful" });
            });
    });
};

exports.uploadProfilePicture = (req, res) => {
    console.log("Upload attempt received:", req.file ? "File present" : "No file", req.body);
    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    const { user_id } = req.body;
    const profilePicPath = `/uploads/profiles/${req.file.filename}`;

    db.query("UPDATE users SET profile_picture = ? WHERE user_id = ?", [profilePicPath, user_id], (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Error updating profile picture" });
        }

        db.query("SELECT * FROM users WHERE user_id = ?", [user_id], (e, r) => {
            if (e || r.length === 0) {
                return res.json({ message: "Picture uploaded", path: profilePicPath });
            }
            res.json({ message: "Profile picture updated", user: r[0], path: profilePicPath });
        });
    });
};

exports.checkEmail = (req, res) => {
    const { email } = req.params;
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database error" });
        }
        res.json({ exists: result.length > 0 });
    });
};

// OAuth Callback Handler
exports.oauthCallback = (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=authentication_failed`);
        }

        // Banned user check for OAuth
        if (user.status === 'Banned') {
            return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=account_suspended`);
        }

        // Generate JWT token
        const token = jwt.sign({ id: user.user_id }, "skillbridge_secret", { expiresIn: "1d" });

        // Redirect to frontend with token and user data
        const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000';
        res.redirect(`${frontendURL}/oauth-callback?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`);
    } catch (error) {
        console.error("OAuth callback error:", error);
        res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=server_error`);
    }
};

exports.getUserById = (req, res) => {
    const { id } = req.params;
    db.query("SELECT * FROM users WHERE user_id = ?", [id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "User not found" });
        res.json(results[0]);
    });
};

exports.updateUserStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    // Fetch user info first to send notification email
    db.query("SELECT full_name, email, status as oldStatus FROM users WHERE user_id = ?", [id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "User not found" });
        
        const user = results[0];
        
        db.query("UPDATE users SET status = ? WHERE user_id = ?", [status, id], (err) => {
            if (err) return res.status(500).json({ message: "Error updating status" });
            
            // Send notification only if status actually changed
            if (status !== user.oldStatus) {
                if (status === 'Banned') {
                    sendBanEmail(user.email, user.full_name);
                } else if (status === 'Active') {
                    sendUnbanEmail(user.email, user.full_name);
                }
            }
            
            res.json({ message: `User status updated to ${status}`, user_id: id, new_status: status });
        });
    });
};

exports.adminUpdateUser = (req, res) => {
    const { id } = req.params;
    const { full_name, email, role } = req.body;
    db.query("UPDATE users SET full_name = ?, email = ?, role = ? WHERE user_id = ?", 
        [full_name, email, role, id], (err) => {
            if (err) return res.status(500).json({ message: "Error updating user" });
            res.json({ message: "User updated successfully" });
        });
};

exports.deactivateAccount = (req, res) => {
    const { user_id } = req.body;
    
    db.query("SELECT full_name, email FROM users WHERE user_id = ?", [user_id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "User not found" });
        
        const user = results[0];
        
        db.query("UPDATE users SET status = 'Deactivated' WHERE user_id = ?", [user_id], (updErr) => {
            if (updErr) return res.status(500).json({ message: "Error deactivating account" });
            
            sendDeactivationEmail(user.email, user.full_name);
            res.json({ message: "Account deactivated successfully" });
        });
    });
};

exports.deleteAccount = (req, res) => {
    const { user_id, password } = req.body;
    
    if (!password) {
        return res.status(400).json({ message: "Password is required for security verification." });
    }

    db.query("SELECT full_name, email, password FROM users WHERE user_id = ?", [user_id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: "User not found" });
        
        const user = results[0];
        
        // Verify password
        if (!bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ message: "Security check failed: Incorrect password." });
        }
        
        db.query("UPDATE users SET status = 'Deleted' WHERE user_id = ?", [user_id], (updErr) => {
            if (updErr) return res.status(500).json({ message: "Error deleting account" });
            
            sendDeletionEmail(user.email, user.full_name);
            res.json({ message: "Account deleted successfully" });
        });
    });
};