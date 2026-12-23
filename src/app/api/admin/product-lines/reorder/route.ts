import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export async function PATCH(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Daftar urutan lini produk tidak valid." },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      parsed.data.orderedIds.map((id, idx) =>
        prisma.productLine.update({
          where: { id },
          data: { sortOrder: idx + 1 },
        })
      )
    );

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/admin/product-lines/reorder error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan urutan lini produk." },
      { status: 500 }
    );
  }
}
