import { prisma } from '@/db/prisma.js';
import { ApiError } from '@/shared/errors/ApiError.js';
import { verifyDeviceOwnership } from '@/features/devices/device-ownership.service.js';

export const getDeviceEvents = async (userId: string, deviceId: string, limit: number) => {
  await verifyDeviceOwnership(userId, deviceId);

  return prisma.deviceEvent.findMany({
    where: { deviceId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit,
  });
};

export const getSocketEvents = async (
  userId: string,
  deviceId: string,
  socketId: string,
  limit: number,
) => {
  await verifyDeviceOwnership(userId, deviceId);

  const socket = await prisma.socket.findFirst({
    where: { id: socketId, deviceId },
    select: { id: true },
  });
  if (!socket) {
    throw ApiError.notFound('Socket not found for this device.');
  }

  return prisma.socketEvent.findMany({
    where: { socketId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit,
  });
};
