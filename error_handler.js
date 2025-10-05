function errorHandler(err, req, res, next) {
  console.error(err.stack || err.message)

  if (err.response) {
    // Error from Axios / upstream service
    res.status(err.response.status).json({
      error: err.response.data || err.response.statusText || 'Upstream service error'
    })
  } else if (err.request) {
    // Request made but no response received
    res.status(502).json({ error: 'Bad Gateway: No response from upstream service' })
  } else {
    // Internal Gateway error
    res.status(500).json({ error: err.message || 'Internal Server Error' })
  }
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}


module.exports = { errorHandler ,asyncHandler}
