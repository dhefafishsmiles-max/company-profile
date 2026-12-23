"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Upload,
  User,
  X,
} from "lucide-react";
import type { AdminUserProfile } from "@/lib/supabase/admin-auth";
import {
  uploadImageDirectToBucket,
  validateImageFile,
} from "@/lib/upload-client";
import { useAdminToast } from "./AdminToastContext";

export function AdminAccountClient({
  initialProfile,
}: {
  initialProfile: AdminUserProfile;
}) {
  const router = useRouter();
  const { showSuccess, showError } = useAdminToast();

  // Profile form state (D05)
  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile.avatarUrl
  );
  const [avatarPath, setAvatarPath] = useState<string | null>(
    initialProfile.avatarPath
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password right drawer state (D06)
  const passwordDrawerRef = useRef<HTMLDialogElement>(null);
  const [passwordDrawerOpen, setPasswordDrawerOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const dialog = passwordDrawerRef.current;
    if (!dialog) return;
    if (passwordDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!passwordDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [passwordDrawerOpen]);

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || "")
      .join("") || initialProfile.initials;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const err = validateImageFile(file);
    if (err) {
      showError("Foto profil tidak valid", err);
      return;
    }

    setUploadingAvatar(true);
    try {
      const uploaded = await uploadImageDirectToBucket(file, "avatars");
      setAvatarUrl(uploaded.publicUrl);
      setAvatarPath(uploaded.path);
      showSuccess("Foto terunggah", "Klik Simpan perubahan untuk menerapkan.");
    } catch (uploadErr) {
      showError(
        "Gagal mengunggah foto",
        uploadErr instanceof Error ? uploadErr.message : "Coba ulangi lagi."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (displayName.trim().length < 2) {
      showError("Nama tidak valid", "Nama tampilan minimal 2 karakter.");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/admin/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          avatarUrl,
          avatarPath,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Gagal menyimpan profil admin.");
      }
      showSuccess("Perubahan tersimpan", "Profil admin berhasil diperbarui.");
      router.refresh();
    } catch (err) {
      showError(
        "Gagal menyimpan perubahan",
        err instanceof Error ? err.message : "Isian Anda tetap tersedia.",
        () => handleSaveProfile()
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResetProfile = () => {
    setDisplayName(initialProfile.displayName);
    setAvatarUrl(initialProfile.avatarUrl);
    setAvatarPath(initialProfile.avatarPath);
  };

  const passwordsMatch =
    newPassword.length >= 8 &&
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;
  const passwordMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleSavePassword = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentPassword || newPassword.length < 8 || newPassword !== confirmPassword) {
      showError(
        "Kata sandi belum valid",
        "Pastikan sandi saat ini diisi dan sandi baru minimal 8 karakter serta cocok."
      );
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/admin/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Gagal mengubah kata sandi.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordDrawerOpen(false);
      showSuccess("Perubahan tersimpan", "Kata sandi berhasil diperbarui.");
    } catch (err) {
      showError(
        "Gagal menyimpan perubahan",
        err instanceof Error ? err.message : "Isian Anda tetap tersedia.",
        () => handleSavePassword()
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight">
          Pengaturan Akun
        </h1>
        <p className="mt-1 text-[15px] text-[#6E4530]">
          Kelola profil dan keamanan akun admin.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Card: Profil Admin (D05) */}
        <form
          onSubmit={handleSaveProfile}
          className="xl:col-span-7 rounded-2xl bg-white border border-[#EFE2D6] p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)] space-y-5"
        >
          <h2 className="inline-flex items-center gap-2.5 text-[18px] font-extrabold text-[#4A1D09]">
            <User className="w-5 h-5 text-[#4A1D09]" />
            <span>Profil Admin</span>
          </h2>

          <div className="border-t border-[#F2E4D8] pt-5 flex items-center gap-5 flex-wrap">
            {avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#F2D8BF]"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#F05A5A] text-white text-[32px] font-extrabold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}

            <div>
              <label className="inline-flex items-center gap-2 rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-4 py-2 text-[14px] font-extrabold text-[#4A1D09] cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{uploadingAvatar ? "Mengunggah..." : "Ganti foto"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingAvatar}
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>
              <p className="mt-1.5 text-[12.5px] text-[#7A4F38]">
                JPG, PNG, atau WebP (otomatis dikonversi ke WebP, maks. 3 MB)
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-display-name"
              className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
            >
              Nama tampilan
            </label>
            <input
              id="admin-display-name"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-account-email"
              className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
            >
              Email akun
            </label>
            <div className="relative">
              <Mail className="w-4.5 h-4.5 text-[#7A4F38] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-account-email"
                type="email"
                readOnly
                value={initialProfile.email}
                className="w-full rounded-xl border border-[#E5D6C9] bg-[#F7F1EB] pl-10 pr-10 py-2.5 text-[15px] text-[#552711] cursor-not-allowed"
              />
              <Lock className="w-4 h-4 text-[#8C644C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <p className="mt-1.5 text-[12.5px] text-[#7A4F38]">
              Email ini digunakan untuk masuk ke dashboard.
            </p>
          </div>

          <div className="border-t border-[#F2E4D8] pt-5 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleResetProfile}
              disabled={savingProfile}
              className="rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-5 py-2.5 text-[14.5px] font-extrabold text-[#4A1D09] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingProfile || uploadingAvatar}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-2.5 text-[14.5px] font-extrabold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Check className="w-4.5 h-4.5" strokeWidth={2.8} />
              <span>
                {savingProfile ? "Menyimpan..." : "Simpan perubahan"}
              </span>
            </button>
          </div>
        </form>

        {/* Right Card: Keamanan (D05) */}
        <section className="xl:col-span-5 rounded-2xl bg-white border border-[#EFE2D6] p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)] space-y-4">
          <h2 className="inline-flex items-center gap-2.5 text-[18px] font-extrabold text-[#4A1D09]">
            <ShieldCheck className="w-5 h-5 text-[#4A1D09]" />
            <span>Keamanan</span>
          </h2>

          <div className="border-t border-[#F2E4D8] pt-4 flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FEECEB] text-[#F04438] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[16px] font-extrabold text-[#4A1D09]">
                Kata sandi
              </p>
              <p className="mt-0.5 text-[13.5px] text-[#6E4530] leading-relaxed">
                Gunakan kata sandi yang unik untuk akun ini.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPasswordDrawerOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-4 py-3 text-[15px] font-extrabold text-[#4A1D09] transition-colors cursor-pointer"
          >
            <span>Ubah kata sandi</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </div>

      {/* Right Slide-Over Drawer: Ubah Kata Sandi (D06) */}
      <dialog
        ref={passwordDrawerRef}
        aria-labelledby="change-password-title"
        onClose={() => {
          if (passwordDrawerRef.current)
            passwordDrawerRef.current.returnValue = "";
          if (!savingPassword) setPasswordDrawerOpen(false);
        }}
        {...({ closedby: "any" } as Record<string, string>)}
        className="yy-admin-drawer"
      >
        <form onSubmit={handleSavePassword} className="flex flex-col h-full">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#F2E4D8]">
            <h2
              id="change-password-title"
              className="text-[24px] font-extrabold text-[#4A1D09]"
            >
              Ubah Kata Sandi
            </h2>
            <button
              type="button"
              onClick={() => setPasswordDrawerOpen(false)}
              aria-label="Tutup panel ubah kata sandi"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#4A1D09] hover:bg-[#FFF3E8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <p className="text-[14.5px] text-[#6E4530]">
              Masukkan kata sandi saat ini untuk melanjutkan.
            </p>

            <div>
              <label
                htmlFor="pw-current"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Kata sandi saat ini
              </label>
              <div className="relative">
                <input
                  id="pw-current"
                  name="current-password"
                  type={showCurrent ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white pl-4 pr-11 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label="Toggle kata sandi saat ini"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7A4F38] cursor-pointer"
                >
                  {showCurrent ? (
                    <EyeOff className="w-4.5 h-4.5" />
                  ) : (
                    <Eye className="w-4.5 h-4.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="pw-new"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Kata sandi baru
              </label>
              <div className="relative">
                <input
                  id="pw-new"
                  name="new-password"
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  placeholder="Minimal 8 karakter"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white pl-4 pr-11 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label="Toggle kata sandi baru"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7A4F38] cursor-pointer"
                >
                  {showNew ? (
                    <EyeOff className="w-4.5 h-4.5" />
                  ) : (
                    <Eye className="w-4.5 h-4.5" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="pw-confirm"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Konfirmasi kata sandi baru
              </label>
              <div className="relative">
                <input
                  id="pw-confirm"
                  name="confirm-new-password"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white pl-4 pr-11 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label="Toggle konfirmasi kata sandi baru"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7A4F38] cursor-pointer"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4.5 h-4.5" />
                  ) : (
                    <Eye className="w-4.5 h-4.5" />
                  )}
                </button>
              </div>

              {passwordsMatch && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#15803D]">
                  <Check className="w-4 h-4" strokeWidth={2.8} />
                  <span>Kata sandi cocok</span>
                </p>
              )}
              {passwordMismatch && (
                <p className="mt-2 text-[13.5px] font-bold text-[#CA2333]">
                  Kata sandi belum cocok.
                </p>
              )}
            </div>

            {/* Security tip box (D06) */}
            <div className="rounded-2xl bg-[#FFF6EE] border border-[#F2E2D2] p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#4A1D09] shrink-0 mt-0.5" />
              <div className="border-l border-[#E8D5C4] pl-3">
                <p className="text-[14px] font-extrabold text-[#4A1D09]">
                  Tips keamanan
                </p>
                <p className="mt-0.5 text-[13px] text-[#6E4530]">
                  Gunakan kata sandi yang berbeda dari akun lain.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#F2E4D8] px-6 py-4 flex items-center gap-3">
            <button
              type="button"
              disabled={savingPassword}
              onClick={() => setPasswordDrawerOpen(false)}
              className="rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-5 py-3 text-[15px] font-extrabold text-[#4A1D09] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingPassword}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-3 text-[15px] font-extrabold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Check className="w-4.5 h-4.5" strokeWidth={2.8} />
              <span>
                {savingPassword ? "Menyimpan..." : "Simpan kata sandi"}
              </span>
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
