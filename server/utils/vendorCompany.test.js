const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseVendorCompany, parseDocument, FILE_LIMIT } = require('./vendorCompany');

const file = { name: 'certificate.pdf', dataUrl: `data:application/pdf;base64,${Buffer.from('%PDF-1.4\nTest document').toString('base64')}` };
const valid = () => ({
  panNumber: '123456789', vatNumber: '123456789', eximCode: '1234567890123', yearsInBusiness: '0',
  companyRegistration: file, panCertificate: file, vatCertificate: file, eximCertificate: file,
  annualTurnover: ['2082/83', '2081/82', '2080/81'].map((year) => ({ year, turnover: '0', taxAudit: 'No', auditReport: file })),
});

test('retains separate company numbers, zero turnover, Samvat years and binary reports', () => {
  const result = parseVendorCompany(valid());
  assert.equal(result.panNumber, '123456789');
  assert.equal(result.panVatNumber, result.panNumber);
  assert.equal(result.vatNumber, '123456789');
  assert.equal(result.eximCode, '1234567890123');
  assert.equal(result.annualTurnover.length, 3);
  assert.equal(result.annualTurnover[0].turnover, 0);
  assert.equal(result.annualTurnover[0].taxAudit, 'No');
  assert.ok(Buffer.isBuffer(result.documents.panCertificate.data));
});

test('rejects missing certificates and reports, including reports when tax audit is No', () => {
  for (const key of ['companyRegistration', 'panCertificate', 'vatCertificate']) {
    assert.throws(() => parseVendorCompany({ ...valid(), [key]: null }), /upload/);
  }
  const body = valid();
  body.annualTurnover[1].auditReport = null;
  assert.throws(() => parseVendorCompany(body), /row 2 audit report/);
});

test('requires exactly nine PAN and VAT digits and a numeric EXIM code', () => {
  for (const key of ['panNumber', 'vatNumber']) {
    for (const value of ['', '12345678', '1234567890', '12345a789', 123456789]) {
      assert.throws(() => parseVendorCompany({ ...valid(), [key]: value }), /exactly 9 digits/);
    }
  }
  assert.throws(() => parseVendorCompany({ ...valid(), eximCode: 'ABC' }), /numeric EXIM/);
});

test('requires three distinct Samvat years with complete nonnegative turnover and audit values', () => {
  assert.throws(() => parseVendorCompany({ ...valid(), annualTurnover: [] }), /all three/);
  for (const [field, value] of [['year', ''], ['year', '82'], ['turnover', '-1'], ['turnover', ''], ['turnover', 'Infinity'], ['taxAudit', '']]) {
    const body = valid();
    body.annualTurnover[0][field] = value;
    assert.throws(() => parseVendorCompany(body));
  }
  const body = valid();
  body.annualTurnover[1].year = '2082';
  assert.throws(() => parseVendorCompany(body), /different Samvat year/);
});

test('rejects mismatched file types, malformed data, HTML and files above the limit', () => {
  for (const dataUrl of ['data:text/html;base64,PHNjcmlwdD4=', 'data:application/pdf;base64,SGVsbG8=', 'data:application/pdf;base64,%%%']) {
    assert.throws(() => parseDocument({ ...file, dataUrl }, 'PAN'));
  }
  assert.throws(() => parseDocument({ ...file, dataUrl: `data:application/pdf;base64,${Buffer.alloc(FILE_LIMIT + 1).toString('base64')}` }, 'PAN'), /500 KB/);
  const name = parseDocument({ ...file, name: '../unsafe\r\n.pdf' }, 'PAN').name;
  assert.ok(!/[\r\n/\\]/.test(name));
});

 test('EXIM number and certificate are independently optional', () => {
  for (const fields of [{ eximCode: '', eximCertificate: null }, { eximCode: undefined, eximCertificate: undefined }, { eximCode: '' }, { eximCertificate: null }]) {
    const result = parseVendorCompany({ ...valid(), ...fields });
    assert.equal(result.eximCode, fields.eximCode === '' || fields.eximCode === undefined && 'eximCode' in fields ? '' : valid().eximCode);
  }
 });
 test('company certificates and every audit report reject images; payment accepts PDFs and images', () => {
  const image = { name: 'image.png', dataUrl: 'data:image/png;base64,iVBORw0KGgo=' };
  for (const key of ['companyRegistration', 'panCertificate', 'vatCertificate', 'eximCertificate']) {
    assert.throws(() => parseVendorCompany({ ...valid(), [key]: image }), /PDF/);
  }
  const body = valid(); body.annualTurnover[0].auditReport = image;
  assert.throws(() => parseVendorCompany(body), /PDF/);
  assert.equal(parseDocument(image, 'Payment', { allowImages: true }).contentType, 'image/png');
  assert.equal(parseDocument(file, 'Payment', { allowImages: true }).contentType, 'application/pdf');
 });
