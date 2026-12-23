"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  Minus,
  Pencil,
  Plus,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "./CartContext";
import { BurstAccent, HeartAccent, WhatsAppIcon } from "./BrandAccents";
import {
  buildCheckoutWhatsAppUrl,
  formatIndonesianDate,
  formatRupiah,
  formatShortIndonesianDate,
  getMinPickupIsoDate,
  type CheckoutCartLine,
} from "@/lib/whatsapp";

const PICKUP_TIME_OPTIONS = [
  "10.00 WIB",
  "11.00 WIB",
  "12.00 WIB",
  "13.00 WIB",
  "14.00 WIB",
  "15.00 WIB",
  "16.00 WIB",
  "17.00 WIB",
  "18.00 WIB",
];

function Stepper({ activeStep }: { activeStep: 1 | 2 | 3 }) {
  const steps = [
    { num: 1, label: "Keranjang" },
    { num: 2, label: "Detail" },
    { num: 3, label: "Tinjau" },
  ] as const;

  return (
    <div
      aria-label="Tahapan pemesanan"
      className="flex items-center justify-between gap-2 px-5 sm:px-7 py-3.5 border-b border-[#F2D8BF]/80"
    >
      {steps.map((s, idx) => {
        const done = s.num < activeStep;
        const current = s.num === activeStep;
        return (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-extrabold ${
                  done || current
                    ? "bg-[#DD303B] text-white"
                    : "border border-[#D5BFA9] text-[#7A4F38] bg-white"
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : s.num}
              </span>
              <span
                className={`text-[13.5px] font-bold ${
                  done || current ? "text-[#DD303B]" : "text-[#7A4F38]"
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`h-[1.5px] flex-1 ${
                  s.num < activeStep ? "bg-[#DD303B]" : "bg-[#EAD7C4]"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export function CheckoutDrawer() {
  const router = useRouter();
  const {
    productLines,
    products,
    store,
    entries,
    totalVariants,
    totalPortions,
    subtotal,
    addProduct,
    setQuantity,
    removeProduct,
    isDrawerOpen,
    drawerStep,
    closeDrawer,
    setDrawerStep,
    trackEvent,
  } = useCart();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [showAddProducts, setShowAddProducts] = useState(false);
  const [showSummaryInDetails, setShowSummaryInDetails] = useState(false);

  // Order detail form state (State 04 -> 05 -> 06)
  const minPickupDate = useMemo(
    () => getMinPickupIsoDate(store.minPreOrderDays),
    [store.minPreOrderDays]
  );
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [addressLandmark, setAddressLandmark] = useState("");
  const [pickupDate, setPickupDate] = useState(minPickupDate);
  const [pickupTime, setPickupTime] = useState("14.00 WIB");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);
  const addressInputRef = useRef<HTMLTextAreaElement>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isDrawerOpen]);

  // Progressive light-dismiss fallback for browsers without native closedby="any" (Safari)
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

  const cartLines = useMemo<CheckoutCartLine[]>(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return entries
      .map((e) => {
        const p = map.get(e.productId);
        if (!p || !p.isAvailable) return null;
        return {
          productId: p.id,
          name: p.name,
          price: p.price,
          portionQty: p.portionQty,
          portionUnit: p.portionUnit,
          quantity: e.quantity,
        };
      })
      .filter((x): x is CheckoutCartLine => x !== null);
  }, [entries, products]);

  const unselectedProducts = useMemo(() => {
    const selectedIds = new Set(entries.map((e) => e.productId));
    return products.filter((p) => !selectedIds.has(p.id) && p.isAvailable);
  }, [entries, products]);

  const productLookup = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const hasMultipleLines = productLines.length > 1;

  // Determine effective state (01 empty when no entries and not on final WhatsApp confirmation screen)
  const isEmpty = cartLines.length === 0 && drawerStep !== "whatsapp";
  const isFullMobile =
    !isEmpty && (drawerStep === "details" || drawerStep === "review");

  const nameError = touched && customerName.trim().length < 2;
  const addressError = touched && customerAddress.trim().length < 10;
  const dateError = touched && (!pickupDate || pickupDate < minPickupDate);

  const handleGoToReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!store.isAcceptingPreOrder) return;
    setTouched(true);
    if (customerName.trim().length < 2) {
      nameInputRef.current?.focus();
      return;
    }
    if (customerAddress.trim().length < 10) {
      addressInputRef.current?.focus();
      return;
    }
    if (!pickupDate || pickupDate < minPickupDate) {
      dateInputRef.current?.focus();
      return;
    }
    setDrawerStep("review");
  };

  const handleLaunchWhatsApp = () => {
    if (!store.isAcceptingPreOrder) return;
    const url = buildCheckoutWhatsAppUrl(store.whatsappE164, cartLines, {
      customerName,
      customerAddress,
      addressLandmark,
      pickupDate,
      pickupTime,
      notes,
    });
    setLastWaUrl(url);
    trackEvent("WHATSAPP_CHECKOUT");
    window.open(url, "_blank", "noopener,noreferrer");
    setDrawerStep("whatsapp");
  };

  const handleGoToProducts = () => {
    closeDrawer();
    router.push("/produk");
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="checkout-drawer-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        closeDrawer();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
      className={`yy-checkout-dialog ${isFullMobile ? "yy-checkout-full-mobile" : ""}`}
    >
      {/* Mobile sheet handle on partial-height states (01, 02, 03, 06) */}
      {!isFullMobile && (
        <div className="md:hidden pt-3 pb-1 flex justify-center shrink-0">
          <span className="w-11 h-1.5 rounded-full bg-[#E6D0BC]" />
        </div>
      )}

      {/* ================================================================= */}
      {/* STATE 01: KERANJANG KOSONG                                        */}
      {/* ================================================================= */}
      {isEmpty && (
        <div className="flex flex-col h-full">
          <div className="relative flex items-center justify-center px-6 pt-5 pb-3">
            <h1
              id="checkout-drawer-title"
              className="font-hand inline-flex items-center gap-1.5 text-[24px] font-bold text-[#DD303B]"
            >
              <BurstAccent className="w-4 h-4" />
              <span>Keranjang Saya</span>
              <BurstAccent flip className="w-4 h-4" />
            </h1>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup keranjang"
              className="absolute right-5 top-4 inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-7 pb-8 flex flex-col items-center justify-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/illustrations/keranjang-kosong.svg"
              alt="Keranjang YoungYummi kosong"
              fetchPriority="low"
              className="w-[180px] sm:w-[210px] h-auto mb-5"
            />
            <h2 className="text-[22px] sm:text-[24px] font-extrabold text-[#4A1D09] mb-2">
              Keranjangmu masih kosong
            </h2>
            <p className="text-[15px] text-[#6E4530] max-w-[320px] leading-relaxed mb-7">
              Yuk, pilih satu atau beberapa produk favoritmu dari YoungYummi.
            </p>
            <button
              type="button"
              onClick={handleGoToProducts}
              className="yy-btn-coral w-full max-w-[380px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[16px] font-bold cursor-pointer"
            >
              <span>Lihat Produk</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="mt-5 inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#552711]">
              <Calendar className="w-4 h-4 text-[#4A1D09]" />
              <span>{store.preOrderRule}</span>
            </p>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STATE 02 & 03: KERANJANG TERISI + TAMBAH PRODUK INLINE            */}
      {/* ================================================================= */}
      {!isEmpty && drawerStep === "cart" && (
        <div className="flex flex-col h-full">
          <div className="flex items-start justify-between px-5 sm:px-7 pt-4 sm:pt-6 pb-2">
            <div>
              <p className="font-hand text-[20px] font-bold text-[#DD303B] leading-none">
                Pilihanmu
              </p>
              <h1
                id="checkout-drawer-title"
                className="text-[26px] sm:text-[30px] font-extrabold text-[#4A1D09] leading-tight inline-flex items-center gap-2 mt-0.5"
              >
                <span>Keranjang Saya</span>
                <HeartAccent className="w-6 h-6" />
              </h1>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup keranjang"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <Stepper activeStep={1} />

          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-4 space-y-4">
            {/* Selected items */}
            <ul className="divide-y divide-[#F2DEC9]">
              {cartLines.map((item) => {
                const product = productLookup.get(item.productId);
                return (
                  <li key={item.productId} className="py-3.5 first:pt-0 flex items-center gap-3.5">
                    <div className="w-[62px] h-[62px] rounded-full bg-[#FCE6CF] flex items-center justify-center shrink-0 overflow-hidden p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product?.imageUrl || "/images/products/dimsum-kukus.webp"}
                        alt={item.name}
                        fetchPriority="low"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {hasMultipleLines && product?.productLineName && (
                            <span className="inline-block mb-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#9A4D0D]">
                              {product.productLineName}
                            </span>
                          )}
                          <p className="text-[16px] font-extrabold text-[#4A1D09] leading-snug">
                            {item.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeProduct(item.productId)}
                          aria-label={`Hapus ${item.name} dari keranjang`}
                          className="p-1 text-[#8C644C] hover:text-[#DD303B] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[13px] text-[#7A4F38] mt-0.5">
                        {formatRupiah(item.price)} / porsi · {item.portionQty}{" "}
                        {item.portionUnit}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-full border border-[#E5CFB9] bg-white px-1.5 py-1 gap-3">
                          <button
                            type="button"
                            onClick={() => setQuantity(item.productId, item.quantity - 1)}
                            aria-label={`Kurangi jumlah ${item.name}`}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#DD303B] hover:bg-[#FFF0DF] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={2.6} />
                          </button>
                          <span className="min-w-[18px] text-center text-[14.5px] font-extrabold text-[#4A1D09]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item.productId, item.quantity + 1)}
                            aria-label={`Tambah jumlah ${item.name}`}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#DD303B] hover:bg-[#FFF0DF] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={2.6} />
                          </button>
                        </div>
                        <p className="text-[16px] font-extrabold text-[#DD303B]">
                          {formatRupiah(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Inline "Tambah produk" accordion (State 03) */}
            {unselectedProducts.length > 0 && (
              <div className="border-t border-b border-[#F2DEC9] py-3">
                <button
                  type="button"
                  onClick={() => setShowAddProducts((v) => !v)}
                  aria-expanded={showAddProducts}
                  className="w-full flex items-center justify-between text-[15.5px] font-extrabold text-[#4A1D09] py-1 cursor-pointer"
                >
                  <span>Tambah produk</span>
                  {showAddProducts ? (
                    <ChevronUp className="w-5 h-5 text-[#DD303B]" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#DD303B]" />
                  )}
                </button>

                {showAddProducts && (
                  <ul className="mt-3 space-y-2.5">
                    {unselectedProducts.map((p) => (
                      <li
                        key={p.id}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFF8EF] border border-[#F2DEC9] px-3 py-2.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-full bg-[#FCE6CF] p-1 flex items-center justify-center shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              fetchPriority="low"
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            {hasMultipleLines && (
                              <span className="inline-block text-[10.5px] font-extrabold uppercase tracking-wide text-[#9A4D0D]">
                                {p.productLineName}
                              </span>
                            )}
                            <p className="text-[14.5px] font-extrabold text-[#4A1D09] truncate">
                              {p.name}
                            </p>
                            <p className="text-[12.5px] text-[#7A4F38]">
                              {formatRupiah(p.price)} / porsi · {p.portionQty}{" "}
                              {p.portionUnit}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addProduct(p.id)}
                          className="yy-btn-coral shrink-0 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-bold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2.8} />
                          <span>Tambah</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Pre-order H-1 Reminder or PO Closed Notice */}
            {!store.isAcceptingPreOrder ? (
              <div
                role="status"
                className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3.5 flex items-start gap-3"
              >
                <Info className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-extrabold text-[#B91C1C]">
                    Pre-order sedang ditutup sementara
                  </p>
                  <p className="text-[13px] text-[#991B1B]">
                    Saat ini YoungYummi belum menerima pre-order baru. Cek kembali beberapa saat lagi ya.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FFF2E4] px-4 py-3.5 flex items-start gap-3">
                <Calendar className="w-5 h-5 text-[#4A1D09] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-extrabold text-[#4A1D09]">
                    {store.preOrderRule}
                  </p>
                  <p className="text-[13px] text-[#6E4530]">
                    Pesan minimal sehari sebelumnya.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="border-t border-[#F2DEC9] bg-[#FFFEFD] px-5 sm:px-7 py-4">
            <div className="flex items-baseline justify-between mb-1">
              <p className="text-[16px] font-extrabold text-[#4A1D09]">
                Subtotal ({totalPortions} porsi)
              </p>
              <p className="text-[22px] font-extrabold text-[#DD303B]">
                {formatRupiah(subtotal)}
              </p>
            </div>
            <p className="text-[12.5px] text-[#7A4F38] mb-3.5">
              Belum termasuk ongkos kirim.
            </p>
            <button
              type="button"
              disabled={!store.isAcceptingPreOrder}
              onClick={() => setDrawerStep("details")}
              className="yy-btn-coral w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[16px] font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>
                {store.isAcceptingPreOrder
                  ? "Lanjutkan Pesanan"
                  : "Pre-order Ditutup Sementara"}
              </span>
              {store.isAcceptingPreOrder && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STATE 04: DETAIL PESANAN                                          */}
      {/* ================================================================= */}
      {!isEmpty && drawerStep === "details" && (
        <form onSubmit={handleGoToReview} noValidate className="flex flex-col h-full">
          <div className="flex items-start justify-between px-5 sm:px-7 pt-5 sm:pt-6 pb-2">
            <div>
              <p className="font-hand text-[20px] font-bold text-[#DD303B] leading-none">
                Jadwal pengambilan
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <button
                  type="button"
                  onClick={() => setDrawerStep("cart")}
                  aria-label="Kembali ke Keranjang Saya"
                  className="inline-flex items-center justify-center w-8 h-8 -ml-1.5 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1
                  id="checkout-drawer-title"
                  className="text-[24px] sm:text-[28px] font-extrabold text-[#4A1D09] leading-tight inline-flex items-center gap-2"
                >
                  <span>Detail Pesanan</span>
                  <HeartAccent className="w-6 h-6" />
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup panel pesanan"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <Stepper activeStep={2} />

          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-4">
            {/* Nama pemesan */}
            <div>
              <label
                htmlFor="yy-customer-name"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Nama pemesan
              </label>
              <input
                ref={nameInputRef}
                id="yy-customer-name"
                name="fullname"
                type="text"
                autoComplete="name"
                placeholder="Contoh: Indra"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                aria-invalid={nameError ? "true" : "false"}
                aria-describedby={nameError ? "yy-customer-name-error" : undefined}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B] ${
                  nameError ? "border-[#DD303B]" : "border-[#DFC8B2]"
                }`}
              />
              {nameError && (
                <p
                  id="yy-customer-name-error"
                  className="mt-1 text-[12.5px] font-semibold text-[#CA2333]"
                >
                  Masukkan nama pemesan minimal 2 huruf.
                </p>
              )}
            </div>

            {/* Alamat lengkap pengiriman */}
            <div>
              <label
                htmlFor="yy-customer-address"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Alamat lengkap
              </label>
              <textarea
                ref={addressInputRef}
                id="yy-customer-address"
                name="street-address"
                autoComplete="street-address"
                rows={3}
                placeholder="Contoh: Jl. Cikoneng No. 16, RT 02/RW 05, Bojongsoang, Kab. Bandung"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                required
                aria-invalid={addressError ? "true" : "false"}
                aria-describedby={
                  addressError ? "yy-customer-address-error" : undefined
                }
                className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B] resize-none ${
                  addressError ? "border-[#DD303B]" : "border-[#DFC8B2]"
                }`}
              />
              {addressError && (
                <p
                  id="yy-customer-address-error"
                  className="mt-1 text-[12.5px] font-semibold text-[#CA2333]"
                >
                  Masukkan alamat lengkap minimal 10 karakter agar mudah dikirim via WhatsApp.
                </p>
              )}
            </div>

            {/* Patokan / detail lokasi (opsional) */}
            <div>
              <label
                htmlFor="yy-address-landmark"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Patokan / detail lokasi{" "}
                <span className="font-normal text-[#7A4F38]">(opsional)</span>
              </label>
              <input
                id="yy-address-landmark"
                name="address-line2"
                type="text"
                autoComplete="address-line2"
                placeholder="Contoh: Rumah pagar hitam sebelah masjid"
                value={addressLandmark}
                onChange={(e) => setAddressLandmark(e.target.value)}
                className="w-full rounded-xl border border-[#DFC8B2] bg-white px-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B]"
              />
            </div>

            {/* Tanggal pengambilan */}
            <div>
              <label
                htmlFor="yy-pickup-date"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Tanggal pengambilan
              </label>
              <div className="relative">
                <input
                  ref={dateInputRef}
                  id="yy-pickup-date"
                  type="date"
                  min={minPickupDate}
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  required
                  aria-invalid={dateError ? "true" : "false"}
                  aria-describedby={dateError ? "yy-pickup-date-error" : undefined}
                  className={`w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B] ${
                    dateError ? "border-[#DD303B]" : "border-[#DFC8B2]"
                  }`}
                />
              </div>
              <p className="mt-1 text-[12.5px] text-[#7A4F38]">
                {store.preOrderRule} ({formatIndonesianDate(pickupDate)}).
              </p>
              {dateError && (
                <p
                  id="yy-pickup-date-error"
                  className="mt-1 text-[12.5px] font-semibold text-[#CA2333]"
                >
                  Tanggal pengambilan minimal H-{store.minPreOrderDays}.
                </p>
              )}
            </div>

            {/* Waktu pengambilan */}
            <div>
              <label
                htmlFor="yy-pickup-time"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Waktu pengambilan
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-[#7A4F38] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="yy-pickup-time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full rounded-xl border border-[#DFC8B2] bg-white pl-10 pr-4 py-3 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                >
                  {PICKUP_TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-[12.5px] text-[#7A4F38]">
                Jam operasional {store.operationalHours}.
              </p>
            </div>

            {/* Catatan opsional */}
            <div>
              <label
                htmlFor="yy-order-notes"
                className="block text-[14.5px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Catatan pesanan{" "}
                <span className="font-normal text-[#7A4F38]">(opsional)</span>
              </label>
              <textarea
                id="yy-order-notes"
                rows={3}
                placeholder="Contoh: Saus dipisah ya, Kak."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-[#DFC8B2] bg-white px-4 py-3 text-[15px] text-[#4A1D09] placeholder:text-[#A3846F] focus:outline-2 focus:outline-[#DD303B] resize-none"
              />
            </div>

            {/* Collapsible Ringkasan Pesanan */}
            <div className="border-t border-[#F2DEC9] pt-3">
              <button
                type="button"
                onClick={() => setShowSummaryInDetails((v) => !v)}
                aria-expanded={showSummaryInDetails}
                className="w-full flex items-center justify-between text-[14.5px] font-extrabold text-[#4A1D09] py-1 cursor-pointer"
              >
                <span>Ringkasan pesanan</span>
                <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#7A4F38]">
                  <span>
                    {totalVariants} varian · {totalPortions} porsi
                  </span>
                  {showSummaryInDetails ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>
              {showSummaryInDetails && (
                <ul className="mt-2.5 space-y-1.5 text-[13.5px] text-[#552711]">
                  {cartLines.map((item) => (
                    <li key={item.productId} className="flex justify-between gap-2">
                      <span>
                        {item.name} ({item.quantity}x)
                      </span>
                      <span className="font-bold">
                        {formatRupiah(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="border-t border-[#F2DEC9] bg-[#FFFEFD] px-5 sm:px-7 py-4">
            <div className="flex items-baseline justify-between mb-1">
              <p className="text-[16px] font-extrabold text-[#4A1D09]">
                Subtotal ({totalPortions} porsi)
              </p>
              <p className="text-[22px] font-extrabold text-[#DD303B]">
                {formatRupiah(subtotal)}
              </p>
            </div>
            <p className="text-[12.5px] text-[#7A4F38] mb-3.5">
              Belum termasuk ongkos kirim.
            </p>
            <button
              type="submit"
              className="yy-btn-coral w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[16px] font-bold cursor-pointer"
            >
              <span>Tinjau Pesanan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* ================================================================= */}
      {/* STATE 05: TINJAU PESANAN                                          */}
      {/* ================================================================= */}
      {!isEmpty && drawerStep === "review" && (
        <div className="flex flex-col h-full">
          <div className="flex items-start justify-between px-5 sm:px-7 pt-5 sm:pt-6 pb-2">
            <div>
              <p className="font-hand text-[20px] font-bold text-[#DD303B] leading-none">
                Cek sekali lagi
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <button
                  type="button"
                  onClick={() => setDrawerStep("details")}
                  aria-label="Kembali ke Detail Pesanan"
                  className="inline-flex items-center justify-center w-8 h-8 -ml-1.5 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1
                  id="checkout-drawer-title"
                  className="text-[24px] sm:text-[28px] font-extrabold text-[#4A1D09] leading-tight inline-flex items-center gap-2"
                >
                  <span>Tinjau Pesanan</span>
                  <HeartAccent className="w-6 h-6" />
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup panel pesanan"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <Stepper activeStep={3} />

          <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
            {/* Produk pilihan */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-extrabold text-[#4A1D09]">
                  Produk pilihan
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerStep("cart")}
                  className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#DD303B] hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Ubah</span>
                </button>
              </div>
              <ul className="space-y-3">
                {cartLines.map((item) => {
                  const product = productLookup.get(item.productId);
                  return (
                    <li
                      key={item.productId}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#FCE6CF] p-1 flex items-center justify-center shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={product?.imageUrl || "/images/products/dimsum-kukus.webp"}
                            alt={item.name}
                            fetchPriority="low"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[15px] font-extrabold text-[#4A1D09] truncate">
                            {item.name}
                          </p>
                          <p className="text-[13px] text-[#7A4F38]">
                            {item.quantity} × {formatRupiah(item.price)}
                          </p>
                        </div>
                      </div>
                      <p className="text-[15.5px] font-extrabold text-[#DD303B] shrink-0">
                        {formatRupiah(item.price * item.quantity)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>

            <hr className="border-dashed border-[#E6CDB6]" />

            {/* Detail pengambilan */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-extrabold text-[#4A1D09]">
                  Detail pengambilan
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerStep("details")}
                  className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#DD303B] hover:underline cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Ubah</span>
                </button>
              </div>
              <dl className="space-y-2 text-[14.5px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#7A4F38]">Pemesan</dt>
                  <dd className="font-bold text-[#4A1D09] text-right">
                    {customerName.trim()}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#7A4F38] shrink-0">Jadwal</dt>
                  <dd className="font-bold text-[#4A1D09] text-right">
                    {formatShortIndonesianDate(pickupDate)}, {pickupTime}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#7A4F38] shrink-0">Alamat</dt>
                  <dd className="font-bold text-[#4A1D09] text-right max-w-[260px] break-words">
                    {customerAddress.trim()}
                  </dd>
                </div>
                {addressLandmark.trim() && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#7A4F38] shrink-0">Patokan</dt>
                    <dd className="font-bold text-[#4A1D09] text-right max-w-[260px] break-words">
                      {addressLandmark.trim()}
                    </dd>
                  </div>
                )}
                {notes.trim() && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#7A4F38]">Catatan</dt>
                    <dd className="font-bold text-[#4A1D09] text-right max-w-[240px]">
                      {notes.trim()}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Courier notice */}
            <div className="rounded-2xl bg-[#FFF2E4] px-4 py-3.5 flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#4A1D09] shrink-0 mt-0.5" />
              <div>
                <p className="text-[14px] font-extrabold text-[#4A1D09]">
                  Kurir dipesan oleh pembeli.
                </p>
                <p className="text-[13px] text-[#6E4530]">
                  Tunggu konfirmasi sebelum pesan kurir.
                </p>
              </div>
            </div>

            <p className="inline-flex items-center gap-2 text-[13.5px] text-[#6E4530]">
              <Info className="w-4 h-4 text-[#7A4F38] shrink-0" />
              <span>Kirim ringkasan ini di WhatsApp.</span>
            </p>
          </div>

          <div className="border-t border-[#F2DEC9] bg-[#FFFEFD] px-5 sm:px-7 py-4">
            <div className="flex items-baseline justify-between mb-1">
              <p className="text-[16px] font-extrabold text-[#4A1D09]">
                Subtotal ({totalPortions} porsi)
              </p>
              <p className="text-[22px] font-extrabold text-[#DD303B]">
                {formatRupiah(subtotal)}
              </p>
            </div>
            <p className="text-[12.5px] text-[#7A4F38] mb-3.5">
              Belum termasuk ongkos kirim.
            </p>
            <button
              type="button"
              disabled={!store.isAcceptingPreOrder}
              onClick={handleLaunchWhatsApp}
              className="yy-btn-coral w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[16px] font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>
                {store.isAcceptingPreOrder
                  ? "Lanjut ke WhatsApp"
                  : "Pre-order Ditutup Sementara"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STATE 06: LANJUT KE WHATSAPP                                      */}
      {/* ================================================================= */}
      {drawerStep === "whatsapp" && (
        <div className="flex flex-col h-full">
          <div className="relative flex items-center justify-center px-6 pt-5 pb-2">
            <h1
              id="checkout-drawer-title"
              className="font-hand inline-flex items-center gap-1.5 text-[24px] font-bold text-[#DD303B]"
            >
              <BurstAccent className="w-4 h-4" />
              <span>Pesanan Saya</span>
              <BurstAccent flip className="w-4 h-4" />
            </h1>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Tutup panel pesanan"
              className="absolute right-5 top-4 inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-7 pb-8 flex flex-col items-center justify-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/illustrations/maskot-whatsapp.webp"
              alt="Maskot YoungYummi menuju WhatsApp"
              fetchPriority="low"
              className="w-[175px] sm:w-[205px] h-auto mb-5"
            />
            <h2 className="text-[24px] sm:text-[26px] font-extrabold text-[#4A1D09] mb-2">
              Tinggal satu langkah lagi!
            </h2>
            <p className="text-[15px] text-[#6E4530] max-w-[330px] leading-relaxed mb-6">
              Tekan Kirim di WhatsApp, lalu tunggu konfirmasi dari tim YoungYummi.
            </p>

            {/* Summary pill card */}
            <div className="w-full max-w-[390px] rounded-2xl bg-[#FFF2E4] px-4 py-3.5 flex items-center justify-between gap-3 mb-6 text-left">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#FCE6CF] p-1 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/products/dimsum-kukus.webp"
                    alt=""
                    fetchPriority="low"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-extrabold text-[#4A1D09]">
                    {totalVariants} varian · {totalPortions} porsi
                  </p>
                  <p className="text-[12.5px] text-[#7A4F38]">
                    {formatShortIndonesianDate(pickupDate)}, {pickupTime}
                  </p>
                </div>
              </div>
              <p className="text-[16px] font-extrabold text-[#DD303B] shrink-0">
                {formatRupiah(subtotal)}
              </p>
            </div>

            <a
              href={
                lastWaUrl ||
                buildCheckoutWhatsAppUrl(store.whatsappE164, cartLines, {
                  customerName: customerName || "Pemesan",
                  customerAddress: customerAddress || "-",
                  addressLandmark,
                  pickupDate,
                  pickupTime,
                  notes,
                })
              }
              target="_blank"
              rel="noopener noreferrer"
              className="yy-btn-coral w-full max-w-[390px] inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[16px] font-bold"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Buka Kembali WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handleGoToProducts}
              className="mt-4 text-[14.5px] font-bold text-[#4A1D09] underline underline-offset-4 hover:text-[#DD303B] cursor-pointer"
            >
              Kembali ke Produk
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
