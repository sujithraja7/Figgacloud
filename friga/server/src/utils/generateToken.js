const jwt = require('jsonwebtoken');

/**
 * Generates a signed application JWT.
 *
 * @param {string} userId - MongoDB _id of the authenticated user
 * @returns {string} Signed JWT
 */
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not set');
  }

  return jwt.sign(
    { userId: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

module.exports = generateToken;
