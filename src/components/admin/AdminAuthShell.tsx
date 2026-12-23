import React from "react";
import { SparkleAccent } from "@/components/BrandAccents";

export function AdminAuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left warm cream brand & dimsum panel (D08/D09/D10) */}
      <aside className="lg:col-span-5 relative overflow-hidden bg-[#FFF6EE] border-b lg:border-b-0 lg:border-r border-[#F2E2D2] flex flex-col justify-between px-8 pt-10 lg:pt-14 pb-0">
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-youngyummi.webp"
              alt="YoungYummi"
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </div>
          <div className="mt-2.5 flex items-center gap-3 text-[15px] font-extrabold text-[#4A1D09] tracking-wide">
            <span className="h-[2px] w-7 rounded-full bg-[#F2B73F]" />
            <span>Admin</span>
            <span className="h-[2px] w-7 rounded-full bg-[#F2B73F]" />
          </div>
        </div>

        {/* Cute dimsum illustration over curved gingham apron */}
        <div className="relative mt-8 lg:mt-12 flex flex-col items-center justify-end min-h-[190px] lg:min-h-[340px]">
          {/* Curved gingham hill */}
          <div
            aria-hidden="true"
            className="absolute -bottom-8 -inset-x-10 h-[135px] lg:h-[200px] rounded-t-[100%] opacity-85"
            style={{
              backgroundColor: "#FDE7D4",
              backgroundImage:
                "linear-gradient(90deg, rgba(246,193,157,0.45) 50%, transparent 50%), linear-gradient(rgba(246,193,157,0.45) 50%, transparent 50%)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative z-10 flex flex-col items-center pb-5 lg:pb-12">
            {/* Steam wisps */}
            <svg
              aria-hidden="true"
              viewBox="0 0 64 42"
              className="w-12 h-8 lg:w-16 lg:h-11 text-[#F46B6E] mb-1"
              fill="none"
            >
              <path
                d="M22 38 C18 28, 28 20, 22 8"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M42 36 C38 25, 48 18, 42 5"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative">
              <SparkleAccent className="w-6 h-6 lg:w-7 lg:h-7 absolute -left-8 top-4" />
              <SparkleAccent className="w-6 h-6 lg:w-7 lg:h-7 absolute -right-7 top-1" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/products/dimsum-kukus.webp"
                alt="Ilustrasi Dhedimsum kukus hangat"
                className="w-[155px] sm:w-[185px] lg:w-[230px] h-auto object-contain drop-shadow-md"
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Right form column */}
      <main className="lg:col-span-7 flex items-center justify-center px-6 sm:px-10 py-10 sm:py-14 bg-white">
        <div className="w-full max-w-[440px]">{children}</div>
      </main>
    </div>
  );
}
