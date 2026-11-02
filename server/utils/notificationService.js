const Notification = require('../models/Notification');
const { NOTIFICATION_TYPES } = require('../models/Notification');

/**
 * Creates a notification for a user
 */
const createNotification = async ({ userId, title, message, type, relatedEntity }) => {
  try {
    await Notification.create({
      userId,
      title,
      message,
      type: type || NOTIFICATION_TYPES.GENERAL,
      relatedEntity,
    });
  } catch (err) {
    console.error('Notification creation error:', err.message);
  }
};

/**
 * Notify all admin users
 */
const notifyAdmins = async (adminIds, { title, message, type, relatedEntity }) => {
  try {
    const notifications = adminIds.map((adminId) => ({
      userId: adminId,
      title,
      message,
      type: type || NOTIFICATION_TYPES.GENERAL,
      relatedEntity,
    }));
    await Notification.insertMany(notifications);
  } catch (err) {
    console.error('Admin notification error:', err.message);
  }
};

/**
 * Notify multiple vendors
 */
const notifyVendors = async (vendorIds, { title, message, type, relatedEntity }) => {
  try {
    const notifications = vendorIds.map((vendorId) => ({
      userId: vendorId,
      title,
      message,
      type: type || NOTIFICATION_TYPES.GENERAL,
      relatedEntity,
    }));
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }
  } catch (err) {
    console.error('Vendor notification error:', err.message);
  }
};

module.exports = { createNotification, notifyAdmins, notifyVendors, NOTIFICATION_TYPES };
