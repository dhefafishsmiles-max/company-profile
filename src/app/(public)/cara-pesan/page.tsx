import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar, Clock, MapPin } from "lucide-react";
import { getStoreSetting } from "@/lib/data";
import {
  BurstAccent,
  GinghamDivider,
  HeartAccent,
  KickerLabel,
  SparkleAccent,
  WaveDivider,
  WhatsAppIcon,
} from "@/components/BrandAccents";
import { Footer } from "@/components/Footer";
import {
  HeroMotionGroup,
  HeroMotionItem,
  HeroVisualMotion,
  MotionReveal,
} from "@/components/MotionPrimitives";
import {
  buildGeneralWhatsAppUrl,
  buildLocationWhatsAppUrl,
} from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Cara Pesan",
  description:
    "Empat langkah mudah pre-order YoungYummi minimal H-1, jam operasional 10.00-18.00 WIB, informasi kurir, dan lokasi pengambilan di Bojongsoang, Kabupaten Bandung.",
  alternates: {
    canonical: "/cara-pesan",
  },
  openGraph: {
    title: "Cara Pesan Pre-Order H-1 | YoungYummi",
    description:
      "Panduan pre-order Dhedimsum YoungYummi minimal H-1, jam operasional, dan lokasi pengambilan di Bojongsoang, Bandung.",
    url: "/cara-pesan",
  },
};

export const revalidate = 60;

const STEPS = [
  {
    icon: "/images/steps/01-pilih-produk.svg",
    title: "Pilih produk",
    desc: "Pilih satu atau beberapa produk favoritmu di halaman Produk.",
  },
  {
    icon: "/images/steps/02-periksa-pesanan.svg",
    title: "Periksa pesanan",
    desc: 'Buka "Lihat Pesanan" dan atur jumlah porsi serta jadwal pengambilan.',
  },
  {
    icon: "/images/steps/03-konfirmasi-whatsapp.svg",
    title: "Konfirmasi di WhatsApp",
    desc: "Kirim ringkasan pesananmu ke WhatsApp untuk konfirmasi ketersediaan.",
  },
  {
    icon: "/images/steps/04-pesan-kurir.svg",
    title: "Pesan kurir",
    desc: "Tunggu konfirmasi dari kami, lalu pesan kurir untuk mengambil pesanan.",
  },
];

