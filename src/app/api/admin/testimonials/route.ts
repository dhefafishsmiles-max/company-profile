import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { resolveMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  const rows = await prisma.testimonial.findMany({
    orderBy: [{ createdAt: "desc" }, { sortOrder: "asc" }],
  });

  const testimonials = rows.map((t) => ({
    ...t,
    productImage: resolveMediaUrl(t.productImage),
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }));

  const counts = {
    all: testimonials.length,
    pending: testimonials.filter((t) => t.status === "PENDING").length,
    approved: testimonials.filter((t) => t.status === "APPROVED").length,
    hidden: testimonials.filter((t) => t.status === "HIDDEN").length,
  };

  return NextResponse.json(
    { testimonials, counts },
    { headers: { "Cache-Control": "no-store" } }
  );
}
