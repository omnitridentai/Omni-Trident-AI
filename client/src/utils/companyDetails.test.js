import { test } from 'node:test';
import assert from 'node:assert/strict';
import { companyErrors } from './companyDetails.js';

const valid = () => ({
  panNumber: '123456789', vatNumber: '123456789', eximCode: '1234567890123',
  companyRegistration: { name: 'registration.pdf' }, panCertificate: { name: 'pan.pdf' }, vatCertificate: { name: 'vat.pdf' }, eximCertificate: { name: 'exim.pdf' },
  annualTurnover: ['2082/83', '2081/82', '2080/81'].map((year) => ({ year, turnover: '0', taxAudit: 'No', auditReport: { name: 'audit.pdf' } })),
});

test('accepts three complete rows, including zero turnover and No audit', () => {
  assert.deepEqual(companyErrors(valid()), {});
});

test('requires every certificate and all three complete turnover rows', () => {
  for (const field of ['companyRegistration', 'panCertificate', 'vatCertificate']) {
    assert.ok(companyErrors({ ...valid(), [field]: null })[field]);
  }
  const form = valid();
  form.annualTurnover[2] = { year: '', turnover: '', taxAudit: '', auditReport: null };
  const errors = companyErrors(form);
  for (const key of ['year', 'turnover', 'taxAudit', 'auditReport']) assert.ok(errors[`annualTurnover.2.${key}`]);
});

test('rejects wrong PAN length, nonnumeric VAT or EXIM, duplicate years and negative turnover', () => {
  assert.ok(companyErrors({ ...valid(), panNumber: '1234' }).panNumber);
  assert.ok(companyErrors({ ...valid(), vatNumber: 'abc' }).vatNumber);
  assert.ok(companyErrors({ ...valid(), eximCode: 'abc' }).eximCode);
  const form = valid();
  form.annualTurnover[1].year = '2082';
  form.annualTurnover[2].turnover = '-1';
  const errors = companyErrors(form);
  assert.ok(errors['annualTurnover.1.year']);
  assert.ok(errors['annualTurnover.2.turnover']);
});

test('EXIM number and upload can each be omitted', () => {
  for (const fields of [{ eximCode: '', eximCertificate: null }, { eximCode: '' }, { eximCertificate: null }]) {
    assert.deepEqual(companyErrors({ ...valid(), ...fields }), {});
  }
});
