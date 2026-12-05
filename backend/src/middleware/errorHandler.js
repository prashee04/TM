function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

function errorHandler(error, _req, res, _next) {
  if (error.name === 'ValidationError' || error.name === 'CastError') error.status = 400;
  if (error.code === 11000) error.status = 409;
  if (error instanceof require('multer').MulterError) error.status = 400;
  const status = error.status || 500;
  res.status(status).json({ message: error.message || 'Internal server error.' });
}

module.exports = { notFound, errorHandler };
