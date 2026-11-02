const parseVendorProducts = (categories, other) => {
  if (!Array.isArray(categories) || !categories.length || categories.length > 30 || categories.some((c) => typeof c !== 'string' || !c.trim() || c.length > 100)) throw new Error('Select at least one valid product category.');
  const productCategories = [...new Set(categories.map((c) => c.trim()))];
  const otherProducts = typeof other === 'string' ? other.trim() : '';
  if (productCategories.includes('Other') && (!otherProducts || otherProducts.length > 500)) throw new Error('Describe your other products (up to 500 characters).');
  return { productCategories, otherProducts: productCategories.includes('Other') ? otherProducts : '' };
};
module.exports = { parseVendorProducts };
