"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Clock,
  Eye,
  EyeOff,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useAdminToast } from "./AdminToastContext";
import { ConfirmModal } from "./ConfirmModal";

export interface AdminTestimonialItem {
  id: string;
  customerName: string;
  productId: string | null;
  productName: string;
  productImage: string;
  rating: number;
  quote: string;
  status: "PENDING" | "APPROVED" | "HIDDEN";
  isSample: boolean;
  createdAt: string;
}

type StatusFilter = "PENDING" | "APPROVED" | "HIDDEN" | "ALL";

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function AdminTestimonialsClient({
  initialTestimonials,
}: {
  initialTestimonials: AdminTestimonialItem[];
}) {
  const { showSuccess, showError } = useAdminToast();
  const [items, setItems] =
    useState<AdminTestimonialItem[]>(initialTestimonials);
  const [tab, setTab] = useState<StatusFilter>(() =>
    initialTestimonials.some((t) => t.status === "PENDING")
      ? "PENDING"
      : "ALL"
  );
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<AdminTestimonialItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const counts = useMemo(
    () => ({
      PENDING: items.filter((t) => t.status === "PENDING").length,
      APPROVED: items.filter((t) => t.status === "APPROVED").length,
      HIDDEN: items.filter((t) => t.status === "HIDDEN").length,
      ALL: items.length,
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((t) => {
      if (tab !== "ALL" && t.status !== tab) return false;
      if (
        q &&
        !t.customerName.toLowerCase().includes(q) &&
        !t.quote.toLowerCase().includes(q) &&
        !t.productName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, tab, query]);

  const handleStatusChange = async (
    item: AdminTestimonialItem,
    nextStatus: "APPROVED" | "HIDDEN"
  ) => {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/testimonials/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setItems((prev) =>
        prev.map((t) =>
          t.id === item.id ? { ...t, status: nextStatus } : t
        )
      );
      showSuccess(
        "Perubahan tersimpan",
        nextStatus === "APPROVED"
          ? `Testimoni dari ${item.customerName} kini tampil di website publik.`
          : `Testimoni dari ${item.customerName} disembunyikan.`
      );
    } catch {
      showError(
        "Gagal menyimpan perubahan",
        "Status testimoni gagal diperbarui.",
        () => handleStatusChange(item, nextStatus)
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/testimonials/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      const targetName = deleteTarget.customerName;
      setItems((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setDeleteTarget(null);
      showSuccess(
        "Testimoni dihapus",
        `Testimoni dari ${targetName} telah dihapus.`
      );
    } catch {
      showError("Gagal menghapus testimoni", "Coba ulangi sebentar lagi.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight">
          Testimoni Pelanggan
        </h1>
        <p className="mt-1 text-[15px] text-[#6E4530]">
          Tinjau testimoni yang masuk dari pengunjung sebelum ditampilkan di
          website.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-[#EFE2D6] shadow-[0_2px_12px_rgba(74,29,9,0.03)] overflow-hidden">
        {/* Tabs + Search */}
        <div className="px-5 pt-4 pb-3 border-b border-[#F2E4D8] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-5 overflow-x-auto">
            {(
              [
                { id: "PENDING", label: `Menunggu (${counts.PENDING})` },
                { id: "APPROVED", label: `Ditampilkan (${counts.APPROVED})` },
                { id: "HIDDEN", label: `Disembunyikan (${counts.HIDDEN})` },
                { id: "ALL", label: `Semua (${counts.ALL})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`pb-2.5 text-[14.5px] font-extrabold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  tab === t.id
                    ? "border-[#DD303B] text-[#DD303B]"
                    : "border-transparent text-[#6E4530] hover:text-[#4A1D09]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-[270px]">
            <Search className="w-4 h-4 text-[#8C644C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Cari nama atau isi testimoni"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-[#DFC8B2] bg-[#FFFDFB] pl-9 pr-3.5 py-2 text-[14px] text-[#4A1D09] placeholder:text-[#9D8272] focus:outline-2 focus:outline-[#DD303B]"
            />
          </div>
        </div>

        {/* Testimonials List */}
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-[14.5px] font-semibold text-[#7A4F38]">
            {tab === "PENDING"
              ? "Tidak ada testimoni yang menunggu peninjauan."
              : "Belum ada testimoni pada kategori ini."}
          </div>
        ) : (
          <ul className="divide-y divide-[#F2E4D8]">
            {filtered.map((item) => {
              const isBusy = busyId === item.id;
              return (
                <li
                  key={item.id}
                  className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FFFBF7] transition-colors"
                >
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF2E4] p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15.5px] font-extrabold text-[#4A1D09]">
                          {item.customerName}
                        </p>
                        <span className="text-[13px] font-bold text-[#7A4F38]">
                          · {item.productName}
                        </span>
                        {item.isSample && (
                          <span className="rounded-full bg-[#F3E8DD] px-2.5 py-0.5 text-[11.5px] font-extrabold text-[#7A4F38]">
                            Contoh
                          </span>
                        )}
                        {item.status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] text-[#B45309] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                            <Clock className="w-3 h-3" />
                            <span>Menunggu</span>
                          </span>
                        )}
                        {item.status === "APPROVED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] text-[#166534] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                            <Eye className="w-3 h-3" />
                            <span>Ditampilkan</span>
                          </span>
                        )}
                        {item.status === "HIDDEN" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F6] text-[#4B5563] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                            <EyeOff className="w-3 h-3" />
                            <span>Disembunyikan</span>
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < item.rating
                                ? "fill-[#F59E0B] text-[#F59E0B]"
                                : "text-[#E6D0BC]"
                            }`}
                          />
                        ))}
                        {!item.isSample && (
                          <span className="ml-2 text-[12px] text-[#8C644C]">
                            {formatShortDate(item.createdAt)}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-[14.5px] leading-relaxed text-[#4A1D09]">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Moderation Actions */}
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {item.status !== "APPROVED" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(item, "APPROVED")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white px-3.5 py-2 text-[13.5px] font-extrabold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Check className="w-4 h-4" strokeWidth={2.6} />
                        <span>Setujui & Tampilkan</span>
                      </button>
                    )}

                    {item.status !== "HIDDEN" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(item, "HIDDEN")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] px-3.5 py-2 text-[13.5px] font-extrabold text-[#4A1D09] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <EyeOff className="w-4 h-4" />
                        <span>Sembunyikan</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Hapus testimoni dari ${item.customerName}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#F5C2C0] bg-white hover:bg-[#FEECEB] text-[#DD303B] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus testimoni?"
        description="Testimoni ini akan dihapus permanen dan tidak lagi tampil di website."
        icon={<Trash2 className="w-6 h-6" />}
        preview={
          deleteTarget && (
            <div className="rounded-2xl bg-[#FFF6EE] border border-[#F2E2D2] p-3.5">
              <p className="text-[14.5px] font-extrabold text-[#4A1D09]">
                {deleteTarget.customerName} · {deleteTarget.productName}
              </p>
              <p className="mt-1 text-[13.5px] text-[#6E4530] line-clamp-2">
                &ldquo;{deleteTarget.quote}&rdquo;
              </p>
            </div>
          )
        }
        confirmLabel="Hapus testimoni"
        confirmIcon={<Trash2 className="w-4.5 h-4.5" />}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
