const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAll, getAllAdmin, getBySection, getById, create, update, remove } = require('../controllers/companyController');
const auth = require('../middleware/auth');
const validateObjectId = require('../utils/validateObjectId');

const validation = [
  body('section')
    .notEmpty()
    .isIn(['about', 'vision', 'mission', 'founder'])
    .withMessage('Section must be about, vision, mission, or founder'),
  body('title').notEmpty().withMessage('Title is required'),
  body('content').notEmpty().withMessage('Content is required'),
];

router.get('/', getAll);
router.get('/admin/all', auth, getAllAdmin);
router.get('/section/:section', getBySection);
router.get('/:id', validateObjectId, getById);

router.post('/', auth, validation, create);
router.put('/:id', auth, validateObjectId, update);
router.delete('/:id', auth, validateObjectId, remove);

module.exports = router;
