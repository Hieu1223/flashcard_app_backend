// errorHandler.js

// async wrapper for routes
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

// centralized error handler middleware
function errorHandler(err, req, res, next) {
  console.error(err.stack)

  // Customize error response if needed
  res.status(err.status || 500).json({
    error: err.message || 'Something went wrong'
  })
}

module.exports = { asyncHandler, errorHandler }
