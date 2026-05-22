const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');

router.get('/:userId', notificationController.getUserNotifications);
router.patch('/:id/read', notificationController.markAsRead);
router.patch('/user/:userId/readAll', notificationController.markAllAsRead);

module.exports = router;
