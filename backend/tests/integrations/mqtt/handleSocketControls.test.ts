import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, redisMock, emitMock } = vi.hoisted(() => ({
  prismaMock: {
    socket: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
  redisMock: {
    get: vi.fn(),
    set: vi.fn(),
  },
  emitMock: vi.fn(),
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/config/redis.js', () => ({ redisClient: redisMock }));
vi.mock('@/integrations/socket-io/server.js', () => ({
  io: { to: vi.fn(() => ({ emit: emitMock })) },
}));

import { handleSocketControls } from '../../../src/integrations/mqtt/handlers/handleSocketControls.js';

const params = {
  topic: '/data/devices/device-1/sockets/socket-1/controls',
  deviceId: 'device-1',
  socketId: 'socket-1',
};
const currentState = {
  deviceId: 'device-1',
  name: 'Desk',
  isActive: false,
};

describe('handleSocketControls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redisMock.get.mockResolvedValue(null);
    redisMock.set.mockResolvedValue('OK');
    prismaMock.socket.findUnique.mockResolvedValue(currentState);
    prismaMock.socket.update.mockResolvedValue({});
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('loads current state on a cache miss and updates only changed fields', async () => {
    await handleSocketControls(params, { name: 'Desk', isActive: true });

    expect(prismaMock.socket.findUnique).toHaveBeenCalledWith({
      where: { id: 'socket-1' },
      select: { deviceId: true, name: true, isActive: true },
    });
    expect(prismaMock.socket.update).toHaveBeenCalledWith({
      where: { id: 'socket-1', deviceId: 'device-1' },
      data: { isActive: true },
    });
    expect(redisMock.set).toHaveBeenCalledWith(
      'socket-control:v1:socket-1',
      JSON.stringify({ ...currentState, isActive: true }),
      'EX',
      300,
    );
    expect(emitMock).toHaveBeenCalledWith('socket:control', {
      deviceId: 'device-1',
      socketId: 'socket-1',
      data: { isActive: true },
    });
  });

  it('uses cached state and skips database writes when no fields changed', async () => {
    redisMock.get.mockResolvedValue(JSON.stringify(currentState));

    await handleSocketControls(params, { isActive: false });

    expect(prismaMock.socket.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.socket.update).not.toHaveBeenCalled();
    expect(emitMock).not.toHaveBeenCalled();
    expect(redisMock.set).toHaveBeenCalledWith(
      'socket-control:v1:socket-1',
      JSON.stringify(currentState),
      'EX',
      300,
    );
  });

  it('rejects a cached socket state for another device', async () => {
    redisMock.get.mockResolvedValue(
      JSON.stringify({ ...currentState, deviceId: 'device-2' }),
    );

    await expect(handleSocketControls(params, { isActive: true })).rejects.toThrow(
      'Socket "socket-1" does not belong to device "device-1".',
    );

    expect(prismaMock.socket.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.socket.update).not.toHaveBeenCalled();
  });
});
