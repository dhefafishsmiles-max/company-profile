import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { deletePublicMedia, isSafeMediaUrl, resolveMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const updateProductSchema = z.object({
  productLineId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(4).max(240).optional(),
  price: z.coerce.number().int().min(1000).optional(),
  portionQty: z.coerce.number().int().min(1).optional(),
  portionUnit: z.string().trim().min(1).max(30).optional(),
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .refine(isSafeMediaUrl, "URL foto produk harus berasal dari aset lokal atau bucket Supabase.")
    .optional(),
  imagePath: z.string().trim().optional().nullable(),
  isVisible: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data produk tidak valid." },
        { status: 400 }
      );
    }

    if (parsed.data.productLineId) {
      const lineExists = await prisma.productLine.findUnique({
        where: { id: parsed.data.productLineId },
        select: { id: true },
      });
      if (!lineExists) {
        return NextResponse.json(
          { error: "Lini produk yang dipilih tidak ditemukan." },
          { status: 400 }
        );
      }
    }

    const oldPath = existing.imagePath;
    const nextPath =
      parsed.data.imagePath !== undefined
        ? parsed.data.imagePath
        : existing.imagePath;

    const updated = await prisma.product.update({
      where: { id },
      data: parsed.data,
      include: {
        productLine: {
          select: { id: true, slug: true, name: true },
        },
      },
    });

    if (oldPath && nextPath !== oldPath) {
      deletePublicMedia(oldPath).catch(() => {});
    }

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json({
      product: {
        ...updated,
        imageUrl: resolveMediaUrl(updated.imageUrl),
        productLineName: updated.productLine.name,
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/products/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan produk." },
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
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.product.delete({ where: { id } });

    if (existing.imagePath) {
      deletePublicMedia(existing.imagePath).catch(() => {});
    }

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/admin/products/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus produk." },
      { status: 500 }
    );
  }
}
