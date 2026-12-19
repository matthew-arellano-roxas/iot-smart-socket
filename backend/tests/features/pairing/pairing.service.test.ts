import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, redisMock, ioMock, invalidateOwnershipMock, generateCodeMock } = vi.hoisted(
  () => ({
    prismaMock: {
      device: { findUnique: vi.fn() },
      userDevice: { upsert: vi.fn(), delete: vi.fn() },
    },
    redisMock: { set: vi.fn(), eval: vi.fn() },
    ioMock: { in: vi.fn() },
    invalidateOwnershipMock: vi.fn(),
    generateCodeMock: vi.fn(),
  }),
);

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/config/redis.js', () => ({ redisClient: redisMock }));
vi.mock('@/features/devices/device-ownership.service.js', () => ({
  invalidateDeviceOwnershipCache: invalidateOwnershipMock,
}));
vi.mock('@/integrations/socket-io/server.js', () => ({
  io: ioMock,
  getDeviceRoomName: (deviceId: string) => `device:${deviceId}`,
  getUserDeviceRoomName: (userId: string, deviceId: string) => `user:${userId}:device:${deviceId}`,
}));
vi.mock('@/features/pairing/generateCode.js', () => ({ generateCode: generateCodeMock }));

import {
  issueDevicePairingCode,
  pairDevice,
  unpairDevice,
} from '../../../src/features/pairing/pairing.service.js';

describe('device pairing services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    ioMock.in.mockReturnValue({ socketsLeave: vi.fn().mockResolvedValue(undefined) });
  });

  it('rejects pairing-code requests for an unregistered device', async () => {
    prismaMock.device.findUnique.mockResolvedValue(null);

    await expect(issueDevicePairingCode('missing-device')).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(redisMock.set).not.toHaveBeenCalled();
  });

  it('issues a unique expiring code and returns the device sockets', async () => {
    const sockets = [{ id: 'socket-1' }];
    prismaMock.device.findUnique.mockResolvedValue({ id: 'device-1', sockets });
    generateCodeMock.mockReturnValue('PAIR1234');
    redisMock.set.mockResolvedValue('OK');

    await expect(issueDevicePairingCode('device-1')).resolves.toEqual({
      deviceId: 'device-1',
      pairCode: 'PAIR1234',
      expiresInSeconds: 600,
      sockets,
    });
    expect(redisMock.set).toHaveBeenCalledWith(
      'device-pairing:code:PAIR1234',
      'device-1',
      'EX',
      600,
      'NX',
    );
    expect(redisMock.eval).toHaveBeenCalledOnce();
  });

  it('tries another code when the generated code is already reserved', async () => {
    prismaMock.device.findUnique.mockResolvedValue({ id: 'device-1', sockets: [] });
    generateCodeMock.mockReturnValueOnce('TAKEN123').mockReturnValueOnce('FREE1234');
    redisMock.set.mockResolvedValueOnce(null).mockResolvedValueOnce('OK');

    await expect(issueDevicePairingCode('device-1')).resolves.toMatchObject({
      pairCode: 'FREE1234',
    });
    expect(redisMock.set).toHaveBeenCalledTimes(2);
  });

  it('rejects an invalid or expired pairing code', async () => {
    redisMock.eval.mockResolvedValue(null);

    await expect(pairDevice('user-1', 'BADCODE1')).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(prismaMock.userDevice.upsert).not.toHaveBeenCalled();
  });

  it('redeems a valid code and upserts the user-device pairing', async () => {
    const pairing = { userId: 'user-1', deviceId: 'device-1' };
    redisMock.eval.mockResolvedValue('device-1');
    prismaMock.userDevice.upsert.mockResolvedValue(pairing);

    await expect(pairDevice('user-1', 'PAIR1234')).resolves.toBe(pairing);
    expect(prismaMock.userDevice.upsert).toHaveBeenCalledWith({
      where: { userId_deviceId: { userId: 'user-1', deviceId: 'device-1' } },
      update: {},
      create: { userId: 'user-1', deviceId: 'device-1' },
      include: { device: { include: { sockets: true } } },
    });
  });

  it('invalidates ownership and removes the user from both socket rooms on unpair', async () => {
    const pairing = { userId: 'user-1', deviceId: 'device-1' };
    const roomOperator = { socketsLeave: vi.fn().mockResolvedValue(undefined) };
    prismaMock.userDevice.delete.mockResolvedValue(pairing);
    ioMock.in.mockReturnValue(roomOperator);

    await expect(unpairDevice('user-1', 'device-1')).resolves.toBe(pairing);

    expect(invalidateOwnershipMock).toHaveBeenCalledWith('user-1', 'device-1');
    expect(ioMock.in).toHaveBeenNthCalledWith(1, 'user:user-1:device:device-1');
    expect(roomOperator.socketsLeave).toHaveBeenNthCalledWith(1, 'device:device-1');
    expect(roomOperator.socketsLeave).toHaveBeenNthCalledWith(2, 'user:user-1:device:device-1');
  });
});
