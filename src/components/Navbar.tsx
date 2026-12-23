"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, ShoppingCart, X } from "lucide-react";
import { useCart } from "./CartContext";
import { WhatsAppIcon } from "./BrandAccents";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/produk", label: "Produk" },
  { href: "/cara-pesan", label: "Cara Pesan" },
  { href: "/faq", label: "FAQ" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalVariants, openDrawer, store } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const waHref = buildGeneralWhatsAppUrl(store.whatsappE164);

  return (
    <header className="sticky top-0 z-40 bg-[#FFF8EF]/95 backdrop-blur-sm border-b border-[#F2DEC9]/80">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 h-[72px] lg:h-[86px] flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="YoungYummi - Kembali ke Beranda"
          className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DD303B] rounded-lg"
        >
          <Image
            src="/images/logo-youngyummi.webp"
            alt="YoungYummi"
            width={142}
            height={61}
            priority
            className="h-[46px] sm:h-[52px] lg:h-[60px] w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-8 xl:gap-10"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1.5 text-[16px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DD303B] rounded ${
                  active
                    ? "text-[#DD303B]"
                    : "text-[#4A1D09] hover:text-[#DD303B]"
                }`}
              >
                {item.label}
                {active && (
                  <svg
                    viewBox="0 0 64 8"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 w-full h-[7px]"
                  >
                    <path
                      d="M2 5.5C18 2 46 2 62 5.5"
                      stroke="#DD303B"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Cart + WhatsApp CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          {/* Mobile WhatsApp CTA */}
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="yy-btn-coral lg:hidden inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold leading-none whitespace-nowrap"
          >
            <WhatsAppIcon className="w-[15px] h-[15px]" />
            <span>WhatsApp</span>
          </a>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => openDrawer("cart")}
            aria-label={`Buka keranjang pesanan (${totalVariants} varian terpilih)`}
            className="relative inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-[#4A1D09] hover:bg-[#FCE6CF]/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DD303B] cursor-pointer"
          >
            <ShoppingCart className="w-[22px] h-[22px]" strokeWidth={2.2} />
            <span
              className={`absolute top-0.5 right-0.5 min-w-[19px] h-[19px] px-1 rounded-full text-[11px] font-extrabold leading-none flex items-center justify-center text-white ${
                totalVariants > 0 ? "bg-[#DD303B]" : "bg-[#4A1D09]"
              }`}
            >
              {totalVariants}
            </span>
          </button>

          {/* Desktop WhatsApp CTA */}
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="yy-btn-coral hidden lg:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-bold leading-none whitespace-nowrap"
          >
            <WhatsAppIcon className="w-[19px] h-[19px]" />
            <span>Pesan via WhatsApp</span>
          </a>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#4A1D09] hover:bg-[#FCE6CF]/60 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" strokeWidth={2.3} />
            ) : (
              <Menu className="w-6 h-6" strokeWidth={2.3} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Nav Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="lg:hidden border-t border-[#F2DEC9] bg-[#FFF8EF] px-5 py-4 shadow-md"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-[16px] font-bold transition-colors ${
                      active
                        ? "bg-[#FFF0DF] text-[#DD303B]"
                        : "text-[#4A1D09] hover:bg-[#FFF0DF]/60"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-[#DD303B]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
