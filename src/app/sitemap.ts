import type { MetadataRoute } from "next";
import { newsProvider } from "@/lib/data-access/news-provider";
import { getAppUrl } from "@/lib/db/env";
import { locales } from "@/lib/i18n/config";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl().replace(/\/$/, "");
  const now = new Date();

  const [categoryEntries, articles] = await Promise.all([
    newsProvider.getActiveCategorySitemapEntries(),
    newsProvider.getSitemapEntries(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    ...locales.map((locale) => ({
      url: `${baseUrl}/${locale}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 1,
    })),
    ...categoryEntries.map((entry) => ({
      url: `${baseUrl}/${entry.locale}/category/${entry.slug}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 0.8,
    })),
  ];

  const articleRoutes: MetadataRoute.Sitemap = articles.map((entry) => ({
    url: `${baseUrl}/${entry.locale}/news/${entry.slug}`,
    lastModified: entry.lastModified,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [...staticRoutes, ...articleRoutes];
}
