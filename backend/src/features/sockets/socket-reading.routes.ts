import express from 'express';
import * as SocketReadingController from '@/features/sockets/socket-reading.controller.js';
import { requireAuth } from '@/shared/http/middleware/requireAuth.js';
import { validateRequest } from '@/shared/http/middleware/validateRequest.js';
import { GetDeviceSocketReadingsQuerySchema } from '@/features/sockets/socket-reading.schemas.js';

const socketReadingRouter = express.Router();

socketReadingRouter.get(
  '/:deviceId/readings',
  requireAuth,
  validateRequest(GetDeviceSocketReadingsQuerySchema, 'query'),
  SocketReadingController.getDeviceSocketReadings,
);

export { socketReadingRouter };
