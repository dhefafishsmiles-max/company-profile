"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Box,
  Calendar,
  Download,
  Info,
  ListChecks,
  Users,
} from "lucide-react";
import type { AdminAnalyticsPayload } from "@/app/api/admin/analytics/route";
import { WhatsAppIcon } from "@/components/BrandAccents";
import { useAdminToast } from "./AdminToastContext";

interface AdminAnalyticsClientProps {
  initialData: AdminAnalyticsPayload;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function AdminAnalyticsClient({
  initialData,
}: AdminAnalyticsClientProps) {
  const { showError } = useAdminToast();
  const [data, setData] = useState<AdminAnalyticsPayload>(initialData);
  const [days, setDays] = useState<number>(initialData.days);
  const [loading, setLoading] = useState(false);

  const handleDaysChange = async (nextDays: number) => {
    setDays(nextDays);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?days=${nextDays}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Gagal memuat data analitik.");
      const json = (await res.json()) as AdminAnalyticsPayload;
      setData(json);
    } catch {
      showError(
        "Gagal memuat analitik",
        "Periksa koneksi lalu coba lagi.",
        () => handleDaysChange(nextDays)
      );
    } finally {
      setLoading(false);
    }
  };

  // Chart geometry (SVG viewBox 640 x 240)
  const chart = useMemo(() => {
    const W = 640;
    const H = 230;
    const padL = 44;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const daily = data.daily;
    const rawMax = Math.max(
      10,
      ...daily.map((d) => Math.max(d.visits, d.checkouts))
    );
    const step = rawMax <= 20 ? 5 : rawMax <= 100 ? 20 : Math.ceil(rawMax / 5 / 10) * 10;
    const yMax = Math.max(step * 5, rawMax);

    const xFor = (idx: number) =>
      daily.length <= 1
        ? padL + plotW / 2
        : padL + (idx / (daily.length - 1)) * plotW;
    const yFor = (val: number) => padT + plotH - (val / yMax) * plotH;

    const visitPts = daily.map((d, i) => ({
      x: xFor(i),
      y: yFor(d.visits),
      value: d.visits,
      label: d.label,
    }));
    const checkoutPts = daily.map((d, i) => ({
      x: xFor(i),
      y: yFor(d.checkouts),
      value: d.checkouts,
      label: d.label,
    }));

    const visitLine = buildSmoothPath(visitPts);
    const checkoutLine = buildSmoothPath(checkoutPts);
    const baselineY = padT + plotH;
    const visitArea =
      visitPts.length > 0
        ? `${visitLine} L ${visitPts[visitPts.length - 1].x.toFixed(1)} ${baselineY} L ${visitPts[0].x.toFixed(1)} ${baselineY} Z`
        : "";

    const yTicks = Array.from({ length: 6 }, (_, i) => {
      const val = Math.round((yMax / 5) * i);
      return { val, y: yFor(val) };
    });

    const labelStep = daily.length > 14 ? 4 : daily.length > 7 ? 2 : 1;

    return {
      W,
      H,
      padL,
      padR,
      baselineY,
      visitPts,
      checkoutPts,
      visitLine,
      checkoutLine,
      visitArea,
      yTicks,
      labelStep,
    };
  }, [data.daily]);

  const maxProductCount = Math.max(
    1,
    ...data.topProducts.map((p) => p.count)
  );

  const kpis = [
    {
      label: "Kunjungan",
      value: data.totals.visits,
      icon: <Users className="w-5 h-5 text-[#DD303B]" />,
      bg: "bg-[#FEECEB]",
    },
    {
      label: "Kunjungan ke menu",
      value: data.totals.menuViews,
      icon: <ListChecks className="w-5 h-5 text-[#EA580C]" />,
      bg: "bg-[#FFEDD5]",
    },
    {
      label: "Memilih produk",
      value: data.totals.productSelects,
      icon: <Box className="w-5 h-5 text-[#D97706]" />,
      bg: "bg-[#FEF3C7]",
    },
    {
      label: "Klik checkout WhatsApp",
      value: data.totals.checkouts,
      icon: <WhatsAppIcon className="w-5 h-5 text-[#DD303B]" />,
      bg: "bg-[#FEECEB]",
    },
  ];

