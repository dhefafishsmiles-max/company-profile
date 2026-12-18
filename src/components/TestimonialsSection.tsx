"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, PenLine, Star } from "lucide-react";
import { SAMPLE_TESTIMONIALS, type PublicTestimonial } from "@/lib/data";
import { HeartAccent, KickerLabel } from "./BrandAccents";
import { MotionReveal } from "./MotionPrimitives";
import { TestimonialFormModal } from "./TestimonialFormModal";

function TestimonialCard({ item }: { item: PublicTestimonial }) {
  return (
    <article className="yy-card p-6 flex flex-col justify-between min-h-[250px] h-full hover:-translate-y-1 transition-transform">
      <div>
        <div className="flex items-start justify-between gap-3 mb-1">
          <span
            aria-hidden="true"
            className="text-[54px] font-extrabold leading-[0.7] text-[#DD303B] select-none"
          >
            &ldquo;
          </span>
          {item.isSample ? (
            <span className="text-[13px] font-bold text-[#994D34]">
              Contoh testimoni
            </span>
          ) : (
            <div
              className="flex items-center gap-0.5 pt-1"
              aria-label={`Rating ${item.rating} dari 5`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < item.rating
                      ? "fill-[#F59E0B] text-[#F59E0B]"
                      : "text-[#E6D0BC]"
                  }`}
                />
              ))}
            </div>
          )}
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
        <div className="min-w-0">
          <p className="text-[15.5px] font-extrabold text-[#4A1D09] truncate">
            {item.isSample ? item.productName : item.customerName}
          </p>
          {!item.isSample && (
            <p className="text-[13px] font-semibold text-[#7A4F38] truncate">
              {item.productName}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function TestimonialsSection({
  variant = "beranda",
  testimonials,
}: {
  variant?: "beranda" | "produk";
  testimonials?: PublicTestimonial[];
}) {
  const items = useMemo(
    () =>
      testimonials && testimonials.length > 0
        ? testimonials
        : SAMPLE_TESTIMONIALS,
    [testimonials]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [desktopPage, setDesktopPage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const pageCount = Math.max(1, Math.ceil(items.length / 3));
  const safePage = desktopPage % pageCount;
  const visibleDesktopItems = items.slice(safePage * 3, safePage * 3 + 3);

  const prevMobile = () =>
    setActiveIdx((i) => (i === 0 ? items.length - 1 : i - 1));
  const nextMobile = () =>
    setActiveIdx((i) => (i === items.length - 1 ? 0 : i + 1));

  const prevDesktop = () =>
    setDesktopPage((p) => (p === 0 ? pageCount - 1 : p - 1));
  const nextDesktop = () =>
    setDesktopPage((p) => (p === pageCount - 1 ? 0 : p + 1));

  const showDesktopArrows = variant === "produk" || pageCount > 1;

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

      {/* Desktop 3-card grid */}
      <div
        className={`relative ${
          variant === "produk"
            ? "hidden lg:flex items-center gap-5"
            : showDesktopArrows
              ? "flex items-center gap-4"
              : "grid grid-cols-1 md:grid-cols-3 gap-6"
        }`}
      >
        {showDesktopArrows && (
          <button
            type="button"
            onClick={prevDesktop}
            aria-label="Testimoni sebelumnya"
            className="hidden md:flex w-10 h-10 rounded-full border border-[#F0CBB1] bg-white items-center justify-center text-[#DD303B] hover:bg-[#FFF0DF] transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={
            showDesktopArrows
              ? "grid grid-cols-1 md:grid-cols-3 gap-6 flex-1"
              : "contents"
          }
        >
          {visibleDesktopItems.map((item, idx) => (
            <MotionReveal key={item.id} delay={idx * 0.08}>
              <TestimonialCard item={item} />
            </MotionReveal>
          ))}
        </div>

        {showDesktopArrows && (
          <button
            type="button"
            onClick={nextDesktop}
            aria-label="Testimoni berikutnya"
            className="hidden md:flex w-10 h-10 rounded-full border border-[#F0CBB1] bg-white items-center justify-center text-[#DD303B] hover:bg-[#FFF0DF] transition-colors shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mobile Carousel for Produk variant */}
      {variant === "produk" && (
        <div className="lg:hidden">
          <div className="max-w-[440px] mx-auto">
            <TestimonialCard item={items[activeIdx % items.length]} />
          </div>

          <div className="mt-6 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={prevMobile}
              aria-label="Testimoni sebelumnya"
              className="w-9 h-9 rounded-full border border-[#F0CBB1] bg-white flex items-center justify-center text-[#DD303B] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {items.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Lihat testimoni ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIdx % items.length
                      ? "w-7 bg-[#DD303B]"
                      : "w-2.5 bg-[#EDC0A6]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={nextMobile}
              aria-label="Testimoni berikutnya"
              className="w-9 h-9 rounded-full border border-[#F0CBB1] bg-white flex items-center justify-center text-[#DD303B] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop pagination dots */}
      {showDesktopArrows && (
        <div className="hidden lg:flex items-center justify-center gap-2.5 mt-8">
          {Array.from({ length: Math.max(pageCount, variant === "produk" ? 3 : 1) }).map(
            (_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setDesktopPage(idx % pageCount)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === safePage ? "w-7 bg-[#DD303B]" : "w-2.5 bg-[#EDC0A6]"
                }`}
              />
            )
          )}
        </div>
      )}

      {/* Public Testimonial Submission CTA */}
      <div className="mt-9 sm:mt-10 text-center">
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="yy-btn-outline inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-bold cursor-pointer shadow-xs"
        >
          <PenLine className="w-4 h-4" strokeWidth={2.4} />
          <span>Tulis Testimoni</span>
        </button>
      </div>

      <TestimonialFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
