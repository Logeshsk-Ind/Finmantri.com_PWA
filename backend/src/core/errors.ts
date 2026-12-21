export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const badRequest = (code: string, message: string, details?: unknown): AppError =>
  new AppError(400, code, message, details);

export const unauthorized = (): AppError =>
  new AppError(401, 'UNAUTHENTICATED', 'Authentication context is required');

export const forbidden = (): AppError =>
  new AppError(403, 'FORBIDDEN', 'You are not allowed to perform this action');

export const notFound = (resource: string): AppError =>
  new AppError(404, 'NOT_FOUND', `${resource} was not found`);

export const conflict = (code: string, message: string): AppError =>
  new AppError(409, code, message);

export const unavailable = (code: string, message: string): AppError =>
  new AppError(503, code, message);

export const featureNotEnabled = (feature: string): AppError =>
  new AppError(503, 'FEATURE_NOT_ENABLED', `${feature} is not enabled`, { feature });

export const featureNotConfigured = (feature: string): AppError =>
  new AppError(503, 'FEATURE_NOT_CONFIGURED', `${feature} is not configured`, { feature });
