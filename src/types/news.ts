export type Locale = "bn" | "en";

export type CategorySlug =
  | "national"
  | "international"
  | "politics"
  | "business"
  | "technology"
  | "sports"
  | "entertainment"
  | "lifestyle";

export interface NewsArticle {
  id: string;
  slug: string;
  category: CategorySlug;
  title: string;
  excerpt: string;
  content: string[];
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  featured?: boolean;
  breaking?: boolean;
  trendingRank?: number;
}

export interface NavigationItem {
  key: "home" | CategorySlug;
  label: string;
  href: string;
}

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
    description: string;
    editionLabel: string;
    demoBanner: string;
  };
  utility: {
    epaper: string;
    newsletter: string;
    about: string;
    switchToLabel: string;
    switchToLocale: Locale;
    searchPlaceholder: string;
    searchLabel: string;
    openMenu: string;
    closeMenu: string;
  };
  nav: Record<"home" | CategorySlug, string>;
  breaking: {
    label: string;
  };
  sections: {
    featured: string;
    latest: string;
    national: string;
    international: string;
    politics: string;
    business: string;
    technology: string;
    sports: string;
    trending: string;
    trendingSubtitle: string;
    viewAll: string;
  };
  newsletter: {
    eyebrow: string;
    title: string;
    description: string;
    emailPlaceholder: string;
    button: string;
    disclaimer: string;
    demoFeedback: string;
  };
  article: {
    backToHome: string;
    publishedLabel: string;
    byLabel: string;
    shareLabel: string;
    saveLabel: string;
    demoNotice: string;
    relatedHeading: string;
  };
  footer: {
    sectionsTitle: string;
    aboutTitle: string;
    contactTitle: string;
    email: string;
    address: string;
    phone: string;
    privacy: string;
    terms: string;
    editorialPolicy: string;
    copyright: string;
    demoNote: string;
  };
}
