import express from 'express';
import * as DeviceController from '@/api/controllers/device.controller.js';
import * as DevicePairingController from '@/api/controllers/device-pairing.controller.js';
import { requireAuth } from '@/api/middlewares/requireAuth.js';
import { deviceRegistrationRouter } from '@/api/routes/device-registration.route.js';
import { devicePairingRouter } from '@/api/routes/device-pairing.route.js';
import { socketReadingRouter } from '@/api/routes/socket-reading.route.js';
import { socketRouter } from '@/api/routes/socket.route.js';
import { validateRequest } from '@/api/middlewares/validateRequest.js';
import { UpdateDeviceSchema } from '@/api/types/device.types.js';

const deviceRouter = express.Router();

deviceRouter.use(deviceRegistrationRouter);
deviceRouter.use(devicePairingRouter);
deviceRouter.use(socketReadingRouter);
deviceRouter.use(socketRouter);

deviceRouter.get('/', requireAuth, DeviceController.getDevices);
deviceRouter.get('/summary', requireAuth, DeviceController.getDeviceSummary);
deviceRouter.get('/:deviceId', requireAuth, DeviceController.getDeviceById);
deviceRouter.patch(
  '/:deviceId',
  requireAuth,
  validateRequest(UpdateDeviceSchema),
  DeviceController.updateDeviceById,
);
deviceRouter.delete('/:deviceId', requireAuth, DevicePairingController.unpairDevice);

export { deviceRouter };
