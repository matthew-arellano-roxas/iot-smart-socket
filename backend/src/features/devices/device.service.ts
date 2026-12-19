import type { DeviceSummary } from '@/features/devices/device.types.js';
import { prisma } from '@/db/prisma.js';
import type { Device as DeviceEntity } from '@/generated/prisma/client.js';
import { invalidateCachedDeviceInfo } from '@/features/devices/device-info-cache.js';
import { verifyDeviceOwnership } from '@/features/devices/device-ownership.service.js';

export const getById = async (deviceId: string, userId: string): Promise<DeviceEntity> => {
  const usersDevice = await prisma.userDevice.findUniqueOrThrow({
    where: {
      userId_deviceId: { userId, deviceId },
    },
    include: { device: true },
  });

  return usersDevice.device as DeviceEntity;
};

// Can Only Change Name
export const updateById = async (
  userId: string,
  deviceId: string,
  name: string,
): Promise<DeviceEntity> => {
  await verifyDeviceOwnership(userId, deviceId);
  const device = await prisma.device.update({
    where: { id: deviceId },
    data: { name },
  });
  await invalidateCachedDeviceInfo(deviceId);

  return device as DeviceEntity;
};

export const getList = async (userId: string): Promise<DeviceEntity[]> => {
  const usersDevices = await prisma.userDevice.findMany({
    where: { userId },
    include: {
      device: true,
    },
  });

  return usersDevices.map((item) => item.device);
};

export const getUsersDeviceSummary = async (userId: string): Promise<DeviceSummary> => {
  const pairings = await prisma.userDevice.findMany({
    where: { userId },
    select: {
      device: {
        select: {
          isOnline: true,
          _count: {
            select: {
              sockets: { where: { isActive: true } },
            },
          },
        },
      },
    },
  });

  return pairings.reduce<DeviceSummary>(
    (summary, { device }) => ({
      totalDevices: summary.totalDevices + 1,
      onlineDevices: summary.onlineDevices + (device.isOnline ? 1 : 0),
      activeSockets: summary.activeSockets + device._count.sockets,
    }),
    { totalDevices: 0, onlineDevices: 0, activeSockets: 0 },
  );
};
