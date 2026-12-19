import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const permanentAliases: Array<[string, string]> = [
  ["/home", "/"],
  ["/beranda", "/"],
  ["/index", "/"],
  ["/index.html", "/"],
  ["/menu", "/produk"],
  ["/katalog", "/produk"],
  ["/products", "/produk"],
  ["/product", "/produk"],
  ["/dhedimsum", "/produk"],
  ["/dimsum", "/produk"],
  ["/about", "/tentang-kami"],
  ["/about-us", "/tentang-kami"],
  ["/tentang", "/tentang-kami"],
  ["/profil", "/tentang-kami"],
  ["/kontak", "/tentang-kami"],
  ["/contact", "/tentang-kami"],
  ["/order", "/cara-pesan"],
  ["/pesan", "/cara-pesan"],
  ["/cara-order", "/cara-pesan"],
  ["/how-to-order", "/cara-pesan"],
  ["/bantuan", "/faq"],
  ["/tanya-jawab", "/faq"],
  ["/help", "/faq"],
  ["/login", "/admin/login"],
  ["/signin", "/admin/login"],
  ["/masuk", "/admin/login"],
  ["/dashboard", "/admin"],
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return permanentAliases.map(([source, destination]) => ({
      source,
      destination,
      statusCode: 301,
    }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // Prevent single-use invite token from leaking via Referer header
        source: "/testimoni/:path*",
        headers: [
          ...securityHeaders.filter((h) => h.key !== "Referrer-Policy"),
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
