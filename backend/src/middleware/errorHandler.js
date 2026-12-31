const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const env = require('../config/env');

function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

function mapPgError(err) {
  if (!err || !err.code) return null;
  switch (err.code) {
    case '22P02':
      return new AppError('Invalid identifier or input syntax.', 400);
    case '23505':
      return new AppError('Duplicate record violates a unique constraint.', 409);
    case '23503':
      return new AppError('Referenced record does not exist.', 404);
    case '23514':
      return new AppError('Input violates a database check constraint.', 400);
    case 'ECONNREFUSED':
    case '57P01':
    case '08006':
      return new AppError('Database connection unavailable. Please ensure PostgreSQL is running.', 503);
    default:
      return null;
  }
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  const mappedPg = mapPgError(err);
  const effectiveErr = mappedPg || err;

  const statusCode = effectiveErr.statusCode || (err.code === 'ECONNREFUSED' ? 503 : 500);
  const isOperational = Boolean(effectiveErr.isOperational);

  logger.error('Request error', {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    message: err.message
  });

  const payload = {
    success: false,
    error: {
      message: isOperational || statusCode < 500
        ? effectiveErr.message
        : 'Internal server error',
      ...(effectiveErr.details ? { details: effectiveErr.details } : {})
    }
  };

  if (env.nodeEnv === 'development' && statusCode >= 500 && !isOperational) {
    payload.error.code = err.code || 'INTERNAL_ERROR';
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  notFoundHandler,
  errorHandler
};
