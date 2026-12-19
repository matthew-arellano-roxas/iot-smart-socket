import type { RequestHandler, Response } from 'express';
import type { ZodType } from 'zod';
import { ApiError } from '@/shared/errors/ApiError.js';

type RequestInputSource = 'body' | 'params' | 'query';

export const validateRequest = (
  schema: ZodType,
  source: RequestInputSource = 'body',
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      next(
        ApiError.validation(
          result.error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        ),
      );
      return;
    }

    res.locals.validatedInput = result.data;
    next();
  };
};

export const getValidatedInput = <T>(res: Response): T => {
  const input: unknown = res.locals.validatedInput;
  if (input === undefined) {
    throw new Error('Validated request input is unavailable.');
  }
  return input as T;
};
