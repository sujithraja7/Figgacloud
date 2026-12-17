/**
 * 404 Not Found middleware.
 *
 * Catches requests that didn't match any route and returns a consistent JSON response.
 * Must be registered AFTER all routes.
 */
const notFoundMiddleware = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = notFoundMiddleware;
