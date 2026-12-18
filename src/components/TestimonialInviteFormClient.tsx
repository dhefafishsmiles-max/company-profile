"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Send, Star } from "lucide-react";
import type { PublicProduct } from "@/lib/data";
import { BurstAccent, HeartAccent } from "./BrandAccents";

interface TestimonialInviteFormClientProps {
  token: string;
  initialCustomerName?: string | null;
  initialProductId?: string | null;
  products: PublicProduct[];
}

export function TestimonialInviteFormClient({
  token,
  initialCustomerName,
  initialProductId,
  products,
}: TestimonialInviteFormClientProps) {
  const [customerName, setCustomerName] = useState(initialCustomerName || "");
  const [productId, setProductId] = useState(
    initialProductId || products[0]?.id || ""
  );
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState("");

  const nameRef = useRef<HTMLInputElement>(null);
  const quoteRef = useRef<HTMLTextAreaElement>(null);

  const nameInvalid = touched && customerName.trim().length < 2;
  const quoteInvalid = touched && quote.trim().length < 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setErrorMsg("");

    if (customerName.trim().length < 2) {
      nameRef.current?.focus();
      return;
    }
    if (quote.trim().length < 10) {
      quoteRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          customerName: customerName.trim(),
          productId: productId || null,
          rating,
          quote: quote.trim(),
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setErrorMsg(
          payload.error || "Gagal mengirim testimoni. Coba ulangi sebentar ya."
        );
        return;
      }
      setSubmittedMsg(
        payload.message ||
          "Terima kasih banyak! Testimonimu sudah kami terima dan akan segera tampil setelah ditinjau tim YoungYummi."
      );
    } catch {
      setErrorMsg("Koneksi bermasalah. Coba kirim ulang sebentar ya.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedMsg) {
    return (
      <div className="px-6 sm:px-8 py-10 text-center">
        <div className="w-16 h-16 rounded-full bg-[#ECFDF3] text-[#15803D] flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h2 className="text-[24px] font-extrabold text-[#4A1D09]">
          Terima kasih, {customerName.trim()}!
        </h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#6E4530] max-w-[390px] mx-auto">
          {submittedMsg}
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
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="px-6 sm:px-8 pt-7 pb-5 border-b border-[#F2DEC9] bg-[#FFF8EF] text-center">
        <p className="font-hand inline-flex items-center justify-center gap-1.5 text-[22px] font-bold text-[#DD303B] leading-none">
          <BurstAccent className="w-4 h-4" />
          <span>Terima kasih sudah memesan</span>
          <BurstAccent flip className="w-4 h-4" />
        </p>
        <h1 className="mt-2 text-[26px] sm:text-[30px] font-extrabold text-[#4A1D09] leading-tight inline-flex items-center justify-center gap-2 flex-wrap">
          <span>Bagaimana rasanya?</span>
          <HeartAccent className="w-6 h-6" />
        </h1>
        <p className="mt-1.5 text-[14.5px] text-[#6E4530]">
          Ceritakan pengalamanmu menikmati sajian YoungYummi. Tautan ini khusus
          untuk pesananmu (1× pengisian).
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-5">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-[13.5px] font-semibold text-[#B91C1C]"
          >
            {errorMsg}
          </div>
        )}

        <div>
          <label
            htmlFor="invite-name"
            className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
          >
            Nama kamu
          </label>
          <input
            ref={nameRef}
            id="invite-name"
            name="fullname"
            type="text"
            autoComplete="name"
            required
            maxLength={60}
            placeholder="Contoh: Rina Sari"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            aria-invalid={nameInvalid ? "true" : "false"}
            aria-describedby={nameInvalid ? "invite-name-error" : undefined}
            className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B] ${
              nameInvalid ? "border-[#DD303B]" : "border-[#DFC8B2]"
            }`}
          />
          {nameInvalid && (
            <p
              id="invite-name-error"
              className="mt-1 text-[12.5px] font-semibold text-[#CA2333]"
            >
              Masukkan nama minimal 2 huruf.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="invite-product"
            className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
          >
            Menu yang kamu pesan
          </label>
          <select
            id="invite-product"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full rounded-xl border border-[#DFC8B2] bg-white px-4 py-3 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5">
            Penilaianmu
          </span>
          <div
            role="radiogroup"
            aria-label="Penilaian bintang"
            className="inline-flex items-center gap-1.5"
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= rating;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} bintang`}
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-xl hover:bg-[#FFF0DF] cursor-pointer transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      active
                        ? "fill-[#F59E0B] text-[#F59E0B]"
                        : "text-[#D9C2AC]"
                    }`}
                  />
                </button>
              );
            })}
            <span className="ml-2 text-[14px] font-extrabold text-[#7A4F38]">
              {rating} / 5
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label
              htmlFor="invite-quote"
              className="block text-[14.5px] font-extrabold text-[#4A1D09]"
            >
              Ceritakan ulasanmu
            </label>
            <span className="text-[12px] font-semibold text-[#8C644C]">
              {quote.trim().length}/300
            </span>
          </div>
          <textarea
            ref={quoteRef}
            id="invite-quote"
            rows={4}
            required
            maxLength={300}
            placeholder="Ceritakan rasa, tekstur, atau pengalaman pesan di YoungYummi..."
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            aria-invalid={quoteInvalid ? "true" : "false"}
            aria-describedby={quoteInvalid ? "invite-quote-error" : undefined}
            className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B] resize-none ${
              quoteInvalid ? "border-[#DD303B]" : "border-[#DFC8B2]"
            }`}
          />
          {quoteInvalid && (
            <p
              id="invite-quote-error"
              className="mt-1 text-[12.5px] font-semibold text-[#CA2333]"
            >
              Tulis ulasan minimal 10 karakter ya.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="yy-btn-coral w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[16px] font-extrabold cursor-pointer disabled:opacity-60"
        >
          <Send className="w-4.5 h-4.5" />
          <span>{submitting ? "Mengirim..." : "Kirim Testimoni"}</span>
        </button>
      </form>
    </div>
  );
}
