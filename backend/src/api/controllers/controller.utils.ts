import { ApiError } from '@/utils/ApiError.js';

export const getRouteParam = (value: string | string[] | undefined, name: string): string => {
  if (typeof value !== 'string' || value.length === 0) {
    throw ApiError.badRequest(`Invalid ${name}.`);
  }
  return value;
};
