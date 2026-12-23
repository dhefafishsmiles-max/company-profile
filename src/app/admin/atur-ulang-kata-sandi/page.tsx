"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AdminAuthShell } from "@/components/admin/AdminAuthShell";

export default function AdminResetPasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const passwordsMatch =
    newPassword.length >= 8 &&
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;
  const mismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (newPassword.length < 8) {
      setErrorMsg("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setErrorMsg(
          error.message ||
            "Sesi pengaturan ulang sudah kedaluwarsa. Minta tautan baru di halaman Lupa Kata Sandi."
        );
        setLoading(false);
        return;
      }

      await supabase.auth.signOut();
      router.replace("/admin/login?reset=success");
    } catch {
      setErrorMsg("Gagal memperbarui kata sandi. Coba lagi.");
      setLoading(false);
    }
  };

  return (
    <AdminAuthShell>
      <div>
        <h1 className="text-[32px] sm:text-[36px] font-extrabold text-[#4A1D09] leading-tight tracking-tight">
          Atur Ulang Kata Sandi
        </h1>
        <p className="mt-2 text-[15.5px] text-[#6E4530]">
          Buat kata sandi baru untuk akun admin Anda.
        </p>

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
              htmlFor="reset-new-password"
              className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
            >
              Kata sandi baru
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="w-4.5 h-4.5 text-[#7A4F38] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="reset-new-password"
                name="new-password"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                enterKeyHint="next"
                required
                minLength={8}
                disabled={loading}
                placeholder="Minimal 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#B9A496] bg-white pl-10 pr-11 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#9D8272] focus:outline-2 focus:outline-[#DD303B] disabled:opacity-65 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={
                  showNew ? "Sembunyikan kata sandi baru" : "Lihat kata sandi baru"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7A4F38] hover:text-[#4A1D09] cursor-pointer"
              >
                {showNew ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="reset-confirm-password"
              className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
            >
              Konfirmasi kata sandi baru
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="w-4.5 h-4.5 text-[#7A4F38] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="reset-confirm-password"
                name="confirm-password"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                enterKeyHint="done"
                required
                minLength={8}
                disabled={loading}
                placeholder="Ulangi kata sandi baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[#B9A496] bg-white pl-10 pr-11 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#9D8272] focus:outline-2 focus:outline-[#DD303B] disabled:opacity-65 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={
                  showConfirm
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Lihat konfirmasi kata sandi"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7A4F38] hover:text-[#4A1D09] cursor-pointer"
              >
                {showConfirm ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            {passwordsMatch && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#15803D]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Kata sandi cocok</span>
              </p>
            )}
            {mismatch && (
              <p className="mt-2 text-[13.5px] font-bold text-[#CA2333]">
                Kata sandi belum cocok.
              </p>
            )}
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
                <span>Menyimpan kata sandi...</span>
              </>
            ) : (
              <>
                <Check className="w-5 h-5" strokeWidth={2.8} />
                <span>Simpan kata sandi</span>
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
      </div>
    </AdminAuthShell>
  );
}
