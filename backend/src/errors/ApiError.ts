export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = isOperational;

    // Restores prototype chain (necessary when extending built-ins in TypeScript)
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = this.constructor.name;

    // Captures clean stack trace excluding the constructor call
    Error.captureStackTrace?.(this, this.constructor);
  }

  // --- Static Factory Methods ---

  static badRequest(message = 'Bad Request', details?: unknown): ApiError {
    return new ApiError(400, message, details);
  }

  static unauthorized(message = 'Unauthorized', details?: unknown): ApiError {
    return new ApiError(401, message, details);
  }

  static forbidden(message = 'Forbidden', details?: unknown): ApiError {
    return new ApiError(403, message, details);
  }

  static notFound(message = 'Resource Not Found', details?: unknown): ApiError {
    return new ApiError(404, message, details);
  }

  static conflict(message = 'Conflict', details?: unknown): ApiError {
    return new ApiError(409, message, details);
  }

  static unprocessable(message = 'Unprocessable Entity', details?: unknown): ApiError {
    return new ApiError(422, message, details);
  }

  static internal(message = 'Internal Server Error', details?: unknown): ApiError {
    return new ApiError(500, message, details, false);
  }
}
