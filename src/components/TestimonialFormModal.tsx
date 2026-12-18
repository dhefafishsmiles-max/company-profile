"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Send, Star, X } from "lucide-react";
import { useCart } from "./CartContext";
import { BurstAccent, HeartAccent } from "./BrandAccents";

interface TestimonialFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function TestimonialFormModal({
  open,
  onClose,
}: TestimonialFormModalProps) {
  const { products } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [customerName, setCustomerName] = useState("");
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState("");
  const [website, setWebsite] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Progressive light-dismiss fallback for Safari
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const nameInvalid = touched && customerName.trim().length < 2;
  const quoteInvalid = touched && quote.trim().length < 10;

  const resetAndClose = () => {
    setErrorMessage("");
    setSubmittedMessage("");
    setTouched(false);
    setCustomerName("");
    setQuote("");
    setRating(5);
    setWebsite("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setErrorMessage("");

    if (customerName.trim().length < 2 || quote.trim().length < 10) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          productId: productId || null,
          rating,
          quote: quote.trim(),
          website,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setErrorMessage(
          payload.error || "Gagal mengirim testimoni. Periksa isianmu ya."
        );
        return;
      }

      setSubmittedMessage(
        payload.message ||
          "Terima kasih! Testimonimu sudah terkirim dan akan tampil setelah ditinjau tim YoungYummi."
      );
    } catch {
      setErrorMessage("Koneksi bermasalah. Coba kirim ulang sebentar ya.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="testimonial-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        resetAndClose();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
      className="yy-modal-dialog max-w-[540px] w-[calc(100%-24px)]"
    >
      <div className="bg-[#FFFEFD] rounded-[28px] overflow-y-auto max-h-[calc(100dvh-32px)] border border-[#F2D8BF] shadow-2xl">
        {/* Header */}
        <div className="relative px-6 sm:px-7 pt-6 pb-4 border-b border-[#F2DEC9] bg-[#FFF8EF]">
          <p className="font-hand flex items-center gap-1.5 text-[21px] font-bold text-[#DD303B] leading-none">
            <BurstAccent className="w-4 h-4" />
            <span>Cerita kamu</span>
            <BurstAccent flip className="w-4 h-4" />
          </p>
          <h2
            id="testimonial-modal-title"
            className="mt-1.5 text-[24px] sm:text-[26px] font-extrabold text-[#4A1D09] flex items-center gap-2"
          >
            <span>Tulis Testimoni</span>
            <HeartAccent className="w-6 h-6" />
          </h2>
          <p className="mt-1 text-[14px] text-[#6E4530]">
            Bagikan pengalamanmu menikmati sajian YoungYummi.
          </p>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup form testimoni"
            className="absolute right-4 top-4 inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {submittedMessage ? (
          <div className="px-6 sm:px-8 py-9 text-center">
            <div className="w-14 h-14 rounded-full bg-[#ECFDF3] text-[#15803D] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-[22px] font-extrabold text-[#4A1D09]">
              Testimoni terkirim!
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[#6E4530] max-w-[380px] mx-auto">
              {submittedMessage}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 yy-btn-coral inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] font-bold cursor-pointer"
            >
              Selesai
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-7 space-y-4">
            {/* Hidden honeypot field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="yy-t-website">Website</label>
              <input
                id="yy-t-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-[13.5px] font-semibold text-[#B91C1C]"
              >
                {errorMessage}
              </div>
            )}

            <div>
              <label
                htmlFor="yy-t-name"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Nama kamu
              </label>
              <input
                id="yy-t-name"
                name="fullname"
                type="text"
                autoComplete="name"
                required
                maxLength={60}
                placeholder="Contoh: Rina Sari"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                aria-invalid={nameInvalid ? "true" : "false"}
                aria-describedby={nameInvalid ? "yy-t-name-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B] ${
                  nameInvalid ? "border-[#DD303B]" : "border-[#DFC8B2]"
                }`}
              />
              {nameInvalid && (
                <p
                  id="yy-t-name-error"
                  className="mt-1 text-[12.5px] font-semibold text-[#CA2333]"
                >
                  Masukkan nama minimal 2 huruf.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="yy-t-product"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Menu yang dicoba
              </label>
              <select
                id="yy-t-product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full rounded-xl border border-[#DFC8B2] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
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
                      className="p-1 rounded-lg hover:bg-[#FFF0DF] cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          active
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "text-[#D9C2AC]"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-[13.5px] font-bold text-[#7A4F38]">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label
                  htmlFor="yy-t-quote"
                  className="block text-[14.5px] font-extrabold text-[#4A1D09]"
                >
                  Testimoni
                </label>
                <span className="text-[12px] font-semibold text-[#8C644C]">
                  {quote.trim().length}/300
                </span>
              </div>
              <textarea
                id="yy-t-quote"
                rows={4}
                required
                maxLength={300}
                placeholder="Ceritakan rasa, tekstur, atau pengalaman pesan di YoungYummi..."
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                aria-invalid={quoteInvalid ? "true" : "false"}
                aria-describedby={quoteInvalid ? "yy-t-quote-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B] resize-none ${
                  quoteInvalid ? "border-[#DD303B]" : "border-[#DFC8B2]"
                }`}
              />
              {quoteInvalid && (
                <p
                  id="yy-t-quote-error"
                  className="mt-1 text-[12.5px] font-semibold text-[#CA2333]"
                >
                  Tulis testimoni minimal 10 karakter ya.
                </p>
              )}
            </div>

            <p className="text-[12.5px] text-[#7A4F38]">
              Testimoni yang masuk akan ditinjau terlebih dahulu oleh tim YoungYummi sebelum ditampilkan di halaman publik.
            </p>

            <div className="pt-1 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-full border border-[#DFC8B2] px-5 py-2.5 text-[14.5px] font-bold text-[#4A1D09] hover:bg-[#FFF0DF] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="yy-btn-coral inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[14.5px] font-bold cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "Mengirim..." : "Kirim Testimoni"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
