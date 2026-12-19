import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@/generated/prisma/client.js';
import { ApiError } from '@/shared/errors/ApiError.js';

const prismaErrorResponses: Record<string, { statusCode: number; code: string; message: string }> =
  {
    P2000: { statusCode: 400, code: 'BAD_REQUEST', message: 'A provided value is too long.' },
    P2001: { statusCode: 404, code: 'NOT_FOUND', message: 'The requested record was not found.' },
    P2002: {
      statusCode: 409,
      code: 'CONFLICT',
      message: 'A record with these values already exists.',
    },
    P2003: {
      statusCode: 409,
      code: 'CONFLICT',
      message: 'This operation conflicts with related records.',
    },
    P2004: {
      statusCode: 400,
      code: 'BAD_REQUEST',
      message: 'A database constraint was not satisfied.',
    },
    P2006: { statusCode: 400, code: 'BAD_REQUEST', message: 'A provided value is invalid.' },
    P2011: { statusCode: 400, code: 'BAD_REQUEST', message: 'A required value cannot be empty.' },
    P2012: { statusCode: 400, code: 'BAD_REQUEST', message: 'A required value is missing.' },
    P2014: {
      statusCode: 409,
      code: 'CONFLICT',
      message: 'This operation would violate a required relationship.',
    },
    P2018: {
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'A required related record was not found.',
    },
    P2024: {
      statusCode: 503,
      code: 'SERVICE_UNAVAILABLE',
      message: 'The database is temporarily unavailable.',
    },
    P2025: { statusCode: 404, code: 'NOT_FOUND', message: 'The requested record was not found.' },
    P2034: {
      statusCode: 409,
      code: 'CONFLICT',
      message: 'The operation conflicted with another update. Please retry.',
    },
  };

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ApiError) {
    const statusCode =
      Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode <= 599
        ? error.statusCode
        : 500;
    const isOperational = error.isOperational && statusCode < 500;
    const message = isOperational ? error.message : 'Internal Server Error';

    if (!isOperational) {
      console.error(error);
    }

    res.status(statusCode).json({
      error: {
        code: isOperational ? error.code : 'INTERNAL_SERVER_ERROR',
        message,
        ...(isOperational && error.details !== undefined ? { details: error.details } : {}),
      },
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const response = prismaErrorResponses[error.code];
    if (response) {
      const { statusCode, ...errorResponse } = response;
      res.status(statusCode).json({ error: errorResponse });
      return;
    }
  }

  if (error instanceof Prisma.PrismaClientInitializationError) {
    console.error(error);
    res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'The database is currently unavailable.',
      },
    });
    return;
  }

  console.error(error);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal Server Error',
    },
  });
};
