import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const normalizeError = (error) => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return new AppError('Database validation failed.', 422, Object.values(error.errors).map((item) => item.message));
  }

  if (error.code === 11000) {
    return new AppError('A record with this value already exists.', 409, error.keyValue);
  }

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return new AppError('Invalid or expired authentication token.', 401);
  }

  return error;
};

export const errorHandler = (error, _req, res, _next) => {
  const normalized = normalizeError(error);
  const statusCode = normalized.statusCode || 500;

  if (statusCode >= 500) {
    console.error(normalized);
  }

  res.status(statusCode).json({
    success: false,
    message: normalized.message || 'Internal server error.',
    details: normalized.details || null,
    stack: env.isProduction ? undefined : normalized.stack
  });
};
