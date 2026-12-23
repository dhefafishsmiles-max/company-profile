import type { Metadata } from "next";
import { Caveat, Nunito } from "next/font/google";
import "./globals.css";
import { AppMotionProvider } from "@/components/MotionPrimitives";
import { getSiteUrl } from "@/lib/site";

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

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "YoungYummi — Satu Rumah, Banyak Rasa",
    template: "%s | YoungYummi",
  },
  description:
    "YoungYummi menghadirkan Dhedimsum (Dimsum Kukus, Dimsum Goreng Keju Lumer, dan Dimsum Kuah Keju Creamy) bersertifikat Halal dengan pre-order minimal H-1 di Bojongsoang, Kabupaten Bandung.",
  keywords: [
    "YoungYummi",
    "Dhedimsum",
    "dimsum Bandung",
    "dimsum Bojongsoang",
    "dimsum halal Bandung",
    "dimsum kukus",
    "dimsum goreng keju lumer",
    "dimsum kuah keju creamy",
    "pre-order dimsum Bandung",
  ],
  authors: [{ name: "YoungYummi" }],
  creator: "YoungYummi",
  publisher: "YoungYummi",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "YoungYummi",
    title: "YoungYummi — Satu Rumah, Banyak Rasa",
    description:
      "Dhedimsum halal oleh YoungYummi: Dimsum Kukus, Goreng Keju Lumer, dan Kuah Keju Creamy mulai Rp15.000/porsi. Pre-order minimal H-1 di Bojongsoang, Bandung.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "YoungYummi — Satu Rumah, Banyak Rasa (Dhedimsum Halal Bandung)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "YoungYummi — Satu Rumah, Banyak Rasa",
    description:
      "Dhedimsum halal oleh YoungYummi mulai Rp15.000/porsi. Pre-order minimal H-1 di Bojongsoang, Kabupaten Bandung.",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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
