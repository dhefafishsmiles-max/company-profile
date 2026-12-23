import React from "react";
import { SkeletonStatus } from "@/components/SkeletonStatus";

export default function TestimonialInviteLoading() {
  return (
    <>
      <SkeletonStatus message="Memuat formulir testimoni..." />
      <div
        className="yy-skeleton yy-skeleton-light min-h-dvh bg-[#FFF8EF] flex flex-col items-center justify-center px-4 py-12"
        aria-busy="true"
        aria-hidden="true"
        inert
      >
        <span className="yy-sk-block w-36 h-14 rounded-2xl mb-6" />

        <div className="w-full max-w-[560px] rounded-[28px] bg-[#FFFEFD] border border-[#F2D8BF] p-6 sm:p-8 space-y-5 shadow-[0_14px_40px_rgba(74,29,9,0.06)]">
          <div className="flex flex-col items-center gap-2.5 pb-4 border-b border-[#F2DEC9]">
            <span className="yy-sk-bar h-5 w-44" />
            <span className="yy-sk-bar h-8 w-64" />
            <span className="yy-sk-bar h-4 w-[80%]" />
          </div>

          <div className="space-y-2">
            <span className="yy-sk-bar h-4 w-28" />
            <span className="yy-sk-block h-12 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <span className="yy-sk-bar h-4 w-36" />
            <span className="yy-sk-block h-12 w-full rounded-xl" />
          </div>
          <div className="space-y-2">
            <span className="yy-sk-bar h-4 w-32" />
            <span className="yy-sk-block h-28 w-full rounded-xl" />
          </div>

          <button
            type="button"
            tabIndex={-1}
            className="w-full rounded-full px-6 py-3.5 text-[16px] font-bold"
          >
            Kirim Testimoni
          </button>
        </div>
      </div>
    </>
  );
}