  const funnelSteps = [
    {
      label: "Kunjungan",
      value: data.totals.visits,
      icon: <Users className="w-6 h-6 text-[#DD303B]" />,
      bg: "bg-[#FEECEB]",
    },
    {
      label: "Lihat menu",
      value: data.totals.menuViews,
      icon: <ListChecks className="w-6 h-6 text-[#EA580C]" />,
      bg: "bg-[#FFF1E5]",
    },
    {
      label: "Pilih produk",
      value: data.totals.productSelects,
      icon: <Box className="w-6 h-6 text-[#D97706]" />,
      bg: "bg-[#FEF6E2]",
    },
    {
      label: "Klik checkout",
      value: data.totals.checkouts,
      icon: <WhatsAppIcon className="w-6 h-6 text-[#DD303B]" />,
      bg: "bg-[#FEECEB]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#4A1D09] leading-tight">
            Analitik Website
          </h1>
          <span
            className={`rounded-full px-3 py-1 text-[12.5px] font-extrabold ${
              data.isSampleFallback
                ? "bg-[#FDE68A] text-[#78350F]"
                : "bg-[#DCFCE7] text-[#166534]"
            }`}
          >
            {data.isSampleFallback ? "Belum ada trafik" : "Data langsung"}
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <label className="relative inline-flex items-center">
            <Calendar className="w-4 h-4 text-[#552711] absolute left-3 pointer-events-none" />
            <span className="sr-only">Rentang tanggal analitik</span>
            <select
              value={days}
              disabled={loading}
              onChange={(e) => handleDaysChange(Number(e.target.value))}
              className="rounded-xl border border-[#DFC8B2] bg-white pl-9 pr-8 py-2.5 text-[14px] font-bold text-[#4A1D09] focus:outline-2 focus:outline-[#DD303B] cursor-pointer"
            >
              <option value={7}>7 hari terakhir ({data.days === 7 ? data.rangeLabel : "7 hari"})</option>
              <option value={14}>14 hari terakhir</option>
              <option value={30}>30 hari terakhir</option>
            </select>
          </label>

          <a
            href={`/api/admin/analytics/export?days=${days}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DFC8B2] bg-white hover:bg-[#FFF3E8] px-4 py-2.5 text-[14px] font-bold text-[#4A1D09] transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Unduh CSV</span>
          </a>
        </div>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-white border border-[#EFE2D6] p-5 shadow-[0_2px_10px_rgba(74,29,9,0.03)] flex items-start justify-between gap-3"
          >
            <div>
              <p className="text-[13.5px] font-bold text-[#6E4530]">
                {kpi.label}
              </p>
              <p className="mt-2 text-[30px] font-extrabold text-[#4A1D09] leading-none tabular-nums">
                {kpi.value.toLocaleString("id-ID")}
              </p>
            </div>
            <div
              className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center shrink-0`}
            >
              {kpi.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Middle grid: Daily Activity Chart + Top Products */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Daily Activity SVG Chart */}
        <section className="xl:col-span-7 rounded-2xl bg-white border border-[#EFE2D6] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-[18px] font-extrabold text-[#4A1D09]">
              Aktivitas harian
            </h2>
            <div className="flex items-center gap-4 text-[13px] font-bold text-[#552711]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-[#E11D48] bg-white" />
                <span>Kunjungan</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border-2 border-[#F59E0B] bg-white" />
                <span>Klik checkout</span>
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chart.W} ${chart.H}`}
              role="img"
              aria-label="Grafik aktivitas harian kunjungan dan klik checkout"
              className="w-full min-w-[460px] h-auto"
            >
              <defs>
                <linearGradient id="yyVisitFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F04438" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#F04438" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal gridlines & Y ticks */}
              {chart.yTicks.map((tick) => (
                <g key={tick.val}>
                  <line
                    x1={chart.padL}
                    x2={chart.W - chart.padR}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="#F2E4D8"
                    strokeWidth="1"
                  />
                  <text
                    x={chart.padL - 10}
                    y={tick.y + 4}
                    textAnchor="end"
                    className="fill-[#7A4F38] text-[11px] font-semibold"
                  >
                    {tick.val}
                  </text>
                </g>
              ))}

              {/* Area fill under visits */}
              {chart.visitArea && (
                <path d={chart.visitArea} fill="url(#yyVisitFill)" />
              )}

              {/* Lines */}
              {chart.visitLine && (
                <path
                  d={chart.visitLine}
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth="2.4"
                />
              )}
              {chart.checkoutLine && (
                <path
                  d={chart.checkoutLine}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.4"
                />
              )}

              {/* Points + X labels */}
              {chart.visitPts.map((pt, idx) => (
                <g key={`v-${idx}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill="#FFFFFF"
                    stroke="#E11D48"
                    strokeWidth="2.2"
                  >
                    <title>{`${pt.label}: ${pt.value} kunjungan`}</title>
                  </circle>
                  {idx % chart.labelStep === 0 && (
                    <text
                      x={pt.x}
                      y={chart.H - 8}
                      textAnchor="middle"
                      className="fill-[#6E4530] text-[11px] font-semibold"
                    >
                      {pt.label}
                    </text>
                  )}
                </g>
              ))}

              {chart.checkoutPts.map((pt, idx) => (
                <circle
                  key={`c-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="3.8"
                  fill="#FFFFFF"
                  stroke="#F59E0B"
                  strokeWidth="2.2"
                >
                  <title>{`${pt.label}: ${pt.value} klik checkout`}</title>
                </circle>
              ))}
            </svg>
          </div>
        </section>

        {/* Top Selected Products */}
        <section className="xl:col-span-5 rounded-2xl bg-white border border-[#EFE2D6] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)]">
          <h2 className="text-[18px] font-extrabold text-[#4A1D09] mb-5">
            Produk paling sering dipilih
          </h2>

          <ul className="space-y-5">
            {data.topProducts.map((product) => {
              const pct = Math.max(
                product.count > 0 ? 12 : 4,
                Math.round((product.count / maxProductCount) * 100)
              );
              return (
                <li key={product.id} className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#FFF2E4] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[14.5px] font-extrabold text-[#4A1D09] truncate">
                        {product.name}
                      </p>
                      <span className="text-[14.5px] font-extrabold text-[#4A1D09] tabular-nums shrink-0">
                        {product.count.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full rounded-full bg-[#F5ECE4] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F04438] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Visitor Funnel */}
      <section className="rounded-2xl bg-white border border-[#EFE2D6] p-5 sm:p-6 shadow-[0_2px_10px_rgba(74,29,9,0.03)]">
        <h2 className="text-[18px] font-extrabold text-[#4A1D09] mb-4">
          Alur pengunjung
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-center">
          {funnelSteps.map((step, idx) => (
            <div key={step.label} className="flex items-center gap-3">
              <div
                className={`flex-1 rounded-2xl ${step.bg} px-4 py-4 flex items-center gap-3.5`}
              >
                <div className="shrink-0">{step.icon}</div>
                <div>
                  <p className="text-[22px] font-extrabold text-[#4A1D09] leading-none tabular-nums">
                    {step.value.toLocaleString("id-ID")}
                  </p>
                  <p className="mt-1 text-[13px] font-bold text-[#6E4530]">
                    {step.label}
                  </p>
                </div>
              </div>
              {idx < funnelSteps.length - 1 && (
                <ArrowRight className="hidden lg:block w-4 h-4 text-[#DD303B] shrink-0" />
              )}
            </div>
          ))}
        </div>

        <p className="mt-4 pt-3.5 border-t border-[#F2E4D8] inline-flex items-center gap-2 text-[13px] font-semibold text-[#6E4530]">
          <Info className="w-4 h-4 text-[#7A4F38] shrink-0" />
          <span>Klik checkout belum berarti pesanan terkonfirmasi.</span>
        </p>
      </section>
    </div>
  );
}
