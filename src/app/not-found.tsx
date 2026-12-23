import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, Home, ShoppingBag } from "lucide-react";
import { BurstAccent, HeartAccent } from "@/components/BrandAccents";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan (404)",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFoundPage() {
  return (
    <main className="min-h-dvh bg-[#FFF8EF] flex flex-col items-center justify-center px-5 py-12 text-center">
      <Link href="/" className="mb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-youngyummi.webp"
          alt="YoungYummi"
          className="h-14 sm:h-16 w-auto object-contain"
        />
      </Link>

      <div className="w-full max-w-[540px] rounded-[28px] bg-[#FFFEFD] border border-[#F2D8BF] shadow-[0_14px_40px_rgba(74,29,9,0.08)] px-6 sm:px-10 py-10 sm:py-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/illustrations/keranjang-kosong.svg"
          alt="Ilustrasi halaman tidak ditemukan YoungYummi"
          className="w-[170px] sm:w-[195px] h-auto mx-auto mb-5"
        />

        <p className="font-hand inline-flex items-center justify-center gap-1.5 text-[22px] font-bold text-[#DD303B]">
          <BurstAccent className="w-4 h-4" />
          <span>Error 404</span>
          <BurstAccent flip className="w-4 h-4" />
        </p>

        <h1 className="mt-1.5 text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight inline-flex items-center justify-center gap-2 flex-wrap">
          <span>Halaman tidak ditemukan</span>
          <HeartAccent className="w-6 h-6" />
        </h1>

        <p className="mt-3 text-[15.5px] leading-relaxed text-[#6E4530] max-w-[390px] mx-auto">
          Maaf, alamat yang kamu tuju sudah berpindah atau tidak tersedia. Yuk,
          kembali ke beranda atau lihat pilihan menu Dhedimsum kami.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="yy-btn-coral w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[15.5px] font-bold"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <Link
            href="/produk"
            className="yy-btn-outline w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15.5px] font-bold"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Lihat Produk</span>
          </Link>
        </div>

        <div className="mt-5">
          <Link
            href="/cara-pesan"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#6E4530] hover:text-[#DD303B] underline underline-offset-4"
          >
            <span>Lihat Cara Pesan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <p className="mt-6 text-[13px] font-semibold text-[#8C644C]">
        YoungYummi · Satu rumah, banyak rasa.
      </p>
    </main>
  );
}
