"use client";

import React, { useEffect } from "react";
import { ArrowRight, Calendar, Check, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "./CartContext";
import { BurstAccent, SparkleAccent } from "./BrandAccents";
import { MotionReveal } from "./MotionPrimitives";
import { formatRupiah } from "@/lib/whatsapp";

export function ProductCatalogClient() {
  const {
    products,
    store,
    totalVariants,
    isSelected,
    toggleProduct,
    openDrawer,
    trackEvent,
  } = useCart();

  useEffect(() => {
    trackEvent("MENU_VIEW", undefined, "/produk");
  }, [trackEvent]);

  return (
    <section id="katalog" className="bg-[#FFFEFD]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10 py-12 sm:py-14 lg:py-16">
        {/* Brand Header + Pre-Order H-1 note */}
        <div className="relative flex flex-col items-center text-center mb-10 sm:mb-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-dhedimsum.webp"
            alt="Dhedimsum"
            loading="lazy"
            className="h-[68px] sm:h-[82px] w-auto object-contain"
          />

          <p className="mt-3 text-[15.5px] sm:text-[17px] text-[#552711] max-w-[520px]">
            Tiga pilihan dimsum dari YoungYummi. Pilih satu atau beberapa varian
            sekaligus.
          </p>

          <p className="mt-3 lg:mt-0 lg:absolute lg:right-0 lg:top-4 inline-flex items-center gap-2 text-[14.5px] font-bold text-[#4A1D09]">
            <Calendar className="w-4 h-4 text-[#4A1D09]" />
            <span>
              {store.isAcceptingPreOrder
                ? store.preOrderRule
                : "Pre-order ditutup sementara"}
            </span>
          </p>
        </div>

        {/* 3 Frameless Product Cards (Desktop 3-col with subtle vertical hairlines; Mobile stacked) */}
        <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x md:divide-[#F2D8BF] gap-y-12 md:gap-y-0">
          {products.map((product, idx) => {
            const selected = isSelected(product.id);
            const canOrder = product.isAvailable && store.isAcceptingPreOrder;
            return (
              <MotionReveal
                key={product.id}
                delay={idx * 0.08}
                className="flex flex-col items-center text-center px-4 sm:px-6 lg:px-8"
              >
                <article className="flex flex-col items-center text-center w-full">
                {/* Photo inside peach halo + burst & sparkle accents */}
                <div className="relative w-[220px] h-[205px] sm:w-[248px] sm:h-[228px] flex items-center justify-center mb-5">
                  <div
                    aria-hidden="true"
                    className="absolute inset-3 rounded-[48%] bg-[#FCE6CF] -rotate-6 yy-img-shimmer"
                  />
                  <BurstAccent className="w-6 h-6 absolute top-1 left-2 -rotate-12 z-10" />
                  <SparkleAccent className="w-7 h-7 absolute top-6 right-1 z-10" />
                  {!product.isAvailable && (
                    <span className="absolute bottom-2 z-20 rounded-full bg-[#FFF0DF] border border-[#E7B98A] px-3 py-1 text-[12px] font-extrabold text-[#9A4D0D] shadow-xs">
                      Habis sementara
                    </span>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    width={220}
                    height={220}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = "1";
                        img.src = "/images/products/dimsum-kukus.webp";
                      }
                    }}
                    className={`relative z-10 w-[195px] sm:w-[218px] h-auto aspect-square object-contain drop-shadow-sm ${
                      !product.isAvailable ? "opacity-75 grayscale-[20%]" : ""
                    }`}
                  />
                </div>

                <h3 className="text-[21px] sm:text-[23px] font-extrabold text-[#4A1D09] leading-snug">
                  {product.name}
                </h3>
                <p className="mt-1.5 text-[15px] sm:text-[15.5px] text-[#6E4530] min-h-[24px]">
                  {product.description}
                </p>

                <p className="mt-3.5 text-[15px] text-[#552711]">
                  <strong className="text-[20px] sm:text-[22px] font-extrabold text-[#DD303B]">
                    {formatRupiah(product.price)}
                  </strong>{" "}
                  <span className="font-bold text-[#4A1D09]">
                    / porsi · {product.portionQty} {product.portionUnit}
                  </span>
                </p>

                <button
                  type="button"
                  disabled={!canOrder && !selected}
                  onClick={() => toggleProduct(product.id)}
                  aria-pressed={selected}
                  className={`mt-5 min-w-[168px] inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[15.5px] font-bold transition-all ${
                    !canOrder && !selected
                      ? "bg-[#F3E5D8] text-[#8D6B55] cursor-not-allowed"
                      : selected
                        ? "yy-btn-outline cursor-pointer"
                        : "yy-btn-coral cursor-pointer"
                  }`}
                >
                  {!product.isAvailable ? (
                    <span>Habis sementara</span>
                  ) : !store.isAcceptingPreOrder ? (
                    <span>PO ditutup</span>
                  ) : selected ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={2.8} />
                      <span>Terpilih</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" strokeWidth={2.8} />
                      <span>Pilih</span>
                    </>
                  )}
                </button>
                </article>
              </MotionReveal>
            );
          })}
        </div>

        {/* Order Summary Action Bar (Desktop rounded card bar; Mobile full coral pill matching Figma) */}
        <div className="mt-12 sm:mt-14">
          {/* Desktop Bar */}
          <div className="hidden md:flex items-center justify-between gap-6 rounded-2xl bg-[#FFF8EF] border border-[#F2D8BF] px-6 py-4 shadow-[0_4px_0_#F8DCC3]">
            <div className="flex items-center gap-5">
              <div className="inline-flex items-center gap-2.5 text-[17px] font-extrabold text-[#4A1D09]">
                <ShoppingCart className="w-5 h-5 text-[#DD303B]" strokeWidth={2.3} />
                <span>
                  {totalVariants > 0
                    ? `${totalVariants} pilihan`
                    : "Belum ada pilihan"}
                </span>
              </div>
              <span className="h-5 w-[1.5px] bg-[#E8CEB6]" />
              <p className="text-[15px] text-[#6E4530]">
                Atur jumlah porsi dan jadwal pengambilan di keranjang sebelum
                lanjut ke WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openDrawer("cart")}
              className="yy-btn-coral shrink-0 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[15.5px] font-bold cursor-pointer"
            >
              <span>Lihat Pesanan</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>

          {/* Mobile Bar (matches Figma Mobile Produk coral split pill) */}
          <button
            type="button"
            onClick={() => openDrawer("cart")}
            className="md:hidden yy-btn-coral w-full rounded-full px-5 py-4 flex items-center justify-between text-[15.5px] font-extrabold cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" strokeWidth={2.3} />
              <span>
                {totalVariants > 0 ? `${totalVariants} pilihan` : "0 pilihan"}
              </span>
            </span>
            <span className="h-5 w-[1px] bg-white/40" />
            <span className="inline-flex items-center gap-2">
              <span>Lihat Pesanan</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
