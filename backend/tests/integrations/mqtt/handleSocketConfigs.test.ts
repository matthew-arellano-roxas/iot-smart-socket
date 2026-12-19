import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, emitMock } = vi.hoisted(() => ({
  prismaMock: {
    socket: { findUnique: vi.fn() },
    socketConfiguration: { update: vi.fn() },
  },
  emitMock: vi.fn(),
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/integrations/socket-io/server.js', () => ({
  io: { to: vi.fn(() => ({ emit: emitMock })) },
}));

import { handleSocketConfigs } from '../../../src/integrations/mqtt/handlers/handleSocketConfigs.js';

const params = {
  topic: '/data/devices/device-1/sockets/socket-1/configs',
  deviceId: 'device-1',
  socketId: 'socket-1',
};
const payload = {
  idleMinutes: 10,
  reminderCount: 3,
  intervalMinutes: 5,
  autoOff: true,
};

describe('handleSocketConfigs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.socket.findUnique.mockResolvedValue({ deviceId: 'device-1' });
    prismaMock.socketConfiguration.update.mockResolvedValue({});
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('updates configuration and emits it to the device room', async () => {
    await handleSocketConfigs(params, payload);

    expect(prismaMock.socket.findUnique).toHaveBeenCalledWith({
      where: { id: 'socket-1' },
      select: { deviceId: true },
    });
    expect(prismaMock.socketConfiguration.update).toHaveBeenCalledWith({
      where: { socketId: 'socket-1' },
      data: payload,
    });
    expect(emitMock).toHaveBeenCalledWith('socket:configs', {
      deviceId: 'device-1',
      socketId: 'socket-1',
      data: payload,
    });
  });

  it('rejects configuration for a socket that belongs to another device', async () => {
    prismaMock.socket.findUnique.mockResolvedValue({ deviceId: 'device-2' });

    await expect(handleSocketConfigs(params, payload)).rejects.toThrow(
      'Socket "socket-1" does not belong to device "device-1".',
    );

    expect(prismaMock.socketConfiguration.update).not.toHaveBeenCalled();
    expect(emitMock).not.toHaveBeenCalled();
  });

  it('does not emit when saving the configuration fails', async () => {
    const failure = new Error('Database unavailable');
    prismaMock.socketConfiguration.update.mockRejectedValue(failure);

    await expect(handleSocketConfigs(params, payload)).rejects.toBe(failure);
    expect(emitMock).not.toHaveBeenCalled();
  });
});
