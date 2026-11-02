const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseVendorContact } = require('./vendorContact');

const valid = {
  firstName: ' Ramesh ', middleLastName: ' Prasad Sharma ',
  countryCode: '+977', phone: '9812345678',
};

test('preserves split names and combines country code with the ten-digit mobile', () => {
  assert.deepEqual(parseVendorContact(valid), {
    firstName: 'Ramesh', middleLastName: 'Prasad Sharma', name: 'Ramesh Prasad Sharma',
    phone: '+9779812345678', alternatePhone: '',
  });
});

test('uses +977 for the optional alternate mobile', () => {
  assert.equal(parseVendorContact({ ...valid, alternateCountryCode: '+977', alternatePhone: '9812345679' }).alternatePhone, '+9779812345679');
  assert.equal(parseVendorContact({ ...valid, alternatePhone: '' }).alternatePhone, '');
});

test('rejects invalid mobile lengths, letters, spaces, and embedded country prefixes', () => {
  for (const phone of ['', '981234567', '98123456789', '98123a5678', '981 234567', '+9779812345678', 9812345678]) {
    assert.throws(() => parseVendorContact({ ...valid, phone }), /exactly 10 digits/);
    if (phone !== '') {
      assert.throws(() => parseVendorContact({ ...valid, alternateCountryCode: '+977', alternatePhone: phone }), /exactly 10 digits/);
    }
  }
});

test('rejects any country code other than +977 for either number', () => {
  for (const code of ['', '977', '+91', '+1', '+0', '+1234', '+9a', undefined]) {
    assert.throws(() => parseVendorContact({ ...valid, countryCode: code }), /country code/);
    assert.throws(() => parseVendorContact({ ...valid, alternateCountryCode: code, alternatePhone: '9812345678' }), /country code/);
  }
});

test('requires both name fields and enforces the existing full-name length limit', () => {
  assert.throws(() => parseVendorContact({ ...valid, firstName: ' ' }), /required/);
  assert.throws(() => parseVendorContact({ ...valid, middleLastName: '' }), /required/);
  assert.throws(() => parseVendorContact({ ...valid, firstName: 'a'.repeat(100) }), /100 characters/);
});
