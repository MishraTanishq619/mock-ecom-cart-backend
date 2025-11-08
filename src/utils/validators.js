function validateName(name) {
  return typeof name === 'string' && name.trim().length >= 3;
}

function validateEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validateQuantity(qty) {
  return Number.isInteger(qty) && qty > 0;
}

module.exports = { validateName, validateEmail, validateQuantity };
