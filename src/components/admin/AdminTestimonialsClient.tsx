"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Link2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandAccents";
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

export interface AdminTestimonialInviteItem {
  id: string;
  token: string;
  customerName: string | null;
  productId: string | null;
  productName: string | null;
  usedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface AdminProductOption {
  id: string;
  name: string;
}

type StatusFilter = "PENDING" | "APPROVED" | "HIDDEN" | "ALL" | "INVITES";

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

function getInviteState(inv: AdminTestimonialInviteItem): "used" | "expired" | "active" {
  if (inv.usedAt) return "used";
  if (inv.expiresAt && new Date(inv.expiresAt).getTime() < Date.now()) {
    return "expired";
  }
  return "active";
}

function buildShareOrigin(): string {
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin;
  }
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000"
  );
}

function buildInviteUrl(token: string): string {
  return `${buildShareOrigin()}/testimoni/${token}`;
}

function buildWhatsAppShareMessage(inv: AdminTestimonialInviteItem): string {
  const url = buildInviteUrl(inv.token);
  const greeting = inv.customerName?.trim()
    ? `Halo Kak ${inv.customerName.trim()}!`
    : "Halo Kak!";
  const productPart = inv.productName ? ` (${inv.productName})` : "";
  return (
    `${greeting} Terima kasih banyak sudah memesan di YoungYummi${productPart}.\n\n` +
    `Kalau berkenan, boleh bantu isi testimoni singkat lewat tautan khusus ini ya (berlaku 1x isi):\n` +
    `${url}\n\n` +
    `Masukan Kakak sangat berarti untuk dapur YoungYummi. Terima kasih!`
  );
}

