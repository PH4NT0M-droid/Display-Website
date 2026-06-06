const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { submitContact, getAllContacts, deleteContact } = require('../controllers/contactController');
const auth = require('../middleware/auth');
const { formLimiter } = require('../middleware/rateLimiter');
const validateObjectId = require('../utils/validateObjectId');

const validation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('mobile')
    .custom((value, { req }) => Boolean(value || req.body.phone))
    .withMessage('Mobile number is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('message').notEmpty().withMessage('Message is required'),
];

router.post('/', formLimiter, validation, submitContact);
router.get('/', auth, getAllContacts);
router.delete('/:id', auth, validateObjectId, deleteContact);

module.exports = router;
