import type { DeviceInfoMQTTPayload } from '@/integrations/mqtt/types/mqtt-payload.types.js';
import type { TopicRoute } from '@/integrations/mqtt/helpers/defineRoute.js';
import { redisClient } from '@/config/redis.js';
import { io } from '@/integrations/socket-io/server.js';
import { prisma } from '@/db/prisma.js';
import { getDeviceRoomName } from '@/integrations/socket-io/rooms.js';

interface DeviceInfoState {
  isOnline: boolean;
  isFireDetected: boolean;
  isPresenceDetected: boolean;
  status: string;
}

const DEVICE_INFO_CACHE_PREFIX = 'device-info:v3:';
const DEVICE_INFO_CACHE_TTL_SECONDS = 300;

export const handleDeviceInfo: TopicRoute['handler'] = async (
  { topic, deviceId },
  payload,
): Promise<void> => {
  const data = payload as DeviceInfoMQTTPayload;
  const nextState = toDeviceInfoState(data);
  const cacheKey = `${DEVICE_INFO_CACHE_PREFIX}${deviceId}`;
  const cachedState = await redisClient.get(cacheKey);
  let currentState: DeviceInfoState;

  if (cachedState !== null) {
    const parsedState: unknown = JSON.parse(cachedState);
    if (!isDeviceInfoState(parsedState)) {
      throw new Error(`Invalid cached device info state for "${deviceId}".`);
    }
    currentState = parsedState;
  } else {
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      select: {
        isOnline: true,
        isFireDetected: true,
        isPresenceDetected: true,
        status: true,
      },
    });

    if (!device) {
      throw new Error(`Cannot process info for unknown device "${deviceId}".`);
    }
    currentState = device;
  }

  const changes: Partial<DeviceInfoState> = {};
  if (currentState.isOnline !== nextState.isOnline) changes.isOnline = nextState.isOnline;
  if (currentState.isFireDetected !== nextState.isFireDetected) {
    changes.isFireDetected = nextState.isFireDetected;
  }
  if (currentState.isPresenceDetected !== nextState.isPresenceDetected) {
    changes.isPresenceDetected = nextState.isPresenceDetected;
  }
  if (currentState.status !== nextState.status) changes.status = nextState.status;

  if (Object.keys(changes).length > 0) {
    await prisma.device.update({
      where: { id: deviceId },
      data: changes,
    });
  }

  await redisClient.set(cacheKey, JSON.stringify(nextState), 'EX', DEVICE_INFO_CACHE_TTL_SECONDS);

  io.to(getDeviceRoomName(deviceId)).emit('device:info', {
    deviceId,
    data,
  });

  console.log(`Topic: ${topic}, Device ID: ${deviceId}`);
};

const isDeviceInfoState = (value: unknown): value is DeviceInfoState =>
  typeof value === 'object' &&
  value !== null &&
  'isOnline' in value &&
  typeof value.isOnline === 'boolean' &&
  'isFireDetected' in value &&
  typeof value.isFireDetected === 'boolean' &&
  'isPresenceDetected' in value &&
  typeof value.isPresenceDetected === 'boolean' &&
  'status' in value &&
  typeof value.status === 'string';

const toDeviceInfoState = (data: DeviceInfoMQTTPayload): DeviceInfoState => ({
  isOnline: data.isOnline,
  isFireDetected: data.isFireDetected,
  isPresenceDetected: data.isPresenceDetected,
  status: data.status,
});
