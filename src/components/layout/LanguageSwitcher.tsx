"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GlobeIcon } from "@/components/icons";
import { getTranslatedArticle } from "@/data/news";
import type { Locale } from "@/types/news";

interface LanguageSwitcherProps {
  currentLocale: Locale;
  targetLocale: Locale;
  label: string;
  className?: string;
  onNavigate?: () => void;
}

function resolveTargetHref(
  pathname: string | null,
  currentLocale: Locale,
  targetLocale: Locale,
): string {
  if (!pathname) {
    return `/${targetLocale}`;
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] !== currentLocale) {
    return `/${targetLocale}`;
  }

  // Article page: /[locale]/news/[slug]
  if (segments[1] === "news" && segments[2]) {
    const translated = getTranslatedArticle(currentLocale, segments[2], targetLocale);
    if (translated) {
      return `/${targetLocale}/news/${translated.slug}`;
    }
    return `/${targetLocale}`;
  }

  // Category page: /[locale]/category/[slug]
  if (segments[1] === "category" && segments[2]) {
    return `/${targetLocale}/category/${segments[2]}`;
  }

  // Author page: /[locale]/author/[slug]
  if (segments[1] === "author" && segments[2]) {
    return `/${targetLocale}/author/${segments[2]}`;
  }

  // Search page: /[locale]/search
  if (segments[1] === "search") {
    return `/${targetLocale}/search`;
  }

  return `/${targetLocale}`;
}

export function LanguageSwitcher({
  currentLocale,
  targetLocale,
  label,
  className = "",
  onNavigate,
}: LanguageSwitcherProps) {
  const pathname = usePathname();
  const href = resolveTargetHref(pathname, currentLocale, targetLocale);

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
