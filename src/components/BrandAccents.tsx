"use client";

import React from "react";
import { motion } from "motion/react";

export function HeartAccent({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`yy-heart-anim inline-block shrink-0 ${className}`}
    >
      <path
        d="M16 26.5C11.5 22.8 3.5 15.8 6.8 9.7C9.6 4.6 14.5 7.4 16 11.4C18.8 5.2 25.5 6.8 25.5 12.6C25.5 17.5 20.5 22.8 16 26.5Z"
        stroke="#DD303B"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BurstAccent({
  className = "w-5 h-5",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`yy-burst-anim inline-block shrink-0 ${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <path
        d="M5 7L11 9.5M4 13H11M6 19L11.5 16"
        stroke="#DD303B"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SparkleAccent({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`yy-sparkle-anim inline-block shrink-0 ${className}`}
    >
      <path
        d="M12 2C12.8 8.8 15.2 11.2 22 12C15.2 12.8 12.8 15.2 12 22C11.2 15.2 8.8 12.8 2 12C8.8 11.2 11.2 8.8 12 2Z"
        stroke="#F4A324"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 17C22.9 19.8 23.8 20.6 26.5 21C23.8 21.4 22.9 22.2 22.5 25C22.1 22.2 21.2 21.4 18.5 21C21.2 20.6 22.1 19.8 22.5 17Z"
        stroke="#F4A324"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KickerLabel({
  children,
  centered = false,
  className = "",
}: {
  children: React.ReactNode;
  centered?: boolean;
  className?: string;
}) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
      className={`yy-kicker-group font-hand flex w-full items-center gap-2 text-[22px] sm:text-[26px] font-bold leading-none text-[#DD303B] ${
        centered ? "justify-center" : "justify-start"
      } ${className}`}
    >
      <BurstAccent className="w-4 h-4 sm:w-5 sm:h-5" />
      <span className="yy-kicker-text inline-block px-1.5 py-0.5">{children}</span>
      <BurstAccent flip className="w-4 h-4 sm:w-5 sm:h-5" />
    </motion.p>
  );
}

export function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Crisp stroke-based WhatsApp icon matching the exact Figma v2 vector (Aset/Ikon/WhatsApp.svg).
 */
export function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="-14 -14 28 28"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M-11 11L-9 5A11 11 0 1 1 -4 10Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M-4 -5Q-5 -1 1 4Q5 7 6 4L3 2L1 3Q-2 2 -3 -1L-2 -3L-4 -5Z"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Soft wavy horizontal divider transitioning between cream (#FFF8EF), warm white (#FFFEFD), and peach (#FFF0DF).
 */
export function WaveDivider({
  topColor = "#FFF8EF",
  bottomColor = "#FFF0DF",
  flip = false,
}: {
  topColor?: string;
  bottomColor?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden leading-none select-none"
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 1440 54"
        preserveAspectRatio="none"
        className={`block w-full h-[26px] sm:h-[38px] md:h-[46px] ${
          flip ? "-scale-x-100" : ""
        }`}
      >
        <path
          d="M0 24C180 52 360 0 540 24C720 48 900 4 1080 26C1240 45 1350 18 1440 22V54H0V24Z"
          fill={bottomColor}
        />
      </svg>
    </div>
  );
}

/**
 * Signature YoungYummi wavy gingham divider strip used between major sections.
 */
export function GinghamDivider({
  topColor = "#FFF8EF",
  bottomColor = "#FFFEFD",
}: {
  topColor?: string;
  bottomColor?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden select-none shrink-0"
      style={{ backgroundColor: bottomColor }}
    >
      <div className="yy-gingham-bg relative h-[34px] sm:h-[42px] w-full">
        <svg
          viewBox="0 0 1440 24"
          preserveAspectRatio="none"
          className="absolute top-0 left-0 w-full h-[14px] sm:h-[18px]"
        >
          <path
            d="M0 0H1440V12C1260 24 1080 0 900 12C720 24 540 0 360 12C180 24 90 6 0 14V0Z"
            fill={topColor}
          />
        </svg>
        <svg
          viewBox="0 0 1440 24"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-[10px] sm:h-[12px]"
        >
          <path
            d="M0 10C220 0 440 20 680 10C920 0 1160 18 1440 8V24H0V10Z"
            fill={bottomColor}
          />
        </svg>
      </div>
    </div>
  );
}
