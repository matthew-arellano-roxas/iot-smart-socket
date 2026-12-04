import express from 'express';
import * as DeviceController from './device.controller.js';
import { requireAuth } from '@/middlewares/requireAuth.js';

const deviceRouter = express.Router();

deviceRouter.get('/:deviceId', requireAuth, DeviceController.getDeviceById);
deviceRouter.patch('/:deviceId', requireAuth, DeviceController.updateDeviceById);
deviceRouter.delete('/:deviceId', requireAuth, DeviceController.unpairDevice);
deviceRouter.get('/', requireAuth, DeviceController.getDevicesByUserId);

export { deviceRouter };
