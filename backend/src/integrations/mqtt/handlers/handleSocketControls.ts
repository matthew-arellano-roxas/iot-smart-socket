import { getDeviceRoomName } from '@/integrations/socket-io/rooms.js';
import { redisClient } from '@/config/redis.js';
import { io } from '@/integrations/socket-io/server.js';
import { prisma } from '@/db/prisma.js';
import type { TopicRoute } from '@/integrations/mqtt/helpers/defineRoute.js';
import type { SocketControlMQTTPayload } from '@/integrations/mqtt/types/mqtt-payload.types.js';

interface SocketControlState {
  deviceId: string;
  name: string;
  isActive: boolean;
}

const SOCKET_CONTROL_CACHE_PREFIX = 'socket-control:v1:';
const SOCKET_CONTROL_CACHE_TTL_SECONDS = 300;

export const handleSocketControls: TopicRoute['handler'] = async (
  { topic, deviceId, socketId },
  payload,
) => {
  if (!socketId) {
    console.warn(`Received socket control for device "${deviceId}" without a socket ID.`);
    return;
  }

  const data = payload as SocketControlMQTTPayload;
  const cacheKey = `${SOCKET_CONTROL_CACHE_PREFIX}${socketId}`;
  const cachedState = await redisClient.get(cacheKey);
  let currentState: SocketControlState;

  if (cachedState === null) {
    const socket = await prisma.socket.findUnique({
      where: { id: socketId },
      select: { deviceId: true, name: true, isActive: true },
    });

    if (!socket || socket.deviceId !== deviceId) {
      throw new Error(`Socket "${socketId}" does not belong to device "${deviceId}".`);
    }

    currentState = socket;
  } else {
    const parsedState: unknown = JSON.parse(cachedState);
    if (!isSocketControlState(parsedState)) {
      throw new Error(`Invalid cached socket control state for "${socketId}".`);
    }
    if (parsedState.deviceId !== deviceId) {
      throw new Error(`Socket "${socketId}" does not belong to device "${deviceId}".`);
    }
    currentState = parsedState;
  }

  const changes: SocketControlMQTTPayload = {};
  if (data.name !== undefined && data.name !== currentState.name) {
    changes.name = data.name;
  }
  if (data.isActive !== undefined && data.isActive !== currentState.isActive) {
    changes.isActive = data.isActive;
  }

  if (Object.keys(changes).length > 0) {
    await prisma.socket.update({
      where: { id: socketId, deviceId },
      data: changes,
    });
  }

  const nextState = { ...currentState, ...changes };
  await redisClient.set(
    cacheKey,
    JSON.stringify(nextState),
    'EX',
    SOCKET_CONTROL_CACHE_TTL_SECONDS,
  );

  if (Object.keys(changes).length > 0) {
    io.to(getDeviceRoomName(deviceId)).emit('socket:control', {
      deviceId,
      socketId,
      data: changes,
    });
  }

  console.log(`Processed socket control: ${topic}`);
};

const isSocketControlState = (value: unknown): value is SocketControlState =>
  typeof value === 'object' &&
  value !== null &&
  'deviceId' in value &&
  typeof value.deviceId === 'string' &&
  'name' in value &&
  typeof value.name === 'string' &&
  'isActive' in value &&
  typeof value.isActive === 'boolean';
