const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getAutoReplies,
  createAutoReply,
  updateAutoReply,
  deleteAutoReply,
} = require('../controllers/autoReplyController');

router.get('/', auth, getAutoReplies);
router.post('/', auth, createAutoReply);
router.put('/:id', auth, updateAutoReply);
router.delete('/:id', auth, deleteAutoReply);

module.exports = router;
