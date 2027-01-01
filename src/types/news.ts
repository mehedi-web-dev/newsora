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

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; id: string; text: string }
  | { type: "blockquote"; quote: string; attribution?: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "image"; src: string; alt: string; caption: string };

export interface ArticleHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface AuthorProfile {
  slug: string;
  name: Record<Locale, string>;
  role: Record<Locale, string>;
  bio: Record<Locale, string>;
  initials: string;
  social?: {
    x?: string;
    email?: string;
  };
  isDemo: true;
}

export interface CategoryInfo {
  slug: CategorySlug | string;
  localizedSlugs?: Record<Locale, string>;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  related: CategorySlug[];
  relatedLinks?: Array<{
    key: string;
    label: string;
    href: string;
  }>;
}

export interface NewsArticle {
  id: string;
  translationKey: string;
  slug: string;
  category: CategorySlug;
  categoryLabel?: string;
  title: string;
  excerpt: string;
  content: string[];
  contentHtml?: string;
  blocks?: ArticleBlock[];
  tags: string[];
  authorSlug: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  publishedIso: string;
  updatedAt?: string;
  readTime: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  featured?: boolean;
  breaking?: boolean;
  trendingRank?: number;
}

export interface NavigationItem {
  key: string;
  label: string;
  href: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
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
    updatedLabel: string;
    byLabel: string;
    shareLabel: string;
    copyLinkLabel: string;
    copiedLabel: string;
    saveLabel: string;
    savedLabel: string;
    tocTitle: string;
    backToTop: string;
    previousArticle: string;
    nextArticle: string;
    aboutAuthor: string;
    viewAuthorProfile: string;
    tagsLabel: string;
    demoNotice: string;
    relatedHeading: string;
  };
  categoryPage: {
    articlesCountSuffix: string;
    featuredInCategory: string;
    moreInCategory: string;
    loadMore: string;
    relatedCategories: string;
    emptyTitle: string;
    emptyDescription: string;
  };
  searchPage: {
    title: string;
    subtitle: string;
    placeholder: string;
    submit: string;
    clear: string;
    resultsFor: string;
    resultsCountSuffix: string;
    promptTitle: string;
    promptDescription: string;
    emptyTitle: string;
    emptyDescription: string;
  };
  authorPage: {
    demoBadge: string;
    publishedArticlesLabel: string;
    articlesHeading: string;
    noArticles: string;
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
