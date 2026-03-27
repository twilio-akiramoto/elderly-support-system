// Intent: Centralized error handling for consistent API responses
// Handles both expected errors and unexpected crashes gracefully
function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Known error types
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  // Default to 500 server error
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : err.message
  });
}

// Intent: Handle 404 Not Found
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
