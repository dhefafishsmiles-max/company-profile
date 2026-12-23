"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  GripVertical,
  Layers,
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

export interface AdminProductLineItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  logoUrl: string;
  logoPath: string | null;
  isVisible: boolean;
  sortOrder: number;
  productCount: number;
}

export interface AdminProductItem {
  id: string;
  slug: string;
  productLineId: string;
  productLineName: string;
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
  initialProductLines,
  initialProducts,
}: {
  initialProductLines: AdminProductLineItem[];
  initialProducts: AdminProductItem[];
}) {
  const { showSuccess, showError } = useAdminToast();
  const [productLines, setProductLines] =
    useState<AdminProductLineItem[]>(initialProductLines);
  const [products, setProducts] = useState<AdminProductItem[]>(initialProducts);
  const [tab, setTab] = useState<FilterTab>("all");
  const [lineFilter, setLineFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Add / Edit Product right drawer state (D04 & D07)
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formLineId, setFormLineId] = useState(
    initialProductLines[0]?.id ?? ""
  );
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

  // Delete Product confirmation modal state (D12)
  const [deleteTarget, setDeleteTarget] = useState<AdminProductItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  // Add / Edit Product Line right drawer state
  const lineDrawerRef = useRef<HTMLDialogElement>(null);
  const [lineDrawerMode, setLineDrawerMode] = useState<
    "create" | "edit" | null
  >(null);
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [lineName, setLineName] = useState("");
  const [lineDesc, setLineDesc] = useState("");
  const [lineLogoUrl, setLineLogoUrl] = useState("");
  const [lineLogoPath, setLineLogoPath] = useState<string | null>(null);
  const [lineVisible, setLineVisible] = useState(true);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingLine, setSavingLine] = useState(false);

  // Delete Product Line confirmation modal state
  const [deleteLineTarget, setDeleteLineTarget] =
    useState<AdminProductLineItem | null>(null);
  const [deletingLine, setDeletingLine] = useState(false);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerMode && !dialog.open) {
      dialog.showModal();
    } else if (!drawerMode && dialog.open) {
      dialog.close();
    }
  }, [drawerMode]);

  useEffect(() => {
    const dialog = lineDrawerRef.current;
    if (!dialog) return;
    if (lineDrawerMode && !dialog.open) {
      dialog.showModal();
    } else if (!lineDrawerMode && dialog.open) {
      dialog.close();
    }
  }, [lineDrawerMode]);

  const productCountByLine = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.productLineId, (map.get(p.productLineId) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const productsMatchingLine = useMemo(() => {
    if (lineFilter === "all") return products;
    return products.filter((p) => p.productLineId === lineFilter);
  }, [products, lineFilter]);

  const counts = useMemo(
    () => ({
      all: productsMatchingLine.length,
      visible: productsMatchingLine.filter((p) => p.isVisible).length,
      hidden: productsMatchingLine.filter((p) => !p.isVisible).length,
    }),
    [productsMatchingLine]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return productsMatchingLine.filter((p) => {
      if (tab === "visible" && !p.isVisible) return false;
      if (tab === "hidden" && p.isVisible) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.productLineName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [productsMatchingLine, tab, query]);

  // =========================================================================
  // PRODUCT LINE HANDLERS
  // =========================================================================
  const openCreateLineDrawer = () => {
    setEditingLineId(null);
    setLineName("");
    setLineDesc("");
    setLineLogoUrl("");
    setLineLogoPath(null);
    setLineVisible(true);
    setLineDrawerMode("create");
  };

  const openEditLineDrawer = (line: AdminProductLineItem) => {
    setEditingLineId(line.id);
    setLineName(line.name);
    setLineDesc(line.description);
    setLineLogoUrl(line.logoUrl);
    setLineLogoPath(line.logoPath);
    setLineVisible(line.isVisible);
    setLineDrawerMode("edit");
  };

  const handleLineLogoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      showError("Logo tidak valid", validationError);
      return;
    }

    setUploadingLogo(true);
    try {
      const uploaded = await uploadImageDirectToBucket(file, "brands");
      setLineLogoUrl(uploaded.publicUrl);
      setLineLogoPath(uploaded.path);
      showSuccess("Logo terunggah", "Logo lini produk siap disimpan.");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal mengunggah logo ke bucket.";
      showError("Gagal mengunggah logo", msg);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveLine = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!lineName.trim() || !lineDesc.trim() || !lineLogoUrl.trim()) {
      showError(
        "Isian belum lengkap",
        "Pastikan logo, nama lini produk, dan deskripsi singkat sudah terisi."
      );
      return;
    }

    setSavingLine(true);
    try {
      const isCreate = lineDrawerMode === "create";
      const url = isCreate
        ? "/api/admin/product-lines"
        : `/api/admin/product-lines/${editingLineId}`;
      const method = isCreate ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: lineName.trim(),
          description: lineDesc.trim(),
          logoUrl: lineLogoUrl.trim(),
          logoPath: lineLogoPath,
          isVisible: lineVisible,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        productLine?: AdminProductLineItem;
        error?: string;
      };

      if (!res.ok || !payload.productLine) {
        throw new Error(payload.error || "Gagal menyimpan lini produk.");
      }

      const saved = payload.productLine;
      setProductLines((prev) =>
        isCreate
          ? [...prev, saved]
          : prev.map((item) => (item.id === saved.id ? saved : item))
      );

      // Update cached line name inside products list if renamed
      if (!isCreate) {
        setProducts((prev) =>
          prev.map((p) =>
            p.productLineId === saved.id
              ? { ...p, productLineName: saved.name }
              : p
          )
        );
      }

      setLineDrawerMode(null);
      showSuccess(
        isCreate ? "Lini produk ditambahkan" : "Lini produk diperbarui",
        isCreate
          ? `${saved.name} siap diisi menu baru.`
          : `Perubahan pada ${saved.name} telah disimpan.`
      );
    } catch (err) {
      showError(
        "Gagal menyimpan lini produk",
        err instanceof Error ? err.message : "Isian Anda tetap tersedia.",
        () => handleSaveLine()
      );
    } finally {
      setSavingLine(false);
    }
  };

  const handleToggleLineVisible = async (line: AdminProductLineItem) => {
    const nextVisible = !line.isVisible;
    setProductLines((prev) =>
      prev.map((item) =>
        item.id === line.id ? { ...item, isVisible: nextVisible } : item
      )
    );

    try {
      const res = await fetch(`/api/admin/product-lines/${line.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: nextVisible }),
      });
      if (!res.ok) throw new Error();
      showSuccess(
        "Perubahan tersimpan",
        nextVisible
          ? `Lini ${line.name} ditampilkan di website.`
          : `Lini ${line.name} disembunyikan dari website.`
      );
    } catch {
      setProductLines((prev) =>
        prev.map((item) =>
          item.id === line.id ? { ...item, isVisible: line.isVisible } : item
        )
      );
      showError("Gagal menyimpan perubahan", "Status tampil gagal diperbarui.");
    }
  };

  const moveProductLine = async (id: string, direction: -1 | 1) => {
    const idx = productLines.findIndex((l) => l.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= productLines.length) return;

    const prevLines = productLines;
    const nextLines = [...productLines];
    const [moved] = nextLines.splice(idx, 1);
    nextLines.splice(targetIdx, 0, moved);
    setProductLines(nextLines);

    try {
      const res = await fetch("/api/admin/product-lines/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: nextLines.map((l) => l.id) }),
      });
      if (!res.ok) throw new Error();
      showSuccess(
        "Urutan lini diperbarui",
        "Urutan tampilan lini produk di website telah disimpan."
      );
    } catch {
      setProductLines(prevLines);
      showError("Gagal menyimpan urutan", "Urutan lini dikembalikan.");
    }
  };

  const handleConfirmDeleteLine = async () => {
    if (!deleteLineTarget) return;
    setDeletingLine(true);
    try {
      const res = await fetch(
        `/api/admin/product-lines/${deleteLineTarget.id}`,
        {
          method: "DELETE",
        }
      );
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Gagal menghapus lini produk.");
      }

      const removedName = deleteLineTarget.name;
      const removedId = deleteLineTarget.id;
      setProductLines((prev) => prev.filter((l) => l.id !== removedId));
      if (lineFilter === removedId) setLineFilter("all");
      setDeleteLineTarget(null);
      showSuccess("Lini produk dihapus", `${removedName} telah dihapus.`);
    } catch (err) {
      setDeleteLineTarget(null);
      showError(
        "Tidak dapat menghapus lini",
        err instanceof Error ? err.message : "Coba ulangi beberapa saat lagi."
      );
    } finally {
      setDeletingLine(false);
    }
  };

  // =========================================================================
  // PRODUCT HANDLERS
  // =========================================================================
  const openCreateDrawer = () => {
    const defaultLineId =
      lineFilter !== "all" ? lineFilter : (productLines[0]?.id ?? "");
    setEditingId(null);
    setFormLineId(defaultLineId);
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
    setFormLineId(p.productLineId);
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

    if (
      !formLineId ||
      !formName.trim() ||
      numericPrice < 1000 ||
      numericQty < 1 ||
      !formDesc.trim()
    ) {
      showError(
        "Isian belum lengkap",
        "Pastikan lini produk, nama, harga (min Rp1.000), isi per porsi, dan deskripsi terisi."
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
          productLineId: formLineId,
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

  const hasMultipleLines = productLines.length > 1;
  const deleteLineCount = deleteLineTarget
    ? (productCountByLine.get(deleteLineTarget.id) ?? 0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight">
            Katalog Produk
          </h1>
          <p className="mt-1 text-[15px] text-[#6E4530]">
            Atur lini produk beserta menu yang tampil di website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={openCreateLineDrawer}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] text-[#4A1D09] px-4 py-3 text-[14.5px] font-extrabold transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#DD303B]" strokeWidth={2.5} />
            <span>Tambah lini</span>
          </button>

          <button
            type="button"
            onClick={openCreateDrawer}
            disabled={productLines.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-3 text-[15px] font-extrabold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4.5 h-4.5" strokeWidth={2.8} />
            <span>Tambah produk</span>
          </button>
        </div>
      </div>

      {/* Product Lines Management Section */}
      <section
        aria-label="Daftar Lini Produk"
        className="rounded-2xl bg-white border border-[#EFE2D6] shadow-[0_2px_12px_rgba(74,29,9,0.03)] p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#4A1D09] flex items-center gap-2">
              <Layers className="w-4.5 h-4.5 text-[#DD303B]" />
              <span>Lini Produk ({productLines.length})</span>
            </h2>
            <p className="mt-0.5 text-[13.5px] text-[#6E4530]">
              Setiap lini aktif otomatis tampil di halaman Produk lengkap dengan
              logo dan daftar menunya.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {productLines.map((line, idx) => {
            const count = productCountByLine.get(line.id) ?? 0;
            const isSelectedFilter = lineFilter === line.id;
            return (
              <div
                key={line.id}
                className={`rounded-2xl border p-4 transition-colors flex flex-col justify-between gap-3.5 ${
                  isSelectedFilter
                    ? "border-[#DD303B] bg-[#FFF8F5]"
                    : "border-[#EFE2D6] bg-[#FFFDFB]"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setLineFilter((cur) => (cur === line.id ? "all" : line.id))
                    }
                    title={`Filter produk ${line.name}`}
                    className="h-14 w-24 rounded-xl bg-[#FFF6EE] border border-[#F2E2D2] p-1.5 flex items-center justify-center shrink-0 overflow-hidden cursor-pointer hover:border-[#DD303B]/60 transition-colors"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={line.logoUrl}
                      alt={line.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[16px] font-extrabold text-[#4A1D09] truncate">
                        {line.name}
                      </h3>
                      <span className="rounded-full bg-[#FFF0DF] text-[#552711] px-2.5 py-0.5 text-[11.5px] font-extrabold">
                        {count} menu
                      </span>
                      {!line.isVisible && (
                        <span className="rounded-full bg-[#F3E7DC] text-[#7A4F38] px-2.5 py-0.5 text-[11.5px] font-bold">
                          Tersembunyi
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[13px] text-[#6E4530] line-clamp-2 leading-snug">
                      {line.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F4E7DB]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={line.isVisible}
                      aria-label={`Tampilkan lini ${line.name} di website`}
                      onClick={() => handleToggleLineVisible(line)}
                      className={`relative inline-flex h-6 w-10.5 items-center rounded-full transition-colors cursor-pointer ${
                        line.isVisible ? "bg-[#34A853]" : "bg-[#D5C3B3]"
                      }`}
                    >
                      <span
                        className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform ${
                          line.isVisible ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                    <span className="text-[12.5px] font-bold text-[#6E4530]">
                      {line.isVisible ? "Tampil" : "Draft"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {hasMultipleLines && (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveProductLine(line.id, -1)}
                          aria-label={`Geser ${line.name} lebih awal`}
                          className="w-8 h-8 rounded-lg border border-[#E5D3C2] bg-white hover:bg-[#FFF3E8] inline-flex items-center justify-center text-[#4A1D09] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === productLines.length - 1}
                          onClick={() => moveProductLine(line.id, 1)}
                          aria-label={`Geser ${line.name} lebih akhir`}
                          className="w-8 h-8 rounded-lg border border-[#E5D3C2] bg-white hover:bg-[#FFF3E8] inline-flex items-center justify-center text-[#4A1D09] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditLineDrawer(line)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] px-2.5 py-1.5 text-[12.5px] font-extrabold text-[#4A1D09] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    {hasMultipleLines && (
                      <button
                        type="button"
                        onClick={() => setDeleteLineTarget(line)}
                        aria-label={`Hapus lini ${line.name}`}
                        className="w-8 h-8 rounded-lg border border-[#F2C7C4] bg-white hover:bg-[#FEECEB] inline-flex items-center justify-center text-[#DD303B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Product Table Card (D02) */}
      <div className="rounded-2xl bg-white border border-[#EFE2D6] shadow-[0_2px_12px_rgba(74,29,9,0.03)] overflow-hidden">
        {/* Optional Line Filter Chips (auto-appears when 2+ lines exist) */}
        {hasMultipleLines && (
          <div className="px-5 pt-4 pb-2 flex items-center gap-2 flex-wrap border-b border-[#F7ECE2]">
            <span className="text-[12.5px] font-extrabold text-[#7A4F38] mr-1">
              Lini:
            </span>
            <button
              type="button"
              onClick={() => setLineFilter("all")}
              className={`rounded-full px-3.5 py-1 text-[13px] font-extrabold transition-colors cursor-pointer ${
                lineFilter === "all"
                  ? "bg-[#4A1D09] text-white"
                  : "bg-[#FAF4EE] text-[#552711] hover:bg-[#F3E5D8]"
              }`}
            >
              Semua ({products.length})
            </button>
            {productLines.map((line) => {
              const count = productCountByLine.get(line.id) ?? 0;
              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => setLineFilter(line.id)}
                  className={`rounded-full px-3.5 py-1 text-[13px] font-extrabold transition-colors cursor-pointer ${
                    lineFilter === line.id
                      ? "bg-[#DD303B] text-white"
                      : "bg-[#FAF4EE] text-[#552711] hover:bg-[#F3E5D8]"
                  }`}
                >
                  {line.name} ({count})
                </button>
              );
            })}
          </div>
        )}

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
                    draggable={
                      tab === "all" && lineFilter === "all" && !query.trim()
                    }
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
                            {hasMultipleLines && (
                              <span className="rounded-full bg-[#FFF0DF] text-[#7A4F38] border border-[#F2D8BF] px-2.5 py-0.5 text-[11px] font-extrabold">
                                {product.productLineName}
                              </span>
                            )}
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

            {/* Product Line selector */}
            <div>
              <label
                htmlFor="prod-line"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Lini produk
              </label>
              <select
                id="prod-line"
                required
                value={formLineId}
                onChange={(e) => setFormLineId(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] font-bold text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
              >
                {productLines.map((line) => (
                  <option key={line.id} value={line.id}>
                    {line.name}
                    {!line.isVisible ? " (Tersembunyi)" : ""}
                  </option>
                ))}
              </select>
            </div>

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

      {/* Right Slide-Over Drawer: Tambah / Edit Lini Produk */}
      <dialog
        ref={lineDrawerRef}
        aria-labelledby="line-drawer-title"
        onClose={() => {
          if (lineDrawerRef.current) lineDrawerRef.current.returnValue = "";
          if (!savingLine) setLineDrawerMode(null);
        }}
        {...({ closedby: "any" } as Record<string, string>)}
        className="yy-admin-drawer"
      >
        <form onSubmit={handleSaveLine} className="flex flex-col h-full">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#F2E4D8]">
            <h2
              id="line-drawer-title"
              className="text-[24px] font-extrabold text-[#4A1D09]"
            >
              {lineDrawerMode === "create"
                ? "Tambah Lini Produk"
                : "Edit Lini Produk"}
            </h2>
            <button
              type="button"
              onClick={() => setLineDrawerMode(null)}
              aria-label="Tutup panel lini produk"
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[#4A1D09] hover:bg-[#FFF3E8] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Brand Logo Upload Zone (Direct Signed Upload -> brands/ WebP alpha-safe) */}
            {lineLogoUrl ? (
              <div className="flex items-center gap-4">
                <div className="h-20 w-32 rounded-2xl bg-[#FFF6EE] p-2.5 flex items-center justify-center shrink-0 overflow-hidden border border-[#F2D8BF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={lineLogoUrl}
                    alt={lineName || "Pratinjau logo lini produk"}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div>
                  <label className="inline-flex items-center gap-2 rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-4 py-2 text-[14px] font-extrabold text-[#4A1D09] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingLogo ? "Mengunggah..." : "Ganti logo"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingLogo}
                      onChange={handleLineLogoFileChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="mt-1.5 text-[12.5px] text-[#7A4F38]">
                    Disarankan PNG atau WebP transparan (maks. 3 MB).
                  </p>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D8C2AE] bg-[#FFFDFB] hover:bg-[#FFF6EE] px-5 py-7 text-center cursor-pointer transition-colors">
                <Upload className="w-6 h-6 text-[#4A1D09] mb-2" />
                <span className="text-[15px] font-extrabold text-[#4A1D09]">
                  {uploadingLogo
                    ? "Mengunggah logo ke bucket..."
                    : "Unggah logo lini produk"}
                </span>
                <span className="mt-1 text-[12.5px] text-[#7A4F38]">
                  PNG atau WebP transparan disarankan (otomatis dikonversi ke
                  WebP, maks. 3 MB)
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingLogo}
                  onChange={handleLineLogoFileChange}
                  className="sr-only"
                />
              </label>
            )}

            <div>
              <label
                htmlFor="line-name"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Nama lini produk
              </label>
              <input
                id="line-name"
                type="text"
                required
                placeholder="Contoh: Dhedimsum, Dheminum, Dhesnack"
                value={lineName}
                onChange={(e) => setLineName(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B]"
              />
            </div>

            <div>
              <label
                htmlFor="line-desc"
                className="block text-[14px] font-extrabold text-[#4A1D09] mb-1.5"
              >
                Deskripsi singkat
              </label>
              <textarea
                id="line-desc"
                rows={3}
                required
                placeholder="Tampil tepat di bawah logo brand pada halaman Produk."
                value={lineDesc}
                onChange={(e) => setLineDesc(e.target.value)}
                className="w-full rounded-xl border border-[#D4BEB0] bg-white px-4 py-2.5 text-[15px] text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B] resize-none"
              />
            </div>

            <div className="flex items-start justify-between gap-4 pt-1">
              <div>
                <p className="text-[14.5px] font-extrabold text-[#4A1D09]">
                  Tampilkan di website
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#7A4F38]">
                  Nonaktifkan untuk menyiapkan lini dan menu baru sebelum hari
                  peluncuran.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={lineVisible}
                onClick={() => setLineVisible((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  lineVisible ? "bg-[#34A853]" : "bg-[#D5C3B3]"
                }`}
              >
                <span
                  className={`inline-block h-5.5 w-5.5 rounded-full bg-white shadow-xs transition-transform ${
                    lineVisible ? "translate-x-5.5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="border-t border-[#F2E4D8] px-6 py-4 flex items-center gap-3">
            <button
              type="button"
              disabled={savingLine}
              onClick={() => setLineDrawerMode(null)}
              className="rounded-xl border border-[#4A1D09]/45 bg-white hover:bg-[#FFF3E8] px-5 py-3 text-[15px] font-extrabold text-[#4A1D09] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingLine || uploadingLogo}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F04438] hover:bg-[#DD303B] text-white px-5 py-3 text-[15px] font-extrabold transition-colors cursor-pointer disabled:opacity-60"
            >
              {lineDrawerMode === "create" && <Plus className="w-4.5 h-4.5" />}
              <span>
                {savingLine
                  ? "Menyimpan..."
                  : lineDrawerMode === "create"
                    ? "Tambah lini produk"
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

      {/* Delete Product Line Modal */}
      <ConfirmModal
        open={Boolean(deleteLineTarget)}
        title={
          deleteLineCount > 0
            ? "Lini masih memiliki produk"
            : "Hapus lini produk?"
        }
        description={
          deleteLineCount > 0
            ? `Masih ada ${deleteLineCount} menu di dalam lini ini. Pindahkan ke lini lain atau hapus menu tersebut terlebih dahulu sebelum menghapus lini.`
            : "Lini produk beserta logonya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
        }
        icon={<Trash2 className="w-6 h-6" />}
        preview={
          deleteLineTarget && (
            <div className="rounded-2xl bg-[#FFF6EE] border border-[#F2E2D2] p-3.5 flex items-center gap-3.5">
              <div className="w-16 h-12 rounded-xl bg-white border border-[#F2E2D2] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={deleteLineTarget.logoUrl}
                  alt={deleteLineTarget.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[15.5px] font-extrabold text-[#4A1D09] truncate">
                  {deleteLineTarget.name}
                </p>
                <p className="text-[13px] text-[#6E4530]">
                  {deleteLineCount} menu terdaftar
                </p>
              </div>
            </div>
          )
        }
        confirmLabel={
          deleteLineCount > 0 ? "Tutup" : "Hapus lini produk"
        }
        confirmIcon={
          deleteLineCount > 0 ? undefined : <Trash2 className="w-4.5 h-4.5" />
        }
        loading={deletingLine}
        onCancel={() => setDeleteLineTarget(null)}
        onConfirm={
          deleteLineCount > 0
            ? () => setDeleteLineTarget(null)
            : handleConfirmDeleteLine
        }
      />
    </div>
  );
}
