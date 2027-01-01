import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader, Noto_Sans_Bengali } from "next/font/google";
import { notFound } from "next/navigation";
import { ActiveCategoryProvider } from "@/components/layout/ActiveCategoryContext";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { newsProvider } from "@/lib/data-access/news-provider";
import { getAppUrl } from "@/lib/db/env";
import { isValidLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return { title: "Newsora" };
  }

  const dict = getDictionary(locale);
  const otherLocale = locale === "bn" ? "en" : "bn";
  return {
    metadataBase: new URL(getAppUrl()),
    title: {
      default: `${dict.brand.name} — ${dict.brand.tagline}`,
      template: `%s | ${dict.brand.name}`,
    },
    description: dict.brand.description,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        [locale]: `/${locale}`,
        [otherLocale]: `/${otherLocale}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: dict.brand.name,
      title: `${dict.brand.name} — ${dict.brand.tagline}`,
      description: dict.brand.description,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const navItems = await newsProvider.getNavigationItems(locale);

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} ${notoBengali.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-bg text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          {locale === "bn" ? "মূল বিষয়বস্তুতে যান" : "Skip to main content"}
        </a>

        <ActiveCategoryProvider>
          <SiteHeader locale={locale} navItems={navItems} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} navItems={navItems} />
        </ActiveCategoryProvider>
      </body>
    </html>
  );
}
