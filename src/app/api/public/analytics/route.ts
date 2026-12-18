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

export async function POST(request: Request) {
  try {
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
