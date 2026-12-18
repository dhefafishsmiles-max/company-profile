import type { Metadata } from "next";
import { Caveat, Nunito } from "next/font/google";
import "./globals.css";
import { AppMotionProvider } from "@/components/MotionPrimitives";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "YoungYummi — Satu Rumah, Banyak Rasa",
    template: "%s | YoungYummi",
  },
  description:
    "YoungYummi menghadirkan Dhedimsum (Dimsum Kukus, Goreng Keju Lumer, dan Kuah Keju Creamy) dengan sistem pre-order minimal H-1 di Bojongsoang, Kabupaten Bandung.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFF8EF] text-[#4A1D09]">
        <AppMotionProvider>{children}</AppMotionProvider>
      </body>
    </html>
  );
}
