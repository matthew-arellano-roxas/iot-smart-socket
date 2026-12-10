/*
  Warnings:

  - You are about to drop the `SocketReading` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SocketReading" DROP CONSTRAINT "SocketReading_socket_id_fkey";

-- DropIndex
DROP INDEX "socket_readings_timestamp_idx";

-- DropTable
DROP TABLE "SocketReading";
