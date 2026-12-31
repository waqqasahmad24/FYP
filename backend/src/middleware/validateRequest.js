const AppError = require('../utils/AppError');

function validateRequest(schema, target = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[target]);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }));
      return next(new AppError('Validation failed', 400, details));
    }
    req[target] = parsed.data;
    return next();
  };
}

function validateUuidParam(paramName) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return (req, _res, next) => {
    const val = req.params[paramName];
    if (!val || !uuidRegex.test(val)) {
      return next(new AppError(`Invalid UUID format for parameter '${paramName}'`, 400));
    }
    return next();
  };
}

module.exports = {
  validateRequest,
  validateUuidParam
};
