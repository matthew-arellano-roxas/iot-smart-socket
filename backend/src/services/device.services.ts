import type { UpdateDeviceInput, DeviceItem, DeviceSummary } from '@/types/device.types.js';
import { prisma } from '@/lib/prisma.js';
import type { Device as DeviceEntity } from '@/generated/prisma/client.js';
import { ApiError } from '@/utils/ApiError.js';
import { invalidateCachedDeviceInfo } from '@/lib/device-info-cache.js';

/**
 * Checks whether a user is paired with a device.
 *
 * @param deviceId The device to check.
 * @param userId The account to check.
 * @returns Whether the account has a pairing for the device.
 */
export const hasDeviceAccess = async (deviceId: string, userId: string): Promise<boolean> => {
  const deviceUser = await prisma.userDevice.findUnique({
    where: {
      userId_deviceId: { userId, deviceId },
    },
  });

  return !!deviceUser;
};

/**
 * Retrieves a device only when the requesting user is paired with it.
 *
 * @param deviceId The device to retrieve.
 * @param userId The account requesting access.
 * @returns The device, or null when the user has no pairing or the device is missing.
 */
export const getDeviceById = async (
  deviceId: string,
  userId: string,
): Promise<DeviceEntity | null> => {
  if (!(await hasDeviceAccess(deviceId, userId))) return null;

  const device = await prisma.device.findUnique({
    where: { id: deviceId },
  });
  if (!device) return null;

  return device as DeviceEntity;
};

/**
 * Updates a device after checking the user's pairing.
 *
 * @param userId The account requesting the update.
 * @param deviceInput Device fields and the target device ID.
 * @returns The updated device.
 * @throws If the account is not paired with the target device.
 */
export const updateDeviceById = async (
  userId: string,
  deviceInput: UpdateDeviceInput,
): Promise<DeviceEntity | null> => {
  const { status, name, isOnline, isSwitchedOn, deviceId } = deviceInput;
  if (!(await hasDeviceAccess(deviceId, userId))) {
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
  await invalidateCachedDeviceInfo(deviceInput.deviceId);

  return device as DeviceEntity;
};

/**
 * Lists devices paired with a user.
 *
 * @param userId The account whose paired devices are listed.
 * @returns Device summaries with pairing timestamps.
 */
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

/**
 * Counts a user's paired devices, online devices, and active sockets.
 *
 * @param userId The account whose paired devices are summarized.
 * @returns Counts for devices paired with the account and their active sockets.
 */
export const getDeviceSummaryByUserId = async (userId: string): Promise<DeviceSummary> => {
  const pairings = await prisma.userDevice.findMany({
    where: { userId },
    select: {
      device: {
        select: {
          isOnline: true,
          sockets: {
            where: { isActive: true },
            select: { id: true },
          },
        },
      },
    },
  });

  return pairings.reduce<DeviceSummary>(
    (summary, { device }) => ({
      totalDevices: summary.totalDevices + 1,
      onlineDevices: summary.onlineDevices + (device.isOnline ? 1 : 0),
      activeSockets: summary.activeSockets + device.sockets.length,
    }),
    { totalDevices: 0, onlineDevices: 0, activeSockets: 0 },
  );
};
