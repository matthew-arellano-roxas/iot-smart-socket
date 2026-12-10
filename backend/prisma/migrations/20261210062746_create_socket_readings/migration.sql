-- Enable TimescaleDB
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- CreateTable
CREATE TABLE "socket_readings" (
    "id" TEXT NOT NULL,
    "socket_id" TEXT NOT NULL,
    "timestamp" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "voltage" DOUBLE PRECISION,
    "current" DOUBLE PRECISION,
    "power" DOUBLE PRECISION,
    "kwh" DOUBLE PRECISION,

    CONSTRAINT "socket_readings_pkey"
        PRIMARY KEY ("id", "timestamp")
);

-- CreateIndex
CREATE INDEX "socket_readings_socket_id_timestamp_idx"
ON "socket_readings"("socket_id", "timestamp");

-- AddForeignKey
ALTER TABLE "socket_readings"
ADD CONSTRAINT "socket_readings_socket_id_fkey"
FOREIGN KEY ("socket_id")
REFERENCES "Socket"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- Convert to hypertable
SELECT create_hypertable(
    'socket_readings',
    by_range('timestamp'),
    if_not_exists => TRUE
);
