"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail, Send } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AdminAuthShell } from "@/components/admin/AdminAuthShell";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim()) {
      setErrorMsg("Masukkan email akun admin terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const siteOrigin =
        typeof window !== "undefined"
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${siteOrigin}/admin/auth/callback?next=/admin/atur-ulang-kata-sandi`,
        }
      );

      if (error) {
        setErrorMsg(
          error.message || "Gagal mengirim tautan atur ulang kata sandi."
        );
        return;
      }

      setSent(true);
    } catch {
      setErrorMsg("Terjadi gangguan jaringan. Coba lagi sebentar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminAuthShell>
      <div>
        <h1 className="text-[32px] sm:text-[36px] font-extrabold text-[#4A1D09] leading-tight tracking-tight">
          Lupa Kata Sandi?
        </h1>
        <p className="mt-2 text-[15.5px] leading-relaxed text-[#6E4530]">
          Masukkan email akun admin untuk menerima tautan pengaturan ulang kata
          sandi.
        </p>

        {sent ? (
          <div className="mt-6 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 space-y-3">
            <div className="inline-flex items-center gap-2 text-[15.5px] font-extrabold text-[#166534]">
              <CheckCircle2 className="w-5 h-5" />
              <span>Tautan berhasil dikirim</span>
            </div>
            <p className="text-[14px] leading-relaxed text-[#166534]">
              Periksa kotak masuk (atau folder Spam) pada{" "}
              <strong>{email.trim()}</strong> lalu klik tautan untuk membuat kata
              sandi baru.
            </p>
            <div className="pt-2">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#4A1D09] hover:text-[#DD303B]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke halaman masuk</span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-[13.5px] font-semibold text-[#B91C1C]"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="forgot-email"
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
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="done"
                  required
                  disabled={loading}
                  placeholder="admin@youngyummi.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#B9A496] bg-white pl-10 pr-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#9D8272] focus:outline-2 focus:outline-[#DD303B] focus:border-[#DD303B] disabled:opacity-65 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white py-3.5 px-6 text-[16px] font-extrabold shadow-xs transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-wait"
            >
              {loading ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="w-5 h-5 animate-spin motion-reduce:animate-none"
                    strokeWidth={2.6}
                  />
                  <span>Mengirim tautan...</span>
                </>
              ) : (
                <>
                  <span>Kirim tautan</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#4A1D09] hover:text-[#DD303B] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke halaman masuk</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </AdminAuthShell>
  );
}
