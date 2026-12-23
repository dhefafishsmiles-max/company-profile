-- CreateTable
CREATE TABLE IF NOT EXISTS "product_lines" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "logo_url" TEXT NOT NULL,
    "logo_path" TEXT,
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_lines_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "product_lines_slug_key" ON "product_lines"("slug");
CREATE INDEX IF NOT EXISTS "product_lines_is_visible_sort_order_idx" ON "product_lines"("is_visible", "sort_order");

-- Seed default Dhedimsum line so existing products migrate seamlessly
INSERT INTO "product_lines" ("id", "slug", "name", "description", "logo_url", "is_visible", "sort_order", "created_at", "updated_at")
VALUES (
    'line-dhedimsum',
    'dhedimsum',
    'Dhedimsum',
    'Tiga pilihan dimsum dari YoungYummi. Pilih satu atau beberapa varian sekaligus.',
    '/images/logo-dhedimsum.webp',
    true,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO NOTHING;

-- AlterTable: add product_line_id nullable first, backfill, then enforce NOT NULL
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "product_line_id" TEXT;

UPDATE "products"
SET "product_line_id" = (SELECT "id" FROM "product_lines" WHERE "slug" = 'dhedimsum' LIMIT 1)
WHERE "product_line_id" IS NULL;

ALTER TABLE "products" ALTER COLUMN "product_line_id" SET NOT NULL;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "products_product_line_id_is_visible_sort_order_idx" ON "products"("product_line_id", "is_visible", "sort_order");

-- AddForeignKey (idempotent)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'products_product_line_id_fkey'
    ) THEN
        ALTER TABLE "products"
        ADD CONSTRAINT "products_product_line_id_fkey"
        FOREIGN KEY ("product_line_id") REFERENCES "product_lines"("id")
        ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END $$;
