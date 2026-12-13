import express from 'express';
import * as DeviceController from '@/controllers/device.controller.js';
import { requireAuth } from '@/middlewares/requireAuth.js';
import { requireDeviceRegistration } from '@/middlewares/requireDeviceRegistration.js';

const deviceRouter = express.Router();
deviceRouter.get('/', requireAuth, DeviceController.getDevicesByUserId);
deviceRouter.get('/summary', requireAuth, DeviceController.getDeviceSummaryByUserId);
deviceRouter.get('/:deviceId/readings', requireAuth, DeviceController.getDeviceSocketReadings);
deviceRouter.post('/register', requireDeviceRegistration, DeviceController.registerDevice);
deviceRouter.post(
  '/request-pairing-code',
  requireDeviceRegistration,
  DeviceController.requestPairingCode,
);
deviceRouter.post('/pair', requireAuth, DeviceController.pairDevice);
deviceRouter.get('/:deviceId', requireAuth, DeviceController.getDeviceById);
deviceRouter.patch('/:deviceId', requireAuth, DeviceController.updateDeviceById);
deviceRouter.delete('/:deviceId', requireAuth, DeviceController.unpairDevice);

export { deviceRouter };
