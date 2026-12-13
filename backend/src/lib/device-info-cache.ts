import { redisClient } from '@/configs/redis.js';

const DEVICE_INFO_CACHE_PREFIX = 'device-info:v2:';
const DEVICE_INFO_CACHE_TTL_SECONDS = 300;

/** Persisted device fields used to detect MQTT info changes. */
export interface DeviceInfoState {
  status: string;
  isOnline: boolean;
  isFireDetected: boolean;
}

const getCacheKey = (deviceId: string): string => `${DEVICE_INFO_CACHE_PREFIX}${deviceId}`;

const isDeviceInfoState = (value: unknown): value is DeviceInfoState =>
  typeof value === 'object' &&
  value !== null &&
  'status' in value &&
  typeof value.status === 'string' &&
  'isOnline' in value &&
  typeof value.isOnline === 'boolean' &&
  'isFireDetected' in value &&
  typeof value.isFireDetected === 'boolean';

/**
 * Gets the cached state for a device.
 *
 * @param deviceId The device whose state is requested.
 * @returns The cached state, or undefined when it is not cached.
 * @throws If Redis cannot be queried or the cached value is invalid.
 */
export const getCachedDeviceInfo = async (
  deviceId: string,
): Promise<DeviceInfoState | undefined> => {
  const cachedState = await redisClient.get(getCacheKey(deviceId));
  if (cachedState === null) return undefined;

  const parsedState: unknown = JSON.parse(cachedState);
  if (!isDeviceInfoState(parsedState)) {
    throw new Error(`Invalid cached device info state for "${deviceId}".`);
  }

  return parsedState;
};

/**
 * Caches the current persisted state for a device in Redis.
 *
 * @param deviceId The device whose state is cached.
 * @param state The persisted status and online state.
 * @throws If Redis cannot store the cache entry.
 */
export const cacheDeviceInfo = async (
  deviceId: string,
  state: DeviceInfoState,
): Promise<void> => {
  await redisClient.set(
    getCacheKey(deviceId),
    JSON.stringify(state),
    'EX',
    DEVICE_INFO_CACHE_TTL_SECONDS,
  );
};

/**
 * Removes a device from the cache after another code path updates its state.
 *
 * @param deviceId The device whose cached state is invalidated.
 * @throws If Redis cannot remove the cache entry.
 */
export const invalidateCachedDeviceInfo = async (deviceId: string): Promise<void> => {
  await redisClient.del(getCacheKey(deviceId));
};
