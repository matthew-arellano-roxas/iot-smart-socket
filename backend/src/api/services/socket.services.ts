import { prisma } from '@/lib/prisma.js';
import { verifyDeviceOwnership } from './device-ownership.service.js';
import { Socket as SocketEntity } from '@/generated/prisma/client.js';
import { UpdateSocketInput } from '@/api/schemas/socket.schema.js';
import { publishMqttMessage } from '@/configs/mqtt.js';
import { UpdateSocketResponse } from '@/api/types/socket.types.js';

export const getById = async (
  userId: string,
  deviceId: string,
  socketId: string,
): Promise<SocketEntity> => {
  await verifyDeviceOwnership(userId, deviceId);
  return prisma.socket.findUniqueOrThrow({
    where: { id: socketId },
  });
};

export const update = async (
  userId: string,
  deviceId: string,
  socketId: string,
  input: UpdateSocketInput,
) => {
  const socket = await getById(userId, deviceId, socketId);

  publishMqttMessage(`/cmd/devices/${socket.deviceId}/sockets/${socketId}/controls`, input);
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
  const result: UpdateSocketResponse[] = [];
  const sockets = await getDeviceSockets(userId, deviceId);
  sockets.forEach((socket) => {
    const payload = {
      name: socket.name,
      isActive: false,
    };
    publishMqttMessage(`/cmd/devices/${socket.deviceId}/sockets/${socket.id}/controls`, payload);
    result.push({ id: socket.id, ...payload });
  });
  return result;
};
