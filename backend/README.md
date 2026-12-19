# Backend

The backend provides the Express API, Better Auth integration, MQTT ingestion,
Socket.IO rooms, Redis-backed device-info caching, and TimescaleDB persistence.

## Requirements

- Node.js 20 or later and npm
- Docker Compose

## Local setup

From the repository root, start PostgreSQL/TimescaleDB, Mosquitto, and Redis:

```powershell
docker compose up -d
```

From `backend`, install dependencies and create the development environment
file:

```powershell
npm install
Copy-Item .env.example .env.development
```

Edit `.env.development` before starting the server. The Compose defaults are
already shown in `.env.example`; change the local-only passwords and
`DEVICE_REGISTRATION_SECRET` before exposing services outside your machine.
The backend loads `.env.development` by default, or `.env.<NODE_ENV>` when
`NODE_ENV` is set.

Apply database migrations and start the development server:

```powershell
npx prisma migrate dev
npm run dev
```

The API and Socket.IO server listen on `http://localhost:3000` by default.

## Common commands

Run these commands from `backend`:

```powershell
npx prisma validate
npx prisma generate
npx prisma migrate status
npm run build
npm test
npx eslint src
```

`npm start` runs the compiled server in `dist`; build first with `npm run build`:

```powershell
npm start
```

`npm test` runs the service unit tests with mocked Prisma, Redis, MQTT, and
Socket.IO dependencies; it does not require a running database or broker.
Request bodies and query strings are validated with route-level Zod middleware;
invalid inputs use the standard `VALIDATION_ERROR` response.
Each feature keeps its Zod schemas and inferred input types alongside its
response types under `src/features`.

## Environment variables

| Variable                     | Purpose                                                                | Local example                                                    |
| ---------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `NODE_ENV`                   | Selects the `.env` file                                                | `development`                                                    |
| `PORT`                       | HTTP and Socket.IO port                                                | `3000`                                                           |
| `DATABASE_URL`               | PostgreSQL connection for Prisma                                       | `postgresql://postgres:postgres@localhost:5432/iot-smart-socket` |
| `REDIS_URL`                  | Redis connection for Better Auth, pairing codes, and device-info cache | `redis://:your_strong_password@localhost:6379`                   |
| `MQTT_BROKER_URL`            | MQTT broker connection                                                 | `mqtt://localhost:1883`                                          |
| `DEVICE_REGISTRATION_SECRET` | Bearer secret for device registration endpoints                        | Replace with a long random value                                 |

See [`.env.example`](./.env.example) for the complete template and the
[database guide](../docs/database.md) for migration details.

## HTTP API

All device routes are mounted at `/api/devices`.

| Method   | Path                                          | Access                                    |
| -------- | --------------------------------------------- | ----------------------------------------- |
| `GET`    | `/health`                                     | Public health check                       |
| `GET`    | `/api/devices`                                | Authenticated account                     |
| `GET`    | `/api/devices/summary`                        | Authenticated account                     |
| `GET`    | `/api/devices/:deviceId/events`               | Authenticated paired account              |
| `GET`    | `/api/devices/:deviceId/readings`             | Authenticated paired account              |
| `GET`    | `/api/devices/:deviceId/sockets`              | Authenticated paired account              |
| `GET`    | `/api/devices/:deviceId/sockets/:socketId`    | Authenticated paired account              |
| `GET`    | `/api/devices/:deviceId/sockets/:socketId/events` | Authenticated paired account           |
| `PATCH`  | `/api/devices/:deviceId/sockets/:socketId`    | Authenticated paired account              |
| `POST`   | `/api/devices/:deviceId/sockets/turn-off-all` | Authenticated paired account              |
| `POST`   | `/api/devices/register`                       | `DEVICE_REGISTRATION_SECRET` bearer token |
| `POST`   | `/api/devices/request-pairing-code`           | `DEVICE_REGISTRATION_SECRET` bearer token |
| `POST`   | `/api/devices/pair`                           | Authenticated account                     |
| `GET`    | `/api/devices/:deviceId`                      | Authenticated paired account              |
| `PATCH`  | `/api/devices/:deviceId`                      | Authenticated paired account              |
| `DELETE` | `/api/devices/:deviceId`                      | Authenticated paired account              |

The device summary returns `totalDevices`, `onlineDevices`, and `activeSockets`
for devices paired with the authenticated account. Active sockets are those
with `isActive: true`.

The readings endpoint returns history for every socket on the paired device.
Use either `period` (`hour`, `day`, `week`, or `month`) for a rolling period
ending now, or `from` and `to` for a custom range of ISO 8601 timestamps with a
timezone offset. Period queries return bucketed data by default: 5-minute
buckets for an hour, hourly buckets for a day, and daily buckets for a week or
month. Set `interval` (`1 minute`, `5 minutes`, `15 minutes`, `1 hour`,
`1 day`, or `1 month`) to choose another bucket size. Custom ranges return raw
readings unless `interval` is set. The response includes sockets with no
matching readings; each socket is limited to the latest 1,000 readings or
buckets.

