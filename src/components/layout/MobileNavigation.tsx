"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CloseIcon, GlobeIcon, MenuIcon, SearchIcon } from "@/components/icons";
import type { Locale, NavigationItem } from "@/types/news";

interface MobileNavigationProps {
  locale: Locale;
  navItems: NavigationItem[];
  switchToLabel: string;
  switchToLocale: Locale;
  searchLabel: string;
  searchPlaceholder: string;
  openMenuLabel: string;
  closeMenuLabel: string;
}

export function MobileNavigation({
  locale,
  navItems,
  switchToLabel,
  switchToLocale,
  searchLabel,
  searchPlaceholder,
  openMenuLabel,
  closeMenuLabel,
}: MobileNavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setSearchOpen((prev) => !prev);
            setMenuOpen(false);
          }}
          aria-expanded={searchOpen}
          aria-label={searchLabel}
          className="inline-flex h-10 w-10 items-center justify-center border border-border bg-bg text-ink transition-colors hover:border-ink hover:text-brand"
        >
          {searchOpen ? <CloseIcon className="h-4 w-4" /> : <SearchIcon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setMenuOpen((prev) => !prev);
            setSearchOpen(false);
          }}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? closeMenuLabel : openMenuLabel}
          className="inline-flex h-10 w-10 items-center justify-center border border-border bg-bg text-ink transition-colors hover:border-ink hover:text-brand lg:hidden"
        >
          {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      {searchOpen && (
        <div className="absolute inset-x-0 top-full z-40 border-b border-border bg-surface shadow-sm">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
            <form
              onSubmit={(e) => e.preventDefault()}
              role="search"
              className="flex items-center gap-2"
            >
              <label htmlFor="header-search-input" className="sr-only">
                {searchLabel}
              </label>
              <input
                id="header-search-input"
                type="search"
                placeholder={searchPlaceholder}
                className="h-10 flex-1 border border-border-strong bg-bg px-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                <SearchIcon className="h-4 w-4" />
                <span className="hidden sm:inline">{searchLabel}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="absolute inset-x-0 top-full z-40 border-b border-border-strong bg-bg shadow-md lg:hidden"
        >
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            <nav aria-label="Mobile categories">
              <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {navItems.map((item, idx) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-[44px] items-center border-b border-border px-2 text-sm font-semibold transition-colors ${
                        idx === 0 ? "text-brand" : "text-ink hover:text-brand"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span className="text-xs font-medium text-ink-muted">
                {locale === "bn" ? "ভাষা পরিবর্তন" : "Switch Edition"}
              </span>
              <Link
                href={`/${switchToLocale}`}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-border-strong px-3 text-xs font-semibold text-ink hover:border-brand hover:text-brand"
              >
                <GlobeIcon className="h-3.5 w-3.5 text-brand" />
                <span>{switchToLabel}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
