import { getDeviceRoomName } from '@/integrations/socket-io/rooms.js';
import { io } from '@/integrations/socket-io/server.js';
import { prisma } from '@/db/prisma.js';
import type { TopicRoute } from '@/integrations/mqtt/helpers/defineRoute.js';
import type { SocketConfigsMQTTPayload } from '@/integrations/mqtt/types/mqtt-payload.types.js';

export const handleSocketConfigs: TopicRoute['handler'] = async (
  { topic, deviceId, socketId },
  payload,
) => {
  if (!socketId) {
    console.warn(`Received socket config for device "${deviceId}" without a socket ID.`);
    return;
  }

  const data = payload as SocketConfigsMQTTPayload;
  const socket = await prisma.socket.findUnique({
    where: { id: socketId },
    select: { deviceId: true },
  });

  if (!socket || socket.deviceId !== deviceId) {
    throw new Error(`Socket "${socketId}" does not belong to device "${deviceId}".`);
  }

  await prisma.socketConfiguration.update({
    where: { socketId },
    data,
  });

  io.to(getDeviceRoomName(deviceId)).emit('socket:configs', {
    deviceId,
    socketId,
    data,
  });

  console.log(`Processed socket configuration: ${topic}`);
};
