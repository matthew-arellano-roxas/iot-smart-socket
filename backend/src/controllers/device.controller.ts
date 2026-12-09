import { RequestHandler } from 'express';
import * as deviceService from '@/services/device.services.js';
import type { UpdateDeviceInput } from '@/types/device.types.js';

export const getDeviceById: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { deviceId } = req.params;
  const device = await deviceService.getDeviceById(deviceId as string, userId);

  return res.status(200).json({ message: 'Device retrieved successfully', device });
};

export const updateDeviceById: RequestHandler = async (req, res) => {
  const userId = req.user!.id as string;
  const deviceInput = { ...req.body, userId } as UpdateDeviceInput;
  const device = await deviceService.updateDeviceById(userId, deviceInput);
  return res.status(200).json({ message: 'Device updated successfully', device });
};

export const unpairDevice: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const { deviceId } = req.params;
  await deviceService.unpairDevice(deviceId as string, userId);
  return res.status(200).json({ message: 'Device unpaired successfully' });
};

export const getDevicesByUserId: RequestHandler = async (req, res) => {
  const userId = req.user!.id;
  const devices = await deviceService.getDevicesByUserId(userId);
  return res.status(200).json({ message: 'Devices retrieved successfully', devices });
};
