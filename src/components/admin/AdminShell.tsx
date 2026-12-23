"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  Box,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Home,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  X,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AdminUserProfile } from "@/lib/supabase/admin-auth";
import { ConfirmModal } from "./ConfirmModal";
import { SparkleAccent } from "@/components/BrandAccents";

interface AdminShellProps {
  profile: AdminUserProfile;
  pendingTestimonialsCount: number;
  children: React.ReactNode;
}

export function AdminShell({
  profile,
  pendingTestimonialsCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = [
    {
      href: "/admin",
      label: "Analitik",
      icon: BarChart3,
      exact: true,
      badge: 0,
    },
    {
      href: "/admin/produk",
      label: "Katalog Produk",
      icon: Box,
      exact: false,
      badge: 0,
    },
    {
      href: "/admin/testimoni",
      label: "Testimoni",
      icon: MessageSquareQuote,
      exact: false,
      badge: pendingTestimonialsCount,
    },
    {
      href: "/admin/info-pemesanan",
      label: "Info Pemesanan",
      icon: CalendarClock,
      exact: false,
      badge: 0,
    },
    {
      href: "/admin/akun",
      label: "Pengaturan Akun",
      icon: Settings,
      exact: false,
      badge: 0,
    },
  ];

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.signOut();
      setLogoutModalOpen(false);
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Brand header */}
      <div className="px-5 pt-6 pb-5 flex flex-col items-center">
        <Link
          href="/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="flex flex-col items-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-youngyummi.webp"
            alt="YoungYummi Admin"
            className="h-12 w-auto object-contain"
          />
          <div className="mt-1.5 flex items-center gap-2 text-[12.5px] font-extrabold text-[#4A1D09]">
            <span className="h-[1.5px] w-4 rounded-full bg-[#F2B73F]" />
            <span>Admin</span>
            <span className="h-[1.5px] w-4 rounded-full bg-[#F2B73F]" />
          </div>
        </Link>
      </div>

      {/* Navigation items */}
      <nav aria-label="Navigasi Ruang Admin" className="px-3 flex-1 space-y-1">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[14.5px] transition-colors ${
                active
                  ? "bg-[#FEECEB] text-[#DD303B] font-extrabold"
                  : "text-[#4A1D09] font-bold hover:bg-[#FFF6EE]"
              }`}
            >
              <span className="inline-flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active ? "text-[#DD303B]" : "text-[#552711]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#F04438] text-white text-[11.5px] font-extrabold">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Cute dimsum bottom decoration matching D01-D05 */}
      <div className="mt-4 relative overflow-hidden pt-5">
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-[56px] opacity-85"
          style={{
            backgroundColor: "#FDE7D4",
            backgroundImage:
              "linear-gradient(90deg, rgba(246,193,157,0.45) 50%, transparent 50%), linear-gradient(rgba(246,193,157,0.45) 50%, transparent 50%)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="relative z-10 flex flex-col items-center pb-2">
          <div className="relative">
            <SparkleAccent className="w-4 h-4 absolute -left-5 top-2" />
            <SparkleAccent className="w-4 h-4 absolute -right-5 top-0" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/products/dimsum-kukus.webp"
              alt=""
              className="w-[88px] h-auto object-contain drop-shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Logout button */}
      <div className="border-t border-[#F2E4D8] p-3">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setLogoutModalOpen(true);
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14.5px] font-bold text-[#4A1D09] hover:bg-[#FEECEB] hover:text-[#DD303B] transition-colors cursor-pointer"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex bg-[#FFF9F4] text-[#4A1D09]">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-[238px] shrink-0 border-r border-[#F2E4D8] sticky top-0 h-dvh">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#221107]/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[264px] max-w-[82vw] h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu admin"
              className="absolute right-3 top-3 z-20 w-8 h-8 rounded-full inline-flex items-center justify-center text-[#4A1D09] hover:bg-[#FFF3E8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-[66px] bg-[#FFF9F4]/95 backdrop-blur-xs border-b border-[#F2E4D8] px-4 sm:px-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E8D5C4] bg-white inline-flex items-center justify-center text-[#4A1D09] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#4A1D09] truncate">
              <Home className="w-4 h-4 text-[#552711] shrink-0" />
              <ChevronRight className="w-3.5 h-3.5 text-[#A4846F] shrink-0" />
              <span>Ruang Admin</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-3.5 py-2 text-[13.5px] font-extrabold text-[#4A1D09] transition-colors"
            >
              <span className="hidden sm:inline">Lihat Website</span>
              <span className="sm:hidden">Website</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <div className="h-6 w-[1px] bg-[#E8D5C4] hidden sm:block" />

            {/* Profile dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                className="inline-flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-[#FFF0E2] transition-colors cursor-pointer"
              >
                {profile.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="w-8 h-8 rounded-full object-cover border border-[#E8D5C4]"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-[#F05A5A] text-white text-[13px] font-extrabold flex items-center justify-center">
                    {profile.initials}
                  </span>
                )}
                <span className="hidden sm:inline text-[14px] font-extrabold text-[#4A1D09] max-w-[120px] truncate">
                  {profile.displayName}
                </span>
                <ChevronDown className="w-4 h-4 text-[#7A4F38]" />
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#EFE2D6] shadow-xl py-2 z-20">
                    <div className="px-4 py-2 border-b border-[#F2E4D8]">
                      <p className="text-[13.5px] font-extrabold text-[#4A1D09] truncate">
                        {profile.displayName}
                      </p>
                      <p className="text-[12px] text-[#7A4F38] truncate">
                        {profile.email}
                      </p>
                    </div>
                    <Link
                      href="/admin/akun"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] font-bold text-[#4A1D09] hover:bg-[#FFF6EE]"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Pengaturan Akun</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setLogoutModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] font-bold text-[#DD303B] hover:bg-[#FEECEB] cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-4 sm:p-7 lg:p-8 max-w-[1220px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Logout Confirmation Modal (D11) */}
      <ConfirmModal
        open={logoutModalOpen}
        title="Keluar dari dashboard?"
        description="Anda perlu masuk kembali untuk mengakses halaman admin."
        icon={<LogOut className="w-6 h-6" />}
        confirmLabel="Keluar"
        confirmIcon={<LogOut className="w-4.5 h-4.5" />}
        loading={loggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
