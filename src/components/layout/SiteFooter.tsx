import Link from "next/link";
import { getNavigationItems } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, NavigationItem } from "@/types/news";

interface SiteFooterProps {
  locale: Locale;
  navItems?: NavigationItem[];
}

export function SiteFooter({ locale, navItems }: SiteFooterProps) {
  const dict = getDictionary(locale);
  const resolvedNavItems = navItems ?? getNavigationItems(locale);
  const categoryItems = resolvedNavItems.filter((item) => item.key !== "home");

  return (
    <footer id="footer" className="border-t-4 border-brand bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href={`/${locale}`} className="inline-flex items-baseline gap-2">
              <span className="font-serif text-2xl font-bold tracking-tight text-white">
                {dict.brand.name}
              </span>
              <span className="h-2 w-2 bg-brand" aria-hidden="true" />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">
              {dict.brand.description}
            </p>
            <div className="mt-5 flex items-center gap-3 text-xs font-semibold text-neutral-300">
              <a
                href="#footer"
                aria-label="X"
                className="border border-neutral-700 px-2.5 py-1 transition-colors hover:border-white hover:text-white"
              >
                X
              </a>
              <a
                href="#footer"
                aria-label="Facebook"
                className="border border-neutral-700 px-2.5 py-1 transition-colors hover:border-white hover:text-white"
              >
                Facebook
              </a>
              <a
                href="#footer"
                aria-label="YouTube"
                className="border border-neutral-700 px-2.5 py-1 transition-colors hover:border-white hover:text-white"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h2 className="border-b border-neutral-800 pb-2 text-xs font-bold tracking-wider text-neutral-400 uppercase">
              {dict.footer.sectionsTitle}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {categoryItems.map((category) => (
                <li key={category.key}>
                  <Link
                    href={category.href}
                    className="text-neutral-300 transition-colors hover:text-white"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation & Policies */}
          <div className="lg:col-span-2">
            <h2 className="border-b border-neutral-800 pb-2 text-xs font-bold tracking-wider text-neutral-400 uppercase">
              {dict.footer.aboutTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-300">
              {resolvedNavItems.slice(0, 3).map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className="transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={`/${locale}#footer`} className="transition-colors hover:text-white">
                  {dict.footer.editorialPolicy}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}#footer`} className="transition-colors hover:text-white">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}#footer`} className="transition-colors hover:text-white">
                  {dict.footer.terms}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h2 className="border-b border-neutral-800 pb-2 text-xs font-bold tracking-wider text-neutral-400 uppercase">
              {dict.footer.contactTitle}
            </h2>
            <address className="mt-4 space-y-2.5 text-sm not-italic text-neutral-300">
              <p>{dict.footer.address}</p>
              <p>
                <a
                  href={`mailto:${dict.footer.email}`}
                  className="underline decoration-neutral-600 underline-offset-4 transition-colors hover:text-white"
                >
                  {dict.footer.email}
                </a>
              </p>
              <p className="text-neutral-400">{dict.footer.phone}</p>
            </address>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-neutral-800 pt-6 text-xs text-neutral-400 sm:flex-row sm:items-center">
          <p>{dict.footer.copyright}</p>
          <p>{dict.footer.demoNote}</p>
        </div>
      </div>
    </footer>
  );
}
