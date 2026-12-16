import { getDeviceRoomName, io } from '@/configs/socket.js';
import { getCachedDeviceInfo, cacheDeviceInfo } from '@/lib/device-info-cache.js';
import { prisma } from '@/lib/prisma.js';
import type { DeviceInfoMQTTPayload } from '@/types/mqtt.payload.types.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';

const pendingUpdates = new Map<string, Promise<void>>();

const updateDeviceState = async (
  deviceId: string,
  payload: DeviceInfoMQTTPayload,
): Promise<void> => {
  let state = await getCachedDeviceInfo(deviceId);
  if (!state) {
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      select: { status: true, isOnline: true, isFireDetected: true },
    });

    if (!device) {
      throw new Error(`Cannot process info for unknown device "${deviceId}".`);
    }

    state = {
      status: device.status,
      isOnline: device.isOnline,
      isFireDetected: device.isFireDetected,
    };
    await cacheDeviceInfo(deviceId, state);
  }

  const nextState = {
    status: payload.status,
    isOnline: payload.connection === 'online',
    isFireDetected: payload.isFireDetected,
  };
  const changes: Partial<typeof nextState> = {};

  if (state.status !== nextState.status) changes.status = nextState.status;
  if (state.isOnline !== nextState.isOnline) changes.isOnline = nextState.isOnline;
  if (state.isFireDetected !== nextState.isFireDetected) {
    changes.isFireDetected = nextState.isFireDetected;
  }
  if (Object.keys(changes).length === 0) return;

  await prisma.device.update({
    where: { id: deviceId },
    data: changes,
  });
  await cacheDeviceInfo(deviceId, nextState);
};

/**
 * Emits uptime and synchronizes changed device status fields from MQTT.
 *
 * @param message The device ID and validated info payload.
 * @returns Resolves after state synchronization; unchanged fields are not written.
 * @throws If the device is missing or the database read/update fails.
 */
export const handleDeviceInfo: MqttTopicCallbacks['info'] = async (message) => {
  const { deviceId, payload } = message;
  io.to(getDeviceRoomName(deviceId)).emit('device:uptime', {
    deviceId,
    uptimeMins: payload.uptimeMins,
  });

  const previousUpdate = pendingUpdates.get(deviceId);
  const update = (previousUpdate ?? Promise.resolve())
    .catch(() => undefined)
    .then(() => updateDeviceState(deviceId, payload));
  pendingUpdates.set(deviceId, update);

  try {
    await update;
  } finally {
    if (pendingUpdates.get(deviceId) === update) {
      pendingUpdates.delete(deviceId);
    }
  }
};
