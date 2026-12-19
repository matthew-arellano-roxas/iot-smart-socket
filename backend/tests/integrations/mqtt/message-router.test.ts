import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  electricHandlerMock,
  socketEventsHandlerMock,
  deviceEventsHandlerMock,
  socketConfigsHandlerMock,
  socketControlsHandlerMock,
} = vi.hoisted(() => ({
  electricHandlerMock: vi.fn(),
  socketEventsHandlerMock: vi.fn(),
  deviceEventsHandlerMock: vi.fn(),
  socketConfigsHandlerMock: vi.fn(),
  socketControlsHandlerMock: vi.fn(),
}));

vi.mock('@/integrations/mqtt/handlers/handleElectricReadings.js', () => ({
  handleElectricReadings: electricHandlerMock,
}));
vi.mock('@/integrations/mqtt/handlers/handleDeviceSocketEvents.js', () => ({
  handleDeviceSocketEvents: socketEventsHandlerMock,
}));
vi.mock('@/integrations/mqtt/handlers/handleDeviceEvents.js', () => ({
  handleDeviceEvents: deviceEventsHandlerMock,
}));
vi.mock('@/integrations/mqtt/handlers/handleSocketConfigs.js', () => ({
  handleSocketConfigs: socketConfigsHandlerMock,
}));
vi.mock('@/integrations/mqtt/handlers/handleSocketControls.js', () => ({
  handleSocketControls: socketControlsHandlerMock,
}));

import { handleMqttMessage } from '../../../src/integrations/mqtt/message-router.js';

describe('handleMqttMessage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates electric payloads and passes parsed topic identifiers to its handler', async () => {
    const topic = '/data/devices/device-1/sockets/socket-1/electric';
    const payload = { voltage: 220, current: 0.4, power: 88 };

    await handleMqttMessage(topic, Buffer.from(JSON.stringify(payload)));

    expect(electricHandlerMock).toHaveBeenCalledWith(
      { topic, deviceId: 'device-1', socketId: 'socket-1' },
      payload,
    );
    expect(socketEventsHandlerMock).not.toHaveBeenCalled();
  });

  it('routes device and socket events with their event timestamps', async () => {
    const occurredAt = '2026-12-17T00:00:00.000Z';
    const deviceTopic = '/data/devices/device-1/events';
    const devicePayload = {
      eventType: 'FIRE_DETECTED',
      eventData: { sensor: 'flame' },
      occurredAt,
    };
    const socketTopic = '/data/devices/device-1/sockets/socket-1/events';
    const socketPayload = {
      eventType: 'AUTO_OFF',
      eventData: { reason: 'unoccupied' },
      occurredAt,
    };

    await handleMqttMessage(deviceTopic, Buffer.from(JSON.stringify(devicePayload)));
    await handleMqttMessage(socketTopic, Buffer.from(JSON.stringify(socketPayload)));

    expect(deviceEventsHandlerMock).toHaveBeenCalledWith(
      { topic: deviceTopic, deviceId: 'device-1' },
      devicePayload,
    );
    expect(socketEventsHandlerMock).toHaveBeenCalledWith(
      { topic: socketTopic, deviceId: 'device-1', socketId: 'socket-1' },
      socketPayload,
    );
  });

  it('does not call handlers for invalid payloads or unrecognized topics', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const topic = '/data/devices/device-1/sockets/socket-1/electric';

    await handleMqttMessage(topic, Buffer.from(JSON.stringify({ voltage: '220' })));
    await handleMqttMessage('/data/devices/device-1/unknown', Buffer.from('{}'));

    expect(electricHandlerMock).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });

  it('awaits handlers and logs callback failures', async () => {
    let completed = false;
    socketEventsHandlerMock.mockImplementationOnce(async () => {
      await Promise.resolve();
      completed = true;
    });

    const topic = '/data/devices/device-1/sockets/socket-1/events';
    const payload = {
      eventType: 'AUTO_OFF',
      eventData: {},
      occurredAt: '2026-12-17T00:00:00.000Z',
    };

    await handleMqttMessage(topic, Buffer.from(JSON.stringify(payload)));
    expect(completed).toBe(true);

    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    socketEventsHandlerMock.mockRejectedValueOnce(new Error('handler failed'));
    await handleMqttMessage(topic, Buffer.from(JSON.stringify(payload)));
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });
});
