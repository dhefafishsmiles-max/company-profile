-- CreateEnum
CREATE TYPE "FaqCategory" AS ENUM ('PESANAN', 'PRODUK', 'PENGIRIMAN');

-- CreateEnum
CREATE TYPE "AnalyticsEventType" AS ENUM ('PAGE_VIEW', 'MENU_VIEW', 'PRODUCT_SELECT', 'WHATSAPP_CHECKOUT');

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "portion_qty" INTEGER NOT NULL,
    "portion_unit" TEXT NOT NULL DEFAULT 'buah',
    "image_url" TEXT NOT NULL,
    "image_path" TEXT,
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "whatsapp_number" TEXT NOT NULL,
    "whatsapp_e164" TEXT NOT NULL,
    "instagram_handle" TEXT NOT NULL,
    "instagram_url" TEXT NOT NULL,
    "area_label" TEXT NOT NULL,
    "full_address" TEXT NOT NULL,
    "google_maps_url" TEXT NOT NULL,
    "operational_hours" TEXT NOT NULL,
    "pre_order_rule" TEXT NOT NULL,
    "shipping_note" TEXT NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faq_items" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" "FaqCategory" NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "faq_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_events" (
    "id" TEXT NOT NULL,
    "type" "AnalyticsEventType" NOT NULL,
    "product_id" TEXT,
    "path" TEXT,
    "session_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_is_visible_sort_order_idx" ON "products"("is_visible", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "faq_items_slug_key" ON "faq_items"("slug");

-- CreateIndex
CREATE INDEX "faq_items_category_sort_order_idx" ON "faq_items"("category", "sort_order");

-- CreateIndex
CREATE INDEX "analytics_events_type_created_at_idx" ON "analytics_events"("type", "created_at");

-- CreateIndex
CREATE INDEX "analytics_events_product_id_idx" ON "analytics_events"("product_id");
