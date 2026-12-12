import { RequestHandler } from 'express';
import * as deviceService from '@/services/device.services.js';
import * as deviceRegistrationService from '@/services/device-registration.services.js';
import * as devicePairingService from '@/services/device-pairing.services.js';
import {
  CreateDeviceSchema,
  PairDeviceSchema,
  RequestPairingCodeSchema,
  type UpdateDeviceInput,
} from '@/types/device.types.js';
import { ApiError } from '@/utils/ApiError.js';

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
  return res
    .status(registration.alreadyRegistered ? 200 : 201)
    .json({ message: 'Device registration ready', ...registration });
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

  const pairing = await devicePairingService.issueDevicePairingCode(result.data.macAddress);
  return res.status(200).json({ message: 'Pairing code issued', ...pairing });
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

  const pairedDevice = await devicePairingService.pairDevice(
    req.user!.id,
    result.data.pairCode,
  );
  return res.status(200).json({ message: 'Device paired successfully', pairedDevice });
};

export const getDeviceById: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { deviceId } = req.params;
  const device = await deviceService.getDeviceById(deviceId as string, userId);

  return res.status(200).json({ message: 'Device retrieved successfully', device });
};

export const updateDeviceById: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const deviceInput = { ...req.body, deviceId: req.params.deviceId } as UpdateDeviceInput;
  const device = await deviceService.updateDeviceById(userId, deviceInput);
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
  const devices = await deviceService.getDevicesByUserId(userId);
  return res.status(200).json({ message: 'Devices retrieved successfully', devices });
};
