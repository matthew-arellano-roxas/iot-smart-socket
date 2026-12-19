import type { RequestHandler } from 'express';
import * as deviceService from '@/features/devices/device.service.js';
import type { UpdateDeviceInput } from '@/features/devices/device.types.js';
import { getRouteParam } from '@/shared/http/controller.utils.js';
import { getValidatedInput } from '@/shared/http/middleware/validateRequest.js';

export const getDevices: RequestHandler = async (req, res) => {
  const devices = await deviceService.getList(req.user!.id);
  return res.status(200).json({ message: 'Devices retrieved successfully', devices });
};

export const getDeviceSummary: RequestHandler = async (req, res) => {
  const summary = await deviceService.getUsersDeviceSummary(req.user!.id);
  return res.status(200).json({ message: 'Device summary retrieved successfully', ...summary });
};

export const getDeviceById: RequestHandler = async (req, res) => {
  const device = await deviceService.getById(
    getRouteParam(req.params.deviceId, 'deviceId'),
    req.user!.id,
  );
  return res.status(200).json({ message: 'Device retrieved successfully', device });
};

export const updateDeviceById: RequestHandler = async (req, res) => {
  const input = getValidatedInput<UpdateDeviceInput>(res);
  const device = await deviceService.updateById(
    req.user!.id,
    getRouteParam(req.params.deviceId, 'deviceId'),
    input.name,
  );
  return res.status(200).json({ message: 'Device updated successfully', device });
};
