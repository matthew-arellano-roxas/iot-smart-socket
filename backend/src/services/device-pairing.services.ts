import { prisma } from '@/lib/prisma.js';
import { ApiError } from '@/utils/ApiError.js';
import { redisClient } from '@/configs/redis.js';
import { getDeviceRoomName, getUserDeviceRoomName, io } from '@/configs/socket.js';
import { generateCode } from '@/utils/generateCode.js';

const DEVICE_PAIR_CODE_TTL_SECONDS = 10 * 60;
const PAIR_CODE_GENERATION_ATTEMPTS = 5;
const PAIR_CODE_KEY_PREFIX = 'device-pairing:code:';
const ACTIVE_PAIR_CODE_KEY_PREFIX = 'device-pairing:active:';

/**
 * Issues a short-lived pairing code for a registered device.
 *
 * @param macAddress The registered device's normalized MAC address.
 * @returns The device ID, pairing code, and expiry duration.
 * @throws If the device is not registered or Redis cannot issue a code.
 */
export const issueDevicePairingCode = async (macAddress: string) => {
  const device = await prisma.device.findUnique({
    where: { macAddress },
    select: { id: true },
  });
  if (!device) {
    throw ApiError.notFound('Device is not registered.');
  }

  for (let attempt = 0; attempt < PAIR_CODE_GENERATION_ATTEMPTS; attempt += 1) {
    const pairCode = generateCode();
    const result = await redisClient.set(
      `${PAIR_CODE_KEY_PREFIX}${pairCode}`,
      device.id,
      'EX',
      DEVICE_PAIR_CODE_TTL_SECONDS,
      'NX',
    );
    if (result !== 'OK') continue;

    await redisClient.eval(
      `
        local previousCode = redis.call("GET", KEYS[1])
        redis.call("SET", KEYS[1], ARGV[1], "EX", ARGV[2])
        if previousCode then
          redis.call("DEL", ARGV[3] .. previousCode)
        end
      `,
      1,
      `${ACTIVE_PAIR_CODE_KEY_PREFIX}${device.id}`,
      pairCode,
      DEVICE_PAIR_CODE_TTL_SECONDS,
      PAIR_CODE_KEY_PREFIX,
    );

    return {
      deviceId: device.id,
      pairCode,
      expiresInSeconds: DEVICE_PAIR_CODE_TTL_SECONDS,
    };
  }

  throw ApiError.internal('Could not generate a unique device pairing code.');
};

/**
 * Pairs a signed-in user with the device identified by a valid pairing code.
 *
 * @param userId The account redeeming the code.
 * @param pairCode The one-time pairing code.
 * @returns The created user-device relationship.
 * @throws If the code is invalid, expired, or already used.
 */
export const pairDevice = async (userId: string, pairCode: string) => {
  const pairCodeKey = `${PAIR_CODE_KEY_PREFIX}${pairCode}`;
  const consumedDeviceId = await redisClient.eval(
    `
      local deviceId = redis.call("GET", KEYS[1])
      if not deviceId then return false end
      local activeKey = ARGV[2] .. deviceId
      if redis.call("GET", activeKey) ~= ARGV[1] then return false end
      redis.call("DEL", activeKey, KEYS[1])
      return deviceId
    `,
    1,
    pairCodeKey,
    pairCode,
    ACTIVE_PAIR_CODE_KEY_PREFIX,
  );
  if (typeof consumedDeviceId !== 'string') {
    throw ApiError.notFound('Invalid or expired pairing code.');
  }

  return prisma.userDevice.create({
    data: {
      userId,
      deviceId: consumedDeviceId,
    },
  });
};

/**
 * Removes a user's device pairing and evicts their connected sockets from its room.
 *
 * @param userId The account being unpaired.
 * @param deviceId The device to unpair.
 * @returns The deleted user-device relationship.
 */
export const unpairDevice = async (userId: string, deviceId: string) => {
  const userDevice = await prisma.userDevice.delete({
    where: {
      userId_deviceId: {
        userId,
        deviceId,
      },
    },
  });

  const userDeviceRoom = getUserDeviceRoomName(userId, deviceId);
  await io.in(userDeviceRoom).socketsLeave(getDeviceRoomName(deviceId));
  await io.in(userDeviceRoom).socketsLeave(userDeviceRoom);

  return userDevice;
};
