import { getDeviceRoomName } from '@/integrations/socket-io/rooms.js';
import { io } from '@/integrations/socket-io/server.js';
import type { Prisma } from '@/generated/prisma/client.js';
import { prisma } from '@/db/prisma.js';
import type { TopicRoute } from '@/integrations/mqtt/helpers/defineRoute.js';
import type { DeviceEventsMQTTPayload } from '@/integrations/mqtt/types/mqtt-payload.types.js';

export const handleDeviceEvents: TopicRoute['handler'] = async (
  { topic, deviceId },
  payload,
) => {
  const data = payload as DeviceEventsMQTTPayload;
  await prisma.deviceEvent.create({
    data: {
      deviceId,
      eventType: data.eventType,
      eventData: data.eventData as Prisma.InputJsonValue,
      createdAt: new Date(data.occurredAt),
    },
  });

  io.to(getDeviceRoomName(deviceId)).emit('device:event', {
    deviceId,
    data,
  });

  console.log(`Processed device event: ${topic}`);
};
