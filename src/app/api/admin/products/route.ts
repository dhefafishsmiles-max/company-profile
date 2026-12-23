import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { isSafeMediaUrl, resolveMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const createProductSchema = z.object({
  productLineId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter.").max(100),
  description: z
    .string()
    .trim()
    .min(4, "Deskripsi minimal 4 karakter.")
    .max(240),
  price: z.coerce.number().int().min(1000, "Harga minimal Rp1.000."),
  portionQty: z.coerce.number().int().min(1, "Isi per porsi minimal 1."),
  portionUnit: z.string().trim().min(1).max(30).default("buah"),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Foto produk wajib diisi.")
    .refine(isSafeMediaUrl, "URL foto produk harus berasal dari aset lokal atau bucket Supabase."),
  imagePath: z.string().trim().optional().nullable(),
  isVisible: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
});

function slugifyName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "produk"
  );
}

export async function GET() {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  const products = await prisma.product.findMany({
    orderBy: [
      { productLine: { sortOrder: "asc" } },
      { sortOrder: "asc" },
      { createdAt: "asc" },
    ],
    include: {
      productLine: {
        select: { id: true, slug: true, name: true },
      },
    },
  });

  return NextResponse.json(
    {
      products: products.map((p) => ({
        ...p,
        imageUrl: resolveMediaUrl(p.imageUrl),
        productLineName: p.productLine.name,
      })),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data produk tidak valid." },
        { status: 400 }
      );
    }

    // Resolve target ProductLine (validate provided ID or default to first line)
    const resolvedLine = parsed.data.productLineId
      ? await prisma.productLine.findUnique({
          where: { id: parsed.data.productLineId },
          select: { id: true, slug: true, name: true },
        })
      : await prisma.productLine.findFirst({
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          select: { id: true, slug: true, name: true },
        });

    if (!resolvedLine) {
      return NextResponse.json(
        { error: "Lini produk tidak ditemukan. Buat lini produk terlebih dahulu." },
        { status: 400 }
      );
    }

    const maxOrder = await prisma.product.aggregate({
      where: { productLineId: resolvedLine.id },
      _max: { sortOrder: true },
    });

    const baseSlug = slugifyName(parsed.data.name);
    let created = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidateSlug =
        attempt === 0
          ? baseSlug
          : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        created = await prisma.product.create({
          data: {
            slug: candidateSlug,
            productLineId: resolvedLine.id,
            name: parsed.data.name,
            description: parsed.data.description,
            price: parsed.data.price,
            portionQty: parsed.data.portionQty,
            portionUnit: parsed.data.portionUnit,
            imageUrl: parsed.data.imageUrl,
            imagePath: parsed.data.imagePath ?? null,
            isVisible: parsed.data.isVisible,
            isAvailable: parsed.data.isAvailable,
            sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
          },
          include: {
            productLine: {
              select: { id: true, slug: true, name: true },
            },
          },
        });
        break;
      } catch (err: unknown) {
        const code =
          typeof err === "object" && err !== null && "code" in err
            ? String((err as { code?: unknown }).code)
            : "";
        if (code !== "P2002" || attempt === 4) throw err;
      }
    }

    if (!created) {
      throw new Error("Gagal membuat slug unik produk.");
    }

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json(
      {
        product: {
          ...created,
          imageUrl: resolveMediaUrl(created.imageUrl),
          productLineName: created.productLine.name,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan produk." },
      { status: 500 }
    );
  }
}
