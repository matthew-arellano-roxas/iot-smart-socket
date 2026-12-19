import type { SocketReadingInput } from '@/features/sockets/socket-reading.types.js';
import { getDeviceRoomName } from '@/integrations/socket-io/rooms.js';
import { storeSocketReadings } from '@/features/sockets/socket-reading.service.js';
import { io } from '@/integrations/socket-io/server.js';
import type { TopicRoute } from '@/integrations/mqtt/helpers/defineRoute.js';
import type { ElectricMQTTPayload } from '@/integrations/mqtt/types/mqtt-payload.types.js';

const READING_BATCH_SIZE = 50;
const READING_FLUSH_INTERVAL_MS = 5_000;

const readingsBySocket = new Map<string, SocketReadingInput[]>();
const flushesBySocket = new Map<string, Promise<void>>();

const flushSocketReadings = async (socketId: string, force = false): Promise<void> => {
  const pendingFlush = flushesBySocket.get(socketId);
  if (pendingFlush) {
    await pendingFlush;
    const queuedReadings = readingsBySocket.get(socketId);
    if (queuedReadings?.length && (force || queuedReadings.length >= READING_BATCH_SIZE)) {
      await flushSocketReadings(socketId, force);
    }
    return;
  }

  const readings = readingsBySocket.get(socketId);
  if (!readings?.length) return;

  readingsBySocket.delete(socketId);
  const flush = (async (): Promise<void> => {
    let batch = readings;
    while (batch.length > 0) {
      try {
        await storeSocketReadings(socketId, batch);
      } catch (error: unknown) {
        const queuedReadings = readingsBySocket.get(socketId) ?? [];
        readingsBySocket.set(socketId, [...batch, ...queuedReadings]);
        throw error;
      }

      batch = readingsBySocket.get(socketId) ?? [];
      readingsBySocket.delete(socketId);
    }
  })();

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
    void flushSocketReadings(socketId, true).catch((error: unknown) => {
      console.error(`Failed to flush readings for socket "${socketId}":`, error);
    });
  }
}, READING_FLUSH_INTERVAL_MS);
flushTimer.unref();

export const handleElectricReadings: TopicRoute['handler'] = async (
  { topic, deviceId, socketId },
  payload,
) => {
  if (!socketId) {
    console.warn(`Received electric readings for device "${deviceId}" without a socket ID.`);
    return;
  }

  const data = payload as ElectricMQTTPayload;
  const timestamp = new Date();
  const readings = readingsBySocket.get(socketId) ?? [];
  readings.push({
    timestamp,
    voltage: data.voltage,
    current: data.current,
    power: data.power,
    kwh: data.kwh,
  });
  readingsBySocket.set(socketId, readings);

  io.to(getDeviceRoomName(deviceId)).emit('socket:electric', {
    deviceId,
    socketId,
    data,
  });

  if (readings.length >= READING_BATCH_SIZE) {
    await flushSocketReadings(socketId);
  }

  console.log(`Received electric reading: ${topic}`);
};
