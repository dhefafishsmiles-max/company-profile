"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  icon: React.ReactNode;
  preview?: React.ReactNode;
  cancelLabel?: string;
  confirmLabel: string;
  confirmIcon?: React.ReactNode;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  icon,
  preview,
  cancelLabel = "Batal",
  confirmLabel,
  confirmIcon,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        if (!loading) onCancel();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
      className="yy-modal-dialog max-w-[460px] w-[calc(100%-24px)]"
    >
      <div className="relative bg-white rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#F2E4D8]">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Tutup dialog"
          className="absolute right-4 top-4 w-9 h-9 rounded-full inline-flex items-center justify-center text-[#552711] hover:bg-[#FFF3E8] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#FEECEB] text-[#F04438] flex items-center justify-center mb-4">
          {icon}
        </div>

        <h2
          id="confirm-modal-title"
          className="text-[24px] sm:text-[26px] font-extrabold text-[#4A1D09] leading-tight"
        >
          {title}
        </h2>

        {preview && <div className="mt-4">{preview}</div>}

        <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#6E4530]">
          {description}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-xl border border-[#4A1D09]/50 bg-white px-4 py-3 text-[15px] font-extrabold text-[#4A1D09] hover:bg-[#FFF6EE] transition-colors cursor-pointer disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-4 py-3 text-[15px] font-extrabold transition-colors cursor-pointer disabled:opacity-60"
          >
            {confirmIcon}
            <span>{loading ? "Memproses..." : confirmLabel}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
