-- CreateEnum
CREATE TYPE "Process" AS ENUM ('WASHED', 'NATURAL', 'HONEY', 'ANAEROBIC', 'WET_HULLED', 'OTHER');

-- CreateEnum
CREATE TYPE "RoastLevel" AS ENUM ('LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK');

-- CreateTable
CREATE TABLE "bean" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "roaster" VARCHAR(80) NOT NULL,
    "origin" VARCHAR(80),
    "process" "Process",
    "roastLevel" "RoastLevel",
    "roastDate" DATE,
    "varietal" VARCHAR(80),
    "tastingNotes" VARCHAR(200),
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bean_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "bean_userId_archivedAt_idx" ON "bean"("userId", "archivedAt");

-- AddForeignKey
ALTER TABLE "bean" ADD CONSTRAINT "bean_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
