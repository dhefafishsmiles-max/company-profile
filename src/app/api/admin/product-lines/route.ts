import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { isSafeMediaUrl, resolveMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const createProductLineSchema = z.object({
  name: z.string().trim().min(2, "Nama lini produk minimal 2 karakter.").max(80),
  description: z
    .string()
    .trim()
    .min(4, "Deskripsi singkat minimal 4 karakter.")
    .max(240),
  logoUrl: z
    .string()
    .trim()
    .min(1, "Logo lini produk wajib diunggah.")
    .refine(
      isSafeMediaUrl,
      "URL logo harus berasal dari aset lokal atau bucket Supabase."
    ),
  logoPath: z.string().trim().optional().nullable(),
  isVisible: z.boolean().default(true),
});

function slugifyLineName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "lini-produk"
  );
}

export async function GET() {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  const lines = await prisma.productLine.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return NextResponse.json(
    {
      productLines: lines.map((line) => ({
        id: line.id,
        slug: line.slug,
        name: line.name,
        description: line.description,
        logoUrl: resolveMediaUrl(line.logoUrl),
        logoPath: line.logoPath,
        isVisible: line.isVisible,
        sortOrder: line.sortOrder,
        productCount: line._count.products,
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
    const parsed = createProductLineSchema.safeParse(body);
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

    const maxOrder = await prisma.productLine.aggregate({
      _max: { sortOrder: true },
    });

    const baseSlug = slugifyLineName(parsed.data.name);
    let created = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidateSlug =
        attempt === 0
          ? baseSlug
          : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        created = await prisma.productLine.create({
          data: {
            slug: candidateSlug,
            name: parsed.data.name,
            description: parsed.data.description,
            logoUrl: parsed.data.logoUrl,
            logoPath: parsed.data.logoPath ?? null,
            isVisible: parsed.data.isVisible,
            sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
          },
          include: {
            _count: { select: { products: true } },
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
      throw new Error("Gagal membuat slug unik lini produk.");
    }

    revalidatePath("/");
    revalidatePath("/produk");

    return NextResponse.json(
      {
        productLine: {
          id: created.id,
          slug: created.slug,
          name: created.name,
          description: created.description,
          logoUrl: resolveMediaUrl(created.logoUrl),
          logoPath: created.logoPath,
          isVisible: created.isVisible,
          sortOrder: created.sortOrder,
          productCount: created._count.products,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/product-lines error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan lini produk." },
      { status: 500 }
    );
  }
}
