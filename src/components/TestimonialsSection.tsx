"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SAMPLE_TESTIMONIALS } from "@/lib/data";
import { HeartAccent, KickerLabel } from "./BrandAccents";
import { MotionReveal } from "./MotionPrimitives";

export function TestimonialsSection({
  variant = "beranda",
}: {
  variant?: "beranda" | "produk";
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  const prev = () =>
    setActiveIdx((i) => (i === 0 ? SAMPLE_TESTIMONIALS.length - 1 : i - 1));
  const next = () =>
    setActiveIdx((i) => (i === SAMPLE_TESTIMONIALS.length - 1 ? 0 : i + 1));

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
      <div className="text-center mb-10 sm:mb-12">
        <KickerLabel centered>Testimoni</KickerLabel>
        <h2 className="mt-2 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09] inline-flex items-center justify-center gap-2.5 flex-wrap">
          <span>Kata</span>
          <span className="text-[#DD303B]">mereka</span>
          <HeartAccent className="w-7 h-7 sm:w-8 sm:h-8" />
        </h2>
      </div>

      {/* Desktop 3-card grid (always 3 cards on lg+) */}
      <div
        className={`relative ${
          variant === "produk" ? "hidden lg:flex items-center gap-5" : "grid grid-cols-1 md:grid-cols-3 gap-6"
        }`}
      >
        {variant === "produk" && (
          <button
            type="button"
            onClick={prev}
            aria-label="Testimoni sebelumnya"
            className="w-10 h-10 rounded-full border border-[#F0CBB1] bg-white flex items-center justify-center text-[#DD303B] hover:bg-[#FFF0DF] transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={
            variant === "produk"
              ? "grid grid-cols-3 gap-6 flex-1"
              : "contents"
          }
        >
          {SAMPLE_TESTIMONIALS.map((item, idx) => (
            <MotionReveal key={item.id} delay={idx * 0.08}>
              <article className="yy-card p-6 flex flex-col justify-between min-h-[240px] h-full hover:-translate-y-1 transition-transform">
              <div>
                <div className="flex items-start justify-between gap-3 mb-1">
                  <span
                    aria-hidden="true"
                    className="text-[54px] font-extrabold leading-[0.7] text-[#DD303B] select-none"
                  >
                    &ldquo;
                  </span>
                  <span className="text-[13px] font-bold text-[#994D34]">
                    Contoh testimoni
                  </span>
                </div>
                <p className="text-[17.5px] sm:text-[18.5px] font-bold leading-[1.45] text-[#4A1D09] mt-2">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F2D8BF] flex items-center gap-3">
                <div className="w-12 h-11 rounded-full bg-[#FCE6CF]/70 p-1 flex items-center justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-[15.5px] font-extrabold text-[#4A1D09]">
                  {item.productName}
                </p>
              </div>
              </article>
            </MotionReveal>
          ))}
        </div>

        {variant === "produk" && (
          <button
            type="button"
            onClick={next}
            aria-label="Testimoni berikutnya"
            className="w-10 h-10 rounded-full border border-[#F0CBB1] bg-white flex items-center justify-center text-[#DD303B] hover:bg-[#FFF0DF] transition-colors shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mobile Carousel for Produk variant (matches Figma Mobile Produk 04-Testimoni) */}
      {variant === "produk" && (
        <div className="lg:hidden">
          {(() => {
            const item = SAMPLE_TESTIMONIALS[activeIdx];
            return (
              <article className="yy-card p-5 sm:p-6 flex flex-col justify-between min-h-[225px] max-w-[440px] mx-auto">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <span
                      aria-hidden="true"
                      className="text-[52px] font-extrabold leading-[0.7] text-[#DD303B] select-none"
                    >
                      &ldquo;
                    </span>
                    <span className="text-[12.5px] font-bold text-[#994D34]">
                      Contoh testimoni
                    </span>
                  </div>
                  <p className="text-[17px] font-bold leading-[1.45] text-[#4A1D09] mt-2">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-3.5 border-t border-[#F2D8BF] flex items-center gap-3">
                  <div className="w-11 h-10 rounded-full bg-[#FCE6CF]/70 p-1 flex items-center justify-center shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-[15px] font-extrabold text-[#4A1D09]">
                    {item.productName}
                  </p>
                </div>
              </article>
            );
          })()}

          <div className="mt-6 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={prev}
              aria-label="Testimoni sebelumnya"
              className="w-9 h-9 rounded-full border border-[#F0CBB1] bg-white flex items-center justify-center text-[#DD303B] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {SAMPLE_TESTIMONIALS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Lihat testimoni ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIdx
                      ? "w-7 bg-[#DD303B]"
                      : "w-2.5 bg-[#EDC0A6]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Testimoni berikutnya"
              className="w-9 h-9 rounded-full border border-[#F0CBB1] bg-white flex items-center justify-center text-[#DD303B] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop 3 dots indicator for Produk variant */}
      {variant === "produk" && (
        <div className="hidden lg:flex items-center justify-center gap-2.5 mt-8">
          {SAMPLE_TESTIMONIALS.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === activeIdx ? "w-7 bg-[#DD303B]" : "w-2.5 bg-[#EDC0A6]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
