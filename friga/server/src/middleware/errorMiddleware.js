/**
 * Centralized error handling middleware.
 *
 * Catches errors forwarded via next(err) and returns consistent JSON responses.
 * Never exposes internal stack traces to clients.
 */
const errorMiddleware = (err, req, res, next) => {
  // Log full error server-side for debugging
  console.error(`[Error] ${req.method} ${req.originalUrl} →`, err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Determine status code
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred.';

  // ── Mongoose Validation Error ───────────────────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    // Collect all field-level validation messages
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join('. ');
  }

  // ── Mongoose Cast Error (malformed ObjectId) ────────────────────────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field: ${err.path}`;
  }

  // ── MongoDB Duplicate Key ───────────────────────────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  }

  // ── JWT Errors (should be caught in middleware, but just in case) ────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  }

  // Never send 500 details to client in production
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'An unexpected server error occurred.';
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorMiddleware;
