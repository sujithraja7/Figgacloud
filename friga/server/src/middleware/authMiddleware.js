const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware.
 *
 * Expects: Authorization: Bearer <JWT>
 *
 * On success: attaches req.user = { id: <MongoDB user _id> }
 * On failure: returns 401 with a safe error message.
 *
 * SECURITY: Never trusts userId from the request body.
 * Identity is derived exclusively from the verified JWT.
 */
const protect = async (req, res, next) => {
  try {
    // 1. Read Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    // 2. Extract the token
    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    // 3. Verify JWT signature and expiry
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Your session has expired. Please sign in again.',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    // 4. Confirm the user still exists in the database
    const user = await User.findById(decoded.userId).select('_id');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found. Please sign in again.',
      });
    }

    // 5. Attach authenticated identity to the request
    req.user = { id: user._id.toString() };

    next();
  } catch (error) {
    console.error('[Auth Middleware] Unexpected error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Authentication failed.',
    });
  }
};

module.exports = { protect };