Device registration accepts a colon-separated MAC address and optional name.
Its response includes the full device record under `device`, including each
socket's scalar fields and configuration in `device.sockets`, and an
`alreadyRegistered` flag. Socket configuration is nullable for existing
sockets that do not have one.
Pairing-code requests accept `deviceId` (the registration response's
`device.id`); pairing accepts `{ "pairCode": "8-character-code" }`. A pairing
code expires after 10 minutes and can be redeemed once. Pairing-code responses
include the device's sockets, and successful pairing returns the sockets with
the paired device. Better Auth endpoints are mounted under `/api/auth`.

Socket routes can list sockets, retrieve one socket, or publish control changes
using `PATCH` with an optional `name` and/or `isActive` field. The
`turn-off-all` action publishes an off command for each socket on the device.
All socket routes require a signed-in user paired with the requested device;
socket-specific routes also verify that the socket belongs to that device.
Device and socket event-history routes return the latest events first. Their
optional `limit` query parameter defaults to 50 and accepts values from 1 to 100.

## MQTT input

The backend subscribes to data topics beginning with `/data`. The firmware
publishes JSON payloads:

| Topic                                                  | Payload fields                                         |
| ------------------------------------------------------ | ------------------------------------------------------ |
| `/data/devices/{deviceId}/info`                        | `uptimeMins`, `connection`, `status`, `isFireDetected` |
| `/data/devices/{deviceId}/events`                      | `event`, optional `payload`, `occurredAt`              |
| `/data/devices/{deviceId}/sockets/{socketId}/electric` | `voltage`, `ampere`, `power`                           |
| `/data/devices/{deviceId}/sockets/{socketId}/events`   | `event`, optional `payload`, `occurredAt`              |

Device events use the `DeviceEvent` values and socket events use
`DeviceSocketEvent` values in
[`mqtt.payload.types.ts`](./src/types/mqtt.payload.types.ts). Device and socket
event timestamps must be valid date strings.

Device info example:

```json
{
  "uptimeMins": 120,
  "connection": "online",
  "status": "normal",
  "isFireDetected": false
}
```

Electric reading example:

```json
{
  "voltage": 220.1,
  "ampere": 0.4,
  "power": 88
}
```

Event example:

```json
{
  "eventType": "FIRE_DETECTED",
  "eventData": {
    "sensor": "flame"
  },
  "occurredAt": "2026-12-13T12:00:00.000Z"
}
```

Device event values are `FIRE_DETECTED`, `POWER_LOSS`,
`UNATTENDED_SOCKETS`, `ROOM_OCCUPIED`, and `INTERNET_LOSS`. Socket event values
are `OVERCURRENT_DETECTED`, `SHORT_CIRCUIT_DETECTED`, and `AUTO_OFF`. Both
event payloads require `occurredAt` as an ISO 8601 date-time with a timezone;
the backend stores this device-provided time as the event's `createdAt`.

Electrical readings are emitted immediately as `socket:reading` and buffered
per socket for database writes: a batch flushes at 50 readings or every 5
seconds. MQTT `ampere` maps to the history `current` field; energy is not
provided by this payload.

Device-info state is compared against Redis first. On a cache miss, the handler
reads the current database values. It writes only changed state fields
(`isOnline`, `isFireDetected`, `isPresenceDetected`, and `status`) to the
database, then caches the latest state in Redis for five minutes. The handler
also emits the full payload, including `uptimeMins`, to the authorized device
room as `device:info`.

Both event topics store each event in the database using the device-provided
`occurredAt` value as `createdAt`. After the database write succeeds, the
backend emits the event payload as `device:event` or `socket:event`.

## Socket.IO

Socket.IO shares the HTTP server and port. Clients must authenticate with a
Better Auth session, then request access to a device room using `device:join`
with the device ID. The backend verifies the account-device pairing before
joining the room. Unpairing removes that user's sockets from the room.
The `device:join` acknowledgement returns `{ ok: true }` on success or
`{ ok: false, error }` when the request is invalid or access is denied.

| Server event     | Payload                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| `device:uptime`  | `{ deviceId, uptimeMins }`                                                                          |
| `socket:reading` | `{ deviceId, socketId, timestamp, payload }`                                                        |
| `device:event`   | Persisted device event with `id`, `eventType`, `eventData`, and `createdAt`                         |
| `socket:event`   | Persisted socket event with `id`, `deviceId`, `socketId`, `eventType`, `eventData`, and `createdAt` |

The frontend does not yet include Socket.IO client integration. See the
[architecture guide](../docs/architecture.md) for data flow and the
[database guide](../docs/database.md) for storage details.
