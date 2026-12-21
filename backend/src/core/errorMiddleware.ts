import type { ErrorRequestHandler } from 'express';
import { AppError } from './errors.js';

export const errorMiddleware: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details === undefined ? {} : { details: error.details })
      }
    });
    return;
  }

  if (error && typeof error === 'object' && 'type' in error && error.type === 'entity.too.large') {
    const isAvatarRequest = /^\/api\/v1\/(?:customer|partner)\/profile\/avatar$/.test(req.path);
    res.status(413).json({
      error: {
        code: isAvatarRequest ? 'PROFILE_IMAGE_TOO_LARGE' : 'REQUEST_BODY_TOO_LARGE',
        message: isAvatarRequest
          ? 'Profile images must be 2 MB or smaller'
          : 'The request body exceeds the allowed size'
      }
    });
    return;
  }

  console.error('Unhandled request error');
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
};
