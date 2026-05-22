const db = require("../config/db");
const emailService = require("../utils/email.service");

// Submit a new report
exports.submitReport = (req, res) => {
    const { reporter_id, reported_id, reason, description } = req.body;

    if (!reporter_id || !reported_id || !reason) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const insertQuery = "INSERT INTO reports (reporter_id, reported_id, reason, description) VALUES (?, ?, ?, ?)";
    db.query(insertQuery, [reporter_id, reported_id, reason, description], (err, result) => {
        if (err) {
            console.error("Error submitting report:", err);
            return res.status(500).json({ error: "Internal server error" });
        }

        const reportId = result.insertId;

        // Fetch names and emails for notifications
        const infoQuery = `
            SELECT 
                u1.full_name as reporterName, u1.email as reporterEmail,
                u2.full_name as reportedName, u2.email as reportedEmail
            FROM users u1
            JOIN users u2 ON u2.user_id = ?
            WHERE u1.user_id = ?
        `;

        db.query(infoQuery, [reported_id, reporter_id], (err, rows) => {
            if (!err && rows.length > 0) {
                const info = rows[0];
                const reportPayload = {
                    reportId,
                    reporterId: reporter_id,
                    reportedId: reported_id,
                    reporterName: info.reporterName,
                    reportedName: info.reportedName,
                    reason,
                    description
                };

                // 1. Notify Admin (Local Database)
                db.query("INSERT INTO admin_notifications (text, type) VALUES (?, ?)", 
                    [`New report against ${info.reportedName} by ${info.reporterName}: ${reason}`, 'report']);

                // 2. Email Admin
                db.query("SELECT email FROM admin LIMIT 1", (err, adminRows) => {
                    if (!err && adminRows.length > 0) {
                        emailService.sendReportInternalEmail(adminRows[0].email, reportPayload);
                    }
                });

                // 3. Email Reported User (Warning)
                emailService.sendReportWarningEmail(info.reportedEmail, info.reportedName, reason);
            }
        });

        res.json({ message: "Report submitted successfully", reportId });
    });
};

// Get all reports (for admin)
exports.getAllReports = (req, res) => {
    const query = `
        SELECT r.*, 
               u1.full_name as reporter_name, u1.email as reporter_email,
               u2.full_name as reported_name, u2.email as reported_email
        FROM reports r
        JOIN users u1 ON r.reporter_id = u1.user_id
        JOIN users u2 ON r.reported_id = u2.user_id
        ORDER BY r.created_at DESC
    `;
    db.query(query, (err, results) => {
        if (err) {
            console.error("Error fetching reports:", err);
            return res.status(500).json({ error: "Internal server error" });
        }
        res.json(results);
    });
};

// Update report status (for admin)
exports.updateReportStatus = (req, res) => {
    const { reportId } = req.params;
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ error: "Status is required" });
    }

    const query = "UPDATE reports SET status = ? WHERE report_id = ?";
    db.query(query, [status, reportId], (err, result) => {
        if (err) {
            console.error("Error updating report status:", err);
            return res.status(500).json({ error: "Internal server error" });
        }
        res.json({ message: "Report status updated successfully" });
    });
};
