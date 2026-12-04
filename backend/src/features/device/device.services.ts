import type { UpdateDeviceInput } from './device.types.js';
import { prisma } from '@/lib/prisma.js';
import type {
  Device as DeviceEntity,
  DeviceUser as DeviceUserEntity,
} from '@/generated/prisma/client.js';
import { ApiError } from '@/errors/ApiError.js';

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
  deviceInput: UpdateDeviceInput,
): Promise<DeviceEntity | null> => {
  const { status, name, isOnline, isSwitchedOn, deviceId, userId } = deviceInput;
  if (await hasDeviceAccess(deviceId, userId)) {
    throw new ApiError(403, 'Forbidden: You do not have access to update this device.');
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

export const unpairDevice = async (deviceId: string, userId: string): Promise<void> => {
  if (!(await hasDeviceAccess(deviceId, userId))) {
    throw new ApiError(403, 'Forbidden: You do not have access to unpair this device.');
  }

  await prisma.device.delete({
    where: { id: deviceId, userId },
  });
};

export const getDevicesByUserId = async (userId: string): Promise<DeviceUserEntity[]> => {
  const devices = await prisma.deviceUser.findMany({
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
  return devices as DeviceUserEntity[];
};

// Device Ownership
export const hasDeviceAccess = async (deviceId: string, userId: string): Promise<boolean> => {
  const deviceUser = await prisma.device.findFirst({
    where: {
      userId,
      id: deviceId,
    },
  });

  return !!deviceUser;
};
