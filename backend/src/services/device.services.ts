import type { UpdateDeviceInput, DeviceItem } from '@/types/device.types.js';
import { prisma } from '@/lib/prisma.js';
import type { Device as DeviceEntity } from '@/generated/prisma/client.js';
import { ApiError } from '@/utils/ApiError.js';
import { redisClient } from '@/configs/redis.js';

// Pairing Device
export const pairDevice = async (userId: string, pairCode: string) => {
  const deviceId = await redisClient.get(pairCode);

  if (!deviceId) {
    throw ApiError.notFound('Invalid or expired pairing code.');
  }

  const usersDevice = await prisma.userDevice.create({
    data: {
      userId,
      deviceId,
    },
  });

  await redisClient.del(pairCode);

  return usersDevice;
};

export const unpairDevice = async (userId: string, deviceId: string) => {
  return prisma.userDevice.delete({
    where: {
      userId_deviceId: {
        userId,
        deviceId,
      },
    },
  });
};

// Device Ownership
export const hasDeviceAccess = async (deviceId: string, userId: string): Promise<boolean> => {
  const deviceUser = await prisma.userDevice.findFirst({
    where: {
      userId,
      id: deviceId,
    },
  });

  return !!deviceUser;
};

// Note: didnt added mqtt operation yet, this is just for database operations. The mqtt operations will be added in the future.
export const getDeviceById = async (
  deviceId: string,
  userId: string,
): Promise<DeviceEntity | null> => {
  if (!hasDeviceAccess(deviceId, userId)) return null;
  const device = await prisma.device.findUnique({
    where: { id: deviceId },
  });
  if (!device) return null;

  return device as DeviceEntity;
};
// Note: Add error handling if this update fails meaningfully, e.g., if the device does not exist or if the user does not have access.
export const updateDeviceById = async (
  userId: string,
  deviceInput: UpdateDeviceInput,
): Promise<DeviceEntity | null> => {
  const { status, name, isOnline, isSwitchedOn, deviceId } = deviceInput;
  if (await hasDeviceAccess(deviceId, userId)) {
    throw ApiError.forbidden('You do not have access to update this device.');
  }

  const device = await prisma.device.update({
    where: { id: deviceInput.deviceId },
    data: {
      status,
      name,
      isOnline,
      isSwitchedOn,
    },
  });

  return device as DeviceEntity;
};

export const getDevicesByUserId = async (userId: string): Promise<DeviceItem[]> => {
  const devices = await prisma.userDevice.findMany({
    where: { userId },
    include: {
      device: {
        select: {
          id: true,
          name: true,
          status: true,
          isOnline: true,
          isSwitchedOn: true,
        },
      },
    },
  });

  return devices.map((deviceUser) => ({
    id: deviceUser.id,
    deviceId: deviceUser.device.id,
    name: deviceUser.device.name,
    status: deviceUser.device.status,
    isOnline: deviceUser.device.isOnline,
    isSwitchedOn: deviceUser.device.isSwitchedOn,
    pairedAt: deviceUser.pairedAt,
  })) as DeviceItem[];
};
