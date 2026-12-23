import React from "react";
import { SkeletonStatus } from "@/components/SkeletonStatus";

export default function AdminDashboardLoading() {
  return (
    <>
      <SkeletonStatus message="Memuat data dashboard admin..." />
      <div
        className="yy-skeleton yy-skeleton-light space-y-6"
        aria-busy="true"
        aria-hidden="true"
        inert
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2.5">
            <span className="yy-sk-bar h-8 w-56" />
            <span className="yy-sk-bar h-4 w-72 max-w-[80vw]" />
          </div>
          <button
            type="button"
            tabIndex={-1}
            className="rounded-xl px-5 py-3 text-[15px] font-bold self-start sm:self-auto"
          >
            Tambah produk
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-white border border-[#EFE2D6] p-5 flex flex-col justify-between"
            >
              <span className="yy-sk-bar h-4 w-28" />
              <span className="yy-sk-bar h-8 w-20" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 h-72 rounded-2xl bg-white border border-[#EFE2D6] p-5 flex flex-col gap-4">
            <span className="yy-sk-bar h-5 w-40" />
            <span className="yy-sk-block flex-1 w-full rounded-xl" />
          </div>
          <div className="xl:col-span-5 h-72 rounded-2xl bg-white border border-[#EFE2D6] p-5 space-y-5">
            <span className="yy-sk-bar h-5 w-44" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3.5">
                <span className="yy-sk-block w-12 h-12 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <span className="yy-sk-bar h-4 w-[70%]" />
                  <span className="yy-sk-bar h-2.5 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
