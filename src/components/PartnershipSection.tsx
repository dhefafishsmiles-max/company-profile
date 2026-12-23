"use client";

import React from "react";
import { useCart } from "./CartContext";
import { SparkleAccent, WhatsAppIcon } from "./BrandAccents";
import { MotionReveal } from "./MotionPrimitives";
import { buildPartnershipWhatsAppUrl } from "@/lib/whatsapp";

const PARTNERSHIP_ITEMS = [
  { label: "Reseller", icon: "/images/icons/kemitraan-01.svg" },
  { label: "Mitra penjualan", icon: "/images/icons/kemitraan-02.svg" },
  { label: "Kerja sama event", icon: "/images/icons/kemitraan-03.svg" },
  { label: "Kemitraan bisnis", icon: "/images/icons/kemitraan-04.svg" },
];

export function PartnershipSection() {
  const { store } = useCart();
  const collabHref = buildPartnershipWhatsAppUrl(store.whatsappE164);

  return (
    <section id="kemitraan" className="bg-[#FFF8EF] yy-section-deferred">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
          {/* Left Copy on Desktop; Mobile stacks Title -> Image -> Copy + Grid + CTA */}
          <MotionReveal className="lg:col-span-6 text-center lg:text-left order-1">
            <p className="font-hand text-[24px] sm:text-[26px] font-bold text-[#DD303B] leading-none">
              Peluang Kemitraan
            </p>
            <h2 className="mt-2 text-[36px] sm:text-[44px] lg:text-[48px] font-extrabold leading-[1.1] tracking-tight text-[#4A1D09]">
              Yuk, <span className="text-[#DD303B]">kerja sama!</span>
            </h2>

            {/* Mobile-only image right under heading (matching Figma Mobile layout) */}
            <div className="lg:hidden relative my-6 flex justify-center">
              <SparkleAccent className="w-7 h-7 absolute top-2 right-6" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/illustrations/kemitraan.webp"
                alt="Ilustrasi kemitraan YoungYummi"
                loading="lazy"
                className="w-full max-w-[320px] h-auto"
              />
            </div>

            <p className="mt-4 text-[16px] sm:text-[17.5px] leading-relaxed text-[#552711] max-w-[440px] mx-auto lg:mx-0">
              Punya ide untuk berkolaborasi dengan YoungYummi? Ceritakan
              rencanamu kepada kami.
            </p>

            <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 max-w-[400px] mx-auto lg:mx-0 text-left">
              {PARTNERSHIP_ITEMS.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.icon}
                    alt=""
                    aria-hidden="true"
                    className="w-6 h-6 shrink-0"
                  />
                  <span className="text-[15px] sm:text-[16px] font-bold text-[#4A1D09]">
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <a
                href={collabHref}
                target="_blank"
                rel="noopener noreferrer"
                className="yy-btn-coral inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-[15.5px] font-bold leading-none"
              >
                <WhatsAppIcon className="w-[19px] h-[19px]" />
                <span>Let&apos;s Collaborate</span>
              </a>
            </div>
          </MotionReveal>

          {/* Desktop Right Illustration */}
          <MotionReveal direction="scale" delay={0.12} className="hidden lg:flex lg:col-span-6 justify-center relative order-2">
            <SparkleAccent className="w-8 h-8 absolute top-2 right-6" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/illustrations/kemitraan.webp"
              alt="Ilustrasi kemitraan YoungYummi"
              loading="lazy"
              className="w-full max-w-[480px] h-auto"
            />
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
