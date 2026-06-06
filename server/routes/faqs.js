const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAll, getActive, getById, create, update, remove } = require('../controllers/faqController');
const auth = require('../middleware/auth');
const validateObjectId = require('../utils/validateObjectId');

const validation = [
  body('question').notEmpty().withMessage('Question is required'),
  body('answer').notEmpty().withMessage('Answer is required'),
];

router.get('/', getAll);
router.get('/active', getActive);
router.get('/:id', validateObjectId, getById);

router.post('/', auth, validation, create);
router.put('/:id', auth, validateObjectId, update);
router.delete('/:id', auth, validateObjectId, remove);

module.exports = router;
