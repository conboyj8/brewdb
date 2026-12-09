-- CreateEnum
CREATE TYPE "BrewMethod" AS ENUM ('V60', 'KALITA_WAVE', 'CHEMEX', 'AEROPRESS', 'FRENCH_PRESS', 'CLEVER', 'ESPRESSO', 'MOKA_POT', 'COLD_BREW', 'OTHER');

-- CreateTable
CREATE TABLE "brew" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "beanId" TEXT,
    "method" "BrewMethod" NOT NULL,
    "brewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "doseG" DECIMAL(5,1) NOT NULL,
    "waterG" DECIMAL(6,1),
    "yieldG" DECIMAL(5,1),
    "waterTempC" DECIMAL(4,1),
    "grinder" VARCHAR(60),
    "grindSetting" VARCHAR(30),
    "totalTimeS" INTEGER,
    "params" JSONB NOT NULL DEFAULT '{}',
    "rating" INTEGER NOT NULL,
    "extraction" INTEGER,
    "acidity" INTEGER,
    "sweetness" INTEGER,
    "body" INTEGER,
    "bitterness" INTEGER,
    "notes" VARCHAR(2000),
    "nextTime" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brew_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "brew_userId_brewedAt_idx" ON "brew"("userId", "brewedAt" DESC);

-- CreateIndex
CREATE INDEX "brew_userId_method_brewedAt_idx" ON "brew"("userId", "method", "brewedAt" DESC);

-- CreateIndex
CREATE INDEX "brew_beanId_brewedAt_idx" ON "brew"("beanId", "brewedAt" DESC);

-- AddForeignKey
ALTER TABLE "brew" ADD CONSTRAINT "brew_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brew" ADD CONSTRAINT "brew_beanId_fkey" FOREIGN KEY ("beanId") REFERENCES "bean"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Prisma can't declare CHECK constraints, so these are added by hand. They back
-- up validation: a bad write that gets past it still can't store a bad value.
-- NULL passes a CHECK, so the optional columns stay optional.
ALTER TABLE "brew"
    ADD CONSTRAINT "brew_rating_check" CHECK ("rating" BETWEEN 1 AND 10),
    ADD CONSTRAINT "brew_extraction_check" CHECK ("extraction" BETWEEN -2 AND 2),
    ADD CONSTRAINT "brew_acidity_check" CHECK ("acidity" BETWEEN 1 AND 5),
    ADD CONSTRAINT "brew_sweetness_check" CHECK ("sweetness" BETWEEN 1 AND 5),
    ADD CONSTRAINT "brew_body_check" CHECK ("body" BETWEEN 1 AND 5),
    ADD CONSTRAINT "brew_bitterness_check" CHECK ("bitterness" BETWEEN 1 AND 5),
    ADD CONSTRAINT "brew_doseG_check" CHECK ("doseG" > 0),
    ADD CONSTRAINT "brew_waterG_check" CHECK ("waterG" > 0),
    ADD CONSTRAINT "brew_yieldG_check" CHECK ("yieldG" > 0);
