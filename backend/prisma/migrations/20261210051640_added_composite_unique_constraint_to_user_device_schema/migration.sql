/*
  Warnings:

  - You are about to drop the column `configs` on the `Socket` table. All the data in the column will be lost.
  - You are about to drop the `Identity` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[user_id,device_id]` on the table `UserDevice` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "DeviceEvent" DROP CONSTRAINT "DeviceEvent_device_id_fkey";

-- DropForeignKey
ALTER TABLE "Identity" DROP CONSTRAINT "Identity_user_id_fkey";

-- DropForeignKey
ALTER TABLE "Socket" DROP CONSTRAINT "Socket_device_id_fkey";

-- DropForeignKey
ALTER TABLE "UserDevice" DROP CONSTRAINT "UserDevice_device_id_fkey";

-- DropForeignKey
ALTER TABLE "UserDevice" DROP CONSTRAINT "UserDevice_user_id_fkey";

-- AlterTable
ALTER TABLE "Socket" DROP COLUMN "configs";

-- DropTable
DROP TABLE "Identity";

-- CreateTable
CREATE TABLE "SocketConfiguration" (
    "id" TEXT NOT NULL,
    "idle_minutes" INTEGER NOT NULL DEFAULT 10,
    "reminder_count" INTEGER NOT NULL DEFAULT 3,
    "interval_minutes" INTEGER NOT NULL DEFAULT 5,
    "auto_off" BOOLEAN NOT NULL DEFAULT true,
    "socket_id" TEXT NOT NULL,

    CONSTRAINT "SocketConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocketReading" (
    "id" TEXT NOT NULL,
    "socket_id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "voltage" DOUBLE PRECISION,
    "current" DOUBLE PRECISION,
    "power" DOUBLE PRECISION,
    "kwh" DOUBLE PRECISION,

    CONSTRAINT "SocketReading_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SocketConfiguration_socket_id_key" ON "SocketConfiguration"("socket_id");

-- CreateIndex
CREATE INDEX "SocketReading_socket_id_timestamp_idx" ON "SocketReading"("socket_id", "timestamp");

-- CreateIndex
CREATE INDEX "DeviceEvent_device_id_idx" ON "DeviceEvent"("device_id");

-- CreateIndex
CREATE INDEX "Socket_device_id_idx" ON "Socket"("device_id");

-- CreateIndex
CREATE INDEX "UserDevice_device_id_idx" ON "UserDevice"("device_id");

-- CreateIndex
CREATE INDEX "UserDevice_user_id_idx" ON "UserDevice"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "UserDevice_user_id_device_id_key" ON "UserDevice"("user_id", "device_id");

-- AddForeignKey
ALTER TABLE "DeviceEvent" ADD CONSTRAINT "DeviceEvent_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocketConfiguration" ADD CONSTRAINT "SocketConfiguration_socket_id_fkey" FOREIGN KEY ("socket_id") REFERENCES "Socket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocketReading" ADD CONSTRAINT "SocketReading_socket_id_fkey" FOREIGN KEY ("socket_id") REFERENCES "Socket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Socket" ADD CONSTRAINT "Socket_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDevice" ADD CONSTRAINT "UserDevice_device_id_fkey" FOREIGN KEY ("device_id") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDevice" ADD CONSTRAINT "UserDevice_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
