const Contact = require('../models/Contact');
const QuickEnquiry = require('../models/QuickEnquiry');
const Chat = require('../models/Chat');

const getNotificationCounts = async (req, res, next) => {
  try {
    const [contactCount, quickEnquiryCount, liveChatCount] = await Promise.all([
      Contact.countDocuments({ isRead: false }),
      QuickEnquiry.countDocuments({ isRead: false }),
      Chat.countDocuments({ isRead: false, isDeleted: { $ne: true } }),
    ]);

    res.json({
      success: true,
      data: {
        contactCount,
        quickEnquiryCount,
        liveChatCount,
        total: contactCount + quickEnquiryCount + liveChatCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

const markContactNotificationsRead = async (req, res, next) => {
  try {
    await Contact.updateMany({ isRead: false }, { $set: { isRead: true } });
    res.json({ success: true, message: 'Contact notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

const markQuickNotificationsRead = async (req, res, next) => {
  try {
    await QuickEnquiry.updateMany({ isRead: false }, { $set: { isRead: true } });
    res.json({ success: true, message: 'Quick enquiry notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

const markChatNotificationsRead = async (req, res, next) => {
  try {
    await Chat.updateMany({ isRead: false, isDeleted: { $ne: true } }, { $set: { isRead: true } });
    res.json({ success: true, message: 'Live chat notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotificationCounts,
  markContactNotificationsRead,
  markQuickNotificationsRead,
  markChatNotificationsRead,
};
