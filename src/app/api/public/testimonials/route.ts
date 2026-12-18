import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getApprovedTestimonials } from "@/lib/data";

export const dynamic = "force-dynamic";

const createTestimonialSchema = z.object({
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
  website: z.string().optional(), // honeypot field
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

    // Silent honeypot success for bots
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json(
        {
          ok: true,
          message:
            "Terima kasih! Testimonimu sudah kami terima dan menunggu peninjauan tim YoungYummi.",
        },
        { status: 201 }
      );
    }

    let productName = "Dhedimsum YoungYummi";
    let productImage = "/images/products/dimsum-kukus.png";
    let resolvedProductId: string | null = null;

    if (parsed.data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: parsed.data.productId },
        select: { id: true, name: true, imageUrl: true },
      });
      if (product) {
        resolvedProductId = product.id;
        productName = product.name;
        productImage = product.imageUrl;
      }
    }

    const created = await prisma.testimonial.create({
      data: {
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

    return NextResponse.json(
      {
        ok: true,
        id: created.id,
        status: created.status,
        message:
          "Terima kasih! Testimonimu sudah terkirim dan akan tampil di website setelah ditinjau tim YoungYummi.",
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
