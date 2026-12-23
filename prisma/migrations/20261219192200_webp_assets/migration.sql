-- Update default product_image to WebP
ALTER TABLE "testimonials"
  ALTER COLUMN "product_image" SET DEFAULT '/images/products/dimsum-kukus.webp';

-- Migrate local static product image URLs from .png to .webp (external Supabase URLs untouched)
UPDATE "products"
  SET "image_url" = REGEXP_REPLACE("image_url", '\.png$', '.webp')
  WHERE "image_url" LIKE '/images/products/%.png';

UPDATE "testimonials"
  SET "product_image" = REGEXP_REPLACE("product_image", '\.png$', '.webp')
  WHERE "product_image" LIKE '/images/products/%.png';
