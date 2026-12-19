import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock } = vi.hoisted(() => ({
  prismaMock: {
    $executeRaw: vi.fn(),
    $queryRaw: vi.fn(),
    socket: { findMany: vi.fn() },
  },
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));

import {
  getBucketedSocketReadings,
  getDeviceSocketReadings,
  getSocketReadings,
  storeSocketReadings,
} from '../../../src/features/sockets/socket-reading.service.js';

describe('socket reading services', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not execute an insert for an empty batch', async () => {
    await expect(storeSocketReadings('socket-1', [])).resolves.toBe(0);
    expect(prismaMock.$executeRaw).not.toHaveBeenCalled();
  });

  it('inserts a non-empty readings batch for the specified socket', async () => {
    prismaMock.$executeRaw.mockResolvedValue(2);
    const readings = [
      { voltage: 220, current: 0.4, power: 88, kwh: 1.2 },
      { voltage: 221, current: 0.5, power: 110, kwh: 1.3 },
    ];

    await expect(storeSocketReadings('socket-1', readings)).resolves.toBe(2);
    expect(prismaMock.$executeRaw).toHaveBeenCalledOnce();
    expect(prismaMock.$executeRaw.mock.calls[0][0].values).toContain('socket-1');
  });

  it('returns raw readings oldest first, even when the query returns newest first', async () => {
    const newest = { id: 'new', timestamp: new Date('2026-12-02T00:00:00Z') };
    const oldest = { id: 'old', timestamp: new Date('2026-12-01T00:00:00Z') };
    prismaMock.$queryRaw.mockResolvedValue([newest, oldest]);

    await expect(getSocketReadings('socket-1')).resolves.toEqual([oldest, newest]);
    expect(prismaMock.$queryRaw).toHaveBeenCalledOnce();
  });

  it('returns bucketed readings oldest first', async () => {
    const laterBucket = { bucket: new Date('2026-12-02T00:00:00Z'), power: 20 };
    const earlierBucket = { bucket: new Date('2026-12-01T00:00:00Z'), power: 10 };
    prismaMock.$queryRaw.mockResolvedValue([laterBucket, earlierBucket]);

    await expect(getBucketedSocketReadings('socket-1', '5 minutes')).resolves.toEqual([
      earlierBucket,
      laterBucket,
    ]);
  });

  it('includes sockets with no readings in device history', async () => {
    prismaMock.socket.findMany.mockResolvedValue([
      { id: 'socket-1', name: 'Desk' },
      { id: 'socket-2', name: 'Lamp' },
    ]);
    prismaMock.$queryRaw.mockResolvedValueOnce([{ id: 'reading-1' }]).mockResolvedValueOnce([]);

    await expect(getDeviceSocketReadings('device-1')).resolves.toEqual([
      { socketId: 'socket-1', socketName: 'Desk', readings: [{ id: 'reading-1' }] },
      { socketId: 'socket-2', socketName: 'Lamp', readings: [] },
    ]);
    expect(prismaMock.socket.findMany).toHaveBeenCalledWith({
      where: { deviceId: 'device-1' },
      select: { id: true, name: true },
    });
  });

  it('requests bucketed history when an interval is supplied', async () => {
    prismaMock.socket.findMany.mockResolvedValue([{ id: 'socket-1', name: 'Desk' }]);
    prismaMock.$queryRaw.mockResolvedValue([]);

    await expect(getDeviceSocketReadings('device-1', {}, '1 hour')).resolves.toEqual([
      { socketId: 'socket-1', socketName: 'Desk', readings: [] },
    ]);
    expect(prismaMock.$queryRaw).toHaveBeenCalledOnce();
  });
});
