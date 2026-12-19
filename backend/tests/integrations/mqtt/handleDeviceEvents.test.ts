import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DeviceEvent } from '../../../src/integrations/mqtt/types/mqtt-payload.types.js';

const { prismaMock, emitMock } = vi.hoisted(() => ({
  prismaMock: { deviceEvent: { create: vi.fn() } },
  emitMock: vi.fn(),
}));

vi.mock('@/db/prisma.js', () => ({ prisma: prismaMock }));
vi.mock('@/integrations/socket-io/server.js', () => ({
  io: { to: vi.fn(() => ({ emit: emitMock })) },
}));

import { handleDeviceEvents } from '../../../src/integrations/mqtt/handlers/handleDeviceEvents.js';

const params = {
  topic: '/data/devices/device-1/events',
  deviceId: 'device-1',
};
const occurredAt = '2026-12-18T00:00:00.000Z';
const payload = {
  eventType: DeviceEvent.FireDetected,
  eventData: { sensor: 'flame' },
  occurredAt,
};

describe('handleDeviceEvents', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.deviceEvent.create.mockResolvedValue({});
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('stores the device-provided event time and broadcasts the event', async () => {
    await handleDeviceEvents(params, payload);

    expect(prismaMock.deviceEvent.create).toHaveBeenCalledWith({
      data: {
        deviceId: 'device-1',
        eventType: DeviceEvent.FireDetected,
        eventData: { sensor: 'flame' },
        createdAt: new Date(occurredAt),
      },
    });
    expect(emitMock).toHaveBeenCalledWith('device:event', {
      deviceId: 'device-1',
      data: payload,
    });
  });
});
