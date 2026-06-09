import { AppError } from '../utils/AppError.js';

export const validate = (schema) => (req, _res, next) => {
  const { value, error } = schema.validate(
    {
      body: req.body,
      query: req.query,
      params: req.params
    },
    {
      abortEarly: false,
      stripUnknown: true
    }
  );

  if (error) {
    const details = error.details.map((item) => ({
      message: item.message,
      path: item.path.join('.')
    }));
    return next(new AppError('Validation failed.', 422, details));
  }

  req.body = value.body || {};
  req.query = value.query || {};
  req.params = value.params || {};
  return next();
};
