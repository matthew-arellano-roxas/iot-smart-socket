import express from 'express';
import * as SocketController from '@/features/sockets/socket.controller.js';
import { requireAuth } from '@/shared/http/middleware/requireAuth.js';
import { validateRequest } from '@/shared/http/middleware/validateRequest.js';
import { UpdateSocketSchema } from '@/features/sockets/socket.types.js';
import * as EventController from '@/features/events/event.controller.js';
import { GetRecentEventsQuerySchema } from '@/features/events/event.types.js';

const socketRouter = express.Router();

socketRouter.get('/:deviceId/sockets', requireAuth, SocketController.getDeviceSockets);
socketRouter.get(
  '/:deviceId/sockets/:socketId/events',
  requireAuth,
  validateRequest(GetRecentEventsQuerySchema, 'query'),
  EventController.getSocketEvents,
);
socketRouter.post(
  '/:deviceId/sockets/turn-off-all',
  requireAuth,
  SocketController.turnOffAllSockets,
);
socketRouter.get('/:deviceId/sockets/:socketId', requireAuth, SocketController.getSocketById);
socketRouter.patch(
  '/:deviceId/sockets/:socketId',
  requireAuth,
  validateRequest(UpdateSocketSchema),
  SocketController.updateSocket,
);

export { socketRouter };
