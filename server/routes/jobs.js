const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAll, getActive, getById, create, update, remove } = require('../controllers/jobController');
const auth = require('../middleware/auth');
const validateObjectId = require('../utils/validateObjectId');

const validation = [
  body('title').notEmpty().withMessage('Job title is required'),
  body('jobType')
    .custom((value, { req }) => ['Full-Time', 'Part-Time', 'Internship'].includes(value || req.body.type))
    .withMessage('Job type must be Full-Time, Part-Time, or Internship'),
  body('description').notEmpty().withMessage('Job description is required'),
];

router.get('/', getAll);
router.get('/active', getActive);
router.get('/:id', validateObjectId, getById);

router.post('/', auth, validation, create);
router.put('/:id', auth, validateObjectId, update);
router.delete('/:id', auth, validateObjectId, remove);

module.exports = router;
