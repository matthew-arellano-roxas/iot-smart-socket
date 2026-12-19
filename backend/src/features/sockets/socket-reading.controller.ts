import type { RequestHandler } from 'express';
import * as socketReadingService from '@/features/sockets/socket-reading.service.js';
import { verifyDeviceOwnership } from '@/features/devices/device-ownership.service.js';
import type { z } from 'zod';
import {
  GetDeviceSocketReadingsQuerySchema,
  type DeviceReadingPeriod,
} from '@/features/sockets/socket-reading.schemas.js';
import { getRouteParam } from '@/shared/http/controller.utils.js';
import { getValidatedInput } from '@/shared/http/middleware/validateRequest.js';

const HOUR_IN_MILLISECONDS = 60 * 60 * 1000;
const DAY_IN_MILLISECONDS = 24 * HOUR_IN_MILLISECONDS;
const DAYS_IN_WEEK = 7;

const DEFAULT_BUCKET_INTERVALS: Record<DeviceReadingPeriod, string> = {
  hour: '5 minutes',
  day: '1 hour',
  week: '1 day',
  month: '1 day',
};

const getPeriodStart = (period: DeviceReadingPeriod, end: Date): Date => {
  switch (period) {
    case 'hour':
      return new Date(end.getTime() - HOUR_IN_MILLISECONDS);
    case 'day':
      return new Date(end.getTime() - DAY_IN_MILLISECONDS);
    case 'week':
      return new Date(end.getTime() - DAYS_IN_WEEK * DAY_IN_MILLISECONDS);
    case 'month': {
      const start = new Date(end);
      const dayOfMonth = start.getUTCDate();
      start.setUTCDate(1);
      start.setUTCMonth(start.getUTCMonth() - 1);
      const lastDayOfMonth = new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
      ).getUTCDate();
      start.setUTCDate(Math.min(dayOfMonth, lastDayOfMonth));
      return start;
    }
  }
};

export const getDeviceSocketReadings: RequestHandler = async (req, res) => {
  const query = getValidatedInput<z.infer<typeof GetDeviceSocketReadingsQuerySchema>>(res);
  const deviceId = getRouteParam(req.params.deviceId, 'deviceId');
  await verifyDeviceOwnership(req.user!.id, deviceId);

  const { from, to, interval, period } = query;
  const end = new Date();
  const filters = period
    ? { from: getPeriodStart(period, end), to: end }
    : {
        ...(from ? { from: new Date(from) } : {}),
        ...(to ? { to: new Date(to) } : {}),
      };
  const bucketInterval = interval ?? (period ? DEFAULT_BUCKET_INTERVALS[period] : undefined);
  const sockets = await socketReadingService.getDeviceSocketReadings(
    deviceId,
    filters,
    bucketInterval,
  );

  return res
    .status(200)
    .json({ message: 'Device socket readings retrieved successfully', deviceId, sockets });
};
