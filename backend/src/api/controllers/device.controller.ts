import { RequestHandler } from 'express';
import * as deviceService from '@/api/services/device.services.js';
import * as deviceRegistrationService from '@/api/services/device-registration.services.js';
import * as devicePairingService from '@/api/services/device-pairing.services.js';
import * as socketReadingService from '@/api/services/socket-reading.services.js';
import { verifyDeviceOwnership } from '@/api/services/device-ownership.service.js';
import type { DeviceRegistrationResponse } from '@/api/types/device-registration.types.js';
import { PairDeviceSchema, RequestPairingCodeSchema } from '@/api/schemas/device-pairing.schema.js';
import {
  type PairDeviceResponse,
  type PairingCodeIssueResponse,
} from '@/api/types/device-pairing.types.js';
import { UpdateDeviceSchema } from '@/api/schemas/device.schema.js';
import { CreateDeviceSchema } from '@/types/device.types.js';
import {
  GetDeviceSocketReadingsQuerySchema,
  type DeviceReadingPeriod,
} from '@/types/socket-reading.types.js';
import { ApiError } from '@/utils/ApiError.js';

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

export const registerDevice: RequestHandler = async (req, res) => {
  const result = CreateDeviceSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.validation(
      result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  const registration = await deviceRegistrationService.registerDevice(result.data);
  const response: DeviceRegistrationResponse = {
    message: 'Device registration ready',
    ...registration,
  };
  return res
    .status(registration.alreadyRegistered ? 200 : 201)
    .json(response);
};

export const requestPairingCode: RequestHandler = async (req, res) => {
  const result = RequestPairingCodeSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.validation(
      result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  const pairing = await devicePairingService.issueDevicePairingCode(result.data.deviceId);
  const response: PairingCodeIssueResponse = { message: 'Pairing code issued', ...pairing };
  return res.status(200).json(response);
};

export const pairDevice: RequestHandler = async (req, res) => {
  const result = PairDeviceSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.validation(
      result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  const pairedDevice = await devicePairingService.pairDevice(req.user!.id, result.data.pairCode);
  const response: PairDeviceResponse = { message: 'Device paired successfully', pairedDevice };
  return res.status(200).json(response);
};

export const getDeviceById: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { deviceId } = req.params;
  const device = await deviceService.getById(deviceId as string, userId);

  return res.status(200).json({ message: 'Device retrieved successfully', device });
};

export const updateDeviceById: RequestHandler = async (req, res) => {
  const result = UpdateDeviceSchema.safeParse(req.body);
  if (!result.success) {
    throw ApiError.validation(
      result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  const userId = req.user!.id;
  const device = await deviceService.updateById(
    userId,
    req.params.deviceId as string,
    result.data.name,
  );
  return res.status(200).json({ message: 'Device updated successfully', device });
};

export const unpairDevice: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { deviceId } = req.params;
  await devicePairingService.unpairDevice(userId, deviceId as string);
  return res.status(200).json({ message: 'Device unpaired successfully' });
};

export const getDevicesByUserId: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const devices = await deviceService.getByUserId(userId);
  return res.status(200).json({ message: 'Devices retrieved successfully', devices });
};

export const getDeviceSummaryByUserId: RequestHandler = async (req, res) => {
  const summary = await deviceService.getDeviceSummaryByUserId(req.user!.id);
  return res.status(200).json({ message: 'Device summary retrieved successfully', ...summary });
};

export const getDeviceSocketReadings: RequestHandler = async (req, res) => {
  const query = GetDeviceSocketReadingsQuerySchema.safeParse(req.query);
  if (!query.success) {
    throw ApiError.validation(
      query.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    );
  }

  const deviceId = req.params.deviceId as string;
  await verifyDeviceOwnership(req.user!.id, deviceId);

  const { from, to, interval } = query.data;
  const end = new Date();
  const filters = query.data.period
    ? { from: getPeriodStart(query.data.period, end), to: end }
    : {
        ...(from ? { from: new Date(from) } : {}),
        ...(to ? { to: new Date(to) } : {}),
      };
  const bucketInterval =
    interval ?? (query.data.period ? DEFAULT_BUCKET_INTERVALS[query.data.period] : undefined);
  const sockets = await socketReadingService.getDeviceSocketReadings(
    deviceId,
    filters,
    bucketInterval,
  );

  return res
    .status(200)
    .json({ message: 'Device socket readings retrieved successfully', deviceId, sockets });
};
