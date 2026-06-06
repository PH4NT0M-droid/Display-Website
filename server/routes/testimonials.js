const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAll, getActive, getById, create, update, remove } = require('../controllers/testimonialController');
const auth = require('../middleware/auth');
const validateObjectId = require('../utils/validateObjectId');

const validation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('review').notEmpty().withMessage('Review is required'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
];

router.get('/', getAll);
router.get('/active', getActive);
router.get('/:id', validateObjectId, getById);

router.post('/', auth, validation, create);
router.put('/:id', auth, validateObjectId, update);
router.delete('/:id', auth, validateObjectId, remove);

module.exports = router;
