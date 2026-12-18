import React from "react";
import { prisma } from "@/lib/prisma";
import { resolveMediaUrl } from "@/lib/storage";
import {
  AdminTestimonialsClient,
  type AdminProductOption,
  type AdminTestimonialInviteItem,
  type AdminTestimonialItem,
} from "@/components/admin/AdminTestimonialsClient";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const [rows, inviteRows, productRows] = await Promise.all([
    prisma.testimonial.findMany({
      orderBy: [{ createdAt: "desc" }, { sortOrder: "asc" }],
    }),
    prisma.testimonialInvite.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.product.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const testimonials: AdminTestimonialItem[] = rows.map((t) => ({
    id: t.id,
    customerName: t.customerName,
    productId: t.productId,
    productName: t.productName,
    productImage: resolveMediaUrl(t.productImage),
    rating: t.rating,
    quote: t.quote,
    status: t.status,
    isSample: t.isSample,
    createdAt: t.createdAt.toISOString(),
  }));

  const invites: AdminTestimonialInviteItem[] = inviteRows.map((inv) => ({
    id: inv.id,
    token: inv.token,
    customerName: inv.customerName,
    productId: inv.productId,
    productName: inv.productName,
    usedAt: inv.usedAt?.toISOString() ?? null,
    expiresAt: inv.expiresAt?.toISOString() ?? null,
    createdAt: inv.createdAt.toISOString(),
  }));

  const products: AdminProductOption[] = productRows;

  return (
    <AdminTestimonialsClient
      initialTestimonials={testimonials}
      initialInvites={invites}
      products={products}
    />
  );
}
