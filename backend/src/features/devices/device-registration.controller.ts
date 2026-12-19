import type { RequestHandler } from 'express';
import type { CreateDeviceInput } from '@/features/devices/device-registration.types.js';
import type { DeviceRegistrationResponse } from '@/features/devices/device-registration.types.js';
import * as deviceRegistrationService from '@/features/devices/device-registration.service.js';
import { getValidatedInput } from '@/shared/http/middleware/validateRequest.js';

export const registerDevice: RequestHandler = async (req, res) => {
  const input = getValidatedInput<CreateDeviceInput>(res);
  const registration = await deviceRegistrationService.registerDevice(input);
  const response: DeviceRegistrationResponse = {
    message: 'Device registration ready',
    ...registration,
  };
  return res.status(registration.alreadyRegistered ? 200 : 201).json(response);
};
