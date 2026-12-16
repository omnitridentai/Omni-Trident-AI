const mongoose = require('mongoose');
const VendorProfile = require('../models/VendorProfile');
const { errorResponse } = require('../utils/apiResponse');

const getVendorDocument = async (req, res) => {
  const { id, documentKey } = req.params;
  if (req.user.role === 'FINANCE' && documentKey !== 'payment-screenshot') return errorResponse(res, 'Finance can access payment proof only.', 403);
  const certificate = ['companyRegistration', 'panCertificate', 'vatCertificate', 'eximCertificate'].includes(documentKey);
  const audit = /^audit-[0-2]$/.test(documentKey);
  const payment = documentKey === 'payment-screenshot';
  if (!mongoose.isValidObjectId(id) || (!certificate && !audit && !payment)) return errorResponse(res, 'Document not found.', 404);
  try {
    // Check ownership before fetching binary contents.
    const owner = await VendorProfile.findById(id).select('userId');
    if (!owner) return errorResponse(res, 'Vendor not found.', 404);
    if (!['ADMIN', 'FINANCE'].includes(req.user.role) && owner.userId.toString() !== req.user._id.toString()) return errorResponse(res, 'Access denied.', 403);
    const path = certificate ? `documents.${documentKey}` : 'annualTurnover';
    const filePath = payment ? 'payment.screenshot' : certificate ? path : `${path}.auditReport`;
    const vendor = await VendorProfile.findById(id).select(`${filePath}.name ${filePath}.contentType +${filePath}.data`);
    const file = payment ? vendor?.payment?.screenshot : certificate ? vendor?.documents?.[documentKey] : vendor?.annualTurnover?.[Number(documentKey.slice(-1))]?.auditReport;
    if (!file?.data) return errorResponse(res, 'Document not found.', 404);
    res.set('Content-Type', file.contentType);
    res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`);
    res.set('Cache-Control', 'private, no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    return res.send(file.data);
  } catch (err) {
    return errorResponse(res, 'Could not download document.', 500);
  }
};

module.exports = { getVendorDocument };
