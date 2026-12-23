import type { Metadata } from "next";
import React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { getStoreSetting } from "@/lib/data";
import {
  BurstAccent,
  GinghamDivider,
  HeartAccent,
  InstagramIcon,
  KickerLabel,
  SparkleAccent,
  WaveDivider,
  WhatsAppIcon,
} from "@/components/BrandAccents";
import { PartnershipSection } from "@/components/PartnershipSection";
import { Footer } from "@/components/Footer";
import {
  HeroMotionGroup,
  HeroMotionItem,
  HeroVisualMotion,
  MotionReveal,
} from "@/components/MotionPrimitives";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Mengenal cerita dapur kecil YoungYummi, nilai yang kami pegang, komitmen kualitas dari bahan sampai kemasan, serta peluang kemitraan.",
  alternates: {
    canonical: "/tentang-kami",
  },
  openGraph: {
    title: "Tentang Kami | YoungYummi",
    description:
      "Cerita dapur kecil YoungYummi, komitmen kualitas halal, dan peluang kerja sama kemitraan.",
    url: "/tentang-kami",
  },
};

export const revalidate = 60;

const VALUES = [
  {
    icon: "/images/values/01-sepenuh-hati.svg",
    title: "Sepenuh hati",
    subtitle: "Made with Love",
    desc: "Hal baik bermula dari perhatian. Kami peduli pada rasa dan caramu menikmati setiap sajian.",
  },
  {
    icon: "/images/values/02-kualitas.svg",
    title: "Utamakan kualitas",
    subtitle: "Quality First",
    desc: "Dari pemilihan bahan hingga penyajian, kami menjaga kualitas setiap pesananmu.",
  },
  {
    icon: "/images/values/03-kreatif.svg",
    title: "Tetap kreatif",
    subtitle: "Stay Playful",
    desc: "Kami senang bermain dengan rasa dan mencari cara baru agar waktu makan terasa seru.",
  },
  {
    icon: "/images/values/04-pelanggan.svg",
    title: "Pelanggan bahagia",
    subtitle: "Customer Happiness",
    desc: "Kami ingin kamu merasa disambut sejak pertama kali menyapa hingga pesananmu tiba.",
  },
  {
    icon: "/images/values/05-tumbuh.svg",
    title: "Tumbuh bersama",
    subtitle: "Grow Together",
    desc: "Kami belajar dari setiap cerita dan masukan pelanggan, mitra, dan komunitas kami.",
  },
];

const COMMITMENTS = [
  {
    title: "Bahan berkualitas",
    desc: "Kami memilih bahan segar sesuai kebutuhan setiap sajian.",
  },
  {
    title: "Proses yang teliti",
    desc: "Kami menjaga kebersihan dapur dan memperhatikan setiap tahap memasak agar rasa dan teksturnya pas.",
  },
  {
    title: "Kemasan yang aman",
    desc: "Kami menyesuaikan kemasan dengan jenis makanan agar pesanan tetap bersih dan aman selama perjalanan.",
  },
  {
    title: "Rasa yang konsisten",
    desc: "Kami ingin kamu menemukan rasa favorit yang sama setiap kali memesan kembali.",
  },
  {
    title: "Terbuka pada masukan",
    desc: "Kami mendengarkan kritik dan saranmu untuk terus memperbaiki sajian dan layanan kami.",
  },
];

