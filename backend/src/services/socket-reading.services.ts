import { randomUUID } from 'node:crypto';
import { Prisma } from '@/generated/prisma/client.js';
import { prisma } from '@/lib/prisma.js';

const SOCKET_READING_LIMIT = 1000;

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

interface SocketReadingRecord {
  id: string;
  socketId: string;
  timestamp: Date;
  voltage: number | null;
  current: number | null;
  power: number | null;
  kwh: number | null;
}

const getTimeRangeCondition = (filters: SocketReadingFilters) => {
  const timestampConditions = [
    ...(filters.from ? [Prisma.sql`"timestamp" >= ${filters.from}`] : []),
    ...(filters.to ? [Prisma.sql`"timestamp" <= ${filters.to}`] : []),
  ];

  return timestampConditions.length > 0
    ? Prisma.sql`AND ${Prisma.join(timestampConditions, ' AND ')}`
    : Prisma.empty;
};

/**
 * Bulk-inserts readings for one socket into the TimescaleDB hypertable.
 *
 * @param socketId The socket that produced the readings.
 * @param readings Measurement values and optional timestamps to insert.
 * @returns The number of inserted readings.
 * @remarks Database errors are propagated to the caller.
 */
export const storeSocketReadings = async (
  socketId: string,
  readings: SocketReadingInput[],
): Promise<number> => {
  if (readings.length === 0) return 0;

  const rows = readings.map((reading) => ({
    ...reading,
    id: randomUUID(),
  }));
  const rowsJson = JSON.stringify(rows);

  return prisma.$executeRaw(Prisma.sql`
    INSERT INTO "socket_readings" (
      "id", "socket_id", "timestamp", "voltage", "current", "power", "kwh"
    )
    SELECT
      input."id",
      ${socketId},
      COALESCE(input."timestamp", CURRENT_TIMESTAMP),
      input."voltage",
      input."current",
      input."power",
      input."kwh"
    FROM jsonb_to_recordset(${rowsJson}::jsonb) AS input(
      "id" text,
      "timestamp" timestamptz,
      "voltage" double precision,
      "current" double precision,
      "power" double precision,
      "kwh" double precision
    )
  `);
};

/**
 * Retrieves up to the latest 1,000 readings, optionally filtered by timestamp.
 *
 * @param socketId The socket whose readings are retrieved.
 * @param filters Optional inclusive timestamp bounds.
 * @returns Matching readings ordered from oldest to newest.
 * @remarks Database errors are propagated to the caller.
 */
export const getSocketReadings = async (
  socketId: string,
  filters: SocketReadingFilters = {},
) => {
  const readings = await prisma.$queryRaw<SocketReadingRecord[]>(Prisma.sql`
    SELECT
      "id",
      "socket_id" AS "socketId",
      "timestamp",
      "voltage",
      "current",
      "power",
      "kwh"
    FROM "socket_readings"
    WHERE "socket_id" = ${socketId}
    ${getTimeRangeCondition(filters)}
    ORDER BY "timestamp" DESC, "id" DESC
    LIMIT ${SOCKET_READING_LIMIT}
  `);

  return readings.reverse();
};

/**
 * Aggregates readings into TimescaleDB time buckets.
 *
 * @param socketId The socket whose readings are aggregated.
 * @param bucketInterval PostgreSQL interval text, such as "5 minutes" or "1 hour".
 * @param filters Optional inclusive timestamp bounds.
 * @returns Up to 1,000 buckets, ordered oldest to newest; kWh is last minus first
 * within each bucket.
 * @remarks Voltage, current, and power are averaged. Database errors are propagated.
 */
export const getBucketedSocketReadings = async (
  socketId: string,
  bucketInterval: string,
  filters: SocketReadingFilters = {},
): Promise<SocketReadingBucket[]> => {
  const buckets = await prisma.$queryRaw<SocketReadingBucket[]>(Prisma.sql`
    SELECT
      time_bucket(${bucketInterval}::interval, "timestamp") AS "bucket",
      AVG("voltage") AS "voltage",
      AVG("current") AS "current",
      AVG("power") AS "power",
      last("kwh", "timestamp") - first("kwh", "timestamp") AS "kwh"
    FROM "socket_readings"
    WHERE "socket_id" = ${socketId}
    ${getTimeRangeCondition(filters)}
    GROUP BY "bucket"
    ORDER BY "bucket" DESC
    LIMIT ${SOCKET_READING_LIMIT}
  `);

  return buckets.reverse();
};

/**
 * Retrieves readings for every socket belonging to a device.
 *
 * @param deviceId The device whose socket history is retrieved.
 * @param filters Optional inclusive timestamp bounds.
 * @param bucketInterval Optional interval for aggregated readings; omitted for raw samples.
 * @returns Each socket's name, ID, and matching readings, including sockets without readings.
 * @remarks Each socket returns up to 1,000 raw readings or buckets. Database errors propagate.
 */
export const getDeviceSocketReadings = async (
  deviceId: string,
  filters: SocketReadingFilters = {},
  bucketInterval?: string,
) => {
  const sockets = await prisma.socket.findMany({
    where: { deviceId },
    select: { id: true, name: true },
  });

  return Promise.all(
    sockets.map(async ({ id, name }) => ({
      socketId: id,
      socketName: name,
      readings: bucketInterval
        ? await getBucketedSocketReadings(id, bucketInterval, filters)
        : await getSocketReadings(id, filters),
    })),
  );
};
