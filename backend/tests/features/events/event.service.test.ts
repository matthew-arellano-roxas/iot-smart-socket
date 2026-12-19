import { beforeEach, describe, expect, it, vi } from 'vitest';

const { prismaMock, verifyDeviceOwnershipMock } = vi.hoisted(() => ({
  prismaMock: {
    deviceEvent: { findMany: vi.fn() },
    socket: { findFirst: vi.fn() },
    socketEvent: { findMany: vi.fn() },
  },
  verifyDeviceOwnershipMock: vi.fn(),
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/features/devices/device-ownership.service.js', () => ({
  verifyDeviceOwnership: verifyDeviceOwnershipMock,
}));

import { getDeviceEvents, getSocketEvents } from '@/features/events/event.service.js';
import { GetRecentEventsQuerySchema } from '@/features/events/event.types.js';

describe('event service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the latest events for a paired device', async () => {
    const events = [{ id: 'event-1' }];
    prismaMock.deviceEvent.findMany.mockResolvedValue(events);

    await expect(getDeviceEvents('user-1', 'device-1', 20)).resolves.toBe(events);

    expect(verifyDeviceOwnershipMock).toHaveBeenCalledWith('user-1', 'device-1');
    expect(prismaMock.deviceEvent.findMany).toHaveBeenCalledWith({
      where: { deviceId: 'device-1' },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 20,
    });
  });

  it('returns socket events only when the socket belongs to the paired device', async () => {
    const events = [{ id: 'event-1' }];
    prismaMock.socket.findFirst.mockResolvedValue({ id: 'socket-1' });
    prismaMock.socketEvent.findMany.mockResolvedValue(events);

    await expect(getSocketEvents('user-1', 'device-1', 'socket-1', 10)).resolves.toBe(events);

    expect(verifyDeviceOwnershipMock).toHaveBeenCalledWith('user-1', 'device-1');
    expect(prismaMock.socket.findFirst).toHaveBeenCalledWith({
      where: { id: 'socket-1', deviceId: 'device-1' },
      select: { id: true },
    });
    expect(prismaMock.socketEvent.findMany).toHaveBeenCalledWith({
      where: { socketId: 'socket-1' },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 10,
    });
  });

  it('does not query events for a socket that is not on the requested device', async () => {
    prismaMock.socket.findFirst.mockResolvedValue(null);

    await expect(getSocketEvents('user-1', 'device-1', 'socket-2', 10)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(prismaMock.socketEvent.findMany).not.toHaveBeenCalled();
  });

  it('defaults the event limit to 50 and caps it at 100', () => {
    expect(GetRecentEventsQuerySchema.parse({})).toEqual({ limit: 50 });
    expect(GetRecentEventsQuerySchema.parse({ limit: '100' })).toEqual({ limit: 100 });
    expect(GetRecentEventsQuerySchema.safeParse({ limit: '101' }).success).toBe(false);
  });
});
