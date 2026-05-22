const db = require('../config/db');

const isChatUnlocked = async (user1, user2) => {
    try {
        const [rows] = await db.promise().query(
            'SELECT id FROM hiring_requests WHERE status = "accepted" AND ((client_id = ? AND freelancer_id = ?) OR (client_id = ? AND freelancer_id = ?))',
            [user1, user2, user2, user1]
        );
        return rows.length > 0;
    } catch (err) {
        console.error("Privacy check error:", err);
        return false;
    }
};

// GET /api/messages/conversations/:userId
exports.getConversations = (req, res) => {
    const userId = req.params.userId;
    const sql = `
        SELECT 
            u.user_id, u.full_name, u.profile_picture, u.role,
            m.content AS last_message,
            m.created_at AS last_time,
            m.sender_id,
            SUM(CASE WHEN m.receiver_id = ? AND m.is_read = 0 THEN 1 ELSE 0 END) AS unread_count
        FROM messages m
        JOIN users u ON u.user_id = IF(m.sender_id = ?, m.receiver_id, m.sender_id)
        WHERE m.id IN (
            SELECT MAX(id) FROM messages
            WHERE sender_id = ? OR receiver_id = ?
            GROUP BY LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id)
        )
        AND (m.sender_id = ? OR m.receiver_id = ?)
        GROUP BY u.user_id, m.content, m.created_at, m.sender_id
        ORDER BY m.created_at DESC
    `;
    db.query(sql, [userId, userId, userId, userId, userId, userId], (err, results) => {
        if (err) { console.error(err); return res.status(500).json({ message: 'Error fetching conversations' }); }
        res.json(results);
    });
};

// GET /api/messages/:userId/:otherId
exports.getHistory = async (req, res) => {
    const { userId, otherId } = req.params;

    // Privacy Guard
    const unlocked = await isChatUnlocked(userId, otherId);
    if (!unlocked) {
        return res.status(403).json({ 
            message: 'Privacy Protection Active: You must have an accepted hire request to communicate.',
            isLocked: true
        });
    }

    const sql = `
        SELECT m.*, u.full_name AS sender_name, u.profile_picture AS sender_pic
        FROM messages m
        JOIN users u ON u.user_id = m.sender_id
        WHERE (m.sender_id = ? AND m.receiver_id = ?)
           OR (m.sender_id = ? AND m.receiver_id = ?)
        ORDER BY m.created_at ASC
    `;
    db.query(sql, [userId, otherId, otherId, userId], (err, results) => {
        if (err) { console.error(err); return res.status(500).json({ message: 'Error fetching messages' }); }
        // Mark as read
        db.query('UPDATE messages SET is_read = 1 WHERE receiver_id = ? AND sender_id = ?', [userId, otherId]);
        res.json(results);
    });
};

// POST /api/messages — save message from socket handler
exports.saveMessage = async (senderId, receiverId, content, attachmentUrl = null, fileType = null) => {
    const unlocked = await isChatUnlocked(senderId, receiverId);
    if (!unlocked) {
        throw new Error("Chat is locked until request is accepted.");
    }

    return new Promise((resolve, reject) => {
        db.query(
            'INSERT INTO messages (sender_id, receiver_id, content, attachment_url, file_type) VALUES (?, ?, ?, ?, ?)',
            [senderId, receiverId, content, attachmentUrl, fileType],
            (err, result) => {
                if (err) reject(err);
                else resolve(result.insertId);
            }
        );
    });
};

// Express wrapper for REST fallback
exports.postMessage = async (req, res) => {
    const { sender_id, receiver_id, content, attachment_url, file_type } = req.body;
    try {
        const id = await exports.saveMessage(sender_id, receiver_id, content || '', attachment_url, file_type);
        res.json({ id, message: 'Message sent' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error saving message' });
    }
};

// Handle File Upload
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/chat/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

exports.upload = multer({ storage });

exports.uploadAttachment = (req, res) => {
    console.log("Upload request received:", req.file ? req.file.originalname : "No file");
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    
    // Relative path for frontend/DB
    const fileUrl = `/uploads/chat/${req.file.filename}`;
    console.log("File saved at:", fileUrl);
    res.json({ url: fileUrl, fileType: req.file.mimetype });
};
// DELETE /api/messages/clear/:userId/:otherId
exports.clearChat = (req, res) => {
    const { userId, otherId } = req.params;
    const sql = `
        DELETE FROM messages 
        WHERE (sender_id = ? AND receiver_id = ?) 
           OR (sender_id = ? AND receiver_id = ?)
    `;
    db.query(sql, [userId, otherId, otherId, userId], (err, result) => {
        if (err) { console.error(err); return res.status(500).json({ message: 'Error clearing history' }); }
        res.json({ message: 'Chat history cleared' });
    });
};
