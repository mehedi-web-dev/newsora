import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/db/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getAppUrl().replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/bn", "/en"],
        disallow: ["/admin/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
