const db = require('../config/db');
const notificationController = require('./notification.controller');

exports.sendRequest = (req, res) => {
    const { client_id, freelancer_id, message, gig_id } = req.body;
    
    if (!client_id || !freelancer_id) {
        return res.status(400).json({ message: 'Missing client or freelancer ID' });
    }

    db.query(
        'INSERT INTO hiring_requests (client_id, freelancer_id, gig_id, message, status) VALUES (?, ?, ?, ?, "pending")',
        [client_id, freelancer_id, gig_id, message],
        (err, result) => {
            if (err) {
                console.error("DEBUG: sendRequest SQL error:", err);
                return res.status(500).json({ message: 'Error sending request: ' + err.message });
            }

            // Add Notification for freelancer
            notificationController.createNotification(
                freelancer_id, 
                'You have a new hire request!', 
                'hire_request'
            ).then(() => {
                res.status(200).json({ message: 'Request sent successfully', requestId: result.insertId });
            }).catch(notifErr => {
                console.error("DEBUG: Notification error:", notifErr);
                // Still return success since the request was saved
                res.status(200).json({ message: 'Request sent successfully (notif failed)', requestId: result.insertId });
            });
        }
    );
};

exports.getRequestsForUser = (req, res) => {
    const { user_id, role } = req.query;
    const column = role === 'freelancer' ? 'freelancer_id' : 'client_id';
    
    const query = `
        SELECT hr.*, u.full_name as other_party, u.email as other_email 
        FROM hiring_requests hr 
        JOIN users u ON u.user_id = (CASE WHEN ? = 'freelancer' THEN hr.client_id ELSE hr.freelancer_id END)
        WHERE hr.${column} = ?
    `;

    db.query(query, [role, user_id], (err, rows) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: 'Error fetching requests' });
        }
        res.status(200).json(rows);
    });
};

exports.respondToRequest = (req, res) => {
    const { request_id, status, price } = req.body;
    
    db.query(
        'UPDATE hiring_requests SET status = ?, price = ? WHERE id = ?',
        [status, price, request_id],
        (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ message: 'Error responding to request' });
            }

            // Fetch client_id for notification
            db.query('SELECT client_id FROM hiring_requests WHERE id = ?', [request_id], (err2, rows) => {
                if (!err2 && rows.length > 0) {
                    const clientId = rows[0].client_id;
                    const msg = status === 'accepted' ? `Your hire request was accepted! Price: LKR ${price}` : 'Your hire request was declined.';
                    notificationController.createNotification(clientId, msg, 'hire_response');
                }
                res.status(200).json({ message: `Request ${status}` });
            });
        }
    );
};

exports.getNotifications = (req, res) => {
    const { user_id } = req.params;
    db.query(
        'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
        [user_id],
        (err, rows) => {
            if (err) return res.status(500).json({ message: 'Error' });
            res.status(200).json(rows);
        }
    );
};

exports.markNotificationsRead = (req, res) => {
    const { user_id } = req.params;
    db.query('UPDATE notifications SET unread = FALSE WHERE user_id = ?', [user_id], (err) => {
        if (err) return res.status(500).send();
        res.status(200).send();
    });
};
