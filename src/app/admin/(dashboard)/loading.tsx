import React from "react";

export default function AdminDashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Memuat halaman admin">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-56 rounded-xl bg-[#F3E6DA]" />
          <div className="h-4 w-72 rounded-lg bg-[#F7EEE6]" />
        </div>
        <div className="h-11 w-40 rounded-xl bg-[#F3E6DA]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white border border-[#EFE2D6] p-5"
          >
            <div className="h-4 w-24 rounded bg-[#F7EEE6]" />
            <div className="mt-4 h-8 w-20 rounded bg-[#F3E6DA]" />
          </div>
        ))}
      </div>

      <div className="h-72 rounded-2xl bg-white border border-[#EFE2D6]" />
    </div>
  );
}
