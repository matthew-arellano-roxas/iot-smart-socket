import { redisClient } from '@/configs/redis.js';
import { prisma } from '@/lib/prisma.js';
import { ApiError } from '@/utils/ApiError.js';
import type { Socket as SocketEntity } from '@/generated/prisma/client.js';

const OWNERSHIP_CACHE_TTL_SECONDS = 60 * 60; // 1 hour
const AUTHORIZED_CACHE_VALUE = 'AUTHORIZED';

export const getDeviceOwnershipCacheKey = (userId: string, deviceId: string) =>
  `user:${userId}:device:${deviceId}`;

const getSocketOwnershipCacheKey = (userId: string, socketId: string) =>
  `user:${userId}:socket:${socketId}`;

const getSocketConfigurationOwnershipCacheKey = (userId: string, configurationId: string) =>
  `user:${userId}:socket-configuration:${configurationId}`;

const getDeviceOwnershipCacheIndexKey = (userId: string, deviceId: string) =>
  `${getDeviceOwnershipCacheKey(userId, deviceId)}:resources`;

const cacheAuthorizedResource = async (
  userId: string,
  deviceId: string,
  resourceCacheKey: string,
): Promise<void> => {
  const results = await redisClient
    .multi()
    .set(
      getDeviceOwnershipCacheKey(userId, deviceId),
      AUTHORIZED_CACHE_VALUE,
      'EX',
      OWNERSHIP_CACHE_TTL_SECONDS,
    )
    .set(resourceCacheKey, AUTHORIZED_CACHE_VALUE, 'EX', OWNERSHIP_CACHE_TTL_SECONDS)
    .sadd(getDeviceOwnershipCacheIndexKey(userId, deviceId), resourceCacheKey)
    .expire(getDeviceOwnershipCacheIndexKey(userId, deviceId), OWNERSHIP_CACHE_TTL_SECONDS)
    .exec();

  if (!results) {
    throw new Error('Could not cache resource ownership.');
  }

  const commandError = results.find(([error]) => error !== null)?.[0];
  if (commandError) {
    throw commandError;
  }
};

export const verifyDeviceOwnership = async (userId: string, deviceId: string): Promise<void> => {
  const cacheKey = getDeviceOwnershipCacheKey(userId, deviceId);
  const cachedStatus = await redisClient.get(cacheKey);

  if (cachedStatus === AUTHORIZED_CACHE_VALUE) {
    return;
  }

  const deviceUser = await prisma.userDevice.findUnique({
    where: {
      userId_deviceId: { userId, deviceId },
    },
    select: { userId: true },
  });

  if (!deviceUser) {
    throw ApiError.forbidden('You do not own this device');
  }

  await redisClient.set(cacheKey, AUTHORIZED_CACHE_VALUE, 'EX', OWNERSHIP_CACHE_TTL_SECONDS);
};

/**
 * Retrieves a socket only when it belongs to a device paired with the user.
 * @param userId The user requesting the socket.
 * @param socketId The socket to retrieve.
 * @returns The authorized socket entity.
 * @throws ApiError with FORBIDDEN when the socket is missing or not accessible.
 */
export const getOwnedSocket = async (
  userId: string,
  socketId: string,
): Promise<SocketEntity> => {
  const socket = await prisma.socket.findFirst({
    where: {
      id: socketId,
      device: { deviceUsers: { some: { userId } } },
    },
  });

  if (!socket) {
    throw ApiError.forbidden('You do not have access to this socket');
  }

  await cacheAuthorizedResource(
    userId,
    socket.deviceId,
    getSocketOwnershipCacheKey(userId, socketId),
  );
  return socket;
};

export const verifySocketOwnership = async (userId: string, socketId: string): Promise<void> => {
  const cacheKey = getSocketOwnershipCacheKey(userId, socketId);
  if (await redisClient.get(cacheKey)) {
    return;
  }

  await getOwnedSocket(userId, socketId);
};

export const verifySocketConfigurationOwnership = async (
  userId: string,
  configurationId: string,
): Promise<void> => {
  const cacheKey = getSocketConfigurationOwnershipCacheKey(userId, configurationId);
  if (await redisClient.get(cacheKey)) {
    return;
  }

  const configuration = await prisma.socketConfiguration.findFirst({
    where: {
      id: configurationId,
      socket: { device: { deviceUsers: { some: { userId } } } },
    },
    select: { socket: { select: { deviceId: true } } },
  });

  if (!configuration) {
    throw ApiError.forbidden('You do not have access to this socket configuration');
  }

  await cacheAuthorizedResource(userId, configuration.socket.deviceId, cacheKey);
};

export const invalidateDeviceOwnershipCache = async (
  userId: string,
  deviceId: string,
): Promise<void> => {
  const indexKey = getDeviceOwnershipCacheIndexKey(userId, deviceId);
  const resourceCacheKeys = await redisClient.smembers(indexKey);

  await redisClient.del(
    getDeviceOwnershipCacheKey(userId, deviceId),
    indexKey,
    ...resourceCacheKeys,
  );
};
