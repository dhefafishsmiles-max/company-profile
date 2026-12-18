import { NextResponse } from "next/server";
import {
  getApprovedTestimonials,
  getFaqItems,
  getPublicProducts,
  getStoreSetting,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const [products, store, faqs, testimonials] = await Promise.all([
    getPublicProducts(),
    getStoreSetting(),
    getFaqItems(),
    getApprovedTestimonials(),
  ]);

  return NextResponse.json(
    {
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