export default async function TentangKamiPage() {
  const store = await getStoreSetting();
  const waHref = buildGeneralWhatsAppUrl(store.whatsappE164);

  return (
    <main>
      {/* 01 · HERO TENTANG KAMI (Full desktop viewport fit) */}
      <section className="bg-[#FFF8EF] lg:min-h-[calc(100dvh-86px)] flex flex-col justify-between">
        <div className="flex-1 flex items-center">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
              <HeroVisualMotion className="lg:col-span-6 order-2 lg:order-1 relative flex justify-center">
                <SparkleAccent className="w-7 h-7 sm:w-8 sm:h-8 absolute top-6 right-4 sm:right-6" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/dapur.webp"
                  alt="Ilustrasi tim YoungYummi memasak di dapur"
                  fetchPriority="high"
                  width={520}
                  height={440}
                  className="w-full max-w-[330px] sm:max-w-[440px] lg:max-w-[500px] lg:max-h-[58dvh] object-contain h-auto"
                />
              </HeroVisualMotion>

              <HeroMotionGroup className="lg:col-span-6 order-1 lg:order-2 text-center lg:text-left">
                <HeroMotionItem>
                  <KickerLabel centered className="lg:justify-start">
                    Tentang Kami
                  </KickerLabel>
                </HeroMotionItem>

                <HeroMotionItem>
                  <h1 className="mt-3 text-[40px] sm:text-[52px] lg:text-[58px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#4A1D09]">
                    Dari dapur kecil,
                    <br />
                    <span className="whitespace-nowrap text-[#DD303B]">
                      untukmu.{" "}
                      <HeartAccent className="w-8 h-8 sm:w-9 sm:h-9 align-middle -mt-2" />
                    </span>
                  </h1>
                </HeroMotionItem>

                <HeroMotionItem>
                  <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.65] text-[#552711] max-w-[470px] mx-auto lg:mx-0">
                    YoungYummi berawal dari satu ide sederhana. Kami ingin membuat
                    makanan enak yang membawa bahagia di sela-sela kesibukan
                    sehari-hari.
                  </p>
                  <p className="mt-3.5 text-[16px] sm:text-[17.5px] leading-[1.65] text-[#552711] max-w-[470px] mx-auto lg:mx-0">
                    Kadang, seporsi camilan hangat sudah cukup untuk membuat kita
                    duduk bersama dan berbagi cerita.
                  </p>
                </HeroMotionItem>

                <HeroMotionItem>
                  <div className="mt-7">
                    <a
                      href="#cerita-kami"
                      className="inline-flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#4A1D09] border-b-2 border-[#4A1D09] pb-0.5 hover:text-[#DD303B] hover:border-[#DD303B] transition-colors"
                    >
                      <span>Baca cerita kami</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
                    </a>
                  </div>
                </HeroMotionItem>
              </HeroMotionGroup>
            </div>
          </div>
        </div>

        <GinghamDivider topColor="#FFF8EF" bottomColor="#FFFEFD" />
      </section>

      {/* 02 · CERITA KAMI */}
      <section id="cerita-kami" className="bg-[#FFFEFD]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            <MotionReveal className="lg:col-span-6 text-center lg:text-left">
              <KickerLabel centered className="lg:hidden">
                Cerita Kami
              </KickerLabel>
              <p className="hidden lg:block font-hand text-[26px] font-bold text-[#DD303B] leading-none mb-2">
                Cerita Kami
              </p>
              <h2 className="mt-2 lg:mt-0 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09]">
                Satu rumah,
                <br />
                <span className="text-[#DD303B]">banyak cerita.</span>{" "}
                <HeartAccent className="w-7 h-7 align-middle -mt-1" />
              </h2>

              {/* Mobile polaroid between heading and paragraphs (matching Figma Mobile) */}
              <div className="lg:hidden my-6 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/polaroid-dhedimsum.svg"
                  alt="Foto polaroid Dhedimsum oleh YoungYummi"
                  loading="lazy"
                  className="w-full max-w-[300px] h-auto"
                />
              </div>

              <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.65] text-[#552711]">
                Perjalanan kami dimulai dari Dhedimsum, salah satu produk
                YoungYummi. Kami membangun YoungYummi sebagai rumah bagi
                beragam produk makanan. Masing-masing punya ciri khas dan
                ceritanya sendiri.
              </p>
              <p className="mt-4 text-[16px] sm:text-[17.5px] leading-[1.65] text-[#552711]">
                Dari rumah kecil ini, kami punya satu mimpi besar. Kami ingin
                menciptakan lebih banyak sajian yang membuatmu bilang,
              </p>
              <p className="mt-2 font-hand text-[38px] sm:text-[42px] font-bold text-[#DD303B] inline-flex items-center gap-2 leading-none">
                <span className="yy-kicker-text inline-block px-1.5 py-0.5">&ldquo;YUM!&rdquo;</span>
                <BurstAccent flip className="w-5 h-5" />
              </p>
            </MotionReveal>

            <MotionReveal direction="scale" delay={0.12} className="hidden lg:flex lg:col-span-6 justify-center relative">
              <BurstAccent className="w-7 h-7 absolute top-2 left-8 -rotate-12" />
              <SparkleAccent className="w-8 h-8 absolute top-14 right-6" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/illustrations/polaroid-dhedimsum.svg"
                alt="Foto polaroid Dhedimsum oleh YoungYummi"
                loading="lazy"
                className="w-full max-w-[430px] h-auto"
              />
            </MotionReveal>
          </div>
        </div>
      </section>

      <WaveDivider topColor="#FFFEFD" bottomColor="#FFF0DF" />

      {/* 03 · NILAI KAMI */}
      <section className="bg-[#FFF0DF]">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="text-center mb-10 sm:mb-12">
            <KickerLabel centered>Nilai Kami</KickerLabel>
            <h2 className="mt-2 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09] inline-flex items-center justify-center gap-2.5 flex-wrap">
              <span>Yang</span>
              <span className="text-[#DD303B]">kami pegang</span>
              <HeartAccent className="w-7 h-7 sm:w-8 sm:h-8" />
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-7">
            {VALUES.map((val) => (
              <div
                key={val.title}
                className="flex items-start lg:flex-col lg:items-center lg:text-center gap-4 lg:gap-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={val.icon}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="w-16 h-16 shrink-0"
                />
                <div>
                  <h3 className="text-[17.5px] font-extrabold text-[#4A1D09]">
                    {val.title}
                  </h3>
                  <p className="font-hand text-[20px] font-bold text-[#DD303B] leading-tight mt-0.5">
                    {val.subtitle}
                  </p>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-[#552711]">
                    {val.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 sm:mt-12 flex items-center justify-center gap-4">
            <span className="h-[1px] w-16 sm:w-28 bg-[#E6C5A8]" />
            <p className="font-hand text-[22px] sm:text-[24px] font-bold text-[#DD303B] text-center">
              Made with love. Created with purpose.
            </p>
            <span className="h-[1px] w-16 sm:w-28 bg-[#E6C5A8]" />
          </div>
        </div>
      </section>

      <WaveDivider topColor="#FFF0DF" bottomColor="#FFFEFD" flip />

      {/* 04 · KOMITMEN KAMI */}
      <section className="bg-[#FFFEFD]">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12">
            {/* Desktop Left: House Illustration + Quote */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-center text-center">
              <div className="relative">
                <BurstAccent className="w-6 h-6 absolute top-4 left-0 -rotate-12" />
                <SparkleAccent className="w-7 h-7 absolute top-8 right-0" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/hero-rumah.webp"
                  alt="Rumah dapur YoungYummi"
                  loading="lazy"
                  className="w-full max-w-[400px] h-auto"
                />
              </div>
              <blockquote className="mt-6 text-[20px] font-extrabold text-[#4A1D09] leading-snug max-w-[330px]">
                &ldquo;We don&apos;t just make food. We make something
                we&apos;re proud to share.&rdquo;{" "}
                <HeartAccent className="w-5 h-5 align-middle" />
              </blockquote>
              <p className="mt-3 font-hand text-[24px] font-bold text-[#DD303B]">
                Made to Make You Yum!
              </p>
            </div>

            {/* Right: Copy + 5 Checkmark Commitments */}
            <div className="lg:col-span-7">
              <div className="text-center lg:text-left">
                <KickerLabel centered className="lg:hidden">
                  Komitmen Kami
                </KickerLabel>
                <p className="hidden lg:block font-hand text-[26px] font-bold text-[#DD303B] leading-none mb-2">
                  Komitmen Kami
                </p>
                <h2 className="mt-2 lg:mt-0 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09]">
                  Dari bahan
                  <br />
                  <span className="text-[#DD303B]">sampai kemasan.</span>
                </h2>
                <p className="mt-4 text-[16px] sm:text-[17px] leading-[1.6] text-[#552711] max-w-[520px] mx-auto lg:mx-0">
                  Bagi kami, menjaga kualitas berarti memperhatikan cara makanan
                  dibuat, dikemas, dan sampai ke tanganmu.
                </p>
              </div>

              {/* Mobile House Illustration right below intro */}
              <div className="lg:hidden my-7 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/illustrations/hero-rumah.webp"
                  alt="Rumah dapur YoungYummi"
                  loading="lazy"
                  className="w-full max-w-[300px] h-auto"
                />
              </div>

              <ul className="mt-6 lg:mt-7 space-y-5">
                {COMMITMENTS.map((item) => (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="w-7 h-7 rounded-full bg-[#FDECE8] text-[#DD303B] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4" strokeWidth={3} />
                    </span>
                    <div>
                      <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#4A1D09]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[15px] leading-[1.6] text-[#552711]">
                        {item.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Mobile Quote below list */}
              <div className="lg:hidden mt-9 text-center">
                <blockquote className="text-[19px] font-extrabold text-[#4A1D09] leading-snug max-w-[300px] mx-auto">
                  &ldquo;We don&apos;t just make food. We make something
                  we&apos;re proud to share.&rdquo;
                </blockquote>
                <p className="mt-2.5 font-hand text-[24px] font-bold text-[#DD303B] inline-flex items-center gap-1.5">
                  <span>Made to Make You Yum!</span>
                  <HeartAccent className="w-5 h-5" />
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider topColor="#FFFEFD" bottomColor="#FFF8EF" />

      {/* 05 · PELUANG KEMITRAAN */}
      <PartnershipSection />

      <WaveDivider topColor="#FFF8EF" bottomColor="#FFF0DF" flip />

      {/* 06 · MEDIA SOSIAL & KONTAK */}
      <section className="bg-[#FFF0DF]">
        <div className="mx-auto max-w-[1040px] px-5 sm:px-8 lg:px-10 py-14 sm:py-16 lg:py-20">
          <div className="text-center mb-10">
            <KickerLabel centered>Media Sosial &amp; Kontak</KickerLabel>
            <h2 className="mt-2 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-[#4A1D09] inline-flex items-center justify-center gap-2.5 flex-wrap">
              <span>Tetap</span>
              <span className="text-[#DD303B]">terhubung</span>
              <HeartAccent className="w-7 h-7 sm:w-8 sm:h-8" />
            </h2>
            <p className="mt-3 text-[16px] sm:text-[17px] text-[#552711]">
              Kami senang mendengar cerita, ide, dan pengalamanmu bersama
              YoungYummi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Instagram Card */}
            <a
              href={store.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="yy-card group p-6 sm:p-7 flex flex-col justify-between hover:-translate-y-0.5 transition-transform"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="w-12 h-12 rounded-full bg-[#E1306C] text-white flex items-center justify-center shrink-0">
                    <InstagramIcon className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="text-[19px] font-extrabold text-[#4A1D09]">
                      Instagram
                    </h3>
                    <p className="text-[15px] font-bold text-[#DD303B]">
                      {store.instagramHandle}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#4A1D09] group-hover:text-[#DD303B] transition-colors shrink-0" />
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-[#552711]">
                Ikuti kabar produk, promo, dan cerita di balik layar dari dapur
                YoungYummi.
              </p>
            </a>

            {/* WhatsApp Card */}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="yy-card group p-6 sm:p-7 flex flex-col justify-between hover:-translate-y-0.5 transition-transform"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="w-12 h-12 rounded-full bg-[#25A75A] text-white flex items-center justify-center shrink-0">
                    <WhatsAppIcon className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="text-[19px] font-extrabold text-[#4A1D09]">
                      WhatsApp
                    </h3>
                    <p className="text-[15px] font-bold text-[#1D7A43]">
                      {store.whatsappNumber}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#4A1D09] group-hover:text-[#DD303B] transition-colors shrink-0" />
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-[#552711]">
                Pesan makanan, tanyakan detail produk, atau bagikan pengalamanmu
                kepada kami.
              </p>
            </a>
          </div>

          <p className="mt-10 text-center font-hand text-[24px] sm:text-[26px] font-bold text-[#DD303B]">
            Terima kasih sudah jadi bagian dari cerita kami!
          </p>
        </div>
      </section>

      {/* 07 · FOOTER */}
      <Footer topColor="#FFF0DF" />
    </main>
  );
}
