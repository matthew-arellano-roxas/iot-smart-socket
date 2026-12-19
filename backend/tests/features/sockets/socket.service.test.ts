import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, verifyOwnershipMock, publishMock } = vi.hoisted(() => ({
  prismaMock: {
    socket: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
  },
  verifyOwnershipMock: vi.fn(),
  publishMock: vi.fn(),
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/features/devices/device-ownership.service.js', () => ({
  verifyDeviceOwnership: verifyOwnershipMock,
}));
vi.mock('@/integrations/mqtt/helpers/publishMqttMessage.js', () => ({ publishMqttMessage: publishMock }));

import {
  getById,
  getDeviceSockets,
  turnOffAllSockets,
  update,
} from '../../../src/features/sockets/socket.service.js';

describe('socket services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('verifies device ownership before retrieving a socket', async () => {
    const socket = { id: 'socket-1', deviceId: 'device-1' };
    prismaMock.socket.findFirst.mockResolvedValue(socket);

    await expect(getById('user-1', 'device-1', 'socket-1')).resolves.toBe(socket);

    expect(verifyOwnershipMock).toHaveBeenCalledWith('user-1', 'device-1');
    expect(prismaMock.socket.findFirst).toHaveBeenCalledWith({
      where: { id: 'socket-1', deviceId: 'device-1' },
    });
  });

  it('does not return a socket from a different device', async () => {
    prismaMock.socket.findFirst.mockResolvedValue(null);

    await expect(getById('user-1', 'device-1', 'socket-2')).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(prismaMock.socket.findFirst).toHaveBeenCalledWith({
      where: { id: 'socket-2', deviceId: 'device-1' },
    });
  });

  it('returns all sockets for an owned device', async () => {
    const sockets = [{ id: 'socket-1' }, { id: 'socket-2' }];
    prismaMock.socket.findMany.mockResolvedValue(sockets);

    await expect(getDeviceSockets('user-1', 'device-1')).resolves.toBe(sockets);

    expect(prismaMock.socket.findMany).toHaveBeenCalledWith({
      where: { deviceId: 'device-1' },
    });
  });

  it('publishes the requested socket controls and returns them', async () => {
    prismaMock.socket.findFirst.mockResolvedValue({
      id: 'socket-1',
      deviceId: 'device-1',
    });
    const controls = { name: 'Desk', isActive: true };

    await expect(update('user-1', 'device-1', 'socket-1', controls)).resolves.toEqual({
      id: 'socket-1',
      ...controls,
    });

    expect(publishMock).toHaveBeenCalledWith(
      '/cmd/devices/device-1/sockets/socket-1/controls',
      controls,
    );
  });

  it('propagates MQTT publication failures instead of returning success', async () => {
    const failure = new Error('MQTT unavailable');
    prismaMock.socket.findFirst.mockResolvedValue({
      id: 'socket-1',
      deviceId: 'device-1',
    });
    publishMock.mockRejectedValueOnce(failure);

    await expect(update('user-1', 'device-1', 'socket-1', { isActive: true })).rejects.toBe(
      failure,
    );
  });

  it('publishes an off command for every socket on the device', async () => {
    prismaMock.socket.findMany.mockResolvedValue([
      { id: 'socket-1', name: 'Desk', deviceId: 'device-1' },
      { id: 'socket-2', name: 'Lamp', deviceId: 'device-1' },
    ]);

    await expect(turnOffAllSockets('user-1', 'device-1')).resolves.toEqual([
      { id: 'socket-1', name: 'Desk', isActive: false },
      { id: 'socket-2', name: 'Lamp', isActive: false },
    ]);

    expect(publishMock).toHaveBeenNthCalledWith(
      1,
      '/cmd/devices/device-1/sockets/socket-1/controls',
      { name: 'Desk', isActive: false },
    );
    expect(publishMock).toHaveBeenNthCalledWith(
      2,
      '/cmd/devices/device-1/sockets/socket-2/controls',
      { name: 'Lamp', isActive: false },
    );
  });
});
