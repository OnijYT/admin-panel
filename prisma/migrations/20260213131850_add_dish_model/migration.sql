/*
  Warnings:

  - You are about to drop the column `image` on the `Dish` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Dish` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `Category` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Dish" DROP COLUMN "image",
DROP COLUMN "updatedAt";

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");
