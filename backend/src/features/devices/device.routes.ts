import express from 'express';
import * as DeviceController from '@/features/devices/device.controller.js';
import * as DevicePairingController from '@/features/pairing/pairing.controller.js';
import { requireAuth } from '@/shared/http/middleware/requireAuth.js';
import { deviceRegistrationRouter } from '@/features/devices/device-registration.routes.js';
import { devicePairingRouter } from '@/features/pairing/pairing.routes.js';
import { socketReadingRouter } from '@/features/sockets/socket-reading.routes.js';
import { socketRouter } from '@/features/sockets/socket.routes.js';
import { validateRequest } from '@/shared/http/middleware/validateRequest.js';
import { UpdateDeviceSchema } from '@/features/devices/device.types.js';
import * as EventController from '@/features/events/event.controller.js';
import { GetRecentEventsQuerySchema } from '@/features/events/event.types.js';

const deviceRouter = express.Router();

deviceRouter.use(deviceRegistrationRouter);
deviceRouter.use(devicePairingRouter);
deviceRouter.use(socketReadingRouter);
deviceRouter.use(socketRouter);

deviceRouter.get('/', requireAuth, DeviceController.getDevices);
deviceRouter.get('/summary', requireAuth, DeviceController.getDeviceSummary);
deviceRouter.get(
  '/:deviceId/events',
  requireAuth,
  validateRequest(GetRecentEventsQuerySchema, 'query'),
  EventController.getDeviceEvents,
);
deviceRouter.get('/:deviceId', requireAuth, DeviceController.getDeviceById);
deviceRouter.patch(
  '/:deviceId',
  requireAuth,
  validateRequest(UpdateDeviceSchema),
  DeviceController.updateDeviceById,
);
deviceRouter.delete('/:deviceId', requireAuth, DevicePairingController.unpairDevice);

export { deviceRouter };
