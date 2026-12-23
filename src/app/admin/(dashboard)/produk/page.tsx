import React from "react";
import { prisma } from "@/lib/prisma";
import { resolveMediaUrl } from "@/lib/storage";
import {
  AdminProductsClient,
  type AdminProductItem,
  type AdminProductLineItem,
} from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [lineRows, productRows] = await Promise.all([
    prisma.productLine.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        _count: {
          select: { products: true },
        },
      },
    }),
    prisma.product.findMany({
      orderBy: [
        { productLine: { sortOrder: "asc" } },
        { sortOrder: "asc" },
        { createdAt: "asc" },
      ],
      include: {
        productLine: {
          select: { id: true, slug: true, name: true },
        },
      },
    }),
  ]);

  const productLines: AdminProductLineItem[] = lineRows.map((line) => ({
    id: line.id,
    slug: line.slug,
    name: line.name,
    description: line.description,
    logoUrl: resolveMediaUrl(line.logoUrl),
    logoPath: line.logoPath,
    isVisible: line.isVisible,
    sortOrder: line.sortOrder,
    productCount: line._count.products,
  }));

  const products: AdminProductItem[] = productRows.map((p) => ({
    id: p.id,
    slug: p.slug,
    productLineId: p.productLineId,
    productLineName: p.productLine.name,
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

  return (
    <AdminProductsClient
      initialProductLines={productLines}
      initialProducts={products}
    />
  );
}
