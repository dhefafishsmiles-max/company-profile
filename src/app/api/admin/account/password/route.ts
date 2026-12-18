import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Masukkan kata sandi saat ini."),
    newPassword: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter.")
      .max(128),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi baru."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Isian kata sandi tidak valid." },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey || !auth.profile.email) {
      return NextResponse.json(
        { error: "Konfigurasi autentikasi belum lengkap." },
        { status: 500 }
      );
    }

    // Verify current password without touching browser cookies
    const verifier = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: verifyErr } = await verifier.auth.signInWithPassword({
      email: auth.profile.email,
      password: parsed.data.currentPassword,
    });

    if (verifyErr) {
      return NextResponse.json(
        { error: "Kata sandi saat ini tidak sesuai." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { error: updateErr } = await supabase.auth.updateUser({
      password: parsed.data.newPassword,
    });

    if (updateErr) {
      return NextResponse.json(
        { error: updateErr.message || "Gagal memperbarui kata sandi." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui.",
    });
  } catch (err) {
    console.error("POST /api/admin/account/password error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah kata sandi." },
      { status: 500 }
    );
  }
}
