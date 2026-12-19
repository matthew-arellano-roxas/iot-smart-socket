import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, verifyOwnershipMock, invalidateCacheMock } = vi.hoisted(() => ({
  prismaMock: {
    userDevice: {
      findUniqueOrThrow: vi.fn(),
      findMany: vi.fn(),
    },
    device: { update: vi.fn() },
  },
  verifyOwnershipMock: vi.fn(),
  invalidateCacheMock: vi.fn(),
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/features/devices/device-ownership.service.js', () => ({
  verifyDeviceOwnership: verifyOwnershipMock,
}));
vi.mock('@/features/devices/device-info-cache.js', () => ({
  invalidateCachedDeviceInfo: invalidateCacheMock,
}));

import {
  getById,
  getList,
  getUsersDeviceSummary,
  updateById,
} from '../../../src/features/devices/device.service.js';

describe('device services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the device belonging to a user-device pairing', async () => {
    const device = { id: 'device-1', name: 'Workshop' };
    prismaMock.userDevice.findUniqueOrThrow.mockResolvedValue({ device });

    await expect(getById('device-1', 'user-1')).resolves.toBe(device);
    expect(prismaMock.userDevice.findUniqueOrThrow).toHaveBeenCalledWith({
      where: { userId_deviceId: { userId: 'user-1', deviceId: 'device-1' } },
      include: { device: true },
    });
  });

  it('renames an owned device and invalidates its cached info', async () => {
    const device = { id: 'device-1', name: 'New name' };
    prismaMock.device.update.mockResolvedValue(device);

    await expect(updateById('user-1', 'device-1', 'New name')).resolves.toBe(device);

    expect(verifyOwnershipMock).toHaveBeenCalledWith('user-1', 'device-1');
    expect(prismaMock.device.update).toHaveBeenCalledWith({
      where: { id: 'device-1' },
      data: { name: 'New name' },
    });
    expect(invalidateCacheMock).toHaveBeenCalledWith('device-1');
  });

  it('returns the devices paired with a user', async () => {
    const devices = [{ id: 'device-1' }, { id: 'device-2' }];
    prismaMock.userDevice.findMany.mockResolvedValue(devices.map((device) => ({ device })));

    await expect(getList('user-1')).resolves.toEqual(devices);
    expect(prismaMock.userDevice.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      include: { device: true },
    });
  });

  it('aggregates device availability and active socket counts', async () => {
    prismaMock.userDevice.findMany.mockResolvedValue([
      { device: { isOnline: true, _count: { sockets: 2 } } },
      { device: { isOnline: false, _count: { sockets: 1 } } },
    ]);

    await expect(getUsersDeviceSummary('user-1')).resolves.toEqual({
      totalDevices: 2,
      onlineDevices: 1,
      activeSockets: 3,
    });
  });

  it('returns zero counts when the user has no devices', async () => {
    prismaMock.userDevice.findMany.mockResolvedValue([]);

    await expect(getUsersDeviceSummary('user-1')).resolves.toEqual({
      totalDevices: 0,
      onlineDevices: 0,
      activeSockets: 0,
    });
  });
});
