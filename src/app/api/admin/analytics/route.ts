import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { resolveMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

const WIB_TZ = "Asia/Jakarta";
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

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

function getWibDateIso(date: Date): string {
  // en-CA formats cleanly as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: WIB_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function parseIsoDateAsWibMidday(iso: string): Date {
  // Noon WIB (05:00 UTC) avoids any DST/midnight edge when formatting labels
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 5, 0, 0));
}

function formatWibShortDay(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TZ,
    day: "numeric",
    month: "short",
  }).format(parseIsoDateAsWibMidday(iso));
}

function formatWibDayWithYear(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parseIsoDateAsWibMidday(iso));
}

function wibMidnightToUtc(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - WIB_OFFSET_MS);
}

interface DailyAggRow {
  day_iso: string;
  event_type: string;
  total: number;
}

export async function buildAdminAnalytics(
  daysParam: number
): Promise<AdminAnalyticsPayload> {
  const days = daysParam === 14 || daysParam === 30 ? daysParam : 7;

  const todayWibIso = getWibDateIso(new Date());
  const todayMidday = parseIsoDateAsWibMidday(todayWibIso);

  const bucketMap = new Map<string, AnalyticsDayPoint>();
  const orderedIsos: string[] = [];

  for (let offset = days - 1; offset >= 0; offset--) {
    const d = new Date(todayMidday.getTime() - offset * 86_400_000);
    const iso = getWibDateIso(d);
    orderedIsos.push(iso);
    bucketMap.set(iso, {
      dateIso: iso,
      label: formatWibShortDay(iso),
      visits: 0,
      menuViews: 0,
      productSelects: 0,
      checkouts: 0,
    });
  }

  const startIso = orderedIsos[0];
  const startUtc = wibMidnightToUtc(startIso);

  const [dailyRows, productGroups, products] = await Promise.all([
    prisma.$queryRaw<DailyAggRow[]>`
      SELECT
        to_char((created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Jakarta')::date, 'YYYY-MM-DD') AS day_iso,
        type::text AS event_type,
        COUNT(*)::int AS total
      FROM analytics_events
      WHERE created_at >= ${startUtc}
      GROUP BY 1, 2
    `,
    prisma.analyticsEvent.groupBy({
      by: ["productId"],
      where: {
        type: "PRODUCT_SELECT",
        productId: { not: null },
        createdAt: { gte: startUtc },
      },
      _count: { _all: true },
    }),
    prisma.product.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, imageUrl: true },
    }),
  ]);

  let visits = 0;
  let menuViews = 0;
  let productSelects = 0;
  let checkouts = 0;
  let totalRawEvents = 0;

  for (const row of dailyRows) {
    const count = Number(row.total) || 0;
    totalRawEvents += count;
    const point = bucketMap.get(row.day_iso);

    if (row.event_type === "PAGE_VIEW") {
      visits += count;
      if (point) point.visits += count;
    } else if (row.event_type === "MENU_VIEW") {
      menuViews += count;
      if (point) point.menuViews += count;
    } else if (row.event_type === "PRODUCT_SELECT") {
      productSelects += count;
      if (point) point.productSelects += count;
    } else if (row.event_type === "WHATSAPP_CHECKOUT") {
      checkouts += count;
      if (point) point.checkouts += count;
    }
  }

  const productCounts = new Map<string, number>();
  for (const g of productGroups) {
    if (g.productId) {
      productCounts.set(g.productId, g._count._all);
    }
  }

  const topProducts: AnalyticsTopProduct[] = products
    .map((p) => ({
      id: p.id,
      name: p.name,
      imageUrl: resolveMediaUrl(p.imageUrl),
      count: productCounts.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.count - a.count);

  const totalVisitsEffective = Math.max(visits, menuViews);

  return {
    days,
    rangeLabel: `${formatWibShortDay(startIso)} – ${formatWibDayWithYear(todayWibIso)}`,
    isSampleFallback: totalRawEvents === 0,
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
