import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  let latestUpdate = new Date();

  try {
    const [latestProduct, storeSetting] = await Promise.all([
      prisma.product.findFirst({
        where: { isVisible: true },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.storeSetting.findUnique({
        where: { id: "default" },
        select: { updatedAt: true },
      }),
    ]);

    const dates = [latestProduct?.updatedAt, storeSetting?.updatedAt].filter(
      (d): d is Date => Boolean(d)
    );
    if (dates.length > 0) {
      latestUpdate = new Date(Math.max(...dates.map((d) => d.getTime())));
    }
  } catch {
    // Fallback cleanly to current date when DB is unreachable during build/crawl
  }

  return [
    {
      url: `${siteUrl}/`,
      lastModified: latestUpdate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/produk`,
      lastModified: latestUpdate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/cara-pesan`,
      lastModified: latestUpdate,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/tentang-kami`,
      lastModified: latestUpdate,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${siteUrl}/faq`,
      lastModified: latestUpdate,
      changeFrequency: "monthly",
      priority: 0.75,
    },
  ];
}
