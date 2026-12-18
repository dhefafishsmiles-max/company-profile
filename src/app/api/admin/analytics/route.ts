import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { resolveMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export interface AnalyticsDayPoint {
  dateIso: string;
  label: string;
  visits: number;
  menuViews: number;
  productSelects: number;
  checkouts: number;
}

export interface AnalyticsTopProduct {
  id: string;
  name: string;
  imageUrl: string;
  count: number;
}

export interface AdminAnalyticsPayload {
  days: number;
  rangeLabel: string;
  isSampleFallback: boolean;
  totals: {
    visits: number;
    menuViews: number;
    productSelects: number;
    checkouts: number;
  };
  daily: AnalyticsDayPoint[];
  topProducts: AnalyticsTopProduct[];
}

function formatShortDay(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(d);
}

function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function buildAdminAnalytics(
  daysParam: number
): Promise<AdminAnalyticsPayload> {
  const days = daysParam === 14 || daysParam === 30 ? daysParam : 7;

  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);

  const [events, products] = await Promise.all([
    prisma.analyticsEvent.findMany({
      where: { createdAt: { gte: start, lte: end } },
      select: { type: true, productId: true, createdAt: true },
    }),
    prisma.product.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, imageUrl: true },
    }),
  ]);

  const bucketMap = new Map<string, AnalyticsDayPoint>();
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = toLocalIsoDate(d);
    bucketMap.set(iso, {
      dateIso: iso,
      label: formatShortDay(d),
      visits: 0,
      menuViews: 0,
      productSelects: 0,
      checkouts: 0,
    });
  }

  let visits = 0;
  let menuViews = 0;
  let productSelects = 0;
  let checkouts = 0;
  const productCounts = new Map<string, number>();

  for (const ev of events) {
    const iso = toLocalIsoDate(ev.createdAt);
    const point = bucketMap.get(iso);

    if (ev.type === "PAGE_VIEW") {
      visits++;
      if (point) point.visits++;
    } else if (ev.type === "MENU_VIEW") {
      menuViews++;
      if (point) point.menuViews++;
    } else if (ev.type === "PRODUCT_SELECT") {
      productSelects++;
      if (point) point.productSelects++;
      if (ev.productId) {
        productCounts.set(
          ev.productId,
          (productCounts.get(ev.productId) ?? 0) + 1
        );
      }
    } else if (ev.type === "WHATSAPP_CHECKOUT") {
      checkouts++;
      if (point) point.checkouts++;
    }
  }

  const totalVisitsEffective = Math.max(visits, menuViews);

  const topProducts: AnalyticsTopProduct[] = products
    .map((p) => ({
      id: p.id,
      name: p.name,
      imageUrl: resolveMediaUrl(p.imageUrl),
      count: productCounts.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  const startLabel = formatShortDay(start);
  const endLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(end);

  return {
    days,
    rangeLabel: `${startLabel} – ${endLabel}`,
    isSampleFallback: events.length === 0,
    totals: {
      visits: totalVisitsEffective,
      menuViews,
      productSelects,
      checkouts,
    },
    daily: Array.from(bucketMap.values()),
    topProducts,
  };
}

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const days = Number(searchParams.get("days") || "7");
  const data = await buildAdminAnalytics(days);

  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
