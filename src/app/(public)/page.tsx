import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar } from "lucide-react";
import {
  getApprovedTestimonials,
  getFaqItems,
  getPublicProductLines,
  getStoreSetting,
} from "@/lib/data";
import { getSiteUrl } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import {
  BurstAccent,
  GinghamDivider,
  HeartAccent,
  KickerLabel,
  SparkleAccent,
  WaveDivider,
} from "@/components/BrandAccents";
import { HalalSection } from "@/components/HalalSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { PartnershipSection } from "@/components/PartnershipSection";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Footer } from "@/components/Footer";
import {
  HeroMotionGroup,
  HeroMotionItem,
  HeroVisualMotion,
  MotionReveal,
} from "@/components/MotionPrimitives";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export const revalidate = 60;

const BERANDA_STEPS = [
  {
    num: "1",
    title: "Pilih menu",
    desc: 'Pilih satu atau beberapa varian Dhedimsum di halaman Produk, lalu tekan "Lihat Pesanan".',
  },
  {
    num: "2",
    title: "Konfirmasi di WhatsApp",
    desc: "Atur jumlah porsi dan jadwal pengambilan di keranjang, lalu kirim pesan dan tunggu konfirmasi dari kami.",
  },
  {
    num: "3",
    title: "Pesan kurir",
    desc: "Setelah jadwal disepakati, pesan kurir untuk mengambil pesananmu. Ongkir ditanggung pembeli.",
  },
];

