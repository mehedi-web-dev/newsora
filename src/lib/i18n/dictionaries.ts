import type { Dictionary, Locale } from "@/types/news";

const enDictionary: Dictionary = {
  brand: {
    name: "NEWSORA",
    tagline: "Independent Journalism · Bilingual Edition",
    description:
      "Newsora delivers independent, verified, and thoughtful journalism across national affairs, global markets, technology, and culture in Bengali and English.",
    editionLabel: "International & Bangladesh Edition",
    demoBanner:
      "Demonstration Edition — Sample editorial content for frontend showcase.",
  },
  utility: {
    epaper: "E-Paper",
    newsletter: "Newsletter",
    about: "Editorial Standards",
    switchToLabel: "বাংলা",
    switchToLocale: "bn",
    searchPlaceholder: "Search headlines, topics...",
    searchLabel: "Search Newsora",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
  },
  nav: {
    home: "Home",
    national: "National",
    international: "International",
    politics: "Politics",
    business: "Business",
    technology: "Technology",
    sports: "Sports",
    entertainment: "Entertainment",
    lifestyle: "Lifestyle",
  },
  breaking: {
    label: "BREAKING NEWS",
  },
  sections: {
    featured: "Top Stories",
    latest: "Latest News",
    national: "National",
    international: "International",
    politics: "Politics",
    business: "Business",
    technology: "Technology",
    sports: "Sports",
    trending: "Most Read",
    trendingSubtitle: "Top stories across Newsora today",
    viewAll: "More",
  },
  newsletter: {
    eyebrow: "Morning Briefing",
    title: "Start your day with Newsora’s essential journalism",
    description:
      "Receive a curated digest of national developments, global analysis, and technology reporting every morning.",
    emailPlaceholder: "Enter your email address",
    button: "Subscribe",
    disclaimer:
      "Visual preview only. No subscription data is transmitted or stored.",
    demoFeedback:
      "Preview mode: Newsletter subscription will be connected in a later phase.",
  },
  article: {
    backToHome: "Back to Front Page",
    publishedLabel: "Published",
    updatedLabel: "Updated",
    byLabel: "By",
    shareLabel: "Share",
    copyLinkLabel: "Copy Link",
    copiedLabel: "Link Copied",
    saveLabel: "Save",
    savedLabel: "Saved",
    tocTitle: "In This Article",
    backToTop: "Back to top",
    previousArticle: "Previous Story",
    nextArticle: "Next Story",
    aboutAuthor: "About the Reporter",
    viewAuthorProfile: "View all reports",
    tagsLabel: "Topics",
    demoNotice:
      "Demonstration Article: This sample report is fictional placeholder content created for the Newsora editorial UI foundation.",
    relatedHeading: "More in this Edition",
  },
  categoryPage: {
    articlesCountSuffix: "demonstration reports",
    featuredInCategory: "Featured Dispatch",
    moreInCategory: "Latest in Section",
    loadMore: "Load More Stories",
    relatedCategories: "Explore Related Sections",
    emptyTitle: "No reports in this section yet",
    emptyDescription:
      "There are currently no demonstration articles filed under this category.",
  },
  searchPage: {
    title: "Search Newsora",
    subtitle: "Search headlines, summaries, report text, and topic tags in English.",
    placeholder: "Search by keyword, topic, or headline...",
    submit: "Search",
    clear: "Clear",
    resultsFor: "Results for",
    resultsCountSuffix: "matching reports",
    promptTitle: "Enter a keyword to search the edition",
    promptDescription:
      "Try searching for rail, solar, semiconductor, cricket, or port.",
    emptyTitle: "No matching reports found",
    emptyDescription:
      "Try broadening your search terms or clearing filters to explore other topics.",
  },
  authorPage: {
    demoBadge: "Demonstration Profile",
    publishedArticlesLabel: "Published Reports",
    articlesHeading: "Latest Reports",
    noArticles: "No demonstration reports filed under this profile in this edition.",
  },
  footer: {
    sectionsTitle: "News Sections",
    aboutTitle: "About Newsora",
    contactTitle: "Newsroom & Contact",
    email: "editorial@newsora.example",
    address: "14 Editorial Plaza, Kawran Bazar, Dhaka 1215",
    phone: "+880 2-5550-0194 (Placeholder)",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    editorialPolicy: "Editorial Guidelines",
    copyright: "© 2026 Newsora Media. All rights reserved.",
    demoNote: "Editorial Frontend Foundation · Demonstration Content Only",
  },
};

