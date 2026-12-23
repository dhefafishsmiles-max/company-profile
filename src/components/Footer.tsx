"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUp } from "lucide-react";
import { useCart } from "./CartContext";
import { GinghamDivider } from "./BrandAccents";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export function Footer({ topColor = "#FFF8EF" }: { topColor?: string }) {
  const { store, openHalalModal } = useCart();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#FFF8EF] text-[#552711] yy-footer-deferred">
      <GinghamDivider topColor={topColor} bottomColor="#FFF8EF" />

      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10 pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-9">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-3">
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo-youngyummi.webp"
                alt="YoungYummi"
                width={150}
                height={64}
                loading="lazy"
                className="h-[58px] w-auto object-contain"
              />
            </Link>
            <p className="text-[14px] text-[#6E4530] leading-relaxed">
              {store.areaLabel}
            </p>
          </div>

          {/* Mobile 2-col for Jelajahi & Informasi, Desktop separate cols */}
          <div className="md:col-span-5 grid grid-cols-2 gap-6">
            <div>
              <h2 className="text-[16px] font-extrabold text-[#4A1D09] mb-3.5">
                Jelajahi
              </h2>
              <ul className="space-y-2.5 text-[14.5px] text-[#552711]">
                <li>
                  <Link
                    href="/tentang-kami"
                    className="hover:text-[#DD303B] transition-colors"
                  >
                    Tentang Kami
                  </Link>
                </li>
                <li>
                  <Link
                    href="/produk"
                    className="hover:text-[#DD303B] transition-colors"
                  >
                    Produk
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cara-pesan"
                    className="hover:text-[#DD303B] transition-colors"
                  >
                    Cara Pesan
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[16px] font-extrabold text-[#4A1D09] mb-3.5">
                Informasi
              </h2>
              <ul className="space-y-2.5 text-[14.5px] text-[#552711]">
                <li>
                  <Link
                    href="/faq"
                    className="hover:text-[#DD303B] transition-colors"
                  >
                    FAQ
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openHalalModal}
                    className="hover:text-[#DD303B] transition-colors cursor-pointer text-left"
                  >
                    Sertifikat Halal
                  </button>
                </li>
                <li>
                  <Link
                    href="/tentang-kami#kemitraan"
                    className="hover:text-[#DD303B] transition-colors"
                  >
                    Kemitraan
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-3">
            <h2 className="text-[16px] font-extrabold text-[#4A1D09] mb-3.5">
              Hubungi Kami
            </h2>
            <ul className="space-y-2.5 text-[14.5px] text-[#552711]">
              <li>
                <a
                  href={buildGeneralWhatsAppUrl(store.whatsappE164)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#DD303B] transition-colors"
                >
                  WhatsApp {store.whatsappNumber}
                </a>
              </li>
              <li>
                <a
                  href={store.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#DD303B] transition-colors"
                >
                  Instagram {store.instagramHandle}
                </a>
              </li>
              <li>Jam operasional {store.operationalHours}</li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-[#EED7BF] pt-5 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[#6E4530]">
          <p>© 2026 YoungYummi</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 font-bold text-[#4A1D09] hover:text-[#DD303B] transition-colors cursor-pointer"
          >
            <span>Kembali ke atas</span>
            <ArrowUp className="w-4 h-4 text-[#DD303B]" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </footer>
  );
}
