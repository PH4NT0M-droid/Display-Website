const { validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Company = require('../models/Company');

const getAll = async (req, res, next) => {
  try {
    const data = await Company.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

const getAllAdmin = async (req, res, next) => {
  try {
    const data = await Company.find().sort({ createdAt: -1 });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

const VALID_SECTIONS = ['about', 'vision', 'mission', 'founder'];

const getBySection = async (req, res, next) => {
  try {
    const section = String(req.params.section);
    if (!VALID_SECTIONS.includes(section)) {
      return res.status(400).json({ success: false, message: 'Invalid section' });
    }
    const data = await Company.find({ section, isActive: true });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const item = await Company.findById(id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Company content not found' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const item = await Company.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const item = await Company.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Company content not found' });
    }
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = new mongoose.Types.ObjectId(req.params.id);
    const item = await Company.findByIdAndDelete(id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Company content not found' });
    }
    res.json({ success: true, message: 'Company content deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getAllAdmin, getBySection, getById, create, update, remove };
