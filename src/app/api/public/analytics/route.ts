import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const eventSchema = z.object({
  type: z.enum([
    "PAGE_VIEW",
    "MENU_VIEW",
    "PRODUCT_SELECT",
    "WHATSAPP_CHECKOUT",
  ]),
  productId: z.string().max(120).optional(),
  path: z.string().max(240).optional(),
  sessionId: z.string().max(120).optional(),
});

// Lightweight per-instance sliding-window rate limiter (max 60 events / 60s per IP)
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 60;
const MAX_TRACKED_IPS = 1000;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);

  if (!entry || now > entry.resetAt) {
    if (ipHits.size >= MAX_TRACKED_IPS) {
      ipHits.clear();
    }
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  entry.count += 1;
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

function isSameOriginOrUnset(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host");
  if (!host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginOrUnset(request)) {
      return NextResponse.json({ ok: false }, { status: 403 });
    }

    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = await request.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Payload analitik tidak valid." },
        { status: 400 }
      );
    }

    await prisma.analyticsEvent.create({
      data: {
        type: parsed.data.type,
        productId: parsed.data.productId,
        path: parsed.data.path,
        sessionId: parsed.data.sessionId,
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}
