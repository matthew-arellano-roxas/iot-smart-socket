import express from 'express';
import * as DeviceController from '@/controllers/device.controller.js';
import { requireAuth } from '@/middlewares/requireAuth.js';

const deviceRouter = express.Router();
deviceRouter.get('/', requireAuth, DeviceController.getDevicesByUserId);
deviceRouter.post('/pair', requireAuth /* pair */);
deviceRouter.get('/:deviceId', requireAuth, DeviceController.getDeviceById);
deviceRouter.patch('/:deviceId', requireAuth, DeviceController.updateDeviceById);
deviceRouter.delete('/:deviceId', requireAuth, DeviceController.unpairDevice);

export { deviceRouter };
