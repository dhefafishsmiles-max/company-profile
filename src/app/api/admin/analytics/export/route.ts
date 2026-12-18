import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/supabase/admin-auth";
import { buildAdminAnalytics } from "../route";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const days = Number(searchParams.get("days") || "7");
  const data = await buildAdminAnalytics(days);

  const rows = [
    ["Tanggal", "Kunjungan", "Kunjungan ke Menu", "Memilih Produk", "Klik Checkout WhatsApp"],
    ...data.daily.map((d) => [
      d.dateIso,
      String(d.visits),
      String(d.menuViews),
      String(d.productSelects),
      String(d.checkouts),
    ]),
  ];

  const csv = rows.map((r) => r.join(",")).join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="youngyummi-analitik-${data.days}hari.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
