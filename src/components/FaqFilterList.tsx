"use client";

import React, { useMemo, useState } from "react";
import type { PublicFaqItem } from "@/lib/data";
import { FaqAccordion } from "./FaqAccordion";

type FilterValue = "SEMUA" | "PESANAN" | "PRODUK" | "PENGIRIMAN";

const FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: "SEMUA", label: "Semua" },
  { value: "PESANAN", label: "Pesanan" },
  { value: "PRODUK", label: "Produk" },
  { value: "PENGIRIMAN", label: "Pengiriman" },
];

export function FaqFilterList({ items }: { items: PublicFaqItem[] }) {
  const [filter, setFilter] = useState<FilterValue>("SEMUA");

  const visibleItems = useMemo(() => {
    if (filter === "SEMUA") return items;
    return items.filter((item) => item.category === filter);
  }, [items, filter]);

  return (
    <div>
      {/* 4 Filter Pills */}
      <div
        role="group"
        aria-label="Filter topik FAQ"
        className="flex flex-wrap items-center gap-2.5 mb-7"
      >
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={`rounded-full px-5 py-2 text-[14.5px] font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-[#DD303B] text-white shadow-sm"
                  : "bg-white text-[#4A1D09] border border-[#EED7BF] hover:bg-[#FFF0DF]"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Filtered Accordion (key resets defaultOpenIndex=0 cleanly when changing filter) */}
      <FaqAccordion key={filter} items={visibleItems} defaultOpenIndex={0} />
    </div>
  );
}