export default async function HomePage() {
  const [store, allFaqs, testimonials, productLines] = await Promise.all([
    getStoreSetting(),
    getFaqItems(),
    getApprovedTestimonials(),
    getPublicProductLines(),
  ]);

  const secondaryLines = productLines.filter((l) => l.slug !== "dhedimsum");

  const featuredFaqs = allFaqs.filter((f) => f.isFeatured).slice(0, 4);
  const waHref = buildGeneralWhatsAppUrl(
    store.whatsappE164,
    "Halo YoungYummi! Saya ingin bertanya tentang pemesanan."
  );

  const siteUrl = getSiteUrl();
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    name: "YoungYummi",
    alternateName: "Dhedimsum by YoungYummi",
    url: siteUrl,
    logo: `${siteUrl}/images/logo-youngyummi.webp`,
    image: `${siteUrl}/opengraph-image`,
    description:
      "Rumah kuliner YoungYummi menghadirkan Dhedimsum halal (Dimsum Kukus, Goreng Keju Lumer, dan Kuah Keju Creamy) dengan pre-order minimal H-1.",
    servesCuisine: "Dimsum",
    priceRange: "Rp15.000 - Rp20.000",
    telephone: `+${store.whatsappE164}`,
    sameAs: [store.instagramUrl],
    address: {
      "@type": "PostalAddress",
      streetAddress: store.fullAddress,
      addressLocality: "Bojongsoang",
      addressRegion: "Jawa Barat",
      addressCountry: "ID",
    },
    areaServed: store.areaLabel,
    openingHours: `Mo-Su ${store.operationalOpen.replace(".", ":")}-${store.operationalClose.replace(".", ":")}`,
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "YoungYummi",
    url: siteUrl,
    inLanguage: "id-ID",
  };

  return (
    <main>
      <JsonLd data={localBusinessSchema} />
      <JsonLd data={websiteSchema} />
      {/* 01 · HERO (Full desktop viewport fit with GinghamDivider anchored at bottom edge) */}
      <section className="bg-[#FFF8EF] lg:min-h-[calc(100dvh-86px)] flex flex-col justify-between">
        <div className="flex-1 flex items-center">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
              <HeroMotionGroup className="lg:col-span-6 text-center lg:text-left">
                <HeroMotionItem>
                  <KickerLabel centered className="lg:justify-start">
                    Selamat datang di YoungYummi
                  </KickerLabel>
                </HeroMotionItem>

                <HeroMotionItem>
                  <h1 className="mt-3 text-[44px] sm:text-[56px] lg:text-[64px] font-extrabold leading-[1.06] tracking-[-0.02em] text-[#4A1D09]">
                    Satu rumah,
                    <br />
                    <span className="whitespace-nowrap text-[#DD303B]">
                      banyak rasa.{" "}
                      <HeartAccent className="w-8 h-8 sm:w-10 sm:h-10 align-middle -mt-2" />
                    </span>
                  </h1>
                </HeroMotionItem>

                <HeroMotionItem>
                  <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.6] text-[#552711] max-w-[460px] mx-auto lg:mx-0">
                    Dari camilan sore sampai sajian untuk berbagi, kami ingin
                    setiap suapan membuatmu tersenyum.
                  </p>
                </HeroMotionItem>

                <HeroMotionItem>
                  <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-5 sm:gap-7">
                    <Link
                      href="/produk"
                      className="yy-btn-coral inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15.5px] font-bold"
                    >
                      <span>Lihat Produk</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                    </Link>

                    <Link
                      href="/tentang-kami"
                      className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors"
                    >
                      <span>Cerita Kami</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                    </Link>
                  </div>
                </HeroMotionItem>
              </HeroMotionGroup>

              <HeroVisualMotion className="lg:col-span-6 relative flex justify-center">
                <BurstAccent className="w-6 h-6 sm:w-8 sm:h-8 absolute top-6 left-2 sm:left-6 -rotate-12" />
                <SparkleAccent className="w-7 h-7 sm:w-9 sm:h-9 absolute top-10 right-2 sm:right-6" />
                <SparkleAccent className="w-6 h-6 absolute bottom-12 left-4 hidden sm:block" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/hero-rumah.webp"
                  alt="Ilustrasi rumah dapur YoungYummi menyambut pembeli"
                  fetchPriority="high"
                  width={560}
                  height={470}
                  className="w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[520px] lg:max-h-[58dvh] object-contain h-auto"
                />
              </HeroVisualMotion>
            </div>
          </div>
        </div>

        <GinghamDivider topColor="#FFF8EF" bottomColor="#FFFEFD" />
      </section>

      {/* 02 · PRODUK YOUNGYUMMI */}
      <section className="bg-[#FFFEFD]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <MotionReveal>
            <h2 className="text-center text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09] flex items-center justify-center gap-2.5 flex-wrap mb-10 sm:mb-12">
              <span>Produk</span>
              <span className="text-[#DD303B]">YoungYummi</span>
              <HeartAccent className="w-7 h-7 sm:w-8 sm:h-8" />
            </h2>
          </MotionReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
            <MotionReveal direction="scale" className="lg:col-span-6 relative flex justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-x-10 inset-y-4 rounded-[48%] bg-[#FCE6CF]/75 -rotate-3"
              />
              <SparkleAccent className="w-7 h-7 absolute top-8 left-4 sm:left-10 z-10" />
              <BurstAccent
                flip
                className="w-6 h-6 absolute top-4 right-6 sm:right-12 z-10"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/illustrations/hero-trio.webp"
                alt="Tiga varian Dhedimsum: Kukus, Goreng Keju Lumer, dan Kuah Keju Creamy"
                loading="lazy"
                className="relative z-10 w-full max-w-[320px] sm:max-w-[420px] h-auto"
              />
            </MotionReveal>

            <MotionReveal delay={0.1} className="lg:col-span-6 text-center lg:text-left">
              <div className="flex justify-center lg:justify-start mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-dhedimsum.webp"
                  alt="Dhedimsum — Steam it. Eat it. Love it."
                  loading="lazy"
                  className="h-[64px] sm:h-[74px] w-auto object-contain"
                />
              </div>

              <p className="text-[16px] sm:text-[17.5px] leading-[1.6] text-[#552711] max-w-[450px] mx-auto lg:mx-0">
                <strong className="font-extrabold text-[#4A1D09]">
                  Dhedimsum
                </strong>{" "}
                merupakan salah satu produk dari{" "}
                <strong className="font-extrabold text-[#4A1D09]">
                  YoungYummi
                </strong>
                . Pilih dimsum kukus, goreng keju lumer, atau kuah keju creamy
                mulai Rp15.000 per porsi.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 sm:gap-6">
                <Link
                  href="/produk"
                  className="yy-btn-coral inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15.5px] font-bold"
                >
                  <span>Lihat Menu</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                </Link>
                <span className="inline-flex items-center gap-2 text-[14.5px] font-bold text-[#4A1D09]">
                  <Calendar className="w-4 h-4 text-[#4A1D09]" />
                  <span>{store.preOrderRule}</span>
                </span>
              </div>
            </MotionReveal>
          </div>

          {/* Secondary Product Lines Strip (auto-appears when YoungYummi launches new lines besides Dhedimsum) */}
          {secondaryLines.length > 0 && (
            <MotionReveal
              delay={0.14}
              className="mt-12 sm:mt-14 pt-10 sm:pt-12 border-t border-dashed border-[#F2D8BF]"
            >
              <div className="text-center mb-7">
                <p className="font-hand text-[22px] sm:text-[24px] font-bold text-[#DD303B] leading-none">
                  Lini Lainnya dari Dapur YoungYummi
                </p>
                <p className="mt-2 text-[15px] text-[#6E4530]">
                  Pesan lintas lini dalam satu keranjang sekaligus.
                </p>
              </div>

              <div
                className={`grid grid-cols-1 gap-5 ${
                  secondaryLines.length === 1
                    ? "max-w-[520px] mx-auto"
                    : secondaryLines.length === 2
                      ? "md:grid-cols-2 max-w-[920px] mx-auto"
                      : "md:grid-cols-3"
                }`}
              >
                {secondaryLines.map((line) => (
                  <Link
                    key={line.id}
                    href={`/produk#lini-${line.slug}`}
                    className="group rounded-3xl bg-[#FFF8EF] border border-[#F2D8BF] hover:border-[#DD303B] p-6 flex flex-col items-center text-center transition-colors"
                  >
                    <div className="h-[58px] flex items-center justify-center mb-3.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={line.logoUrl}
                        alt={line.name}
                        loading="lazy"
                        className="max-h-full max-w-[200px] w-auto object-contain"
                      />
                    </div>
                    <p className="text-[14.5px] leading-relaxed text-[#552711] line-clamp-2 max-w-[340px]">
                      {line.description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[14.5px] font-extrabold text-[#DD303B] group-hover:translate-x-0.5 transition-transform">
                      <span>Lihat Menu {line.name}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                    </span>
                  </Link>
                ))}
              </div>
            </MotionReveal>
          )}
        </div>
      </section>

      {/* 03 · SERTIFIKAT HALAL */}
      <HalalSection topColor="#FFFEFD" bottomColor="#FFF8EF" />

      {/* 04 · CARA PESAN */}
      <section className="bg-[#FFF8EF]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            {/* Left Heading + Illustration */}
            <div className="lg:col-span-5 text-center lg:text-left">
              <KickerLabel centered className="lg:hidden">
                Cara Pesan
              </KickerLabel>
              <p className="hidden lg:block font-hand text-[26px] font-bold text-[#DD303B] leading-none mb-2">
                Cara Pesan
              </p>
              <h2 className="mt-2 lg:mt-0 text-[34px] sm:text-[42px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09]">
                Pesan minimal
                <br />
                <span className="text-[#DD303B]">sehari sebelumnya.</span>
              </h2>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/tas-dan-ponsel.webp"
                  alt="Ilustrasi tas belanja dan pemesanan WhatsApp"
                  loading="lazy"
                  className="w-[180px] sm:w-[205px] h-auto"
                />
                <Link
                  href="/produk"
                  className="hidden lg:inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors self-end mb-4"
                >
                  <span>Lihat Menu</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                </Link>
              </div>
            </div>

            {/* Right 3 Numbered Steps */}
            <div className="lg:col-span-7">
              <ol className="relative space-y-6 sm:space-y-7 max-w-[520px] mx-auto lg:mx-0">
                <span
                  aria-hidden="true"
                  className="absolute left-[18px] top-6 bottom-6 w-[2px] border-l-2 border-dashed border-[#E8C5A8]"
                />
                {BERANDA_STEPS.map((step) => (
                  <li key={step.num} className="relative flex items-start gap-4 sm:gap-5">
                    <span className="relative z-10 w-9 h-9 rounded-full bg-[#DD303B] text-white text-[16px] font-extrabold flex items-center justify-center shrink-0 shadow-sm">
                      {step.num}
                    </span>
                    <div>
                      <h3 className="text-[18px] sm:text-[19px] font-extrabold text-[#4A1D09]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[15px] sm:text-[16px] leading-[1.6] text-[#552711]">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-7 text-center lg:hidden">
                <Link
                  href="/produk"
                  className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B]"
                >
                  <span>Lihat Menu</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="#FFF8EF" bottomColor="#FFF0DF" />

      {/* 05 · TESTIMONI */}
      <section className="bg-[#FFF0DF]">
        <TestimonialsSection variant="beranda" testimonials={testimonials} />
      </section>

      <WaveDivider topColor="#FFF0DF" bottomColor="#FFF8EF" flip />

      {/* 06 · KEMITRAAN */}
      <PartnershipSection />

      {/* 07 · FAQ RINGKAS */}
      <section className="bg-[#FFF8EF]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12">
            <div className="lg:col-span-4 text-center lg:text-left">
              <p className="font-hand text-[24px] sm:text-[26px] font-bold text-[#DD303B] leading-none">
                FAQ
              </p>
              <h2 className="mt-2 text-[34px] sm:text-[42px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09]">
                Masih ada
                <br />
                <span className="text-[#DD303B]">pertanyaan?</span>{" "}
                <HeartAccent className="w-7 h-7 align-middle -mt-1" />
              </h2>
              <p className="hidden lg:block mt-4 text-[16px] leading-relaxed text-[#552711]">
                Tim YoungYummi siap membantu pukul {store.operationalHours}.
              </p>
              <div className="hidden lg:block mt-5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors"
                >
                  <span>Tanya via WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                </a>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={featuredFaqs} defaultOpenIndex={0} />

              <div className="lg:hidden mt-7 text-center space-y-3">
                <p className="text-[15px] text-[#552711]">
                  Tim YoungYummi siap membantu pukul {store.operationalHours}.
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B]"
                >
                  <span>Tanya via WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 08 · FOOTER */}
      <Footer topColor="#FFF8EF" />
    </main>
  );
}
