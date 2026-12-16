import express from 'express';
import * as SocketController from '@/api/controllers/socket.controller.js';
import { requireAuth } from '@/api/middlewares/requireAuth.js';
import { validateRequest } from '@/api/middlewares/validateRequest.js';
import { UpdateSocketSchema } from '@/api/types/socket.types.js';

const socketRouter = express.Router();

socketRouter.get('/:deviceId/sockets', requireAuth, SocketController.getDeviceSockets);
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
