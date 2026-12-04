/*
  Warnings:

  - You are about to drop the column `paired_at` on the `Device` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Device" DROP COLUMN "paired_at";

-- AlterTable
ALTER TABLE "DeviceUser" ADD COLUMN     "paired_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
