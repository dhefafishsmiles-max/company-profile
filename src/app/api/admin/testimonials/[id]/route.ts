import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { resolveMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const updateTestimonialSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "HIDDEN"]).optional(),
  customerName: z.string().trim().min(2).max(60).optional(),
  quote: z.string().trim().min(10).max(300).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Testimoni tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateTestimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data testimoni tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.testimonial.update({
      where: { id },
      data: parsed.data,
    });

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json({
      testimonial: {
        ...updated,
        productImage: resolveMediaUrl(updated.productImage),
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/testimonials/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status testimoni." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Testimoni tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.testimonial.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/admin/testimonials/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus testimoni." },
      { status: 500 }
    );
  }
}
