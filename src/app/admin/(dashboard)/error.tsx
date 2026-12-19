"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function AdminDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin dashboard error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-[460px] w-full rounded-2xl bg-white border border-[#EFE2D6] p-7 text-center shadow-[0_8px_28px_rgba(74,29,9,0.06)]">
        <div className="w-12 h-12 rounded-2xl bg-[#FEECEB] text-[#F04438] flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-[22px] font-extrabold text-[#4A1D09]">
          Gagal memuat data dashboard
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#6E4530]">
          Koneksi ke database atau server sedang terganggu sementara. Data Anda
          tetap aman.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-2.5 text-[14.5px] font-extrabold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Coba muat ulang</span>
          </button>
          <Link
            href="/admin"
            className="rounded-xl border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] px-5 py-2.5 text-[14.5px] font-extrabold text-[#4A1D09]"
          >
            Ke Beranda Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
