const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getNotificationCounts,
  markContactNotificationsRead,
  markQuickNotificationsRead,
  markChatNotificationsRead,
} = require('../controllers/notificationController');

router.get('/count', auth, getNotificationCounts);
router.put('/read/contact', auth, markContactNotificationsRead);
router.put('/read/quick', auth, markQuickNotificationsRead);
router.put('/read/chat', auth, markChatNotificationsRead);

module.exports = router;
