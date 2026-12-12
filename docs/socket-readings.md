# Socket Readings

The backend stores timestamped voltage, current, power, and energy readings for
each socket in the TimescaleDB `socket_readings` hypertable. Use the service
functions in `backend/src/services/socket-reading.services.ts` to insert or
query readings.

## Store readings

`storeSocketReadings(socketId, readings)` inserts a batch for one existing
socket using one parameterized SQL statement. Pass the socket ID separately;
each reading contains measurement values and may include a `timestamp`. If the
timestamp is omitted, the database uses the current time. The function returns
the number of inserted rows. An empty array returns `0`.

```ts
import { storeSocketReadings } from "@/services/socket-reading.services.js";

const insertedCount = await storeSocketReadings(socketId, [
  { voltage: 220.1, current: 0.4, power: 88, kwh: 12.35 },
  {
    timestamp: new Date(),
    voltage: 219.8,
    current: 0.42,
    power: 92,
    kwh: 12.36,
  },
]);
```

The socket must already exist because each reading references a socket row.
Database errors are propagated to the caller.

## Get raw readings

`getSocketReadings(socketId, filters?)` returns raw samples, ordered from oldest
to newest. It returns at most the latest 1,000 matching rows. `from` and `to`
are optional inclusive timestamp bounds.

```ts
import { getSocketReadings } from "@/services/socket-reading.services.js";

const readings = await getSocketReadings(socketId, {
  from: new Date("2026-12-10T00:00:00Z"),
  to: new Date(),
});
```

Call `getSocketReadings(socketId)` without filters to get the latest 1,000
samples.

## Get time-bucket summaries

`getBucketedSocketReadings(socketId, bucketInterval, filters?)` groups samples
into TimescaleDB `time_bucket` intervals. It is useful for long-range charts
where returning every high-frequency sample would be unnecessary. It returns
at most the latest 1,000 buckets, ordered from oldest to newest.

- Voltage, current, and power are averaged within each bucket.
- `kwh` is calculated as the last reading minus the first reading in each
  bucket. This assumes `kwh` is a cumulative meter value.
- The same optional inclusive `from` and `to` filters can limit the query.
- `bucketInterval` is a PostgreSQL interval string such as `"5 minutes"` or
  `"1 hour"`.

```ts
import { getBucketedSocketReadings } from "@/services/socket-reading.services.js";

const summaries = await getBucketedSocketReadings(socketId, "5 minutes", {
  from: new Date("2026-12-10T00:00:00Z"),
  to: new Date(),
});
```

Each result contains a bucket start time and the aggregated values:

```ts
{
  bucket: new Date(),
  voltage: 220.0,
  current: 0.41,
  power: 90.0,
  kwh: 0.01,
}
```

Bucketing is an optional read-time aggregation; it does not change how raw
readings are stored. The service functions do not create an HTTP endpoint or
process MQTT messages automatically. Call the service from a controller or a
validated MQTT message handler when payload handling is added.
