import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  BurstAccent,
  GinghamDivider,
  HeartAccent,
  KickerLabel,
  SparkleAccent,
  WaveDivider,
} from "@/components/BrandAccents";
import { getApprovedTestimonials, getPublicProducts } from "@/lib/data";
import { getSiteUrl } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";
import { HalalSection } from "@/components/HalalSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { Footer } from "@/components/Footer";
import {
  HeroMotionGroup,
  HeroMotionItem,
  HeroVisualMotion,
} from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Produk Dhedimsum",
  description:
    "Katalog Dhedimsum oleh YoungYummi: Dimsum Kukus Rp15.000, Dimsum Goreng Keju Lumer Rp17.000, dan Dimsum Kuah Keju Creamy Rp20.000 per porsi.",
  alternates: {
    canonical: "/produk",
  },
  openGraph: {
    title: "Produk Dhedimsum | YoungYummi",
    description:
      "Pilih Dimsum Kukus, Dimsum Goreng Keju Lumer, atau Dimsum Kuah Keju Creamy mulai Rp15.000 per porsi. Halal & pre-order minimal H-1.",
    url: "/produk",
  },
};

export const revalidate = 60;

export default async function ProdukPage() {
  const [testimonials, products] = await Promise.all([
    getApprovedTestimonials(),
    getPublicProducts(),
  ]);

  const siteUrl = getSiteUrl();
  const productListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Katalog Produk Dhedimsum oleh YoungYummi",
    itemListElement: products.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Product",
        name: p.name,
        description: `${p.description} (${p.portionQty} ${p.portionUnit} per porsi)`,
        image: p.imageUrl.startsWith("http")
          ? p.imageUrl
          : `${siteUrl}${p.imageUrl}`,
        brand: {
          "@type": "Brand",
          name: "Dhedimsum by YoungYummi",
        },
        offers: {
          "@type": "Offer",
          url: `${siteUrl}/produk`,
          priceCurrency: "IDR",
          price: p.price,
          availability: p.isAvailable
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        },
      },
    })),
  };

  return (
    <main>
      <JsonLd data={productListSchema} />
      {/* 01 · HERO PRODUK (Full desktop viewport fit) */}
      <section className="bg-[#FFF8EF] lg:min-h-[calc(100dvh-86px)] flex flex-col justify-between">
        <div className="flex-1 flex items-center">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
              <HeroMotionGroup className="lg:col-span-6 text-center lg:text-left">
                <HeroMotionItem>
                  <KickerLabel centered className="lg:justify-start">
                    Produk YoungYummi
                  </KickerLabel>
                </HeroMotionItem>

                <HeroMotionItem>
                  <h1 className="mt-3 text-[40px] sm:text-[52px] lg:text-[58px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#4A1D09]">
                    Banyak pilihan,
                    <br />
                    <span className="whitespace-nowrap text-[#DD303B]">
                      satu kebahagiaan.{" "}
                      <HeartAccent className="w-8 h-8 sm:w-9 sm:h-9 align-middle -mt-2" />
                    </span>
                  </h1>
                </HeroMotionItem>

                <HeroMotionItem>
                  <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.6] text-[#552711] max-w-[440px] mx-auto lg:mx-0">
                    Temukan sajian favoritmu dari dapur YoungYummi. Setiap rasa
                    punya cerita.
                  </p>
                </HeroMotionItem>

                <HeroMotionItem>
                  <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-5 sm:gap-7">
                    <a
                      href="#katalog"
                      className="yy-btn-coral inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15.5px] font-bold"
                    >
                      <span>Jelajahi Produk</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                    </a>

                    <Link
                      href="/cara-pesan"
                      className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors"
                    >
                      <span>Cara Pesan</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                    </Link>
                  </div>
                </HeroMotionItem>
              </HeroMotionGroup>

              <HeroVisualMotion className="lg:col-span-6 relative flex justify-center">
                <BurstAccent className="w-6 h-6 sm:w-7 sm:h-7 absolute top-6 left-4 -rotate-12" />
                <SparkleAccent className="w-7 h-7 sm:w-8 sm:h-8 absolute top-8 right-4" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/hero-produk.webp"
                  alt="Ilustrasi paket sajian Dhedimsum YoungYummi"
                  fetchPriority="high"
                  width={520}
                  height={420}
                  className="w-full max-w-[330px] sm:max-w-[440px] lg:max-w-[500px] lg:max-h-[58dvh] object-contain h-auto"
                />
              </HeroVisualMotion>
            </div>
          </div>
        </div>

        <GinghamDivider topColor="#FFF8EF" bottomColor="#FFFEFD" />
      </section>

      {/* 02 · KATALOG DHEDIMSUM & BAR KERANJANG (TANPA SIMULASI DHECHILI) */}
      <ProductCatalogClient />

      {/* 03 · SERTIFIKAT HALAL */}
      <HalalSection topColor="#FFFEFD" bottomColor="#FFF8EF" />

      {/* 04 · TESTIMONI */}
      <section className="bg-[#FFF8EF]">
        <TestimonialsSection variant="produk" testimonials={testimonials} />
      </section>

      <WaveDivider topColor="#FFF8EF" bottomColor="#FFF0DF" />

      {/* 05 · AJAKAN CARA PESAN */}
      <section className="bg-[#FFF0DF]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-12 sm:py-14">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-7 text-center lg:text-left">
            <div className="flex flex-col lg:flex-row items-center gap-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/illustrations/tas-dan-ponsel.webp"
                alt="Ilustrasi pemesanan YoungYummi"
                loading="lazy"
                className="w-[140px] sm:w-[165px] h-auto shrink-0"
              />
              <div>
                <h2 className="text-[28px] sm:text-[34px] font-extrabold leading-tight text-[#4A1D09]">
                  Sudah menemukan{" "}
                  <span className="text-[#DD303B]">favoritmu?</span>
                </h2>
                <p className="mt-2 text-[15.5px] sm:text-[16.5px] text-[#552711] max-w-[460px]">
                  Pilih produk, atur jumlah pesanan dan jadwal pengambilan di
                  keranjang, lalu konfirmasi lewat WhatsApp.
                </p>
              </div>
            </div>

            <Link
              href="/cara-pesan"
              className="yy-btn-coral shrink-0 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15.5px] font-bold"
            >
              <span>Lihat Cara Pesan</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* 06 · FOOTER */}
      <Footer topColor="#FFF0DF" />
    </main>
  );
}
