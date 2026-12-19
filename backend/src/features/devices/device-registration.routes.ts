import express from 'express';
import * as DeviceRegistrationController from '@/features/devices/device-registration.controller.js';
import { requireDeviceRegistration } from '@/shared/http/middleware/requireDeviceRegistration.js';
import { validateRequest } from '@/shared/http/middleware/validateRequest.js';
import { CreateDeviceSchema } from '@/features/devices/device-registration.types.js';

const deviceRegistrationRouter = express.Router();

deviceRegistrationRouter.post(
  '/register',
  requireDeviceRegistration,
  validateRequest(CreateDeviceSchema),
  DeviceRegistrationController.registerDevice,
);

export { deviceRegistrationRouter };
