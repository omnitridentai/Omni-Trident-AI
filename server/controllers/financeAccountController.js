const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { AUDIT_ACTIONS } = require('../models/AuditLog');

const getFinanceAccount = async (req, res) => {
  try {
    const account = await User.findOne({ role: 'FINANCE' });
    return successResponse(res, 'Finance account fetched.', { account });
  } catch {
    return errorResponse(res, 'Could not load finance account.', 500);
  }
};

const saveFinanceAccount = async (req, res) => {
  if (req.user?.role !== 'ADMIN') return errorResponse(res, 'Admin access required.', 403);
  const { name, email, password, status = 'ACTIVE' } = req.body;
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 || typeof email !== 'string' || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email.trim()) || !['ACTIVE', 'INACTIVE'].includes(status)) return errorResponse(res, 'Enter a name, valid email and account status.', 400);
  if (password !== undefined && password !== '' && (typeof password !== 'string' || password.length < 8 || password.length > 128)) return errorResponse(res, 'Use a password of 8-128 characters.', 400);
  try {
    let account = await User.findOne({ role: 'FINANCE' });
    const creating = !account;
    if (creating && !password) return errorResponse(res, 'Set a password for the new finance account.', 400);
    if (!account) account = new User({ role: 'FINANCE' });
    account.name = name.trim();
    account.email = email.trim().toLowerCase();
    account.status = status;
    if (password) account.password = password;
    await account.save();
    await createAuditLog({ userId: req.user._id, action: AUDIT_ACTIONS.FINANCE_USER_MANAGED, entityType: 'User', entityId: account._id, description: `Admin ${creating ? 'created' : 'updated'} finance account ${account.email} (${status}).`, ipAddress: req.ip });
    return successResponse(res, 'Finance account saved.', { account }, creating ? 201 : 200);
  } catch (err) {
    if (err.code === 11000) return errorResponse(res, 'This email is already in use or the finance account was just created. Refresh and try again.', 409);
    return errorResponse(res, 'Could not save finance account.', 500);
  }
};
module.exports = { getFinanceAccount, saveFinanceAccount };
