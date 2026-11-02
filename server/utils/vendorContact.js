const parseVendorContact = (body) => {
  const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
  const middleLastName = typeof body.middleLastName === 'string' ? body.middleLastName.trim() : '';
  if (!firstName || !middleLastName) throw new Error('First name and middle & last name are required.');
  const name = `${firstName} ${middleLastName}`;
  if (name.length > 100) throw new Error('Full name cannot exceed 100 characters.');

  const mobile = (code, number, label) => {
    if (code !== '+977') {
      throw new Error(`${label}: country code must be +977.`);
    }
    if (typeof number !== 'string' || !/^\d{10}$/.test(number)) {
      throw new Error(`${label}: enter exactly 10 digits after the country code.`);
    }
    return `${code}${number}`;
  };

  return {
    firstName, middleLastName, name,
    phone: mobile(body.countryCode, body.phone, 'Mobile number'),
    alternatePhone: body.alternatePhone === undefined || body.alternatePhone === ''
      ? '' : mobile(body.alternateCountryCode, body.alternatePhone, 'Alternate mobile number'),
  };
};

module.exports = { parseVendorContact };
