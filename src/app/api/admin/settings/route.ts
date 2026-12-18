import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getStoreSetting } from "@/lib/data";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

const updateSettingsSchema = z.object({
  isAcceptingPreOrder: z.boolean(),
  minPreOrderDays: z.coerce.number().int().min(0).max(30),
  operationalOpen: z.string().trim().min(4).max(10),
  operationalClose: z.string().trim().min(4).max(10),
  whatsappNumber: z.string().trim().min(8).max(30),
  instagramHandle: z.string().trim().min(2).max(60),
  areaLabel: z.string().trim().min(3).max(120),
  fullAddress: z.string().trim().min(5).max(300).optional(),
  googleMapsUrl: z.string().trim().url().optional().or(z.literal("")),
  shippingNote: z.string().trim().min(4).max(300),
});

function normalizeWhatsAppE164(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

function normalizeInstagramUrl(handle: string): string {
  const clean = handle.trim().replace(/^@+/, "");
  return `https://www.instagram.com/${clean}/`;
}

export async function GET() {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  const settings = await getStoreSetting();
  return NextResponse.json(
    { settings },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengaturan tidak valid." },
        { status: 400 }
      );
    }

    const current = await getStoreSetting();
    const d = parsed.data;
    const handle = d.instagramHandle.startsWith("@")
      ? d.instagramHandle
      : `@${d.instagramHandle}`;
    const operationalHours = `${d.operationalOpen}-${d.operationalClose} WIB`;
    const preOrderRule =
      d.minPreOrderDays <= 0
        ? "Pre-order tersedia hari ini"
        : `Pre-order minimal H-${d.minPreOrderDays}`;

    const updated = await prisma.storeSetting.upsert({
      where: { id: "default" },
      update: {
        isAcceptingPreOrder: d.isAcceptingPreOrder,
        minPreOrderDays: d.minPreOrderDays,
        preOrderRule,
        operationalOpen: d.operationalOpen,
        operationalClose: d.operationalClose,
        operationalHours,
        whatsappNumber: d.whatsappNumber,
        whatsappE164: normalizeWhatsAppE164(d.whatsappNumber),
        instagramHandle: handle,
        instagramUrl: normalizeInstagramUrl(handle),
        areaLabel: d.areaLabel,
        fullAddress: d.fullAddress?.trim() || current.fullAddress,
        googleMapsUrl: d.googleMapsUrl?.trim() || current.googleMapsUrl,
        shippingNote: d.shippingNote,
      },
      create: {
        id: "default",
        isAcceptingPreOrder: d.isAcceptingPreOrder,
        minPreOrderDays: d.minPreOrderDays,
        preOrderRule,
        operationalOpen: d.operationalOpen,
        operationalClose: d.operationalClose,
        operationalHours,
        whatsappNumber: d.whatsappNumber,
        whatsappE164: normalizeWhatsAppE164(d.whatsappNumber),
        instagramHandle: handle,
        instagramUrl: normalizeInstagramUrl(handle),
        areaLabel: d.areaLabel,
        fullAddress: d.fullAddress?.trim() || current.fullAddress,
        googleMapsUrl: d.googleMapsUrl?.trim() || current.googleMapsUrl,
        shippingNote: d.shippingNote,
      },
    });

    revalidatePath("/");
    revalidatePath("/produk");
    revalidatePath("/cara-pesan");
    revalidatePath("/faq");
    revalidatePath("/tentang-kami");

    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error("PATCH /api/admin/settings error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan pemesanan." },
      { status: 500 }
    );
  }
}