export default async function CaraPesanPage() {
  const store = await getStoreSetting();
  const waHref = buildGeneralWhatsAppUrl(store.whatsappE164);
  const locWaHref = buildLocationWhatsAppUrl(store.whatsappE164);

  const INFO_CARDS = [
    {
      icon: "/images/info/01-pre-order.svg",
      title: "Sistem pre-order",
      desc: "Pesan paling lambat sehari sebelum pengambilan.",
    },
    {
      icon: "/images/info/02-jam-operasional.svg",
      title: "Jam operasional",
      desc: `Kami melayani pesanan pukul ${store.operationalHours}.`,
    },
    {
      icon: "/images/info/03-kurir.svg",
      title: "Layanan kurir",
      desc: "Kamu bisa memesan sendiri kurir online pilihanmu.",
    },
    {
      icon: "/images/info/04-ongkir.svg",
      title: "Biaya pengiriman",
      desc: store.shippingNote,
    },
  ];

  return (
    <main>
      {/* 01 · HERO CARA PESAN (Full desktop viewport fit) */}
      <section className="bg-[#FFF8EF] lg:min-h-[calc(100dvh-86px)] flex flex-col justify-between">
        <div className="flex-1 flex items-center">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
              <HeroMotionGroup className="lg:col-span-6 text-center lg:text-left">
                <HeroMotionItem>
                  <KickerLabel centered className="lg:justify-start">
                    Cara Pesan
                  </KickerLabel>
                </HeroMotionItem>

                <HeroMotionItem>
                  <h1 className="mt-3 text-[40px] sm:text-[52px] lg:text-[60px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#4A1D09]">
                    Pesan hari ini,
                    <br />
                    <span className="whitespace-nowrap text-[#DD303B]">
                      nikmati besok.{" "}
                      <HeartAccent className="w-8 h-8 sm:w-9 sm:h-9 align-middle -mt-2" />
                    </span>
                  </h1>
                </HeroMotionItem>

                <HeroMotionItem>
                  <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.6] text-[#552711] max-w-[440px] mx-auto lg:mx-0">
                    Pilih produk favoritmu dari YoungYummi dan pesan dengan mudah
                    lewat WhatsApp.
                  </p>
                </HeroMotionItem>

                <HeroMotionItem>
                  <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-5 sm:gap-7">
                    <Link
                      href="/produk"
                      className="yy-btn-coral inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15.5px] font-bold"
                    >
                      <span>Lihat Produk</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                    </Link>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors"
                    >
                      <span>Hubungi WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                    </a>
                  </div>

                  <p className="mt-5 inline-flex items-center gap-2 text-[14.5px] font-bold text-[#4A1D09]">
                    <Calendar className="w-4 h-4" />
                    <span>{store.preOrderRule}</span>
                  </p>
                </HeroMotionItem>
              </HeroMotionGroup>

              <HeroVisualMotion className="lg:col-span-6 relative flex justify-center">
                <BurstAccent className="w-6 h-6 sm:w-7 sm:h-7 absolute top-6 left-4 -rotate-12" />
                <SparkleAccent className="w-7 h-7 sm:w-8 sm:h-8 absolute top-8 right-4" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/hero-cara-pesan.webp"
                  alt="Ilustrasi tas belanja YoungYummi dan WhatsApp"
                  fetchPriority="high"
                  width={500}
                  height={430}
                  className="w-full max-w-[320px] sm:max-w-[420px] lg:max-w-[480px] lg:max-h-[58dvh] object-contain h-auto"
                />
              </HeroVisualMotion>
            </div>
          </div>
        </div>

        <GinghamDivider topColor="#FFF8EF" bottomColor="#FFFEFD" />
      </section>

      {/* 02 · EMPAT LANGKAH PEMESANAN */}
      <section className="bg-[#FFFEFD]">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <MotionReveal className="text-center mb-10 sm:mb-14">
            <KickerLabel centered>Cara Pemesanan</KickerLabel>
            <h2 className="mt-2 text-[32px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09] inline-flex items-center justify-center gap-2.5 flex-wrap">
              <span>Empat langkah menuju</span>
              <span className="text-[#DD303B]">favoritmu.</span>
              <HeartAccent className="w-7 h-7 sm:w-8 sm:h-8" />
            </h2>
          </MotionReveal>

          {/* Desktop 4-col horizontal flow with dashed wavy connectors */}
          <div className="hidden lg:grid grid-cols-4 gap-4 items-start">
            {STEPS.map((step, idx) => (
              <div
                key={step.title}
                className="relative flex flex-col items-center text-center px-3"
              >
                {idx < STEPS.length - 1 && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src="/images/steps/penghubung-desktop.svg"
                    alt=""
                    aria-hidden="true"
                    className="absolute top-[52px] -right-[42px] w-[76px] h-auto pointer-events-none"
                  />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={step.icon}
                  alt={`Langkah ${idx + 1}: ${step.title}`}
                  loading="lazy"
                  className="w-[124px] h-[124px] object-contain mb-4"
                />
                <h3 className="text-[19px] font-extrabold text-[#4A1D09]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#552711] max-w-[225px]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Mobile vertical stepped flow with vertical dashed connectors */}
          <ol className="lg:hidden space-y-2 max-w-[440px] mx-auto">
            {STEPS.map((step, idx) => (
              <li key={step.title} className="flex flex-col">
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={step.icon}
                    alt={`Langkah ${idx + 1}: ${step.title}`}
                    loading="lazy"
                    className="w-[92px] h-[92px] object-contain shrink-0"
                  />
                  <div>
                    <h3 className="text-[18px] font-extrabold text-[#4A1D09]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[14.5px] leading-[1.55] text-[#552711]">
                      {step.desc}
                    </p>
                  </div>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="pl-[38px] py-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/steps/penghubung-mobile.svg"
                      alt=""
                      aria-hidden="true"
                      className="h-8 w-auto"
                    />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <WaveDivider topColor="#FFFEFD" bottomColor="#FFF0DF" />

      {/* 03 · SEBELUM MEMESAN */}
      <section className="bg-[#FFF0DF]">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="text-center mb-10 sm:mb-12">
            <KickerLabel centered>Sebelum Memesan</KickerLabel>
            <h2 className="mt-2 text-[32px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09] inline-flex items-center justify-center gap-2.5 flex-wrap">
              <span>Biar pesananmu</span>
              <span className="text-[#DD303B]">makin lancar.</span>
              <HeartAccent className="w-7 h-7 sm:w-8 sm:h-8" />
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#EBD0B5] gap-6 lg:gap-0">
            {INFO_CARDS.map((card) => (
              <div
                key={card.title}
                className="flex items-start lg:flex-col lg:items-center lg:text-center gap-4 lg:gap-3 lg:px-6"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.icon}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="w-16 h-16 shrink-0"
                />
                <div>
                  <h3 className="text-[18px] font-extrabold text-[#4A1D09]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-[#552711]">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <WaveDivider topColor="#FFF0DF" bottomColor="#FFFEFD" flip />

      {/* 04 · LOKASI KAMI */}
      <section className="bg-[#FFFEFD]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            <div className="lg:col-span-6 text-center lg:text-left">
              <KickerLabel centered className="lg:hidden">
                Lokasi Kami
              </KickerLabel>
              <p className="hidden lg:block font-hand text-[26px] font-bold text-[#DD303B] leading-none mb-2">
                Lokasi Kami
              </p>
              <h2 className="mt-2 lg:mt-0 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09]">
                Dari dapur kami,
                <br />
                <span className="text-[#DD303B]">untukmu.</span>{" "}
                <HeartAccent className="w-7 h-7 align-middle -mt-1" />
              </h2>

              {/* Mobile Map between heading and address */}
              <div className="lg:hidden my-6 relative max-w-[360px] mx-auto">
                <BurstAccent className="w-5 h-5 absolute -top-2 -left-2 -rotate-12 z-10" />
                <SparkleAccent className="w-6 h-6 absolute -bottom-2 -right-2 z-10" />
                <div className="rounded-[24px] overflow-hidden border border-[#F2D8BF] shadow-[0_5px_0_#F8DCC3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/illustrations/peta-contoh.svg"
                    alt="Ilustrasi peta lokasi pengambilan YoungYummi di Bojongsoang"
                    loading="lazy"
                    className="w-full h-auto block"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-3 text-[15.5px] text-[#552711]">
                <p className="flex items-start justify-center lg:justify-start gap-2.5 leading-relaxed">
                  <MapPin className="w-5 h-5 text-[#DD303B] shrink-0 mt-0.5 hidden lg:block" />
                  <span>{store.fullAddress}</span>
                </p>
                <p className="inline-flex items-center justify-center lg:justify-start gap-2.5 font-extrabold text-[#4A1D09]">
                  <Clock className="w-5 h-5 text-[#4A1D09] shrink-0" />
                  <span>{store.operationalHours}</span>
                </p>
              </div>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 sm:gap-5">
                <a
                  href={store.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="yy-btn-coral whitespace-nowrap inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15.5px] font-bold"
                >
                  <span>Buka Google Maps</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                </a>
                <a
                  href={locWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whitespace-nowrap inline-flex items-center gap-1.5 text-[15px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors"
                >
                  <span>Tanya Lokasi via WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                </a>
              </div>
            </div>

            {/* Desktop Map Visual */}
            <div className="hidden lg:block lg:col-span-6 relative">
              <BurstAccent className="w-6 h-6 absolute -top-3 -left-3 -rotate-12 z-10" />
              <SparkleAccent className="w-7 h-7 absolute -bottom-3 -right-3 z-10" />
              <div className="rounded-[28px] overflow-hidden border border-[#F2D8BF] shadow-[0_6px_0_#F8DCC3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/peta-contoh.svg"
                  alt="Ilustrasi peta lokasi pengambilan YoungYummi di Bojongsoang"
                  loading="lazy"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <GinghamDivider topColor="#FFFEFD" bottomColor="#FFF0DF" />

      {/* 05 · AJAKAN MEMESAN */}
      <section className="bg-[#FFF0DF]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
            <div className="lg:col-span-7 order-2 lg:order-1 text-center lg:text-left">
              <h2 className="text-[32px] sm:text-[38px] lg:text-[40px] font-extrabold leading-[1.15] tracking-tight text-[#4A1D09]">
                Sudah siap menikmati{" "}
                <span className="whitespace-nowrap text-[#DD303B]">
                  favoritmu?{" "}
                  <HeartAccent className="w-7 h-7 align-middle -mt-1" />
                </span>
              </h2>
              <p className="mt-3.5 text-[16px] sm:text-[17.5px] leading-relaxed text-[#552711] max-w-[490px] mx-auto lg:mx-0">
                Yuk, pilih sajian favoritmu dan buat momen kecil hari ini
                semakin menyenangkan bersama YoungYummi.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5 sm:gap-4">
                <Link
                  href="/produk"
                  className="yy-btn-coral inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15.5px] font-bold"
                >
                  <span>Lihat Produk</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="yy-btn-outline inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15.5px] font-bold"
                >
                  <WhatsAppIcon className="w-[18px] h-[18px]" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Pesan via WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/illustrations/tas-dan-ponsel.webp"
                alt="Tas pesanan dan WhatsApp YoungYummi"
                loading="lazy"
                className="w-[180px] sm:w-[230px] lg:w-[260px] h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 06 · FOOTER */}
      <Footer topColor="#FFF0DF" />
    </main>
  );
}
