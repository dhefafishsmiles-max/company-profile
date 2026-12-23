import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES,
  createSignedImageUploadUrl,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

const signedUploadSchema = z.object({
  folder: z.enum(["products", "avatars", "brands"]),
  filename: z.string().trim().min(1).max(160),
  contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  fileSize: z
    .number()
    .int()
    .positive()
    .max(MAX_IMAGE_FILE_SIZE_BYTES, "Ukuran gambar maksimal 3 MB."),
});

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = signedUploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Parameter upload tidak valid." },
        { status: 400 }
      );
    }

    const result = await createSignedImageUploadUrl(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal membuat Signed Upload URL.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
