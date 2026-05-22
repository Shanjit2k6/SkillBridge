const express = require('express');
const router = express.Router();
const hiringController = require('../controllers/hiring.controller');

router.post('/request', hiringController.sendRequest);
router.get('/requests', hiringController.getRequestsForUser);
router.post('/respond', hiringController.respondToRequest);
router.get('/notifications/:user_id', hiringController.getNotifications);
router.post('/notifications/:user_id/read', hiringController.markNotificationsRead);

module.exports = router;
