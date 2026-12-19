import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  mapSupabaseUserToAdminProfile,
  requireAdminApiAuth,
} from "@/lib/supabase/admin-auth";
import { deletePublicMedia, isSafeMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Nama tampilan minimal 2 karakter.")
    .max(80, "Nama tampilan maksimal 80 karakter."),
  avatarUrl: z
    .string()
    .trim()
    .refine(isSafeMediaUrl, "URL foto profil harus berasal dari bucket Supabase.")
    .optional()
    .nullable(),
  avatarPath: z.string().trim().optional().nullable(),
});

export async function GET() {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  return NextResponse.json(
    { profile: auth.profile },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data profil tidak valid." },
        { status: 400 }
      );
    }

    const oldAvatarPath = auth.profile.avatarPath;
    const nextAvatarUrl =
      parsed.data.avatarUrl !== undefined
        ? parsed.data.avatarUrl
        : auth.profile.avatarUrl;
    const nextAvatarPath =
      parsed.data.avatarPath !== undefined
        ? parsed.data.avatarPath
        : auth.profile.avatarPath;

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.updateUser({
      data: {
        display_name: parsed.data.displayName,
        avatar_url: nextAvatarUrl,
        avatar_path: nextAvatarPath,
      },
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: error?.message || "Gagal memperbarui profil admin." },
        { status: 500 }
      );
    }

    if (oldAvatarPath && nextAvatarPath !== oldAvatarPath) {
      deletePublicMedia(oldAvatarPath).catch(() => {});
    }

    return NextResponse.json({
      profile: mapSupabaseUserToAdminProfile(data.user),
    });
  } catch (err) {
    console.error("PATCH /api/admin/account/profile error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan profil admin." },
      { status: 500 }
    );
  }
}
