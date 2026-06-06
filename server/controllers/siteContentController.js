const SiteContent = require('../models/SiteContent');

const normalizeType = (value) => {
  return typeof value === 'object' && value !== null ? 'json' : 'text';
};

const getPublicContent = async (req, res, next) => {
  try {
    const query = { isActive: true };
    if (req.query.prefix) {
      const safePrefix = String(req.query.prefix).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.key = { $regex: `^${safePrefix}` };
    }

    const items = await SiteContent.find(query).sort({ key: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
};

const getAdminContent = async (req, res, next) => {
  try {
    const items = await SiteContent.find().sort({ key: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
};

const upsertContent = async (req, res, next) => {
  try {
    const key = String(req.params.key || '').trim();
    if (!key) {
      return res.status(400).json({ success: false, message: 'Content key is required' });
    }

    const { value, isActive } = req.body;
    if (value === undefined) {
      return res.status(400).json({ success: false, message: 'Content value is required' });
    }

    const payload = {
      key,
      value,
      isActive: isActive ?? true,
      type: normalizeType(value),
    };

    const item = await SiteContent.findOneAndUpdate({ key }, payload, {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const removeContent = async (req, res, next) => {
  try {
    const key = String(req.params.key || '').trim();
    const deleted = await SiteContent.findOneAndDelete({ key });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Content key not found' });
    }
    res.json({ success: true, message: 'Content removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPublicContent, getAdminContent, upsertContent, removeContent };
