const AuditLog = require('../models/AuditLog');

/**
 * Creates an audit log entry
 */
const createAuditLog = async ({ userId, action, entityType, entityId, description, ipAddress }) => {
  try {
    await AuditLog.create({
      userId,
      action,
      entityType,
      entityId,
      description,
      ipAddress: ipAddress || 'unknown',
      timestamp: new Date(),
    });
  } catch (err) {
    // Audit log failures should not break main operations
    console.error('Audit log error:', err.message);
  }
};

module.exports = { createAuditLog };
