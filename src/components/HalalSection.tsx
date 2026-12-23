"use client";

import React from "react";
import { Search } from "lucide-react";
import { useCart } from "./CartContext";
import {
  BurstAccent,
  GinghamDivider,
  HeartAccent,
  KickerLabel,
  SparkleAccent,
  WaveDivider,
} from "./BrandAccents";

export function HalalSection({
  topColor = "#FFFEFD",
  bottomColor = "#FFF8EF",
}: {
  topColor?: string;
  bottomColor?: string;
}) {
  const { openHalalModal } = useCart();

  return (
    <section
      id="sertifikat-halal"
      className="bg-[#FFF0DF] yy-section-deferred"
    >
      <GinghamDivider topColor={topColor} bottomColor="#FFF0DF" />

      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
          {/* Copy Column */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <KickerLabel className="lg:hidden" centered>
              Dokumen Produk
            </KickerLabel>
            <p className="hidden lg:block font-hand text-[26px] font-bold text-[#DD303B] leading-none mb-2">
              Dokumen Produk
            </p>
            <h2 className="mt-2 lg:mt-0 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09] inline-flex items-center justify-center lg:justify-start gap-2.5 flex-wrap">
              <span>Sertifikat</span>
              <span className="text-[#DD303B]">Halal</span>
              <HeartAccent className="w-7 h-7 sm:w-8 sm:h-8" />
            </h2>
            <p className="mt-4 text-[16px] sm:text-[17.5px] leading-relaxed text-[#552711] max-w-[400px] mx-auto lg:mx-0">
              Lihat sertifikat halal Dhedimsum dan daftar produk yang tercantum
              dalam lampirannya.
            </p>
            <div className="mt-7">
              <button
                type="button"
                onClick={openHalalModal}
                className="yy-btn-outline inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15.5px] font-bold cursor-pointer"
              >
                <Search className="w-4 h-4" strokeWidth={2.4} />
                <span>Lihat sertifikat</span>
              </button>
            </div>
          </div>

          {/* Tilted Double Certificate Visual */}
          <div className="lg:col-span-7 flex justify-center">
            <button
              type="button"
              onClick={openHalalModal}
              aria-label="Buka pratinjau Sertifikat Halal Dhedimsum dan lampiran"
              className="group relative flex items-center justify-center gap-3 sm:gap-5 px-4 py-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DD303B] rounded-3xl"
            >
              <BurstAccent className="w-6 h-6 sm:w-7 sm:h-7 absolute -top-2 left-0 sm:left-2 -rotate-12" />
              <SparkleAccent className="w-7 h-7 sm:w-8 sm:h-8 absolute top-2 right-0 sm:right-2" />

              <div className="w-[46%] max-w-[260px] rounded-2xl bg-white p-1.5 sm:p-2 border border-[#EED7BF] shadow-md -rotate-3 group-hover:-rotate-1 transition-transform">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/certificates/sertifikat-dhedimsum.webp"
                  alt="Sertifikat Halal Dhedimsum"
                  loading="lazy"
                  className="w-full h-auto rounded-lg"
                />
              </div>
              <div className="w-[46%] max-w-[260px] rounded-2xl bg-white p-1.5 sm:p-2 border border-[#EED7BF] shadow-md rotate-3 group-hover:rotate-1 transition-transform mt-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/certificates/lampiran-dhedimsum.webp"
                  alt="Lampiran Daftar Produk Halal Dhedimsum"
                  loading="lazy"
                  className="w-full h-auto rounded-lg"
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      <WaveDivider topColor="#FFF0DF" bottomColor={bottomColor} />
    </section>
  );
}
