const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Slider = require('../models/Slider');

const normalizeSliderPayload = (body = {}) => ({
  ...body,
  imageUrl: body.imageUrl || body.image,
  isActive: body.isActive ?? body.active,
});

// @desc    Get all sliders
// @route   GET /api/sliders
// @access  Public
const getAll = async (req, res, next) => {
  try {
    const sliders = await Slider.find().sort({ order: 1, createdAt: -1 });
    res.json({ success: true, count: sliders.length, data: sliders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get active sliders only
// @route   GET /api/sliders/active
// @access  Public
const getActive = async (req, res, next) => {
  try {
    const sliders = await Slider.find({ isActive: true }).sort({ order: 1 });
    res.json({ success: true, count: sliders.length, data: sliders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single slider
// @route   GET /api/sliders/:id
// @access  Public
const getById = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const slider = await Slider.findById(id);
    if (!slider) {
      return res.status(404).json({ success: false, message: 'Slider not found' });
    }
    res.json({ success: true, data: slider });
  } catch (error) {
    next(error);
  }
};

// @desc    Create slider
// @route   POST /api/sliders
// @access  Private
const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const slider = await Slider.create(normalizeSliderPayload(req.body));
    res.status(201).json({ success: true, data: slider });
  } catch (error) {
    next(error);
  }
};

// @desc    Update slider
// @route   PUT /api/sliders/:id
// @access  Private
const update = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const slider = await Slider.findByIdAndUpdate(id, normalizeSliderPayload(req.body), {
      new: true,
      runValidators: true,
    });
    if (!slider) {
      return res.status(404).json({ success: false, message: 'Slider not found' });
    }
    res.json({ success: true, data: slider });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete slider
// @route   DELETE /api/sliders/:id
// @access  Private
const remove = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const slider = await Slider.findByIdAndDelete(id);
    if (!slider) {
      return res.status(404).json({ success: false, message: 'Slider not found' });
    }
    res.json({ success: true, message: 'Slider deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Reorder sliders
// @route   PUT /api/sliders/reorder
// @access  Private
const reorder = async (req, res, next) => {
  try {
    const { items } = req.body; // [{ id, order }]
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'items must be an array' });
    }
    const ops = items
      .filter(({ id }) => mongoose.Types.ObjectId.isValid(id))
      .map(({ id, order }) =>
        Slider.findByIdAndUpdate(new mongoose.Types.ObjectId(id), { order })
      );
    await Promise.all(ops);
    res.json({ success: true, message: 'Sliders reordered' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getActive, getById, create, update, remove, reorder };
