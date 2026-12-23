import { NextResponse } from "next/server";
import {
  getApprovedTestimonials,
  getFaqItems,
  getPublicProductLines,
  getPublicProducts,
  getStoreSetting,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const [productLines, products, store, faqs, testimonials] = await Promise.all([
    getPublicProductLines(),
    getPublicProducts(),
    getStoreSetting(),
    getFaqItems(),
    getApprovedTestimonials(),
  ]);

  return NextResponse.json(
    {
      productLines,
      products,
      store,
      faqs,
      testimonials,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