export function AdminTestimonialsClient({
  initialTestimonials,
  initialInvites,
  products,
}: {
  initialTestimonials: AdminTestimonialItem[];
  initialInvites: AdminTestimonialInviteItem[];
  products: AdminProductOption[];
}) {
  const { showSuccess, showError } = useAdminToast();
  const [items, setItems] =
    useState<AdminTestimonialItem[]>(initialTestimonials);
  const [invites, setInvites] =
    useState<AdminTestimonialInviteItem[]>(initialInvites);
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

  // Create Invite Link Modal state
  const inviteDialogRef = useRef<HTMLDialogElement>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteCustomerName, setInviteCustomerName] = useState("");
  const [inviteProductId, setInviteProductId] = useState("");
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [latestInvite, setLatestInvite] =
    useState<AdminTestimonialInviteItem | null>(null);

  useEffect(() => {
    const dialog = inviteDialogRef.current;
    if (!dialog) return;
    if (inviteModalOpen && !dialog.open) {
      dialog.showModal();
    } else if (!inviteModalOpen && dialog.open) {
      dialog.close();
    }
  }, [inviteModalOpen]);

  const counts = useMemo(
    () => ({
      PENDING: items.filter((t) => t.status === "PENDING").length,
      APPROVED: items.filter((t) => t.status === "APPROVED").length,
      HIDDEN: items.filter((t) => t.status === "HIDDEN").length,
      ALL: items.length,
      ACTIVE_INVITES: invites.filter((i) => getInviteState(i) === "active")
        .length,
    }),
    [items, invites]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((t) => {
      if (tab !== "ALL" && tab !== "INVITES" && t.status !== tab) return false;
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

  const copyToClipboard = async (text: string, successTitle: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showSuccess(successTitle, "Tinggal tempel (paste) di chat WhatsApp.");
    } catch {
      showError("Gagal menyalin", "Salin tautan secara manual dari kolom.");
    }
  };

  const openWhatsAppShare = (inv: AdminTestimonialInviteItem) => {
    const msg = buildWhatsAppShareMessage(inv);
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleOpenCreateInvite = () => {
    setInviteCustomerName("");
    setInviteProductId("");
    setLatestInvite(null);
    setInviteModalOpen(true);
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingInvite(true);
    try {
      const res = await fetch("/api/admin/testimonials/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: inviteCustomerName.trim() || null,
          productId: inviteProductId || null,
          expiresInDays: 14,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        invite?: AdminTestimonialInviteItem;
        error?: string;
      };
      if (!res.ok || !payload.invite) {
        throw new Error(payload.error || "Gagal membuat link testimoni.");
      }

      setLatestInvite(payload.invite);
      setInvites((prev) => [payload.invite!, ...prev]);
      showSuccess(
        "Link testimoni siap",
        "Bagikan tautan sekali pakai ini ke pembeli via WhatsApp."
      );
    } catch (err) {
      showError(
        "Gagal membuat link",
        err instanceof Error ? err.message : "Coba ulangi sebentar lagi."
      );
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleDeleteInvite = async (inv: AdminTestimonialInviteItem) => {
    setBusyId(inv.id);
    try {
      const res = await fetch(`/api/admin/testimonials/invites/${inv.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setInvites((prev) => prev.filter((x) => x.id !== inv.id));
      showSuccess("Tautan dicabut", "Tautan testimoni tidak dapat digunakan lagi.");
    } catch {
      showError("Gagal mencabut tautan", "Coba ulangi sebentar lagi.");
    } finally {
      setBusyId(null);
    }
  };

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
      {/* Header + Buat Link Testimoni */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight">
            Testimoni Pelanggan
          </h1>
          <p className="mt-1 text-[15px] text-[#6E4530]">
            Buat tautan khusus untuk pembeli via WhatsApp dan tinjau testimoni
            sebelum tampil di website.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateInvite}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-3 text-[15px] font-extrabold shadow-xs transition-colors cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4.5 h-4.5" strokeWidth={2.8} />
          <span>Buat Link Testimoni</span>
        </button>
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
                {
                  id: "INVITES",
                  label: `Link Undangan (${counts.ACTIVE_INVITES} aktif)`,
                },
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

          {tab !== "INVITES" && (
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
          )}
        </div>

        {/* Invite Links Tab */}
        {tab === "INVITES" ? (
          invites.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-[15px] font-semibold text-[#7A4F38]">
                Belum ada link undangan testimoni yang dibuat.
              </p>
              <button
                type="button"
                onClick={handleOpenCreateInvite}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-2.5 text-[14px] font-extrabold cursor-pointer"
              >
                <Link2 className="w-4 h-4" />
                <span>Buat Link Pertama</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#F2E4D8]">
              {invites.map((inv) => {
                const state = getInviteState(inv);
                const fullUrl = buildInviteUrl(inv.token);
                const isBusy = busyId === inv.id;
                return (
                  <li
                    key={inv.id}
                    className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FFFBF7]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[15.5px] font-extrabold text-[#4A1D09]">
                          {inv.customerName || "Pembeli YoungYummi"}
                        </p>
                        {inv.productName && (
                          <span className="text-[13px] font-bold text-[#7A4F38]">
                            · {inv.productName}
                          </span>
                        )}
                        {state === "active" && (
                          <span className="rounded-full bg-[#DCFCE7] text-[#166534] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                            Aktif (1× isi)
                          </span>
                        )}
                        {state === "used" && (
                          <span className="rounded-full bg-[#E0F2FE] text-[#075985] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                            Sudah diisi
                          </span>
                        )}
                        {state === "expired" && (
                          <span className="rounded-full bg-[#F3F4F6] text-[#4B5563] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                            Kedaluwarsa
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[13.5px] font-mono text-[#6E4530] truncate">
                        {fullUrl}
                      </p>
                      <p className="mt-1 text-[12px] text-[#8C644C]">
                        Dibuat {formatShortDate(inv.createdAt)}
                        {inv.usedAt
                          ? ` · Diisi ${formatShortDate(inv.usedAt)}`
                          : inv.expiresAt
                            ? ` · Berlaku s/d ${formatShortDate(inv.expiresAt)}`
                            : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      {state === "active" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(fullUrl, "Link disalin")
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] px-3.5 py-2 text-[13.5px] font-extrabold text-[#4A1D09] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Salin Link</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openWhatsAppShare(inv)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white px-3.5 py-2 text-[13.5px] font-extrabold cursor-pointer"
                          >
                            <WhatsAppIcon className="w-4 h-4" />
                            <span>Kirim WA</span>
                          </button>
                        </>
                      )}
                      {state !== "used" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteInvite(inv)}
                          aria-label="Cabut link undangan"
                          className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#F5C2C0] bg-white hover:bg-[#FEECEB] text-[#DD303B] cursor-pointer disabled:opacity-60"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : filtered.length === 0 ? (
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

      {/* Create Single-Use Invite Link Modal */}
      <dialog
        ref={inviteDialogRef}
        aria-labelledby="create-invite-modal-title"
        onClose={() => {
          if (inviteDialogRef.current)
            inviteDialogRef.current.returnValue = "";
          setInviteModalOpen(false);
        }}
        {...({ closedby: "any" } as Record<string, string>)}
        className="yy-modal-dialog max-w-[500px] w-[calc(100%-24px)]"
      >
        <div className="relative bg-white rounded-[24px] p-6 sm:p-7 shadow-2xl border border-[#F2E4D8]">
          <button
            type="button"
            onClick={() => setInviteModalOpen(false)}
            aria-label="Tutup dialog buat link"
            className="absolute right-4 top-4 w-9 h-9 rounded-full inline-flex items-center justify-center text-[#552711] hover:bg-[#FFF3E8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-[#FEECEB] text-[#F04438] flex items-center justify-center mb-4">
            <Link2 className="w-6 h-6" />
          </div>

          <h2
            id="create-invite-modal-title"
            className="text-[24px] font-extrabold text-[#4A1D09] leading-tight"
          >
            {latestInvite
              ? "Link Testimoni Siap Dibagikan!"
              : "Buat Link Testimoni Khusus"}
          </h2>

          {latestInvite ? (
            <div className="mt-4 space-y-4">
              <p className="text-[14.5px] text-[#6E4530]">
                Tautan ini hanya berlaku <strong>1× pengisian</strong> (aktif 14
                hari). Kirimkan langsung ke pembeli via WhatsApp:
              </p>

              <div className="rounded-xl border border-[#DFC8B2] bg-[#FFF8F2] p-3.5 text-[13.5px] font-mono text-[#4A1D09] break-all">
                {buildInviteUrl(latestInvite.token)}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      buildInviteUrl(latestInvite.token),
                      "Link disalin"
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-4 py-2.5 text-[14px] font-extrabold text-[#4A1D09] cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Salin Link</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      buildWhatsAppShareMessage(latestInvite),
                      "Pesan WA disalin"
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-4 py-2.5 text-[14px] font-extrabold text-[#4A1D09] cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Salin Pesan WA</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => openWhatsAppShare(latestInvite)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white px-5 py-3 text-[15px] font-extrabold cursor-pointer"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>Kirim via WhatsApp</span>
              </button>

              <div className="pt-1 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setLatestInvite(null)}
                  className="text-[13.5px] font-bold text-[#DD303B] hover:underline cursor-pointer"
                >
                  + Buat link untuk pembeli lain
                </button>
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="text-[13.5px] font-bold text-[#6E4530] hover:text-[#4A1D09] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCreateInvite} className="mt-4 space-y-4">
              <p className="text-[14px] text-[#6E4530]">
                Isi nama pembeli atau menu secara opsional agar form langsung
                terisi otomatis saat dibuka pembeli.
              </p>

              <div>
                <label
                  htmlFor="inv-name"
                  className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
                >
                  Nama pembeli{" "}
                  <span className="font-normal text-[#7A4F38]">(opsional)</span>
                </label>
                <input
                  id="inv-name"
                  type="text"
                  maxLength={60}
                  placeholder="Contoh: Kak Rina"
                  value={inviteCustomerName}
                  onChange={(e) => setInviteCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                />
              </div>

              <div>
                <label
                  htmlFor="inv-product"
                  className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
                >
                  Menu yang dipesan{" "}
                  <span className="font-normal text-[#7A4F38]">(opsional)</span>
                </label>
                <select
                  id="inv-product"
                  value={inviteProductId}
                  onChange={(e) => setInviteProductId(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                >
                  <option value="">Biarkan pembeli memilih sendiri</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-4 py-3 text-[15px] font-extrabold text-[#4A1D09] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={creatingInvite}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-4 py-3 text-[15px] font-extrabold cursor-pointer disabled:opacity-60"
                >
                  <Link2 className="w-4.5 h-4.5" />
                  <span>{creatingInvite ? "Membuat..." : "Buat Link"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>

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
