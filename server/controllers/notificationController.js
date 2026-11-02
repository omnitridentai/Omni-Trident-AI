const Notification = require('../models/Notification');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');

// Internal: Delete notifications older than 15 days
const deleteOldNotifications = async () => {
  try {
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
    
    await Notification.deleteMany({
      createdAt: { $lt: fifteenDaysAgo }
    });
  } catch (err) {
    console.error('Error deleting old notifications:', err.message);
  }
};

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Protected
const getNotifications = async (req, res) => {
  try {
    // Clean up old notifications (older than 15 days)
    await deleteOldNotifications();

    const { page = 1, limit = 20, unreadOnly } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter = { userId: req.user._id };
    if (unreadOnly === 'true') filter.isRead = false;

    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return paginatedResponse(res, 'Notifications fetched.', { notifications, unreadCount }, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit),
    });
  } catch (err) {
    return errorResponse(res, 'Server error fetching notifications.', 500);
  }
};

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Protected
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return errorResponse(res, 'Notification not found.', 404);
    }

    if (notification.userId.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied.', 403);
    }

    notification.isRead = true;
    await notification.save();

    return successResponse(res, 'Notification marked as read.', notification);
  } catch (err) {
    return errorResponse(res, 'Server error.', 500);
  }
};

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Protected
const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true } });
    return successResponse(res, 'All notifications marked as read.');
  } catch (err) {
    return errorResponse(res, 'Server error.', 500);
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead };
