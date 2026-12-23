"use client";

import React, { useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  Eye,
  MapPin,
} from "lucide-react";
import type { PublicStoreSetting } from "@/lib/data";
import { SparkleAccent, WhatsAppIcon } from "@/components/BrandAccents";
import { useAdminToast } from "./AdminToastContext";

export function AdminSettingsClient({
  initialSettings,
}: {
  initialSettings: PublicStoreSetting;
}) {
  const { showSuccess, showError } = useAdminToast();

  const [isAcceptingPreOrder, setIsAcceptingPreOrder] = useState(
    initialSettings.isAcceptingPreOrder
  );
  const [minPreOrderDays, setMinPreOrderDays] = useState(
    String(initialSettings.minPreOrderDays)
  );
  const [operationalOpen, setOperationalOpen] = useState(
    initialSettings.operationalOpen
  );
  const [operationalClose, setOperationalClose] = useState(
    initialSettings.operationalClose
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSettings.whatsappNumber
  );
  const [instagramHandle, setInstagramHandle] = useState(
    initialSettings.instagramHandle
  );
  const [areaLabel, setAreaLabel] = useState(initialSettings.areaLabel);
  const [fullAddress, setFullAddress] = useState(initialSettings.fullAddress);
  const [shippingNote, setShippingNote] = useState(
    initialSettings.shippingNote
  );
  const [saving, setSaving] = useState(false);

  const parsedDays = Math.max(0, Number(minPreOrderDays) || 0);
  const previewPreOrderRule =
    parsedDays === 0
      ? "Pre-order tersedia hari ini"
      : `Pre-order minimal H-${parsedDays}`;
  const previewHours = `${operationalOpen || "10.00"}–${operationalClose || "18.00"} WIB`;

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isAcceptingPreOrder,
          minPreOrderDays: parsedDays,
          operationalOpen: operationalOpen.trim() || "10.00",
          operationalClose: operationalClose.trim() || "18.00",
          whatsappNumber: whatsappNumber.trim(),
          instagramHandle: instagramHandle.trim(),
          areaLabel: areaLabel.trim(),
          fullAddress: fullAddress.trim(),
          shippingNote: shippingNote.trim(),
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Gagal menyimpan info pemesanan.");
      }
      showSuccess(
        "Perubahan tersimpan",
        "Info pemesanan di website publik berhasil diperbarui."
      );
    } catch (err) {
      showError(
        "Gagal menyimpan perubahan",
        err instanceof Error ? err.message : "Isian Anda tetap tersedia.",
        () => handleSave()
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header row (D03) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight">
            Info Pemesanan
          </h1>
          <p className="mt-1 text-[15px] text-[#6E4530]">
            Atur jadwal, kontak, dan informasi pengambilan.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-3 text-[15px] font-extrabold shadow-xs transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <Check className="w-4.5 h-4.5" strokeWidth={2.8} />
          <span>{saving ? "Menyimpan..." : "Simpan perubahan"}</span>
        </button>
      </div>

      {/* 2-Column Layout: Forms Left + Live Preview Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-5">
          {/* Card 1: Pengaturan pre-order */}
          <section className="rounded-2xl bg-white border border-[#EFE2D6] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)] space-y-5">
            <h2 className="inline-flex items-center gap-2.5 text-[18px] font-extrabold text-[#4A1D09]">
              <Calendar className="w-5 h-5 text-[#4A1D09]" />
              <span>Pengaturan pre-order</span>
            </h2>

            <div className="border-t border-[#F2E4D8] pt-4 flex items-center justify-between gap-4">
              <span className="text-[15px] font-bold text-[#4A1D09]">
                Terima pre-order
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isAcceptingPreOrder}
                onClick={() => setIsAcceptingPreOrder((v) => !v)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer ${
                  isAcceptingPreOrder ? "bg-[#34A853]" : "bg-[#D5C3B3]"
                }`}
              >
                <span
                  className={`inline-block h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                    isAcceptingPreOrder ? "translate-x-5.5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="min-po-days"
                className="text-[14.5px] font-bold text-[#4A1D09]"
              >
                Minimal pemesanan
              </label>
              <input
                id="min-po-days"
                type="number"
                inputMode="numeric"
                min={0}
                max={30}
                value={minPreOrderDays}
                onChange={(e) => setMinPreOrderDays(e.target.value)}
                className="w-24 rounded-xl border border-[#D4BEB0] bg-white px-3.5 py-2 text-[15px] font-bold text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
              />
              <span className="text-[14.5px] text-[#552711]">
                hari sebelum pengambilan
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[14.5px] font-bold text-[#4A1D09]">
                Jam operasional
              </span>
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="relative">
                  <Clock className="w-4 h-4 text-[#7A4F38] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    aria-label="Jam buka"
                    type="text"
                    value={operationalOpen}
                    onChange={(e) => setOperationalOpen(e.target.value)}
                    placeholder="10.00"
                    className="w-28 rounded-xl border border-[#D4BEB0] bg-white pl-9 pr-3 py-2 text-[14.5px] font-bold text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                  />
                </div>
                <span className="font-bold text-[#6E4530]">–</span>
                <div className="relative">
                  <Clock className="w-4 h-4 text-[#7A4F38] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    aria-label="Jam tutup"
                    type="text"
                    value={operationalClose}
                    onChange={(e) => setOperationalClose(e.target.value)}
                    placeholder="18.00"
                    className="w-28 rounded-xl border border-[#D4BEB0] bg-white pl-9 pr-3 py-2 text-[14.5px] font-bold text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                  />
                </div>
                <span className="text-[14.5px] font-bold text-[#552711]">
                  WIB
                </span>
              </div>
            </div>
          </section>

          {/* Card 2: Kontak dan lokasi */}
          <section className="rounded-2xl bg-white border border-[#EFE2D6] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)] space-y-4">
            <h2 className="inline-flex items-center gap-2.5 text-[18px] font-extrabold text-[#4A1D09]">
              <MapPin className="w-5 h-5 text-[#4A1D09]" />
              <span>Kontak dan lokasi</span>
            </h2>

            <div className="border-t border-[#F2E4D8] pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="setting-wa"
                  className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
                >
                  WhatsApp
                </label>
                <input
                  id="setting-wa"
                  type="tel"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                />
              </div>

              <div>
                <label
                  htmlFor="setting-ig"
                  className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
                >
                  Instagram
                </label>
                <input
                  id="setting-ig"
                  type="text"
                  required
                  value={instagramHandle}
                  onChange={(e) => setInstagramHandle(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="setting-area"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Area pengambilan
              </label>
              <input
                id="setting-area"
                type="text"
                required
                value={areaLabel}
                onChange={(e) => setAreaLabel(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
              />
            </div>

            <div>
              <label
                htmlFor="setting-address"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Alamat lengkap dapur
              </label>
              <textarea
                id="setting-address"
                rows={2}
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B] resize-none"
              />
            </div>

            <div>
              <label
                htmlFor="setting-shipping"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Catatan pengiriman
              </label>
              <textarea
                id="setting-shipping"
                rows={3}
                required
                value={shippingNote}
                onChange={(e) => setShippingNote(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B] resize-none"
              />
            </div>
          </section>
        </div>

        {/* Right Panel: Live Pratinjau website (D03) */}
        <aside className="xl:col-span-5 rounded-2xl bg-white border border-[#EFE2D6] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)]">
          <h2 className="inline-flex items-center gap-2 text-[18px] font-extrabold text-[#4A1D09] mb-4">
            <Eye className="w-5 h-5 text-[#4A1D09]" />
            <span>Pratinjau website</span>
          </h2>

          <div className="relative overflow-hidden rounded-2xl bg-[#FFF6EE] border border-[#F2E2D2] pt-6 px-5 pb-12 text-center">
            <div className="relative inline-flex flex-col items-center">
              <SparkleAccent className="w-5 h-5 absolute -left-7 top-3" />
              <SparkleAccent className="w-5 h-5 absolute -right-7 top-1" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/products/dimsum-kukus.webp"
                alt="Pratinjau Dhedimsum"
                className="w-24 h-auto object-contain drop-shadow-sm"
              />
            </div>

            <h3 className="mt-3 text-[26px] font-extrabold text-[#4A1D09]">
              Cara Pesan
            </h3>

            <div className="mt-2 flex justify-center">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[13px] font-extrabold ${
                  isAcceptingPreOrder
                    ? "bg-[#ECFDF3] border-[#86EFAC] text-[#15803D]"
                    : "bg-[#FEF2F2] border-[#FCA5A5] text-[#B91C1C]"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAcceptingPreOrder ? "bg-[#22C55E]" : "bg-[#EF4444]"
                  }`}
                />
                <span>
                  {isAcceptingPreOrder ? "PO dibuka" : "PO ditutup sementara"}
                </span>
              </span>
            </div>

            <ul className="mt-5 space-y-2.5 text-left max-w-[300px] mx-auto text-[14.5px] font-semibold text-[#4A1D09]">
              <li className="flex items-center gap-3">
                <Calendar className="w-4.5 h-4.5 text-[#552711] shrink-0" />
                <span>{previewPreOrderRule}</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-4.5 h-4.5 text-[#552711] shrink-0" />
                <span>{previewHours}</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-4.5 h-4.5 text-[#552711] shrink-0" />
                <span>{areaLabel || "Bojongsoang, Kabupaten Bandung"}</span>
              </li>
            </ul>

            <p className="mt-5 text-[13.5px] leading-relaxed text-[#6E4530] max-w-[280px] mx-auto">
              {shippingNote || "Pembeli memesan kurir dan menanggung ongkos kirim."}
            </p>

            <div className="mt-5">
              <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F04438] text-white py-3 px-5 text-[15px] font-extrabold shadow-xs">
                <WhatsAppIcon className="w-5 h-5" />
                <span>Pesan via WhatsApp</span>
              </span>
            </div>

            {/* Bottom gingham strip */}
            <div
              aria-hidden="true"
              className="absolute bottom-0 inset-x-0 h-7 opacity-85"
              style={{
                backgroundColor: "#FDE7D4",
                backgroundImage:
                  "linear-gradient(90deg, rgba(246,193,157,0.45) 50%, transparent 50%), linear-gradient(rgba(246,193,157,0.45) 50%, transparent 50%)",
                backgroundSize: "16px 16px",
              }}
            />
          </div>
        </aside>
      </div>
    </form>
  );
}
