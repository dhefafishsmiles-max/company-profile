import React from "react";
import { SkeletonStatus } from "@/components/SkeletonStatus";

export default function PublicLoading() {
  return (
    <>
      <SkeletonStatus message="Memuat halaman YoungYummi..." />
      <main
        className="yy-skeleton bg-[#FFF8EF] lg:min-h-[calc(100dvh-86px)] flex flex-col justify-center"
        aria-busy="true"
        aria-hidden="true"
        inert
      >
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
            <div className="lg:col-span-6 space-y-5 flex flex-col items-center lg:items-start">
              <span className="yy-sk-bar h-5 w-48" />
              <div className="space-y-3 w-full max-w-[460px] flex flex-col items-center lg:items-start">
                <span className="yy-sk-bar h-12 sm:h-14 w-[82%]" />
                <span className="yy-sk-bar h-12 sm:h-14 w-[94%]" />
              </div>
              <div className="space-y-2.5 w-full max-w-[420px] flex flex-col items-center lg:items-start">
                <span className="yy-sk-bar h-4 w-full" />
                <span className="yy-sk-bar h-4 w-[78%]" />
              </div>
              <div className="flex items-center gap-4 pt-2">
                <button
                  type="button"
                  tabIndex={-1}
                  className="rounded-full px-7 py-3.5 text-[15.5px] font-bold"
                >
                  Lihat Produk
                </button>
                <span className="yy-sk-bar h-5 w-24" />
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <div className="yy-sk-block w-full max-w-[480px] aspect-[5/4] rounded-[32px]" />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
