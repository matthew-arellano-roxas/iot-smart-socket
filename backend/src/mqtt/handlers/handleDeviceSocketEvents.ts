import { getDeviceRoomName } from '@/api/helpers/getDeviceRoomName.js';
import { io } from '@/configs/socket.js';
import type { Prisma } from '@/generated/prisma/client.js';
import { prisma } from '@/lib/prisma.js';
import type { TopicRoute } from '@/mqtt/helpers/defineRoute.js';
import type { SocketEventsMQTTPayload } from '@/mqtt/types/mqtt-payload.types.js';

export const handleDeviceSocketEvents: TopicRoute['handler'] = async (
  { topic, deviceId, socketId },
  payload,
) => {
  if (!socketId) {
    console.warn(`Received socket event for device "${deviceId}" without a socket ID.`);
    return;
  }

  const socket = await prisma.socket.findUnique({
    where: { id: socketId },
    select: { deviceId: true },
  });

  if (!socket || socket.deviceId !== deviceId) {
    throw new Error(`Socket "${socketId}" does not belong to device "${deviceId}".`);
  }

  const data = payload as SocketEventsMQTTPayload;
  await prisma.socketEvent.create({
    data: {
      socketId,
      eventType: data.eventType,
      eventData: data.eventData as Prisma.InputJsonValue,
      createdAt: new Date(data.occurredAt),
    },
  });

  io.to(getDeviceRoomName(deviceId)).emit('socket:event', {
    deviceId,
    socketId,
    data,
  });

  console.log(`Processed socket event: ${topic}`);
};