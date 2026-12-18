import React from "react";
import { prisma } from "@/lib/prisma";
import { resolveMediaUrl } from "@/lib/storage";
import {
  AdminTestimonialsClient,
  type AdminTestimonialItem,
} from "@/components/admin/AdminTestimonialsClient";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const rows = await prisma.testimonial.findMany({
    orderBy: [{ createdAt: "desc" }, { sortOrder: "asc" }],
  });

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

  return <AdminTestimonialsClient initialTestimonials={testimonials} />;
}
