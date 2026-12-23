import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { getFaqItems, getStoreSetting } from "@/lib/data";
import { JsonLd } from "@/components/JsonLd";
import {
  BurstAccent,
  GinghamDivider,
  HeartAccent,
  KickerLabel,
  WhatsAppIcon,
} from "@/components/BrandAccents";
import { FaqFilterList } from "@/components/FaqFilterList";
import { Footer } from "@/components/Footer";
import { HeroVisualMotion, MotionReveal } from "@/components/MotionPrimitives";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "FAQ — Pertanyaan yang Sering Diajukan",
  description:
    "Jawaban seputar aturan pre-order H-1, isi per porsi Dhedimsum, sertifikat halal, titik pengambilan Bojongsoang, serta pemesanan kurir.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "FAQ YoungYummi — Pertanyaan yang Sering Diajukan",
    description:
      "Informasi lengkap aturan pre-order H-1, isi porsi Dhedimsum, sertifikat halal, lokasi Bojongsoang, dan kurir.",
    url: "/faq",
  },
};

export const revalidate = 60;

export default async function FaqPage() {
  const [faqs, store] = await Promise.all([getFaqItems(), getStoreSetting()]);
  const waHref = buildGeneralWhatsAppUrl(
    store.whatsappE164,
    "Halo YoungYummi! Saya punya pertanyaan tentang pesanan."
  );

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <main>
      <JsonLd data={faqSchema} />
      {/* 01 · FAQ & PENGAMBILAN */}
      <section className="bg-[#FFF8EF]">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10 pt-10 sm:pt-14 pb-14 sm:pb-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12">
            {/* Left Column: Heading + Mobile Mascot + Filter Pills + 8 FAQ items */}
            <div className="lg:col-span-7">
              <div className="text-center lg:text-left">
                <KickerLabel centered className="lg:justify-start">
                  FAQ
                </KickerLabel>
                <h1 className="mt-2.5 text-[40px] sm:text-[50px] lg:text-[54px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#4A1D09] inline-flex items-center justify-center lg:justify-start gap-2.5 flex-wrap">
                  <span>Masih</span>
                  <span className="text-[#DD303B]">penasaran?</span>
                  <HeartAccent className="w-8 h-8 sm:w-9 sm:h-9" />
                </h1>
              </div>

              {/* Mobile Mascot right under heading (matching Figma Mobile FAQ) */}
              <div className="lg:hidden my-6 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/maskot-faq.webp"
                  alt="Maskot YoungYummi siap membantu pertanyaanmu"
                  fetchPriority="high"
                  className="w-[240px] sm:w-[280px] h-auto"
                />
              </div>

              <div className="mt-7">
                <FaqFilterList items={faqs} />
              </div>
            </div>

            {/* Right Column: Desktop Mascot + Pengambilan info block */}
            <aside className="lg:col-span-5 lg:pl-6">
              <HeroVisualMotion className="hidden lg:flex justify-center relative mb-10">
                <BurstAccent className="w-6 h-6 absolute top-4 left-4 -rotate-12" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/maskot-faq.webp"
                  alt="Maskot YoungYummi siap membantu pertanyaanmu"
                  fetchPriority="high"
                  width={400}
                  height={340}
                  className="w-full max-w-[380px] h-auto"
                />
              </HeroVisualMotion>

              <div className="space-y-4">
                <h2 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] inline-flex items-center gap-2">
                  <span>Pengambilan</span>
                  <HeartAccent className="w-6 h-6" />
                </h2>

                <ul className="space-y-3 text-[15.5px] text-[#552711]">
                  <li className="flex items-center gap-2.5 font-extrabold text-[#4A1D09]">
                    <MapPin className="w-5 h-5 text-[#DD303B] shrink-0" />
                    <span>{store.areaLabel}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Clock className="w-5 h-5 text-[#A56A20] shrink-0" />
                    <span>Jam operasional {store.operationalHours}</span>
                  </li>
                </ul>

                <p className="text-[15.5px] leading-relaxed text-[#552711]">
                  Sepakati waktu dan titik jemput lewat WhatsApp sebelum memesan
                  kurir.
                </p>

                <div className="pt-1">
                  <Link
                    href="/cara-pesan"
                    className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors"
                  >
                    <span>Lihat cara pesan</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <GinghamDivider topColor="#FFF8EF" bottomColor="#FFF0DF" />

      {/* 02 · TANYA VIA WHATSAPP */}
      <section className="bg-[#FFF0DF]">
        <MotionReveal className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-12 sm:py-14">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-7 text-center lg:text-left">
            <div className="flex flex-col lg:flex-row items-center gap-5 sm:gap-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/illustrations/surat.svg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="w-[104px] sm:w-[118px] h-auto shrink-0"
              />
              <div>
                <h2 className="text-[28px] sm:text-[34px] font-extrabold leading-tight text-[#4A1D09]">
                  Masih ada <span className="text-[#DD303B]">pertanyaan?</span>
                </h2>
                <p className="mt-1.5 text-[16px] text-[#552711]">
                  Tanya langsung ke tim YoungYummi. Kami siap membantu!
                </p>
              </div>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="yy-btn-coral shrink-0 inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-[15.5px] font-bold leading-none"
            >
              <WhatsAppIcon className="w-[19px] h-[19px]" />
              <span>Tanya via WhatsApp</span>
            </a>
          </div>
        </MotionReveal>
      </section>

      {/* 03 · FOOTER */}
      <Footer topColor="#FFF0DF" />
    </main>
  );
}
