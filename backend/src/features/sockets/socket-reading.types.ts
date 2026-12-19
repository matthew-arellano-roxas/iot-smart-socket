import type { Prisma } from '@/generated/prisma/client.js';

/** Measurement fields accepted when adding readings for a socket. */
export type SocketReadingInput = Omit<
  Prisma.SocketReadingCreateManyInput,
  'id' | 'socketId'
>;

/** Inclusive timestamp bounds for querying socket readings. */
export interface SocketReadingFilters {
  from?: Date;
  to?: Date;
}

/** Average electrical measurements and energy delta for one time bucket. */
export interface SocketReadingBucket {
  bucket: Date;
  voltage: number | null;
  current: number | null;
  power: number | null;
  kwh: number | null;
}

/** Raw socket-reading row returned by the readings query. */
export interface SocketReadingRecord {
  id: string;
  socketId: string;
  timestamp: Date;
  voltage: number | null;
  current: number | null;
  power: number | null;
  kwh: number | null;
}

/** Raw readings or aggregated buckets returned for a socket. */
export type SocketReadingValues = SocketReadingRecord[] | SocketReadingBucket[];

/** Readings returned for one socket in a device-history response. */
export interface DeviceSocketReadings {
  socketId: string;
  socketName: string;
  readings: SocketReadingValues;
}
