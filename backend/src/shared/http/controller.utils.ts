import { ApiError } from '@/shared/errors/ApiError.js';

export const getRouteParam = (value: string | string[] | undefined, name: string): string => {
  if (typeof value !== 'string' || value.length === 0) {
    throw ApiError.badRequest(`Invalid ${name}.`);
  }
  return value;
};
