/*
  Warnings:

  - You are about to drop the column `composition` on the `Dish` table. All the data in the column will be lost.
  - You are about to drop the column `image_path` on the `Dish` table. All the data in the column will be lost.
  - You are about to drop the column `weight` on the `Dish` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `Dish` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Dish" DROP COLUMN "composition",
DROP COLUMN "image_path",
DROP COLUMN "weight",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
