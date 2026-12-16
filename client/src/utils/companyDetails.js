export const FILE_LIMIT = 500 * 1024;
export const FILE_TYPES = ['application/pdf'];
export const PAYMENT_FILE_TYPES = [...FILE_TYPES, 'image/jpeg', 'image/png'];
export const BUSINESS_TYPES = [
  'Manufacturer', 'Authorized Distributor', 'Importer / Exporter',
  'Wholesaler / Supplier', 'Retailer', 'Service Provider',
  'Contractor', 'Consultancy', 'Other',
];

export const companyErrors = (form) => {
  const errors = {};
  if (!form.companyRegistration) errors.companyRegistration = 'Upload the company registration certificate.';
  if (!/^\d{9}$/.test(form.panNumber)) errors.panNumber = 'PAN must contain exactly 9 digits.';
  if (!form.panCertificate) errors.panCertificate = 'Upload the PAN certificate.';
  if (!/^\d{9}$/.test(form.vatNumber)) errors.vatNumber = 'VAT number must contain exactly 9 digits.';
  if (!form.vatCertificate) errors.vatCertificate = 'Upload the VAT certificate.';
  if (form.eximCode && (!/^[0-9]+$/.test(form.eximCode) || form.eximCode.length > 30)) errors.eximCode = 'Enter a numeric EXIM code (up to 30 digits).';
  const years = new Set();
  form.annualTurnover.forEach((row, index) => {
    const key = `annualTurnover.${index}`;
    if (!/^\d{4}(?:\/\d{2,4})?$/.test(row.year)) errors[`${key}.year`] = 'Enter a Samvat year, e.g. 2082/83.';
    else {
      const year = row.year.split('/')[0];
      if (years.has(year)) errors[`${key}.year`] = 'Use a different year in each row.';
      years.add(year);
    }
    if (!/^\d+(?:\.\d+)?$/.test(row.turnover) || !Number.isFinite(Number(row.turnover))) errors[`${key}.turnover`] = 'Enter a non-negative amount in crore NPR.';
    if (!['Yes', 'No'].includes(row.taxAudit)) errors[`${key}.taxAudit`] = 'Select Yes or No.';
    if (!row.auditReport) errors[`${key}.auditReport`] = 'Upload the audit report.';
  });
  return errors;
};
