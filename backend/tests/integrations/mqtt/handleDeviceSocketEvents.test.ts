import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DeviceEvent,
  DeviceEventsMQTTPayloadSchema,
  DeviceSocketEvent,
  SocketEventsMQTTPayloadSchema,
} from '../../../src/integrations/mqtt/types/mqtt-payload.types.js';

const { prismaMock, emitMock } = vi.hoisted(() => ({
  prismaMock: {
    socket: { findUnique: vi.fn() },
    socketEvent: { create: vi.fn() },
  },
  emitMock: vi.fn(),
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/integrations/socket-io/server.js', () => ({
  io: { to: vi.fn(() => ({ emit: emitMock })) },
}));

import { handleDeviceSocketEvents } from '../../../src/integrations/mqtt/handlers/handleDeviceSocketEvents.js';

const params = {
  topic: '/data/devices/device-1/sockets/socket-1/events',
  deviceId: 'device-1',
  socketId: 'socket-1',
};
const occurredAt = '2026-12-18T00:00:00.000Z';
const payload = {
  eventType: DeviceSocketEvent.OverCurrentDetected,
  eventData: { current: 12.5 },
  occurredAt,
};

describe('handleDeviceSocketEvents', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.socket.findUnique.mockResolvedValue({ deviceId: 'device-1' });
    prismaMock.socketEvent.create.mockResolvedValue({});
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('stores the event and emits it to the device room', async () => {
    await handleDeviceSocketEvents(params, payload);

    expect(prismaMock.socket.findUnique).toHaveBeenCalledWith({
      where: { id: 'socket-1' },
      select: { deviceId: true },
    });
    expect(prismaMock.socketEvent.create).toHaveBeenCalledWith({
      data: {
        socketId: 'socket-1',
        eventType: DeviceSocketEvent.OverCurrentDetected,
        eventData: { current: 12.5 },
        createdAt: new Date(occurredAt),
      },
    });
    expect(emitMock).toHaveBeenCalledWith('socket:event', {
      deviceId: 'device-1',
      socketId: 'socket-1',
      data: payload,
    });
  });

  describe('event MQTT payload schemas', () => {
    it('requires an ISO timestamp for device and socket events', () => {
      const deviceEvent = {
        eventType: DeviceEvent.FireDetected,
        eventData: {},
      };
      const socketEvent = {
        eventType: DeviceSocketEvent.AutoOff,
        eventData: {},
      };

      expect(DeviceEventsMQTTPayloadSchema.safeParse({ ...deviceEvent, occurredAt }).success).toBe(
        true,
      );
      expect(SocketEventsMQTTPayloadSchema.safeParse({ ...socketEvent, occurredAt }).success).toBe(
        true,
      );
      expect(DeviceEventsMQTTPayloadSchema.safeParse(deviceEvent).success).toBe(false);
      expect(
        SocketEventsMQTTPayloadSchema.safeParse({
          ...socketEvent,
          occurredAt: 'not-a-date',
        }).success,
      ).toBe(false);
    });
  });

  it('rejects events when the socket does not belong to the topic device', async () => {
    prismaMock.socket.findUnique.mockResolvedValue({ deviceId: 'device-2' });

    await expect(handleDeviceSocketEvents(params, payload)).rejects.toThrow(
      'Socket "socket-1" does not belong to device "device-1".',
    );

    expect(prismaMock.socketEvent.create).not.toHaveBeenCalled();
    expect(emitMock).not.toHaveBeenCalled();
  });

  it('does not emit the event when persistence fails', async () => {
    const failure = new Error('Database unavailable');
    prismaMock.socketEvent.create.mockRejectedValue(failure);

    await expect(handleDeviceSocketEvents(params, payload)).rejects.toBe(failure);
    expect(emitMock).not.toHaveBeenCalled();
  });
});
