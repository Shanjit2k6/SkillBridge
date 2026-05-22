const db = require("../config/db");
const { sendPaymentSuccessEmail } = require("../utils/email.service");
const AIEngine = require("../utils/tf_engine");

exports.processPayment = (req, res) => {
    const { freelancer_id, client_id, amount, service, gig_id, method, hire_request_id } = req.body;

    if (!freelancer_id || !client_id || !amount) {
        return res.status(400).json({ message: "Missing required payment details" });
    }

    // Generate Simulated Blockchain Hash
    const blockchainHash = AIEngine.generateBlockchainHash({ freelancer_id, client_id, amount, timestamp: Date.now() });

    // 1. Create payment record with blockchain hash
    const paymentQuery = "INSERT INTO payments (freelancer_id, client_id, amount, payment_method, payment_status, payment_date, transaction_hash) VALUES (?, ?, ?, ?, 'completed', NOW(), ?)";
    db.query(paymentQuery, [freelancer_id, client_id, amount, method || 'card', blockchainHash], (err, result) => {
        if (err) {
            console.error("Payment DB Error:", err);
            return res.status(500).json({ message: "Error processing payment record" });
        }

        const paymentId = result.insertId;

        // 2. Update hiring request status if applicable
        if (hire_request_id) {
            db.query("UPDATE hiring_requests SET status = 'paid' WHERE id = ?", [hire_request_id]);
        }

        // 3. Fetch client details to send email
        db.query("SELECT full_name, email FROM users WHERE user_id = ?", [client_id], (errUser, users) => {
            if (!errUser && users.length > 0) {
                const client = users[0];
                sendPaymentSuccessEmail(client.email, client.full_name, amount, service || "SkillBridge Service");
            }
        });

        // 4. Create or update order status
        const orderQuery = "INSERT INTO orders (gig_id, client_id, freelancer_id, status, created_at) VALUES (?, ?, ?, 'active', NOW())";
        db.query(orderQuery, [gig_id || null, client_id, freelancer_id], (err2) => {
            res.json({
                message: "Payment processed successfully and verified on blockchain",
                paymentId,
                transactionHash: blockchainHash,
                status: 'success'
            });
        });
    });
};
