"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GlobeIcon } from "@/components/icons";
import type { Locale } from "@/types/news";

interface LanguageSwitcherProps {
  currentLocale: Locale;
  targetLocale: Locale;
  label: string;
  className?: string;
  onNavigate?: () => void;
}

function resolveNonArticleHref(
  pathname: string | null,
  currentLocale: Locale,
  targetLocale: Locale,
): { href: string; articleSlug?: string } {
  if (!pathname) {
    return { href: `/${targetLocale}` };
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] !== currentLocale) {
    return { href: `/${targetLocale}` };
  }

  if (segments[1] === "news" && segments[2]) {
    return { href: `/${targetLocale}`, articleSlug: segments[2] };
  }

  if (segments[1] === "category" && segments[2]) {
    return { href: `/${targetLocale}/category/${segments[2]}` };
  }

  if (segments[1] === "author" && segments[2]) {
    return { href: `/${targetLocale}/author/${segments[2]}` };
  }

  if (segments[1] === "search") {
    return { href: `/${targetLocale}/search` };
  }

  return { href: `/${targetLocale}` };
}

export function LanguageSwitcher({
  currentLocale,
  targetLocale,
  label,
  className = "",
  onNavigate,
}: LanguageSwitcherProps) {
  const pathname = usePathname();
  const base = resolveNonArticleHref(pathname, currentLocale, targetLocale);
  const [resolvedArticleHref, setResolvedArticleHref] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!base.articleSlug) {
      return;
    }

    let active = true;
    const qs = new URLSearchParams({
      locale: currentLocale,
      target: targetLocale,
      slug: base.articleSlug,
    });

    fetch(`/api/news/resolve-translation?${qs.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (active && payload?.href) {
          setResolvedArticleHref(payload.href);
        }
      })
      .catch(() => {
        if (active) setResolvedArticleHref(null);
      });

    return () => {
      active = false;
    };
  }, [base.articleSlug, currentLocale, targetLocale]);

  const href = base.articleSlug
    ? (resolvedArticleHref ?? base.href)
    : base.href;

  return (
    <Link
      href={href}
      hrefLang={targetLocale}
      onClick={onNavigate}
      className={
        className ||
        "inline-flex min-h-[28px] items-center gap-1.5 border border-border-strong bg-bg px-2.5 py-0.5 font-medium text-ink transition-colors hover:border-brand hover:text-brand"
      }
    >
      <GlobeIcon className="h-3.5 w-3.5 text-brand" />
      <span>{label}</span>
    </Link>
  );
}
