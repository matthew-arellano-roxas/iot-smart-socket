import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, redisMock, redisMultiMock } = vi.hoisted(() => {
  const multi = {
    set: vi.fn().mockReturnThis(),
    sadd: vi.fn().mockReturnThis(),
    expire: vi.fn().mockReturnThis(),
    exec: vi.fn(),
  };

  return {
    prismaMock: {
      userDevice: { findUnique: vi.fn() },
      socket: { findFirst: vi.fn() },
      socketConfiguration: { findFirst: vi.fn() },
    },
    redisMock: {
      get: vi.fn(),
      set: vi.fn(),
      multi: vi.fn(() => multi),
      smembers: vi.fn(),
      del: vi.fn(),
    },
    redisMultiMock: multi,
  };
});

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/config/redis.js', () => ({ redisClient: redisMock }));

import {
  getDeviceOwnershipCacheKey,
  getOwnedSocket,
  invalidateDeviceOwnershipCache,
  verifyDeviceOwnership,
  verifySocketConfigurationOwnership,
  verifySocketOwnership,
} from '../../../src/features/devices/device-ownership.service.js';

describe('device ownership service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redisMultiMock.exec.mockResolvedValue([
      [null, 'OK'],
      [null, 1],
      [null, 1],
      [null, 1],
    ]);
  });

  it('builds a stable user-device cache key', () => {
    expect(getDeviceOwnershipCacheKey('user-1', 'device-1')).toBe('user:user-1:device:device-1');
  });

  it('uses the cached device ownership authorization', async () => {
    redisMock.get.mockResolvedValue('AUTHORIZED');

    await expect(verifyDeviceOwnership('user-1', 'device-1')).resolves.toBeUndefined();
    expect(prismaMock.userDevice.findUnique).not.toHaveBeenCalled();
  });

  it('checks and caches device ownership on a cache miss', async () => {
    redisMock.get.mockResolvedValue(null);
    prismaMock.userDevice.findUnique.mockResolvedValue({ userId: 'user-1' });

    await expect(verifyDeviceOwnership('user-1', 'device-1')).resolves.toBeUndefined();
    expect(prismaMock.userDevice.findUnique).toHaveBeenCalledWith({
      where: { userId_deviceId: { userId: 'user-1', deviceId: 'device-1' } },
      select: { userId: true },
    });
    expect(redisMock.set).toHaveBeenCalledWith(
      'user:user-1:device:device-1',
      'AUTHORIZED',
      'EX',
      3600,
    );
  });

  it('rejects a user who is not paired with the device', async () => {
    redisMock.get.mockResolvedValue(null);
    prismaMock.userDevice.findUnique.mockResolvedValue(null);

    await expect(verifyDeviceOwnership('user-1', 'device-1')).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });

  it('retrieves and caches a socket owned by the user', async () => {
    const socket = { id: 'socket-1', deviceId: 'device-1' };
    prismaMock.socket.findFirst.mockResolvedValue(socket);

    await expect(getOwnedSocket('user-1', 'socket-1')).resolves.toBe(socket);
    expect(prismaMock.socket.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'socket-1',
        device: { deviceUsers: { some: { userId: 'user-1' } } },
      },
    });
    expect(redisMultiMock.exec).toHaveBeenCalledOnce();
  });

  it('rejects a socket that is missing or not owned by the user', async () => {
    prismaMock.socket.findFirst.mockResolvedValue(null);

    await expect(getOwnedSocket('user-1', 'socket-1')).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });

  it('skips the database lookup when socket ownership is cached', async () => {
    redisMock.get.mockResolvedValue('AUTHORIZED');

    await expect(verifySocketOwnership('user-1', 'socket-1')).resolves.toBeUndefined();
    expect(prismaMock.socket.findFirst).not.toHaveBeenCalled();
  });

  it('checks and caches socket-configuration ownership', async () => {
    redisMock.get.mockResolvedValue(null);
    prismaMock.socketConfiguration.findFirst.mockResolvedValue({
      socket: { deviceId: 'device-1' },
    });

    await expect(
      verifySocketConfigurationOwnership('user-1', 'configuration-1'),
    ).resolves.toBeUndefined();
    expect(prismaMock.socketConfiguration.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'configuration-1',
        socket: { device: { deviceUsers: { some: { userId: 'user-1' } } } },
      },
      select: { socket: { select: { deviceId: true } } },
    });
    expect(redisMultiMock.exec).toHaveBeenCalledOnce();
  });

  it('removes the device authorization and indexed resource keys', async () => {
    redisMock.smembers.mockResolvedValue(['user:user-1:socket:socket-1']);

    await invalidateDeviceOwnershipCache('user-1', 'device-1');

    expect(redisMock.del).toHaveBeenCalledWith(
      'user:user-1:device:device-1',
      'user:user-1:device:device-1:resources',
      'user:user-1:socket:socket-1',
    );
  });
});