const bnDictionary: Dictionary = {
  brand: {
    name: "NEWSORA",
    tagline: "স্বাধীন সাংবাদিকতা · দ্বিভাষিক সংস্করণ",
    description:
      "নিউসোরা বাংলা ও ইংরেজি ভাষায় জাতীয়, আন্তর্জাতিক, অর্থনীতি, প্রযুক্তি ও সংস্কৃতি বিষয়ক নির্ভরযোগ্য ও বিশ্লেষণধর্মী সংবাদ পরিবেশন করে।",
    editionLabel: "বাংলাদেশ ও আন্তর্জাতিক সংস্করণ",
    demoBanner:
      "ডেমো সংস্করণ — ফ্রন্টএন্ড প্রদর্শনের জন্য নমুনা সংবাদ।",
  },
  utility: {
    epaper: "ই-পেপার",
    newsletter: "নিউজলেটার",
    about: "সম্পাদকীয় নীতিমালা",
    switchToLabel: "English",
    switchToLocale: "en",
    searchPlaceholder: "শিরোনাম বা বিষয় খুঁজুন...",
    searchLabel: "নিউসোরা অনুসন্ধান",
    openMenu: "মেনু খুলুন",
    closeMenu: "মেনু বন্ধ করুন",
  },
  nav: {
    home: "প্রচ্ছদ",
    national: "জাতীয়",
    international: "আন্তর্জাতিক",
    politics: "রাজনীতি",
    business: "বাণিজ্য",
    technology: "প্রযুক্তি",
    sports: "খেলাধুলা",
    entertainment: "বিনোদন",
    lifestyle: "জীবনযাপন",
  },
  breaking: {
    label: "সর্বশেষ",
  },
  sections: {
    featured: "প্রধান সংবাদ",
    latest: "সর্বশেষ সংবাদ",
    national: "জাতীয়",
    international: "আন্তর্জাতিক",
    politics: "রাজনীতি",
    business: "বাণিজ্য",
    technology: "প্রযুক্তি",
    sports: "খেলাধুলা",
    trending: "সর্বাধিক পঠিত",
    trendingSubtitle: "আজকের পাঠকপ্রিয় প্রতিবেদনসমূহ",
    viewAll: "আরও দেখুন",
  },
  newsletter: {
    eyebrow: "প্রভাতী সংকলন",
    title: "দিনের শুরুতে নিউসোরার বাছাইকৃত সংবাদ পান",
    description:
      "প্রতিদিন সকালে জাতীয় ঘটনাপ্রবাহ, বিশ্ব অর্থনীতি ও প্রযুক্তির গুরুত্বপূর্ণ বিশ্লেষণ সরাসরি ইনবক্সে পড়ুন।",
    emailPlaceholder: "আপনার ইমেইল ঠিকানা লিখুন",
    button: "সাবস্ক্রাইব",
    disclaimer:
      "এটি শুধুমাত্র প্রদর্শনমূলক ইন্টারফেস; কোনো তথ্য সংরক্ষণ করা হয় না।",
    demoFeedback:
      "প্রিভিউ মোড: নিউজলেটার সাবস্ক্রিপশন পরবর্তী ধাপে যুক্ত করা হবে।",
  },
  article: {
    backToHome: "প্রচ্ছদে ফিরে যান",
    publishedLabel: "প্রকাশিত",
    updatedLabel: "হালনাগাদ",
    byLabel: "প্রতিবেদক",
    shareLabel: "শেয়ার",
    copyLinkLabel: "লিংক কপি",
    copiedLabel: "কপি হয়েছে",
    saveLabel: "সংরক্ষণ",
    savedLabel: "সংরক্ষিত",
    tocTitle: "এই প্রতিবেদনে",
    backToTop: "উপরে ফিরুন",
    previousArticle: "পূর্ববর্তী সংবাদ",
    nextArticle: "পরবর্তী সংবাদ",
    aboutAuthor: "প্রতিবেদক পরিচিতি",
    viewAuthorProfile: "সব প্রতিবেদন দেখুন",
    tagsLabel: "বিষয়",
    demoNotice:
      "নমুনা প্রতিবেদন: নিউসোরার সম্পাদকীয় ইউআই প্রদর্শনের জন্য তৈরি কাল্পনিক ডেমো সংবাদ।",
    relatedHeading: "এই সংস্করণের আরও সংবাদ",
  },
  categoryPage: {
    articlesCountSuffix: "টি নমুনা প্রতিবেদন",
    featuredInCategory: "বিভাগীয় প্রধান সংবাদ",
    moreInCategory: "এই বিভাগের অন্যান্য সংবাদ",
    loadMore: "আরও সংবাদ দেখুন",
    relatedCategories: "সংশ্লিষ্ট অন্যান্য বিভাগ",
    emptyTitle: "এই বিভাগে এখনো কোনো সংবাদ নেই",
    emptyDescription:
      "বর্তমানে এই বিভাগের অধীনে কোনো নমুনা প্রতিবেদন যুক্ত করা হয়নি।",
  },
  searchPage: {
    title: "নিউসোরা অনুসন্ধান",
    subtitle: "বাংলা সংস্করণের শিরোনাম, সারসংক্ষেপ, মূল প্রতিবেদন ও ট্যাগ খুঁজুন।",
    placeholder: "কীওয়ার্ড, বিষয় বা শিরোনাম লিখুন...",
    submit: "খুঁজুন",
    clear: "মুছুন",
    resultsFor: "অনুসন্ধানের ফলাফল:",
    resultsCountSuffix: "টি প্রতিবেদন পাওয়া গেছে",
    promptTitle: "সংবাদ খুঁজতে একটি শব্দ লিখুন",
    promptDescription:
      "যেমন: রেল, সৌর, সেমিকন্ডাক্টর, ক্রিকেট অথবা বন্দর লিখে খুঁজতে পারেন।",
    emptyTitle: "কোনো মিল পাওয়া যায়নি",
    emptyDescription:
      "অন্য কোনো শব্দ ব্যবহার করে খুঁজুন অথবা অনুসন্ধান পরিষ্কার করুন।",
  },
  authorPage: {
    demoBadge: "নমুনা পরিচিতি",
    publishedArticlesLabel: "প্রকাশিত প্রতিবেদন",
    articlesHeading: "সাম্প্রতিক প্রতিবেদনসমূহ",
    noArticles: "এই সংস্করণে এই প্রতিবেদকের কোনো নমুনা প্রতিবেদন নেই।",
  },
  footer: {
    sectionsTitle: "সংবাদ বিভাগ",
    aboutTitle: "নিউসোরা সম্পর্কে",
    contactTitle: "বার্তাকক্ষ ও যোগাযোগ",
    email: "editorial@newsora.example",
    address: "১৪ এডিটোরিয়াল প্লাজা, কারওয়ান বাজার, ঢাকা ১২১৫",
    phone: "+৮৮০ ২-৫৫৫০-০১৯৪ (নমুনা)",
    privacy: "গোপনীয়তা নীতি",
    terms: "ব্যবহারের শর্তাবলী",
    editorialPolicy: "সম্পাদকীয় নির্দেশিকা",
    copyright: "© ২০২৬ নিউসোরা মিডিয়া। সর্বস্বত্ব সংরক্ষিত।",
    demoNote: "সম্পাদকীয় ফ্রন্টএন্ড ফাউন্ডেশন · শুধুমাত্র নমুনা বিষয়বস্তু",
  },
};

const dictionaries: Record<Locale, Dictionary> = {
  en: enDictionary,
  bn: bnDictionary,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
