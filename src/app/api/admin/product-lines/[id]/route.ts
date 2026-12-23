import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import {
  deletePublicMedia,
  isSafeMediaUrl,
  resolveMediaUrl,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

const updateProductLineSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(4).max(240).optional(),
  logoUrl: z
    .string()
    .trim()
    .min(1)
    .refine(
      isSafeMediaUrl,
      "URL logo harus berasal dari aset lokal atau bucket Supabase."
    )
    .optional(),
  logoPath: z.string().trim().optional().nullable(),
  isVisible: z.boolean().optional(),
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
    const existing = await prisma.productLine.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Lini produk tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateProductLineSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Data lini produk tidak valid.",
        },
        { status: 400 }
      );
    }

    const oldPath = existing.logoPath;
    const nextPath =
      parsed.data.logoPath !== undefined
        ? parsed.data.logoPath
        : existing.logoPath;

    const updated = await prisma.productLine.update({
      where: { id },
      data: parsed.data,
      include: {
        _count: { select: { products: true } },
      },
    });

    if (oldPath && nextPath !== oldPath) {
      deletePublicMedia(oldPath).catch(() => {});
    }

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json({
      productLine: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        description: updated.description,
        logoUrl: resolveMediaUrl(updated.logoUrl),
        logoPath: updated.logoPath,
        isVisible: updated.isVisible,
        sortOrder: updated.sortOrder,
        productCount: updated._count.products,
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/product-lines/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan lini produk." },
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
    const existing = await prisma.productLine.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Lini produk tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing._count.products > 0) {
      return NextResponse.json(
        {
          error: `Lini "${existing.name}" masih memiliki ${existing._count.products} produk. Pindahkan atau hapus produknya terlebih dahulu.`,
        },
        { status: 409 }
      );
    }

    await prisma.productLine.delete({ where: { id } });

    if (existing.logoPath) {
      deletePublicMedia(existing.logoPath).catch(() => {});
    }

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/admin/product-lines/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus lini produk." },
      { status: 500 }
    );
  }
}
