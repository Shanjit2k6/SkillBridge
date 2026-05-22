const db=require("../config/db");
exports.create = (req, res) => {
    const { freelancer_id, category, title, description, price, delivery_days } = req.body;
    db.query("INSERT INTO gigs(freelancer_id, category, title, description, price, delivery_days) VALUES (?,?,?,?,?,?)",
        [freelancer_id, category, title, description, price, delivery_days],
        (err) => {
            if (err) {
                console.error("Gig Creation Error:", err);
                return res.status(500).json({ message: "Error creating gig" });
            }
            res.json({ message: "Gig created" });
        });
};
exports.getByFreelancer = (req, res) => {
    const { id } = req.params;
    db.query("SELECT * FROM gigs WHERE freelancer_id = ? AND status = 'active'", [id], (err, results) => {
        if (err) {
            console.error("Error fetching freelancer gigs:", err);
            return res.status(500).json({ message: "Error fetching gigs" });
        }
        res.json(results);
    });
};

exports.all = (req, res) => {
    const sql = `
        SELECT g.*, u.full_name, u.profile_picture, fp.experience_years 
        FROM gigs g
        JOIN users u ON g.freelancer_id = u.user_id
        LEFT JOIN freelancer_profile fp ON g.freelancer_id = fp.freelancer_id
        WHERE g.status = 'active'
          AND u.status = 'Active'
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error("Error fetching all gigs:", err);
            return res.status(500).json({ message: "Error fetching gigs" });
        }
        res.json(results);
    });
};

exports.getById = (req, res) => {
    const { id } = req.params;
    db.query("SELECT * FROM gigs WHERE gig_id = ?", [id], (err, results) => {
        if (err) {
            console.error("Error fetching gig:", err);
            return res.status(500).json({ message: "Error fetching gig" });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: "Gig not found" });
        }
        res.json(results[0]);
    });
};

exports.updateGig = (req, res) => {
    const { id } = req.params;
    const { category, title, description, price, delivery_days } = req.body;
    db.query(
        "UPDATE gigs SET category=?, title=?, description=?, price=?, delivery_days=? WHERE gig_id=?",
        [category, title, description, price, delivery_days, id],
        (err) => {
            if (err) {
                console.error("Gig Update Error:", err);
                return res.status(500).json({ message: "Error updating gig" });
            }
            res.json({ message: "Gig updated successfully" });
        }
    );
};

exports.removeGig = (req, res) => {
    const { id } = req.params;
    // Defensive check for req.body to prevent crash
    const reason = req.body ? req.body.reason : null;
    
    console.log(`[Gig Removal] Request for Gig ID: ${id}, Reason: ${reason || 'User self-deletion'}`);
    const emailService = require("../utils/email.service");

    const getGigSql = `
        SELECT g.title, u.email, u.full_name 
        FROM gigs g 
        JOIN users u ON g.freelancer_id = u.user_id 
        WHERE g.gig_id = ?
    `;

    db.query(getGigSql, [id], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).json({ message: "Gig not found" });
        }

        const { title, email, full_name } = results[0];

        // Soft delete: Update status to 'removed' instead of literal DELETE
        db.query("UPDATE gigs SET status = 'removed' WHERE gig_id = ?", [id], (err) => {
            if (err) {
                console.error("Error removing gig:", err);
                return res.status(500).json({ message: "Error removing gig" });
            }

            // Only send "Moderation" email if a reason was provided (indicates Admin action)
            // If no reason, assume it's a voluntary deletion by the freelancer themselves
            if (reason) {
                emailService.sendGigRemovalEmail(email, full_name, title, reason);
            }
            
            res.json({ message: "Gig removed successfully" });
        });
    });
};