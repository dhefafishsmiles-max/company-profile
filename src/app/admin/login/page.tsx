"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AdminAuthShell } from "@/components/admin/AdminAuthShell";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryError = searchParams.get("error");
  const resetSuccess = searchParams.get("reset") === "success";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(
    queryError === "unauthorized"
      ? "Akun ini tidak terdaftar sebagai admin YoungYummi."
      : queryError === "link_invalid"
        ? "Tautan atur ulang kata sandi tidak valid atau sudah kedaluwarsa."
        : queryError === "service_unavailable"
          ? "Layanan autentikasi sedang gangguan sementara. Silakan coba masuk kembali beberapa saat lagi."
          : ""
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Masukkan email dan kata sandi akun admin.");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg("Email atau kata sandi salah. Periksa kembali isian Anda.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Tidak dapat terhubung ke layanan autentikasi. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthShell>
      <div>
        <h1 className="text-[32px] sm:text-[36px] font-extrabold text-[#4A1D09] leading-tight tracking-tight">
          Masuk ke Dashboard
        </h1>
        <p className="mt-2 text-[15.5px] text-[#6E4530]">
          Gunakan akun admin YoungYummi.
        </p>

        {resetSuccess && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3 text-[13.5px] font-semibold text-[#166534]"
          >
            Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-[13.5px] font-semibold text-[#B91C1C]"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="w-4.5 h-4.5 text-[#7A4F38] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                required
                placeholder="admin@youngyummi.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#B9A496] bg-white pl-10 pr-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#9D8272] focus:outline-2 focus:outline-[#DD303B] focus:border-[#DD303B]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
            >
              Kata sandi
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="w-4.5 h-4.5 text-[#7A4F38] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#B9A496] bg-white pl-10 pr-11 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#9D8272] focus:outline-2 focus:outline-[#DD303B] focus:border-[#DD303B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7A4F38] hover:text-[#4A1D09] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            <div className="mt-2 text-right">
              <Link
                href="/admin/lupa-kata-sandi"
                className="text-[13.5px] font-bold text-[#DD303B] underline underline-offset-4 hover:text-[#B91C1C]"
              >
                Lupa kata sandi?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white py-3.5 px-6 text-[16px] font-extrabold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? "Memverifikasi..." : "Masuk"}</span>
            <ArrowRight className="w-4.5 h-4.5" strokeWidth={2.6} />
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#4A1D09] hover:text-[#DD303B] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke website</span>
            </Link>
          </div>
        </form>
      </div>
    </AdminAuthShell>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#FFF6EE]" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
