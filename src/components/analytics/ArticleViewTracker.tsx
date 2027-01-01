"use client";

import { useEffect } from "react";
import type { Locale } from "@/types/news";

const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

export function ArticleViewTracker({
  articleId,
  locale,
}: {
  articleId: string;
  locale: Locale;
}) {
  useEffect(() => {
    if (!OBJECT_ID_REGEX.test(articleId)) {
      return;
    }

    const controller = new AbortController();
    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      signal: controller.signal,
      body: JSON.stringify({
        articleId,
        locale,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      }),
    }).catch(() => {
      // Never surface view-tracking errors to readers
    });

    return () => controller.abort();
  }, [articleId, locale]);

  return null;
}
