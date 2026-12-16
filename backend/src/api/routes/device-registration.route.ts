import express from 'express';
import * as DeviceRegistrationController from '@/api/controllers/device-registration.controller.js';
import { requireDeviceRegistration } from '@/api/middlewares/requireDeviceRegistration.js';
import { validateRequest } from '@/api/middlewares/validateRequest.js';
import { CreateDeviceSchema } from '@/api/types/device-registration.types.js';

const deviceRegistrationRouter = express.Router();

deviceRegistrationRouter.post(
  '/register',
  requireDeviceRegistration,
  validateRequest(CreateDeviceSchema),
  DeviceRegistrationController.registerDevice,
);

export { deviceRegistrationRouter };
