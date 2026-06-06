const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { submitQuickEnquiry, getAllQuickEnquiries, deleteQuickEnquiry } = require('../controllers/quickEnquiryController');
const auth = require('../middleware/auth');
const { formLimiter } = require('../middleware/rateLimiter');
const validateObjectId = require('../utils/validateObjectId');

const validation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('mobile')
    .custom((value, { req }) => Boolean(value || req.body.phone))
    .withMessage('Mobile number is required'),
  body('email').isEmail().withMessage('Valid email is required'),
];

router.post('/', formLimiter, validation, submitQuickEnquiry);
router.get('/', auth, getAllQuickEnquiries);
router.delete('/:id', auth, validateObjectId, deleteQuickEnquiry);

module.exports = router;
