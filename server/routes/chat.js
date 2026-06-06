const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const chatUpload = require('../middleware/chatUpload');
const {
  getChatsAdmin,
  upsertChatSession,
  getChatByUserId,
  updateChatStatus,
  markAdminRead,
  getChatAttachmentUpload,
  deleteChat,
} = require('../controllers/chatController');

router.get('/', auth, getChatsAdmin);
router.post('/', upsertChatSession);
router.get('/:userId', optionalAuth, getChatByUserId);
router.put('/:id/status', auth, updateChatStatus);
router.put('/:userId/read/admin', auth, markAdminRead);
router.post('/:userId/attachment', optionalAuth, chatUpload.single('file'), getChatAttachmentUpload);
router.delete('/:id', auth, deleteChat);

module.exports = router;
