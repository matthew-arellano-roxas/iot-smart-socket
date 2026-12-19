import type { RequestHandler } from 'express';
import type { z } from 'zod';
import * as eventService from '@/features/events/event.service.js';
import { GetRecentEventsQuerySchema } from '@/features/events/event.types.js';
import { getRouteParam } from '@/shared/http/controller.utils.js';
import { getValidatedInput } from '@/shared/http/middleware/validateRequest.js';

export const getDeviceEvents: RequestHandler = async (req, res) => {
  const { limit } = getValidatedInput<z.infer<typeof GetRecentEventsQuerySchema>>(res);
  const deviceId = getRouteParam(req.params.deviceId, 'deviceId');
  const events = await eventService.getDeviceEvents(req.user!.id, deviceId, limit);

  return res.status(200).json({
    message: 'Device events retrieved successfully',
    deviceId,
    events,
  });
};

export const getSocketEvents: RequestHandler = async (req, res) => {
  const { limit } = getValidatedInput<z.infer<typeof GetRecentEventsQuerySchema>>(res);
  const deviceId = getRouteParam(req.params.deviceId, 'deviceId');
  const socketId = getRouteParam(req.params.socketId, 'socketId');
  const events = await eventService.getSocketEvents(req.user!.id, deviceId, socketId, limit);

  return res.status(200).json({
    message: 'Socket events retrieved successfully',
    deviceId,
    socketId,
    events,
  });
};
