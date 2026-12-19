"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-dvh bg-[#FFF8EF] text-[#4A1D09] flex items-center justify-center p-6 font-sans">
        <div className="max-w-[460px] w-full rounded-[28px] bg-white border border-[#F2D8BF] p-8 text-center shadow-xl">
          <h1 className="text-[24px] font-extrabold text-[#4A1D09]">
            Ups, ada kendala sementara
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#6E4530]">
            Halaman YoungYummi tidak dapat dimuat saat ini. Coba muat ulang
            dalam beberapa detik.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#DD303B] hover:bg-[#B91C1C] text-white px-7 py-3 text-[15px] font-bold cursor-pointer"
          >
            Muat Ulang Halaman
          </button>
        </div>
      </body>
    </html>
  );
}
