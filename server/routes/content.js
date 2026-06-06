const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getPublicContent,
  getAdminContent,
  upsertContent,
  removeContent,
} = require('../controllers/siteContentController');

router.get('/', getPublicContent);
router.get('/admin/all', auth, getAdminContent);
router.put('/:key', auth, upsertContent);
router.delete('/:key', auth, removeContent);

module.exports = router;
