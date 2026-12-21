-- AlterTable
ALTER TABLE "products" ADD COLUMN     "concerns" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "isBestseller" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isNew" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "skinTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "weightOrVolume" TEXT;

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "heroHeading" TEXT NOT NULL DEFAULT 'Skin that glows.
Colour that stays.',
ADD COLUMN     "welcomeOfferPercent" INTEGER NOT NULL DEFAULT 20;
