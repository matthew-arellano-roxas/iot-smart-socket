import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: { device: { create: vi.fn(), findUnique: vi.fn() } },
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));

import { Prisma } from '../../../../src/generated/prisma/client.js';
import {
  createDevice,
  registerDevice,
} from '../../../src/features/devices/device-registration.service.js';

const deviceInput = { macAddress: 'AA:BB:CC:DD:EE:FF' };

describe('device registration services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a device with its default name and three configured sockets', async () => {
    prismaMock.device.create.mockResolvedValue({ id: 'device-1' });

    await createDevice(deviceInput);

    expect(prismaMock.device.create).toHaveBeenCalledWith({
      data: {
        ...deviceInput,
        name: 'Smart Socket',
        sockets: {
          create: [
            { name: 'socket-001', config: { create: {} } },
            { name: 'socket-002', config: { create: {} } },
            { name: 'socket-003', config: { create: {} } },
          ],
        },
      },
      include: { sockets: { include: { config: true } } },
    });
  });

  it('returns an existing device without creating a duplicate', async () => {
    const device = { id: 'device-1', macAddress: deviceInput.macAddress };
    prismaMock.device.findUnique.mockResolvedValue(device);

    await expect(registerDevice(deviceInput)).resolves.toEqual({
      device,
      alreadyRegistered: true,
    });
    expect(prismaMock.device.create).not.toHaveBeenCalled();
  });

  it('creates and reports a newly registered device', async () => {
    const device = { id: 'device-1', macAddress: deviceInput.macAddress };
    prismaMock.device.findUnique.mockResolvedValue(null);
    prismaMock.device.create.mockResolvedValue(device);

    await expect(registerDevice(deviceInput)).resolves.toEqual({
      device,
      alreadyRegistered: false,
    });
  });

  it('returns the concurrent registration after a unique MAC conflict', async () => {
    const device = { id: 'device-1', macAddress: deviceInput.macAddress };
    const conflict = new Prisma.PrismaClientKnownRequestError('Unique conflict', {
      code: 'P2002',
      clientVersion: 'test',
    });
    prismaMock.device.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce(device);
    prismaMock.device.create.mockRejectedValue(conflict);

    await expect(registerDevice(deviceInput)).resolves.toEqual({
      device,
      alreadyRegistered: true,
    });
  });

  it('propagates non-unique database errors', async () => {
    const failure = new Error('database unavailable');
    prismaMock.device.findUnique.mockResolvedValue(null);
    prismaMock.device.create.mockRejectedValue(failure);

    await expect(registerDevice(deviceInput)).rejects.toBe(failure);
  });
});
