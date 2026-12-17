import { getDeviceRoomName } from '@/api/helpers/getDeviceRoomName.js';
import { io } from '@/configs/socket.js';
import type { Prisma } from '@/generated/prisma/client.js';
import { prisma } from '@/lib/prisma.js';
import type { TopicRoute } from '@/mqtt/helpers/defineRoute.js';
import type { DeviceEventsMQTTPayload } from '@/mqtt/types/mqtt-payload.types.js';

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
