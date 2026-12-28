import type { MetadataRoute } from "next";
import { newsProvider } from "@/lib/data-access/news-provider";
import { getAppUrl } from "@/lib/db/env";
import { categoryOrder, locales } from "@/lib/i18n/config";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl().replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = locales.flatMap((locale) => [
    {
      url: `${baseUrl}/${locale}`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    ...categoryOrder.map((cat) => ({
      url: `${baseUrl}/${locale}/category/${cat}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 0.8,
    })),
  ]);

  const articles = await newsProvider.getSitemapEntries();
  const articleRoutes: MetadataRoute.Sitemap = articles.map((entry) => ({
    url: `${baseUrl}/${entry.locale}/news/${entry.slug}`,
    lastModified: entry.lastModified,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [...staticRoutes, ...articleRoutes];
}
