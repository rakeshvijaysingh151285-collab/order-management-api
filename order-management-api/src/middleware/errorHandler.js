/**
 * Global Error Handler Middleware
 * 
 * Key Concepts:
 * - Centralized error handling
 * - Error logging
 * - Consistent error responses
 * - Security (don't leak stack traces in production)
 */

const errorHandler = (err, req, res, next) => {
  // Set default error values
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  // Log error with context
  logError(err, req);

  // Determine response based on environment
  const response = {
    error: message,
    code: err.code || 'INTERNAL_ERROR',
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  };

  // Include stack trace only in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(status).json(response);
};

/**
 * Custom API Error class
 * Usage: throw new ApiError(400, 'Invalid input', 'INVALID_INPUT')
 */
class ApiError extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.status = statusCode;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error logging function
 * In production, send to a logging service (e.g., Sentry, LogRocket)
 */
const logError = (error, req) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    message: error.message,
    code: error.code,
    method: req.method,
    path: req.path,
    query: req.query,
    userId: req.user?.id || 'anonymous',
    ip: getClientIp(req),
    userAgent: req.get('user-agent')
  };

  // Development: log to console
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', JSON.stringify(errorLog, null, 2));
    if (error.stack) {
      console.error(error.stack);
    }
  }

  // Production: send to external logging service
  if (process.env.NODE_ENV === 'production') {
    // Example: sendToSentryOrLoggingService(errorLog);
    console.error('[PRODUCTION ERROR]', errorLog);
  }
};

/**
 * Get client IP address from request
 */
const getClientIp = (req) => {
  return req.ip || 
         req.headers['x-forwarded-for']?.split(',')[0].trim() ||
         req.connection.remoteAddress ||
         'unknown';
};

/**
 * Async wrapper to catch errors in async route handlers
 * Usage: router.get('/orders', asyncWrapper(async (req, res) => { ... }))
 */
const asyncWrapper = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Common error types
 */
const errors = {
  notFound: (message = 'Resource not found', code = 'NOT_FOUND') => 
    new ApiError(404, message, code),
  
  unauthorized: (message = 'Unauthorized access', code = 'UNAUTHORIZED') => 
    new ApiError(401, message, code),
  
  forbidden: (message = 'Access forbidden', code = 'FORBIDDEN') => 
    new ApiError(403, message, code),
  
  badRequest: (message = 'Bad request', code = 'BAD_REQUEST') => 
    new ApiError(400, message, code),
  
  conflict: (message = 'Resource already exists', code = 'CONFLICT') => 
    new ApiError(409, message, code),
  
  validationError: (message = 'Validation failed', code = 'VALIDATION_ERROR') => 
    new ApiError(422, message, code),
  
  internalError: (message = 'Internal server error', code = 'INTERNAL_ERROR') => 
    new ApiError(500, message, code)
};

module.exports = {
  errorHandler,
  ApiError,
  asyncWrapper,
  errors,
  logError,
  getClientIp
};
