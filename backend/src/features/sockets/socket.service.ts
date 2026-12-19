import { prisma } from '@/db/prisma.js';
import { verifyDeviceOwnership } from '@/features/devices/device-ownership.service.js';
import { ApiError } from '@/shared/errors/ApiError.js';
import type { Socket as SocketEntity } from '@/generated/prisma/client.js';
import type { UpdateSocketInput } from '@/features/sockets/socket.types.js';
import { publishMqttMessage } from '@/integrations/mqtt/helpers/publishMqttMessage.js';
import type { UpdateSocketResponse } from '@/features/sockets/socket.types.js';

export const getById = async (
  userId: string,
  deviceId: string,
  socketId: string,
): Promise<SocketEntity> => {
  await verifyDeviceOwnership(userId, deviceId);
  const socket = await prisma.socket.findFirst({
    where: { id: socketId, deviceId },
  });
  if (!socket) {
    throw ApiError.notFound('Socket not found for this device.');
  }
  return socket;
};

export const update = async (
  userId: string,
  deviceId: string,
  socketId: string,
  input: UpdateSocketInput,
) => {
  const socket = await getById(userId, deviceId, socketId);

  await publishMqttMessage(`/cmd/devices/${socket.deviceId}/sockets/${socketId}/controls`, input);
  return { id: socketId, ...input };
};

export const getDeviceSockets = async (
  userId: string,
  deviceId: string,
): Promise<SocketEntity[]> => {
  await verifyDeviceOwnership(userId, deviceId);
  return prisma.socket.findMany({
    where: { deviceId },
  });
};

export const turnOffAllSockets = async (
  userId: string,
  deviceId: string,
): Promise<UpdateSocketResponse[]> => {
  const sockets = await getDeviceSockets(userId, deviceId);
  return Promise.all(
    sockets.map(async (socket) => {
      const payload = {
        name: socket.name,
        isActive: false,
      };
      await publishMqttMessage(
        `/cmd/devices/${socket.deviceId}/sockets/${socket.id}/controls`,
        payload,
      );
      return { id: socket.id, ...payload };
    }),
  );
};
