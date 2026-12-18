"use client";

import React from "react";
import { Minus, Plus } from "lucide-react";
import type { PublicFaqItem } from "@/lib/data";

export function FaqAccordion({
  items,
  defaultOpenIndex = 0,
}: {
  items: Pick<PublicFaqItem, "id" | "question" | "answer">[];
  defaultOpenIndex?: number;
}) {
  return (
    <div className="divide-y divide-[#EED7BF] border-b border-[#EED7BF]">
      {items.map((item, idx) => (
        <details
          key={item.id}
          open={idx === defaultOpenIndex}
          className="yy-faq-item group py-4 sm:py-5"
        >
          <summary className="flex items-center justify-between gap-4 text-left text-[16.5px] sm:text-[18px] font-extrabold text-[#4A1D09] group-open:text-[#DD303B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DD303B] rounded">
            <span>{item.question}</span>
            <span
              aria-hidden="true"
              className="shrink-0 text-[#DD303B] flex items-center justify-center w-7 h-7"
            >
              <Plus
                className="w-5 h-5 group-open:hidden"
                strokeWidth={2.5}
              />
              <Minus
                className="w-5 h-5 hidden group-open:block"
                strokeWidth={2.5}
              />
            </span>
          </summary>
          <div className="pt-2.5 pr-8 text-[15px] sm:text-[16px] leading-[1.65] text-[#552711]">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
