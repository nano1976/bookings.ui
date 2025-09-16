const bcrypt = require("bcryptjs");

/**
 * Compares a plaintext password with a hashed password.
 *
 * @param {string} plainPassword - The password entered by the user.
 * @param {string} hashedPassword - The hashed password stored in the database.
 * @returns {Promise<boolean>} - True if the passwords match, false otherwise.
 */
async function comparePasswords(plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

/**
 * Hashes a plain text password using bcrypt with a salt round of 10.
 *
 * This function is used to securely hash user passwords before storing them
 * in the database. The hashed password can later be compared using bcrypt's
 * compare function.
 *
 * @async
 * @function
 * @param {string} plainPassword - The plain text password to be hashed.
 * @returns {Promise<string>} The bcrypt-hashed password.
 *
 * @example
 * const hashed = await hashPassword('MySecurePass123!');
 * console.log(hashed); // $2b$10$...
 */
async function hashPassword(plainPassword) {
  return await bcrypt.hash(plainPassword, 10);
}

const COMMON_PASSWORDS = [
  "123456",
  "password",
  "123456789",
  "admin",
  "qwerty",
  "user",
];

function validatePassword(password, username) {
  const errors = [];

  if (typeof password !== "string" || typeof username !== "string") {
    errors.push("Invalid input.");
    return { valid: false, errors };
  }

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long.");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter.");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter.");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number.");
  }

  if (!/[!@#$%^&*()_\-+=<>?/[\]{}|~]/.test(password)) {
    errors.push("Password must contain at least one special character.");
  }

  if (password.toLowerCase() === username.toLowerCase()) {
    errors.push("Password cannot be the same as your username.");
  }

  if (COMMON_PASSWORDS.includes(password.toLowerCase())) {
    errors.push("Password is too common.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

module.exports = {
  comparePasswords,
  hashPassword,
  validatePassword,
};
