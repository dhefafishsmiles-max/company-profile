import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApprovedTestimonials } from "@/lib/data";

export const dynamic = "force-dynamic";

const createTestimonialSchema = z.object({
  token: z
    .string()
    .trim()
    .min(6, "Tautan undangan testimoni tidak valid.")
    .max(64),
  customerName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(60, "Nama maksimal 60 karakter."),
  productId: z.string().trim().optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  quote: z
    .string()
    .trim()
    .min(10, "Tulis testimoni minimal 10 karakter ya.")
    .max(300, "Testimoni maksimal 300 karakter."),
});

export async function GET() {
  const testimonials = await getApprovedTestimonials();
  return NextResponse.json(
    { testimonials },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = createTestimonialSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Isian testimoni belum lengkap." },
        { status: 400 }
      );
    }

    const invite = await prisma.testimonialInvite.findUnique({
      where: { token: parsed.data.token },
    });

    if (!invite) {
      return NextResponse.json(
        { error: "Tautan undangan testimoni tidak valid." },
        { status: 403 }
      );
    }

    if (invite.usedAt) {
      return NextResponse.json(
        { error: "Tautan testimoni ini sudah pernah digunakan." },
        { status: 410 }
      );
    }

    if (invite.expiresAt && invite.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Tautan testimoni ini sudah kedaluwarsa." },
        { status: 410 }
      );
    }

    let productName = invite.productName || "Dhedimsum YoungYummi";
    let productImage = "/images/products/dimsum-kukus.webp";
    let resolvedProductId: string | null = invite.productId ?? null;

    const targetProductId = parsed.data.productId || invite.productId;
    if (targetProductId) {
      const product = await prisma.product.findUnique({
        where: { id: targetProductId },
        select: { id: true, name: true, imageUrl: true },
      });
      if (product) {
        resolvedProductId = product.id;
        productName = product.name;
        productImage = product.imageUrl;
      }
    }

    // Atomically mark invite used and create PENDING testimonial (prevents double-submit race)
    const created = await prisma.$transaction(async (tx) => {
      const claim = await tx.testimonialInvite.updateMany({
        where: { id: invite.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (claim.count === 0) {
        return null;
      }

      return tx.testimonial.create({
        data: {
          inviteId: invite.id,
          customerName: parsed.data.customerName,
          productId: resolvedProductId,
          productName,
          productImage,
          rating: parsed.data.rating,
          quote: parsed.data.quote,
          status: "PENDING",
          isSample: false,
        },
        select: {
          id: true,
          status: true,
          createdAt: true,
        },
      });
    });

    if (!created) {
      return NextResponse.json(
        { error: "Tautan testimoni ini sudah pernah digunakan." },
        { status: 410 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        status: created.status,
        message:
          "Terima kasih banyak! Testimonimu sudah kami terima dan akan segera tampil setelah ditinjau tim YoungYummi.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/public/testimonials error:", err);
    return NextResponse.json(
      { error: "Maaf, testimoni gagal dikirim. Coba lagi sebentar ya." },
      { status: 500 }
    );
  }
}
