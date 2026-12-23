import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "./server";
import { resolveMediaUrl } from "@/lib/storage";

export interface AdminUserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  avatarPath: string | null;
  initials: string;
}

function stripWrappingQuotes(value: string): string {
  return value.trim().replace(/^["']+|["']+$/g, "").trim();
}

export function isEmailAllowedAdmin(email?: string | null): boolean {
  if (!email) return false;
  const rawList = stripWrappingQuotes(process.env.ADMIN_ALLOWED_EMAILS || "");
  if (!rawList) return true;
  const allowed = rawList
    .split(/[,;\n]+/)
    .map((e) => stripWrappingQuotes(e).toLowerCase())
    .filter(Boolean);
  if (allowed.length === 0) return true;
  return allowed.includes(email.trim().toLowerCase());
}

export function mapSupabaseUserToAdminProfile(user: User): AdminUserProfile {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawName =
    typeof meta.display_name === "string" && meta.display_name.trim()
      ? meta.display_name.trim()
      : typeof meta.full_name === "string" && meta.full_name.trim()
        ? meta.full_name.trim()
        : "Admin YoungYummi";
  const rawAvatarUrl =
    typeof meta.avatar_url === "string" && meta.avatar_url.trim()
      ? resolveMediaUrl(meta.avatar_url.trim())
      : null;
  const rawAvatarPath =
    typeof meta.avatar_path === "string" && meta.avatar_path.trim()
      ? meta.avatar_path.trim()
      : null;

  const initials =
    rawName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "A";

  return {
    id: user.id,
    email: user.email || "",
    displayName: rawName,
    avatarUrl: rawAvatarUrl,
    avatarPath: rawAvatarPath,
    initials,
  };
}

export async function getCurrentAdminUser(): Promise<{
  user: User;
  profile: AdminUserProfile;
} | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !isEmailAllowedAdmin(user.email)) {
      return null;
    }

    return {
      user,
      profile: mapSupabaseUserToAdminProfile(user),
    };
  } catch {
    return null;
  }
}

export async function requireAdminApiAuth(): Promise<
  | { ok: true; user: User; profile: AdminUserProfile }
  | { ok: false; response: NextResponse }
> {
  const session = await getCurrentAdminUser();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Sesi admin tidak valid atau sudah berakhir. Silakan masuk kembali." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, user: session.user, profile: session.profile };
}
