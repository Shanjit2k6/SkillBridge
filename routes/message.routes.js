const router = require('express').Router();
const mc = require('../controllers/message.controller');

router.get('/conversations/:userId', mc.getConversations);
router.get('/:userId/:otherId', mc.getHistory);
router.post('/', mc.postMessage);
router.post('/upload', mc.upload.single('file'), mc.uploadAttachment);
router.delete('/clear/:userId/:otherId', mc.clearChat);

module.exports = router;
