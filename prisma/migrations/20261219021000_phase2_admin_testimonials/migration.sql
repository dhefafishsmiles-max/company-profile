-- CreateEnum
CREATE TYPE "TestimonialStatus" AS ENUM ('PENDING', 'APPROVED', 'HIDDEN');

-- AlterTable
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "is_available" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "store_settings"
ADD COLUMN IF NOT EXISTS "operational_open" TEXT NOT NULL DEFAULT '10.00',
ADD COLUMN IF NOT EXISTS "operational_close" TEXT NOT NULL DEFAULT '18.00',
ADD COLUMN IF NOT EXISTS "min_pre_order_days" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN IF NOT EXISTS "is_accepting_pre_order" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE IF NOT EXISTS "testimonials" (
    "id" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "product_id" TEXT,
    "product_name" TEXT NOT NULL,
    "product_image" TEXT NOT NULL DEFAULT '/images/products/dimsum-kukus.png',
    "rating" INTEGER NOT NULL DEFAULT 5,
    "quote" TEXT NOT NULL,
    "status" "TestimonialStatus" NOT NULL DEFAULT 'PENDING',
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "testimonials_status_sort_order_created_at_idx" ON "testimonials"("status", "sort_order", "created_at");
