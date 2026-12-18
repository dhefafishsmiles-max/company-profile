-- AlterTable
ALTER TABLE "testimonials" ADD COLUMN IF NOT EXISTS "invite_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "testimonials_invite_id_key" ON "testimonials"("invite_id");

-- CreateTable
CREATE TABLE IF NOT EXISTS "testimonial_invites" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "customer_name" TEXT,
    "product_id" TEXT,
    "product_name" TEXT,
    "used_at" TIMESTAMP(3),
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "testimonial_invites_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "testimonial_invites_token_key" ON "testimonial_invites"("token");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "testimonial_invites_created_at_idx" ON "testimonial_invites"("created_at");
