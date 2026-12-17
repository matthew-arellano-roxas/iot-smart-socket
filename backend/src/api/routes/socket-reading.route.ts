import express from 'express';
import * as SocketReadingController from '@/api/controllers/socket-reading.controller.js';
import { requireAuth } from '@/api/middlewares/requireAuth.js';
import { validateRequest } from '@/api/middlewares/validateRequest.js';
import { GetDeviceSocketReadingsQuerySchema } from '@/mqtt/types/socket-reading.types.js';

const socketReadingRouter = express.Router();

socketReadingRouter.get(
  '/:deviceId/readings',
  requireAuth,
  validateRequest(GetDeviceSocketReadingsQuerySchema, 'query'),
  SocketReadingController.getDeviceSocketReadings,
);

export { socketReadingRouter };
