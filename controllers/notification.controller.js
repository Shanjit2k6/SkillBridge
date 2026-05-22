const db = require('../config/db');

exports.getUserNotifications = (req, res) => {
    const { userId } = req.params;
    db.query(
        "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC", 
        [userId], 
        (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        }
    );
};

exports.markAsRead = (req, res) => {
    const { id } = req.params;
    db.query(
        "UPDATE notifications SET unread = false WHERE id = ?", 
        [id], 
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Notification marked as read." });
        }
    );
};

exports.markAllAsRead = (req, res) => {
    const { userId } = req.params;
    db.query(
        "UPDATE notifications SET unread = false WHERE user_id = ?", 
        [userId], 
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "All notifications marked as read." });
        }
    );
};
exports.createNotification = (userId, text, type = 'message') => {
    return new Promise((resolve, reject) => {
        db.query(
            "INSERT INTO notifications (user_id, text, type, unread) VALUES (?, ?, ?, 1)",
            [userId, text, type],
            (err, result) => {
                if (err) reject(err);
                else resolve(result.insertId);
            }
        );
    });
};
