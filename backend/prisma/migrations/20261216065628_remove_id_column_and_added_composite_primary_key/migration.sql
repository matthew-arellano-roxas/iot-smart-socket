/*
  Warnings:

  - The primary key for the `UserDevice` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `UserDevice` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "UserDevice_user_id_device_id_key";

-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "registered_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "UserDevice" DROP CONSTRAINT "UserDevice_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "UserDevice_pkey" PRIMARY KEY ("user_id", "device_id");
