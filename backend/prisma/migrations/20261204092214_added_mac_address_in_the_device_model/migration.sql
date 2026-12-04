/*
  Warnings:

  - A unique constraint covering the columns `[mac_address]` on the table `Device` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `mac_address` to the `Device` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "mac_address" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Device_mac_address_key" ON "Device"("mac_address");
