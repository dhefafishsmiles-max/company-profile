"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { useCart } from "./CartContext";

const DOC_TABS = [
  {
    key: "sertifikat",
    label: "Sertifikat Halal",
    src: "/images/certificates/sertifikat-dhedimsum.webp",
    alt: "Sertifikat Halal Dhedimsum",
  },
  {
    key: "lampiran",
    label: "Lampiran Daftar Produk",
    src: "/images/certificates/lampiran-dhedimsum.webp",
    alt: "Lampiran Daftar Produk Halal Dhedimsum",
  },
] as const;

export function HalalCertificateModal() {
  const { isHalalModalOpen, closeHalalModal } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeTab, setActiveTab] = useState<"sertifikat" | "lampiran">("sertifikat");
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isHalalModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isHalalModalOpen && dialog.open) {
      dialog.close();
    }
  }, [isHalalModalOpen]);

  // Progressive fallback for browsers lacking native closedby="any" (Safari)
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

  const currentDoc = DOC_TABS.find((t) => t.key === activeTab) ?? DOC_TABS[0];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="halal-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        setZoomed(false);
        closeHalalModal();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[min(92vw,760px)] max-h-[90dvh] rounded-[26px] border border-[#F2D8BF] bg-[#FFF8EF] p-0 text-[#4A1D09] shadow-2xl open:flex open:flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#FFFEFD] border-b border-[#F2D8BF]">
        <div>
          <p className="font-hand text-[20px] font-bold text-[#DD303B] leading-none">
            Dokumen Produk
          </p>
          <h1
            id="halal-modal-title"
            className="text-[20px] sm:text-[22px] font-extrabold text-[#4A1D09] leading-tight mt-0.5"
          >
            Sertifikat Halal Dhedimsum
          </h1>
        </div>
        <button
          type="button"
          onClick={closeHalalModal}
          aria-label="Tutup pratinjau sertifikat"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#FFF0DF] text-[#4A1D09] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs + Zoom toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-3 bg-[#FFF8EF] border-b border-[#F2D8BF]/70">
        <div className="flex items-center gap-2">
          {DOC_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setZoomed(false);
              }}
              className={`rounded-full px-4 py-1.5 text-[13.5px] font-bold transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? "bg-[#DD303B] text-white"
                  : "bg-white text-[#4A1D09] border border-[#F2D8BF] hover:bg-[#FFF0DF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#F2D8BF] px-3.5 py-1.5 text-[13px] font-bold text-[#4A1D09] hover:bg-[#FFF0DF] cursor-pointer"
        >
          {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          <span>{zoomed ? "Perkecil" : "Perbesar"}</span>
        </button>
      </div>

      {/* Document Viewport */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 bg-[#FFF0DF]/60 flex items-start justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentDoc.src}
          alt={currentDoc.alt}
          fetchPriority="low"
          className={`rounded-xl border border-[#F2D8BF] bg-white shadow-md transition-all duration-200 ${
            zoomed ? "w-[145%] max-w-none cursor-zoom-out" : "w-full max-w-[540px] cursor-zoom-in"
          }`}
          onClick={() => setZoomed((z) => !z)}
        />
      </div>
    </dialog>
  );
}
