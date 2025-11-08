function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Not Found - ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  const isValidation = statusCode === 400 || statusCode === 422;
  res.status(statusCode).json({
    message: err.message || 'Server Error',
    type: isValidation ? 'validation' : 'server',
  });
}

module.exports = { notFound, errorHandler };
