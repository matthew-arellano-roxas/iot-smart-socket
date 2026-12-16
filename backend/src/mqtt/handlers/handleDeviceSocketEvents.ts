import { getDeviceRoomName, io } from '@/configs/socket.js';
import { prisma } from '@/lib/prisma.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';

/**
 * Stores a socket event and forwards the persisted event to paired clients.
 *
 * @param message The device/socket IDs and validated MQTT event payload.
 * @returns Resolves after the event is stored and emitted.
 * @throws If the timestamp is invalid, the socket does not belong to the device,
 * or the database write fails.
 */
export const handleDeviceSocketEvents: MqttTopicCallbacks['socketEvents'] = async (message) => {
  const { deviceId, socketId, payload } = message;
  const occurredAt = new Date(payload.occurredAt);

  if (Number.isNaN(occurredAt.getTime())) {
    throw new Error(`Invalid occurrence timestamp for socket "${socketId}".`);
  }

  const socket = await prisma.socket.findUnique({
    where: { id: socketId },
    select: { deviceId: true },
  });
  if (!socket || socket.deviceId !== deviceId) {
    throw new Error(`Socket "${socketId}" does not belong to device "${deviceId}".`);
  }

  const storedEvent = await prisma.socketEvent.create({
    data: {
      socketId,
      eventType: payload.event,
      eventData: payload.payload ?? {},
      createdAt: occurredAt,
    },
    select: {
      id: true,
      socketId: true,
      eventType: true,
      eventData: true,
      createdAt: true,
    },
  });

  io.to(getDeviceRoomName(deviceId)).emit('socket:event', {
    ...storedEvent,
    deviceId,
    createdAt: storedEvent.createdAt.toISOString(),
  });
};
