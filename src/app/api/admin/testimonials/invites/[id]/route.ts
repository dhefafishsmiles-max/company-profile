import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await prisma.testimonialInvite.findUnique({
      where: { id },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "Tautan undangan tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.testimonialInvite.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/admin/testimonials/invites/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus tautan undangan." },
      { status: 500 }
    );
  }
}
