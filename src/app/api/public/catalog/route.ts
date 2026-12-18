import { NextResponse } from "next/server";
import { getFaqItems, getPublicProducts, getStoreSetting } from "@/lib/data";

export async function GET() {
  const [products, store, faqs] = await Promise.all([
    getPublicProducts(),
    getStoreSetting(),
    getFaqItems(),
  ]);

  return NextResponse.json({
    products,
    store,
    faqs,
  });
}
