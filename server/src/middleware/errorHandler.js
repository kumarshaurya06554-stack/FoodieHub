import { env } from '../config/env.js';
import { AppError, sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid JSON payload in request body.',
    });
  }

  if (err?.isOperational) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  if (env.isDevelopment) {
    console.error('[FoodieHub Server Error]', err);
  }

  return sendError(res, {
    statusCode: 500,
    message: 'Internal server error. Please try again later.',
  });
}
