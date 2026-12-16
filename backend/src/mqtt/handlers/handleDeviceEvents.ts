import { getDeviceRoomName, io } from '@/configs/socket.js';
import { prisma } from '@/lib/prisma.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';

/**
 * Stores a device event and forwards the persisted event to paired clients.
 *
 * @param message The device ID and validated MQTT event payload.
 * @returns Resolves after the event is stored and emitted.
 * @throws If the timestamp is invalid or the database write fails.
 */
export const handleDeviceEvents: MqttTopicCallbacks['events'] = async (message) => {
  const { deviceId, payload } = message;
  const occurredAt = new Date(payload.occurredAt);

  if (Number.isNaN(occurredAt.getTime())) {
    throw new Error(`Invalid occurrence timestamp for device "${deviceId}".`);
  }

  const storedEvent = await prisma.deviceEvent.create({
    data: {
      deviceId,
      eventType: payload.event,
      eventData: payload.payload ?? {},
      createdAt: occurredAt,
    },
    select: {
      id: true,
      deviceId: true,
      eventType: true,
      eventData: true,
      createdAt: true,
    },
  });

  io.to(getDeviceRoomName(deviceId)).emit('device:event', {
    ...storedEvent,
    createdAt: storedEvent.createdAt.toISOString(),
  });
};