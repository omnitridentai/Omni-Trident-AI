const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseVendorProducts } = require('./vendorProducts');

test('Other requires a product description and trims the submitted description', () => {
  for (const description of ['', '  ', undefined, 'x'.repeat(501)]) assert.throws(() => parseVendorProducts(['Other'], description), /Describe/);
  assert.deepEqual(parseVendorProducts(['PPE', 'Other'], ' Custom supplies '), { productCategories: ['PPE', 'Other'], otherProducts: 'Custom supplies' });
});

test('deselecting Other clears any stale hidden description', () => {
  assert.deepEqual(parseVendorProducts(['PPE', 'PPE'], 'Old value'), { productCategories: ['PPE'], otherProducts: '' });
  assert.throws(() => parseVendorProducts([], ''), /category/);
});
