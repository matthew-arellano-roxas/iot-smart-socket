/*
  Warnings:

  - You are about to drop the column `is_on` on the `Device` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Device" DROP COLUMN "is_on",
ADD COLUMN     "is_presence_detected" BOOLEAN NOT NULL DEFAULT false;
