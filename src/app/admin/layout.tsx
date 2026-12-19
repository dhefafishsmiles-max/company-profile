import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: {
    default: "Ruang Admin",
    template: "%s | Admin YoungYummi",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
