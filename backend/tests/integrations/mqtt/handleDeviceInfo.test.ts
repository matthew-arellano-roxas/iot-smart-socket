import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, redisMock, emitMock } = vi.hoisted(() => ({
  prismaMock: {
    device: {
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

import { handleDeviceInfo } from '../../../src/integrations/mqtt/handlers/handleDeviceInfo.js';

const params = { topic: '/data/devices/device-1/info', deviceId: 'device-1' };
const payload = {
  uptimeMins: 12,
  isOnline: true,
  isFireDetected: false,
  isPresenceDetected: true,
  status: 'normal' as const,
};
const state = {
  isOnline: true,
  isFireDetected: false,
  isPresenceDetected: true,
  status: 'normal',
};

describe('handleDeviceInfo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redisMock.set.mockResolvedValue('OK');
    prismaMock.device.update.mockResolvedValue({});
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('uses cached state and skips the database update when nothing changed', async () => {
    redisMock.get.mockResolvedValue(JSON.stringify(state));

    await handleDeviceInfo(params, payload);

    expect(prismaMock.device.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.device.update).not.toHaveBeenCalled();
    expect(redisMock.set).toHaveBeenCalledWith(
      'device-info:v3:device-1',
      JSON.stringify(state),
      'EX',
      300,
    );
    expect(emitMock).toHaveBeenCalledWith('device:info', { deviceId: 'device-1', data: payload });
  });

  it('loads database state on a cache miss and updates only changed fields', async () => {
    redisMock.get.mockResolvedValue(null);
    prismaMock.device.findUnique.mockResolvedValue({
      ...state,
      isPresenceDetected: false,
    });

    await handleDeviceInfo(params, payload);

    expect(prismaMock.device.findUnique).toHaveBeenCalledWith({
      where: { id: 'device-1' },
      select: {
        isOnline: true,
        isFireDetected: true,
        isPresenceDetected: true,
        status: true,
      },
    });
    expect(prismaMock.device.update).toHaveBeenCalledWith({
      where: { id: 'device-1' },
      data: { isPresenceDetected: true },
    });
    expect(redisMock.set).toHaveBeenCalledWith(
      'device-info:v3:device-1',
      JSON.stringify(state),
      'EX',
      300,
    );
  });
});
