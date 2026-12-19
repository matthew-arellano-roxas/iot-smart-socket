import type { RequestHandler } from 'express';
import * as socketService from '@/features/sockets/socket.service.js';
import type { UpdateSocketInput } from '@/features/sockets/socket.types.js';
import { getRouteParam } from '@/shared/http/controller.utils.js';
import { getValidatedInput } from '@/shared/http/middleware/validateRequest.js';

export const getDeviceSockets: RequestHandler = async (req, res) => {
  const sockets = await socketService.getDeviceSockets(
    req.user!.id,
    getRouteParam(req.params.deviceId, 'deviceId'),
  );
  return res.status(200).json({ message: 'Device sockets retrieved successfully', sockets });
};

export const getSocketById: RequestHandler = async (req, res) => {
  const socket = await socketService.getById(
    req.user!.id,
    getRouteParam(req.params.deviceId, 'deviceId'),
    getRouteParam(req.params.socketId, 'socketId'),
  );
  return res.status(200).json({ message: 'Socket retrieved successfully', socket });
};

export const updateSocket: RequestHandler = async (req, res) => {
  const input = getValidatedInput<UpdateSocketInput>(res);
  const socket = await socketService.update(
    req.user!.id,
    getRouteParam(req.params.deviceId, 'deviceId'),
    getRouteParam(req.params.socketId, 'socketId'),
    input,
  );
  return res.status(200).json({ message: 'Socket controls published successfully', socket });
};

export const turnOffAllSockets: RequestHandler = async (req, res) => {
  const sockets = await socketService.turnOffAllSockets(
    req.user!.id,
    getRouteParam(req.params.deviceId, 'deviceId'),
  );
  return res.status(200).json({ message: 'All device sockets turned off', sockets });
};
