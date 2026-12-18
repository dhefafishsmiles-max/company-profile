import React from "react";
import { prisma } from "@/lib/prisma";
import { resolveMediaUrl } from "@/lib/storage";
import {
  AdminProductsClient,
  type AdminProductItem,
} from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const rows = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const products: AdminProductItem[] = rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    price: p.price,
    portionQty: p.portionQty,
    portionUnit: p.portionUnit,
    imageUrl: resolveMediaUrl(p.imageUrl),
    imagePath: p.imagePath,
    isVisible: p.isVisible,
    isAvailable: p.isAvailable,
    sortOrder: p.sortOrder,
  }));

  return <AdminProductsClient initialProducts={products} />;
}
