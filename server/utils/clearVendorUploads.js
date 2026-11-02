// Replace parent paths so data excluded by select:false is removed in the same
// database update that saves the rejection, along with filenames and old URLs.
const clearVendorUploads = (vendor) => {
  vendor.set('documents', {});
  vendor.markModified('documents');
  for (const row of vendor.annualTurnover || []) row.set('auditReport', {});
  vendor.markModified('annualTurnover');
  vendor.uploadsDeletedAt = new Date();
};

module.exports = { clearVendorUploads };
