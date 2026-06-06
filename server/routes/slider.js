const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAll, getActive, getById, create, update, remove, reorder,
} = require('../controllers/sliderController');
const auth = require('../middleware/auth');
const validateObjectId = require('../utils/validateObjectId');

const sliderValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('imageUrl')
    .custom((value, { req }) => Boolean(value || req.body.image))
    .withMessage('Image URL is required'),
];

router.get('/', getAll);
router.get('/active', getActive);
router.get('/:id', validateObjectId, getById);

router.post('/', auth, sliderValidation, create);
router.put('/reorder', auth, reorder);
router.put('/:id', auth, validateObjectId, update);
router.delete('/:id', auth, validateObjectId, remove);

module.exports = router;
