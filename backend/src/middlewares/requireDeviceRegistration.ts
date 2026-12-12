import { timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { env } from '@/configs/env.js';
import { ApiError } from '@/utils/ApiError.js';

export const requireDeviceRegistration: RequestHandler = (req, _res, next) => {
  const expectedSecret = env.DEVICE_REGISTRATION_SECRET;
  if (!expectedSecret) {
    next(
      new ApiError(
        503,
        'SERVICE_UNAVAILABLE',
        'Device registration is not configured.',
      ),
    );
    return;
  }

  const authorization = req.get('authorization') ?? '';
  const providedSecret = authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : '';
  const expected = Buffer.from(expectedSecret);
  const provided = Buffer.from(providedSecret);

  if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
    next(ApiError.unauthorized('Invalid device registration credentials.'));
    return;
  }

  next();
};
