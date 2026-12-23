"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/whatsapp";
import {
  uploadImageDirectToBucket,
  validateImageFile,
} from "@/lib/upload-client";
import { useAdminToast } from "./AdminToastContext";
import { ConfirmModal } from "./ConfirmModal";

export interface AdminProductItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  portionQty: number;
  portionUnit: string;
  imageUrl: string;
  imagePath: string | null;
  isVisible: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

type FilterTab = "all" | "visible" | "hidden";

export function AdminProductsClient({
  initialProducts,
}: {
  initialProducts: AdminProductItem[];
}) {
  const { showSuccess, showError } = useAdminToast();
  const [products, setProducts] = useState<AdminProductItem[]>(initialProducts);
  const [tab, setTab] = useState<FilterTab>("all");
  const [query, setQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Add / Edit right drawer state (D04 & D07)
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formPortionQty, setFormPortionQty] = useState("4");
  const [formPortionUnit, setFormPortionUnit] = useState("buah");
  const [formDesc, setFormDesc] = useState("");
  const [formAvailable, setFormAvailable] = useState(true);
  const [formVisible, setFormVisible] = useState(true);
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formImagePath, setFormImagePath] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  // Delete confirmation modal state (D12)
  const [deleteTarget, setDeleteTarget] = useState<AdminProductItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerMode && !dialog.open) {
      dialog.showModal();
    } else if (!drawerMode && dialog.open) {
      dialog.close();
    }
  }, [drawerMode]);

  const counts = useMemo(
    () => ({
      all: products.length,
      visible: products.filter((p) => p.isVisible).length,
      hidden: products.filter((p) => !p.isVisible).length,
    }),
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (tab === "visible" && !p.isVisible) return false;
      if (tab === "hidden" && p.isVisible) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, tab, query]);

  const openCreateDrawer = () => {
    setEditingId(null);
    setFormName("");
    setFormPrice("");
    setFormPortionQty("4");
    setFormPortionUnit("buah");
    setFormDesc("");
    setFormAvailable(true);
    setFormVisible(true);
    setFormImageUrl("");
    setFormImagePath(null);
    setDrawerMode("create");
  };

  const openEditDrawer = (p: AdminProductItem) => {
    setOpenMenuId(null);
    setEditingId(p.id);
    setFormName(p.name);
    setFormPrice(String(p.price));
    setFormPortionQty(String(p.portionQty));
    setFormPortionUnit(p.portionUnit);
    setFormDesc(p.description);
    setFormAvailable(p.isAvailable);
    setFormVisible(p.isVisible);
    setFormImageUrl(p.imageUrl);
    setFormImagePath(p.imagePath);
    setDrawerMode("edit");
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      showError("Foto tidak valid", validationError);
      return;
    }

    setUploadingImage(true);
    try {
      const uploaded = await uploadImageDirectToBucket(file, "products");
      setFormImageUrl(uploaded.publicUrl);
      setFormImagePath(uploaded.path);
      showSuccess("Foto terunggah", "Foto produk siap disimpan.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal mengunggah foto ke bucket.";
      showError("Gagal mengunggah foto", msg);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const numericPrice = Number(formPrice.replace(/\D/g, ""));
    const numericQty = Number(formPortionQty.replace(/\D/g, ""));

    if (!formName.trim() || numericPrice < 1000 || numericQty < 1 || !formDesc.trim()) {
      showError(
        "Isian belum lengkap",
        "Pastikan nama, harga (min Rp1.000), isi per porsi, dan deskripsi terisi."
      );
      return;
    }

    const imageUrl =
      formImageUrl.trim() || "/images/products/dimsum-kukus.webp";

    setSaving(true);
    try {
      const isCreate = drawerMode === "create";
      const url = isCreate
        ? "/api/admin/products"
        : `/api/admin/products/${editingId}`;
      const method = isCreate ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName.trim(),
          description: formDesc.trim(),
          price: numericPrice,
          portionQty: numericQty,
          portionUnit: formPortionUnit.trim() || "buah",
          imageUrl,
          imagePath: formImagePath,
          isVisible: formVisible,
          isAvailable: formAvailable,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        product?: AdminProductItem;
        error?: string;
      };

      if (!res.ok || !payload.product) {
        throw new Error(payload.error || "Gagal menyimpan produk.");
      }

      const saved = payload.product;
      setProducts((prev) =>
        isCreate
          ? [...prev, saved]
          : prev.map((item) => (item.id === saved.id ? saved : item))
      );

      setDrawerMode(null);
      showSuccess(
        isCreate ? "Produk ditambahkan" : "Perubahan tersimpan",
        isCreate
          ? `${saved.name} berhasil ditambahkan ke katalog.`
          : `${saved.name} berhasil diperbarui.`
      );
    } catch (err) {
      showError(
        "Gagal menyimpan perubahan",
        err instanceof Error ? err.message : "Isian Anda tetap tersedia.",
        () => handleSaveProduct()
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (product: AdminProductItem) => {
    const nextVisible = !product.isVisible;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, isVisible: nextVisible } : p
      )
    );

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: nextVisible }),
      });
      if (!res.ok) throw new Error();
      showSuccess(
        "Perubahan tersimpan",
        nextVisible
          ? `${product.name} ditampilkan di website.`
          : `${product.name} disembunyikan dari website.`
      );
    } catch {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, isVisible: product.isVisible } : p
        )
      );
      showError("Gagal menyimpan perubahan", "Status tampil gagal diperbarui.");
    }
  };

  const persistOrder = async (nextList: AdminProductItem[]) => {
    const prevList = products;
    setProducts(nextList);
    try {
      const res = await fetch("/api/admin/products/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: nextList.map((p) => p.id) }),
      });
      if (!res.ok) throw new Error();
      showSuccess("Urutan diperbarui", "Urutan menu di website telah disimpan.");
    } catch {
      setProducts(prevList);
      showError("Gagal menyimpan urutan", "Urutan dikembalikan seperti semula.");
    }
  };

  const moveItem = (id: string, direction: -1 | 1) => {
    setOpenMenuId(null);
    const idx = products.findIndex((p) => p.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= products.length) return;
    const copy = [...products];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    void persistOrder(copy);
  };

  const handleDropOnRow = (targetId: string) => {
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      return;
    }
    const fromIdx = products.findIndex((p) => p.id === draggingId);
    const toIdx = products.findIndex((p) => p.id === targetId);
    setDraggingId(null);
    if (fromIdx < 0 || toIdx < 0) return;
    const copy = [...products];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    void persistOrder(copy);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus produk.");
      const removedName = deleteTarget.name;
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      showSuccess("Produk dihapus", `${removedName} telah dihapus dari katalog.`);
    } catch {
      showError("Gagal menghapus produk", "Coba ulangi beberapa saat lagi.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight">
            Katalog Produk
          </h1>
          <p className="mt-1 text-[15px] text-[#6E4530]">
            Atur menu yang tampil di website.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-3 text-[15px] font-extrabold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4.5 h-4.5" strokeWidth={2.8} />
          <span>Tambah produk</span>
        </button>
      </div>

      {/* Main Table Card (D02) */}
      <div className="rounded-2xl bg-white border border-[#EFE2D6] shadow-[0_2px_12px_rgba(74,29,9,0.03)] overflow-hidden">
        {/* Tabs + Search */}
        <div className="px-5 pt-4 pb-3 border-b border-[#F2E4D8] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-5 overflow-x-auto">
            {(
              [
                { id: "all", label: `Semua (${counts.all})` },
                { id: "visible", label: `Ditampilkan (${counts.visible})` },
                { id: "hidden", label: `Disembunyikan (${counts.hidden})` },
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
              placeholder="Cari produk"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-[#DFC8B2] bg-[#FFFDFB] pl-9 pr-3.5 py-2 text-[14px] text-[#4A1D09] placeholder:text-[#9D8272] focus:outline-2 focus:outline-[#DD303B]"
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Daftar Katalog Produk"
          className="yy-admin-table-wrap"
        >
          <table className="yy-admin-table w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#FAF4EE] border-b border-[#F2E4D8] text-[13.5px] font-extrabold text-[#552711]">
                <th className="py-3.5 pl-4 pr-2 w-10">
                  <span className="sr-only">Urutan</span>
                </th>
                <th className="py-3.5 px-3">Produk</th>
                <th className="py-3.5 px-3 whitespace-nowrap">
                  Harga per porsi
                </th>
                <th className="py-3.5 px-3 whitespace-nowrap">Isi per porsi</th>
                <th className="py-3.5 px-3">Tampil</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2E4D8]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-[14.5px] font-semibold text-[#7A4F38]"
                  >
                    Belum ada produk yang cocok dengan filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr
                    key={product.id}
                    draggable={tab === "all" && !query.trim()}
                    onDragStart={() => setDraggingId(product.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnRow(product.id)}
                    className={`hover:bg-[#FFFBF7] transition-colors ${
                      draggingId === product.id ? "opacity-50" : ""
                    }`}
                  >
                    <td className="py-4 pl-4 pr-2 align-middle">
                      <span
                        title="Geser baris untuk mengubah urutan"
                        className="inline-flex items-center justify-center text-[#A3846F] cursor-grab active:cursor-grabbing"
                      >
                        <GripVertical className="w-4.5 h-4.5" />
                      </span>
                    </td>

                    <td className="py-4 px-3 align-middle">
                      <div className="flex items-center gap-3.5">
                        <div className="w-16 h-16 rounded-2xl bg-[#FFF2E4] p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-[16px] font-extrabold text-[#4A1D09]">
                              {product.name}
                            </p>
                            {!product.isAvailable && (
                              <span className="rounded-full bg-[#FEF3C7] text-[#B45309] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                                Habis sementara
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[13.5px] text-[#6E4530] line-clamp-2">
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td
                      data-label="Harga per porsi"
                      className="py-4 px-3 align-middle text-[15.5px] font-extrabold text-[#4A1D09] whitespace-nowrap"
                    >
                      {formatRupiah(product.price)}
                    </td>

                    <td
                      data-label="Isi per porsi"
                      className="py-4 px-3 align-middle text-[14.5px] font-bold text-[#552711] whitespace-nowrap"
                    >
                      {product.portionQty} {product.portionUnit}
                    </td>

                    <td
                      data-label="Tampil"
                      className="py-4 px-3 align-middle"
                    >
                      <button
                        type="button"
                        role="switch"
                        aria-checked={product.isVisible}
                        aria-label={`Tampilkan ${product.name} di website`}
                        onClick={() => handleToggleVisible(product)}
                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors cursor-pointer ${
                          product.isVisible ? "bg-[#34A853]" : "bg-[#D5C3B3]"
                        }`}
                      >
                        <span
                          className={`inline-block h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                            product.isVisible
                              ? "translate-x-5.5"
                              : "translate-x-1"
                          }`}
                        />
                      </button>
                    </td>

                    <td className="py-4 pl-3 pr-5 align-middle text-right">
                      <div className="inline-flex items-center gap-2 relative">
                        <button
                          type="button"
                          onClick={() => openEditDrawer(product)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] px-3.5 py-2 text-[13.5px] font-extrabold text-[#4A1D09] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          aria-label={`Aksi lainnya untuk ${product.name}`}
                          onClick={() =>
                            setOpenMenuId((cur) =>
                              cur === product.id ? null : product.id
                            )
                          }
                          className="w-9 h-9 rounded-xl border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] inline-flex items-center justify-center text-[#4A1D09] cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {openMenuId === product.id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setOpenMenuId(null)}
                            />
                            <div className="absolute right-0 top-11 z-20 w-48 rounded-xl bg-white border border-[#EFE2D6] shadow-xl py-1.5 text-left">
                              <button
                                type="button"
                                onClick={() => moveItem(product.id, -1)}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-[13.5px] font-bold text-[#4A1D09] hover:bg-[#FFF6EE] cursor-pointer"
                              >
                                <ArrowUp className="w-4 h-4" />
                                <span>Naikkan urutan</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => moveItem(product.id, 1)}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-[13.5px] font-bold text-[#4A1D09] hover:bg-[#FFF6EE] cursor-pointer"
                              >
                                <ArrowDown className="w-4 h-4" />
                                <span>Turunkan urutan</span>
                              </button>
                              <div className="my-1 border-t border-[#F2E4D8]" />
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDeleteTarget(product);
                                }}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-[13.5px] font-bold text-[#DD303B] hover:bg-[#FEECEB] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Hapus produk</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 border-t border-[#F2E4D8] bg-[#FFFDFB] flex items-center gap-2 text-[13px] font-semibold text-[#7A4F38]">
          <GripVertical className="w-4 h-4 text-[#A3846F]" />
          <span>Geser baris untuk mengubah urutan menu.</span>
        </div>
      </div>

      {/* Right Slide-Over Drawer: Edit Produk (D04) & Tambah Produk (D07) */}
      <dialog
        ref={drawerRef}
        aria-labelledby="product-drawer-title"
        onClose={() => {
          if (drawerRef.current) drawerRef.current.returnValue = "";
          if (!saving) setDrawerMode(null);
        }}
        {...({ closedby: "any" } as Record<string, string>)}
        className="yy-admin-drawer"
      >
        <form onSubmit={handleSaveProduct} className="flex flex-col h-full">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#F2E4D8]">
            <h2
              id="product-drawer-title"
              className="text-[24px] font-extrabold text-[#4A1D09]"
            >
              {drawerMode === "create" ? "Tambah Produk" : "Edit Produk"}
            </h2>
            <button
              type="button"
              onClick={() => setDrawerMode(null)}
              aria-label="Tutup panel produk"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#4A1D09] hover:bg-[#FFF3E8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Image upload zone (Direct Signed Upload to Supabase Bucket) */}
            {formImageUrl ? (
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-2xl bg-[#FFF2E4] p-2 flex items-center justify-center shrink-0 overflow-hidden border border-[#F2D8BF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formImageUrl}
                    alt={formName || "Pratinjau foto produk"}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <label className="inline-flex items-center gap-2 rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-4 py-2 text-[14px] font-extrabold text-[#4A1D09] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>
                      {uploadingImage ? "Mengunggah..." : "Ganti foto"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingImage}
                      onChange={handleImageFileChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="mt-1.5 text-[12.5px] text-[#7A4F38]">
                    JPG, PNG, atau WebP (otomatis dikonversi ke WebP, maks. 3 MB)
                  </p>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8C2AE] bg-[#FFFDFB] hover:bg-[#FFF6EE] px-5 py-7 text-center cursor-pointer transition-colors">
                <Upload className="w-6 h-6 text-[#4A1D09] mb-2" />
                <span className="text-[15px] font-extrabold text-[#4A1D09]">
                  {uploadingImage
                    ? "Mengunggah langsung ke bucket..."
                    : "Unggah foto produk"}
                </span>
                <span className="mt-1 text-[12.5px] text-[#7A4F38]">
                  JPG, PNG, atau WebP (otomatis dikonversi ke WebP, maks. 3 MB)
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingImage}
                  onChange={handleImageFileChange}
                  className="sr-only"
                />
              </label>
            )}

            <div>
              <label
                htmlFor="prod-name"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Nama produk
              </label>
              <input
                id="prod-name"
                type="text"
                required
                placeholder="Masukkan nama produk"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="prod-price"
                  className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
                >
                  Harga per porsi (Rp)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  inputMode="numeric"
                  min={1000}
                  step={500}
                  required
                  placeholder="15000"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-portion"
                  className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
                >
                  Isi per porsi
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    id="prod-portion"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    required
                    value={formPortionQty}
                    onChange={(e) => setFormPortionQty(e.target.value)}
                    className="w-full rounded-xl border border-[#D4BEB0] bg-white px-3 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                  />
                  <input
                    aria-label="Satuan isi per porsi"
                    type="text"
                    required
                    value={formPortionUnit}
                    onChange={(e) => setFormPortionUnit(e.target.value)}
                    className="w-full rounded-xl border border-[#D4BEB0] bg-white px-3 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-desc"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Deskripsi
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                required
                placeholder="Tulis deskripsi produk"
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B] resize-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-availability"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Ketersediaan
              </label>
              <select
                id="prod-availability"
                value={formAvailable ? "available" : "soldout"}
                onChange={(e) => setFormAvailable(e.target.value === "available")}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] font-bold text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
              >
                <option value="available">● Tersedia</option>
                <option value="soldout">● Habis sementara</option>
              </select>
            </div>

            <div className="flex items-start justify-between gap-4 pt-1">
              <div>
                <p className="text-[14.5px] font-extrabold text-[#4A1D09]">
                  Tampilkan di website
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#7A4F38]">
                  {!formAvailable
                    ? "Produk tetap terlihat, tetapi tidak bisa dipesan."
                    : "Nonaktifkan jika ingin menyembunyikan menu sementara."}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={formVisible}
                onClick={() => setFormVisible((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  formVisible ? "bg-[#34A853]" : "bg-[#D5C3B3]"
                }`}
              >
                <span
                  className={`inline-block h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                    formVisible ? "translate-x-5.5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="border-t border-[#F2E4D8] px-6 py-4 flex items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => setDrawerMode(null)}
              className="rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-5 py-3 text-[15px] font-extrabold text-[#4A1D09] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-3 text-[15px] font-extrabold transition-colors cursor-pointer disabled:opacity-60"
            >
              {drawerMode === "create" && <Plus className="w-4.5 h-4.5" />}
              <span>
                {saving
                  ? "Menyimpan..."
                  : drawerMode === "create"
                    ? "Tambah produk"
                    : "Simpan perubahan"}
              </span>
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Product Modal (D12) */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus produk?"
        description="Produk akan dihapus dari katalog. Tindakan ini tidak dapat dibatalkan."
        icon={<Trash2 className="w-6 h-6" />}
        preview={
          deleteTarget && (
            <div className="rounded-2xl bg-[#FFF6EE] border border-[#F2E2D2] p-3.5 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-xl bg-[#FFE9D4] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={deleteTarget.imageUrl}
                  alt={deleteTarget.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[15.5px] font-extrabold text-[#4A1D09] truncate">
                  {deleteTarget.name}
                </p>
                <p className="text-[13.5px] text-[#6E4530]">
                  {formatRupiah(deleteTarget.price)} · {deleteTarget.portionQty}{" "}
                  {deleteTarget.portionUnit} per porsi
                </p>
              </div>
            </div>
          )
        }
        confirmLabel="Hapus produk"
        confirmIcon={<Trash2 className="w-4.5 h-4.5" />}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
