import { describe, expect, it, vi } from 'vitest';
import type { MqttTopicCallbacks } from '../../src/mqtt/types/old/mqtt.handler.types.js';
import { handleMqttTopics } from '../../src/mqtt/handlers/handleMqttTopics.js';

const createCallbacks = () =>
  ({
    electric: vi.fn(),
    info: vi.fn(),
    events: vi.fn(),
    socketEvents: vi.fn(),
  }) satisfies MqttTopicCallbacks;

describe('handleMqttTopics', () => {
  it('validates electric payloads and passes extracted device and socket IDs', async () => {
    const callbacks = createCallbacks();
    const topic = '/data/devices/device-1/sockets/socket-1/electric';
    const payload = { voltage: 220, ampere: 0.4, power: 88 };

    await handleMqttTopics(topic, Buffer.from(JSON.stringify(payload)), callbacks);

    expect(callbacks.electric).toHaveBeenCalledWith({
      topic,
      deviceId: 'device-1',
      socketId: 'socket-1',
      payload,
    });
    expect(callbacks.info).not.toHaveBeenCalled();
  });

  it('validates device info and passes the device ID to its callback', async () => {
    const callbacks = createCallbacks();
    const topic = '/data/devices/device-1/info';
    const payload = {
      uptimeMins: 10,
      connection: 'online',
      status: 'normal',
      isFireDetected: false,
    };

    await handleMqttTopics(topic, Buffer.from(JSON.stringify(payload)), callbacks);

    expect(callbacks.info).toHaveBeenCalledWith({ topic, deviceId: 'device-1', payload });
  });

  it('routes device and socket events with their topic identifiers', async () => {
    const callbacks = createCallbacks();
    const occurredAt = '2026-12-17T00:00:00.000Z';

    await handleMqttTopics(
      '/data/devices/device-1/events',
      Buffer.from(JSON.stringify({ event: 'FIRE_DETECTED', occurredAt })),
      callbacks,
    );
    await handleMqttTopics(
      '/data/devices/device-1/sockets/socket-1/events',
      Buffer.from(JSON.stringify({ event: 'AUTO_OFF', occurredAt })),
      callbacks,
    );

    expect(callbacks.events).toHaveBeenCalledWith({
      topic: '/data/devices/device-1/events',
      deviceId: 'device-1',
      payload: { event: 'FIRE_DETECTED', occurredAt },
    });
    expect(callbacks.socketEvents).toHaveBeenCalledWith({
      topic: '/data/devices/device-1/sockets/socket-1/events',
      deviceId: 'device-1',
      socketId: 'socket-1',
      payload: { event: 'AUTO_OFF', occurredAt },
    });
  });

  it('does not call handlers for invalid payloads or unrecognized topics', async () => {
    const callbacks = createCallbacks();
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    await handleMqttTopics(
      '/data/devices/device-1/sockets/socket-1/electric',
      Buffer.from(JSON.stringify({ voltage: '220' })),
      callbacks,
    );
    await handleMqttTopics('/data/devices/device-1/unknown', Buffer.from('{}'), callbacks);

    expect(callbacks.electric).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledOnce();
    error.mockRestore();
    warn.mockRestore();
  });

  it('waits for asynchronous callbacks and propagates callback failures', async () => {
    const callbacks = createCallbacks();
    let completed = false;
    callbacks.info.mockImplementation(async () => {
      await Promise.resolve();
      completed = true;
    });
    const payload = {
      uptimeMins: 10,
      connection: 'offline',
      status: 'normal',
      isFireDetected: false,
    };

    await handleMqttTopics(
      '/data/devices/device-1/info',
      Buffer.from(JSON.stringify(payload)),
      callbacks,
    );

    expect(completed).toBe(true);

    const failure = new Error('callback failed');
    callbacks.info.mockRejectedValueOnce(failure);
    await expect(
      handleMqttTopics(
        '/data/devices/device-1/info',
        Buffer.from(JSON.stringify(payload)),
        callbacks,
      ),
    ).rejects.toBe(failure);
  });
});
