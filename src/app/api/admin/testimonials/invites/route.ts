import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

const createInviteSchema = z.object({
  customerName: z.string().trim().max(60).optional().nullable(),
  productId: z.string().trim().optional().nullable(),
  expiresInDays: z.coerce.number().int().min(1).max(60).default(14),
});

export async function GET() {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  const invites = await prisma.testimonialInvite.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(
    {
      invites: invites.map((inv) => ({
        id: inv.id,
        token: inv.token,
        customerName: inv.customerName,
        productId: inv.productId,
        productName: inv.productName,
        usedAt: inv.usedAt?.toISOString() ?? null,
        expiresAt: inv.expiresAt?.toISOString() ?? null,
        createdAt: inv.createdAt.toISOString(),
      })),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = createInviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Parameter tidak valid." },
        { status: 400 }
      );
    }

    let productId: string | null = null;
    let productName: string | null = null;
    if (parsed.data.productId) {
      const product = await prisma.product.findUnique({
        where: { id: parsed.data.productId },
        select: { id: true, name: true },
      });
      if (product) {
        productId = product.id;
        productName = product.name;
      }
    }

    const token = crypto.randomBytes(9).toString("base64url");
    const expiresAt = new Date(
      Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000
    );

    const created = await prisma.testimonialInvite.create({
      data: {
        token,
        customerName: parsed.data.customerName?.trim() || null,
        productId,
        productName,
        expiresAt,
      },
    });

    return NextResponse.json(
      {
        invite: {
          id: created.id,
          token: created.token,
          customerName: created.customerName,
          productId: created.productId,
          productName: created.productName,
          usedAt: null,
          expiresAt: created.expiresAt?.toISOString() ?? null,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/testimonials/invites error:", err);
    return NextResponse.json(
      { error: "Gagal membuat tautan testimoni." },
      { status: 500 }
    );
  }
}
