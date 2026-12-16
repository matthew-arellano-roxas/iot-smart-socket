import type { RequestHandler } from 'express';
import type { CreateDeviceInput } from '@/api/types/device-registration.types.js';
import type { DeviceRegistrationResponse } from '@/api/types/device-registration.types.js';
import * as deviceRegistrationService from '@/api/services/device-registration.services.js';
import { getValidatedInput } from '@/api/middlewares/validateRequest.js';

export const registerDevice: RequestHandler = async (req, res) => {
  const input = getValidatedInput<CreateDeviceInput>(res);
  const registration = await deviceRegistrationService.registerDevice(input);
  const response: DeviceRegistrationResponse = {
    message: 'Device registration ready',
    ...registration,
  };
  return res.status(registration.alreadyRegistered ? 200 : 201).json(response);
};
