import { getDeviceRoomName, io } from '@/configs/socket.js';
import { storeSocketReadings } from '@/api/services/socket-reading.services.js';
import type { SocketReadingInput } from '@/api/types/socket-reading.types.js';
import type { MqttTopicCallbacks } from '@/types/mqtt.handler.types.js';

const READING_BATCH_SIZE = 50;
const READING_FLUSH_INTERVAL_MS = 5_000;

const readingsBySocket = new Map<string, SocketReadingInput[]>();
const flushesBySocket = new Map<string, Promise<void>>();

const flushSocketReadings = async (socketId: string): Promise<void> => {
  const pendingFlush = flushesBySocket.get(socketId);
  if (pendingFlush) {
    await pendingFlush;
    return;
  }

  const readings = readingsBySocket.get(socketId);
  if (!readings?.length) return;

  readingsBySocket.delete(socketId);
  const flush = storeSocketReadings(socketId, readings)
    .then(() => undefined)
    .catch((error: unknown) => {
      const queuedReadings = readingsBySocket.get(socketId) ?? [];
      readingsBySocket.set(socketId, [...readings, ...queuedReadings]);
      throw error;
    });

  flushesBySocket.set(socketId, flush);
  try {
    await flush;
  } finally {
    if (flushesBySocket.get(socketId) === flush) {
      flushesBySocket.delete(socketId);
    }
  }
};

const flushTimer = setInterval(() => {
  for (const socketId of readingsBySocket.keys()) {
    void flushSocketReadings(socketId).catch((error: unknown) => {
      console.error(`Failed to flush buffered readings for socket "${socketId}":`, error);
    });
  }
}, READING_FLUSH_INTERVAL_MS);
flushTimer.unref();

/**
 * Buffers an electrical sample for history and forwards it to the device room.
 *
 * @param message Device and socket IDs with the electrical measurements.
 * @returns Resolves after forwarding; when the batch threshold is reached, waits
 * for that database flush to complete.
 * @throws Database errors when an immediate batch flush fails. Failed readings
 * remain buffered for a later retry.
 * @remarks Samples are also flushed on a timer, and only paired clients in the
 * device room receive the live Socket.IO event.
 */
export const handleElectricReadings: MqttTopicCallbacks['electric'] = async (message) => {
  const { deviceId, socketId, payload } = message;
  const timestamp = new Date();
  const readings = readingsBySocket.get(socketId) ?? [];
  readings.push({
    timestamp,
    voltage: payload.voltage,
    current: payload.ampere,
    power: payload.power,
  });
  readingsBySocket.set(socketId, readings);

  io.to(getDeviceRoomName(deviceId)).emit('socket:reading', {
    deviceId,
    socketId,
    timestamp: timestamp.toISOString(),
    payload,
  });

  if (readings.length >= READING_BATCH_SIZE) {
    await flushSocketReadings(socketId);
  }
};
