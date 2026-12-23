import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, RefreshCw, ShieldAlert, WifiOff } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicProducts } from "@/lib/data";
import { TestimonialInviteFormClient } from "@/components/TestimonialInviteFormClient";

export const metadata: Metadata = {
  title: "Isi Testimoni Pelanggan",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

async function loadInviteState(token: string) {
  let dbError = false;
  let invite = null;

  try {
    invite = await prisma.testimonialInvite.findUnique({ where: { token } });
  } catch (err) {
    console.error("Failed loading testimonial invite:", err);
    dbError = true;
  }

  const products = await getPublicProducts();
  const now = new Date();
  const isExpired = Boolean(invite?.expiresAt && invite.expiresAt < now);
  return { invite, products, isExpired, dbError };
}

export default async function TestimonialInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const { invite, products, isExpired, dbError } = await loadInviteState(token);

  return (
    <div className="min-h-dvh bg-[#FFF8EF] flex flex-col items-center justify-center px-4 py-10 sm:py-14">
      <Link href="/" className="mb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-youngyummi.webp"
          alt="YoungYummi"
          className="h-14 sm:h-16 w-auto object-contain"
        />
      </Link>

      <div className="w-full max-w-[560px] rounded-[28px] bg-[#FFFEFD] border border-[#F2D8BF] shadow-[0_14px_40px_rgba(74,29,9,0.08)] overflow-hidden">
        {dbError ? (
          <div className="px-6 sm:px-8 py-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mx-auto mb-4">
              <WifiOff className="w-7 h-7" />
            </div>
            <h1 className="text-[24px] font-extrabold text-[#4A1D09]">
              Koneksi server sedang sibuk
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6E4530] max-w-[380px] mx-auto">
              Tautan testimonimu tetap aman dan belum terpakai. Silakan muat
              ulang halaman ini beberapa saat lagi.
            </p>
            <div className="mt-7 flex items-center justify-center gap-3 flex-wrap">
              <Link
                href={`/testimoni/${encodeURIComponent(token)}`}
                className="yy-btn-coral inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-bold"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Muat Ulang</span>
              </Link>
              <Link
                href="/"
                className="rounded-full border border-[#DFC8B2] px-6 py-3 text-[15px] font-bold text-[#4A1D09] hover:bg-[#FFF0DF]"
              >
                Ke Beranda
              </Link>
            </div>
          </div>
        ) : !invite ? (
          <div className="px-6 sm:px-8 py-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#FEECEB] text-[#DD303B] flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h1 className="text-[24px] font-extrabold text-[#4A1D09]">
              Tautan testimoni tidak valid
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6E4530] max-w-[380px] mx-auto">
              Pastikan kamu membuka tautan khusus yang dikirimkan oleh tim
              YoungYummi lewat WhatsApp.
            </p>
            <div className="mt-7">
              <Link
                href="/"
                className="yy-btn-coral inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] font-bold"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : invite.usedAt ? (
          <div className="px-6 sm:px-8 py-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#ECFDF3] text-[#15803D] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h1 className="text-[24px] font-extrabold text-[#4A1D09]">
              Testimoni sudah terkirim
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6E4530] max-w-[380px] mx-auto">
              Tautan undangan ini hanya berlaku satu kali dan sudah berhasil
              digunakan. Terima kasih banyak atas ulasanmu!
            </p>
            <div className="mt-7">
              <Link
                href="/"
                className="yy-btn-coral inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] font-bold"
              >
                Kembali ke YoungYummi
              </Link>
            </div>
          </div>
        ) : isExpired ? (
          <div className="px-6 sm:px-8 py-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center mx-auto mb-4">
              <Clock className="w-7 h-7" />
            </div>
            <h1 className="text-[24px] font-extrabold text-[#4A1D09]">
              Tautan sudah kedaluwarsa
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6E4530] max-w-[380px] mx-auto">
              Masa berlaku tautan testimoni ini telah habis. Silakan hubungi tim
              YoungYummi via WhatsApp jika ingin meminta tautan baru.
            </p>
            <div className="mt-7">
              <Link
                href="/"
                className="yy-btn-coral inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] font-bold"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : (
          <TestimonialInviteFormClient
            token={invite.token}
            initialCustomerName={invite.customerName}
            initialProductId={invite.productId}
            products={products}
          />
        )}
      </div>

      <p className="mt-6 text-[13px] font-semibold text-[#8C644C]">
        YoungYummi · Made to Make You Yum!
      </p>
    </div>
  );
}
