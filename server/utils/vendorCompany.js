const FILE_LIMIT = 500 * 1024;

const parseDocument = (file, label, { allowImages = false } = {}) => {
  if (!file || typeof file.name !== 'string' || !file.name.trim() || file.name.length > 255 || typeof file.dataUrl !== 'string') {
    throw new Error(`${label}: upload a certificate or report.`);
  }
  const match = /^data:(application\/pdf|image\/jpeg|image\/png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(file.dataUrl);
  if (!match || (!allowImages && match[1] !== 'application/pdf') || match[2].length > Math.ceil(FILE_LIMIT / 3) * 4) throw new Error(`${label}: use a ${allowImages ? 'PDF, JPG or PNG' : 'PDF'} file up to 500 KB.`);
  const data = Buffer.from(match[2], 'base64');
  if (!data.length || data.length > FILE_LIMIT || data.toString('base64') !== match[2]) throw new Error(`${label}: use a valid file up to 500 KB.`);
  const contentType = match[1];
  const valid = contentType === 'application/pdf' ? data.subarray(0, 5).toString() === '%PDF-'
    : contentType === 'image/png' ? data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      : data[0] === 255 && data[1] === 216 && data[2] === 255;
  if (!valid) throw new Error(`${label}: file contents do not match the file type.`);
  return { name: file.name.replace(/[\r\n/\\]/g, '_'), contentType, size: data.length, data };
};

const parseVendorCompany = (body) => {
  if (typeof body.panNumber !== 'string' || !/^\d{9}$/.test(body.panNumber)) throw new Error('PAN must contain exactly 9 digits.');
  if (typeof body.vatNumber !== 'string' || !/^\d{9}$/.test(body.vatNumber)) throw new Error('VAT number must contain exactly 9 digits.');
  if (body.eximCode != null && body.eximCode !== '' && (typeof body.eximCode !== 'string' || !/^\d{1,30}$/.test(body.eximCode))) throw new Error('Enter a numeric EXIM code (up to 30 digits).');
  if (body.yearsInBusiness === '' || body.yearsInBusiness === undefined || !Number.isInteger(Number(body.yearsInBusiness)) || Number(body.yearsInBusiness) < 0) throw new Error('Enter a non-negative whole number of years in business.');
  if (!Array.isArray(body.annualTurnover) || body.annualTurnover.length !== 3) throw new Error('Enter turnover details for all three years.');
  const years = new Set();
  const annualTurnover = body.annualTurnover.map((row, index) => {
    const label = `Turnover row ${index + 1}`;
    if (!row || typeof row.year !== 'string' || !/^\d{4}(?:\/\d{2,4})?$/.test(row.year)) throw new Error(`${label}: enter a Samvat year, e.g. 2082/83.`);
    const year = row.year.split('/')[0];
    if (years.has(year)) throw new Error('Use a different Samvat year in each turnover row.');
    years.add(year);
    if (!['string', 'number'].includes(typeof row.turnover) || !/^\d+(?:\.\d+)?$/.test(String(row.turnover)) || !Number.isFinite(Number(row.turnover))) throw new Error(`${label}: enter a non-negative turnover in crore NPR.`);
    if (!['Yes', 'No'].includes(row.taxAudit)) throw new Error(`${label}: select Yes or No for Tax Audit.`);
    return { year: row.year, turnover: Number(row.turnover), taxAudit: row.taxAudit, auditReport: parseDocument(row.auditReport, `${label} audit report`) };
  });
  return {
    panNumber: body.panNumber, vatNumber: body.vatNumber, eximCode: body.eximCode || '',
    panVatNumber: body.panNumber,
    documents: {
      companyRegistration: parseDocument(body.companyRegistration, 'Company registration certificate'),
      panCertificate: parseDocument(body.panCertificate, 'PAN certificate'),
      vatCertificate: parseDocument(body.vatCertificate, 'VAT certificate'),
      eximCertificate: body.eximCertificate == null ? undefined : parseDocument(body.eximCertificate, 'EXIM certificate'),
    },
    annualTurnover,
  };
};

module.exports = { parseVendorCompany, parseDocument, FILE_LIMIT };
