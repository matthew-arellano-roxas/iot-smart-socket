export type ApiErrorDetail = {
  field: string;
  message: string;
};

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;
  public readonly details?: ApiErrorDetail[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: ApiErrorDetail[],
    isOperational = true,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = isOperational;

    // Restores prototype chain (necessary when extending built-ins in TypeScript)
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = this.constructor.name;

    // Captures clean stack trace excluding the constructor call
    Error.captureStackTrace?.(this, this.constructor);
  }

  // --- Static Factory Methods ---

  static badRequest(message = 'Bad Request', details?: ApiErrorDetail[]): ApiError {
    return new ApiError(400, 'BAD_REQUEST', message, details);
  }

  static unauthorized(message = 'Unauthorized', details?: ApiErrorDetail[]): ApiError {
    return new ApiError(401, 'UNAUTHORIZED', message, details);
  }

  static forbidden(message = 'Forbidden', details?: ApiErrorDetail[]): ApiError {
    return new ApiError(403, 'FORBIDDEN', message, details);
  }

  static notFound(message = 'Resource Not Found', details?: ApiErrorDetail[]): ApiError {
    return new ApiError(404, 'NOT_FOUND', message, details);
  }

  static conflict(message = 'Conflict', details?: ApiErrorDetail[]): ApiError {
    return new ApiError(409, 'CONFLICT', message, details);
  }

  static unprocessable(message = 'Unprocessable Entity', details?: ApiErrorDetail[]): ApiError {
    return new ApiError(422, 'UNPROCESSABLE_ENTITY', message, details);
  }

  static validation(
    details: ApiErrorDetail[],
    message = 'Please fix the errors in your form.',
  ): ApiError {
    return new ApiError(422, 'VALIDATION_ERROR', message, details);
  }

  static internal(message = 'Internal Server Error'): ApiError {
    return new ApiError(500, 'INTERNAL_SERVER_ERROR', message, undefined, false);
  }
}
