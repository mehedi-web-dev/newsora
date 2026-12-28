import type { CategoryInfo, CategorySlug } from "@/types/news";

export const categories: Record<CategorySlug, CategoryInfo> = {
  national: {
    slug: "national",
    title: { en: "National", bn: "জাতীয়" },
    description: {
      en: "In-depth reporting on public infrastructure, civic institutions, and regional development.",
      bn: "জন-অবকাঠামো, নাগরিক প্রতিষ্ঠান এবং আঞ্চলিক উন্নয়ন নিয়ে বিস্তারিত প্রতিবেদন।",
    },
    related: ["politics", "business", "lifestyle"],
  },
  international: {
    slug: "international",
    title: { en: "International", bn: "আন্তর্জাতিক" },
    description: {
      en: "Global diplomacy, maritime trade corridors, climate cooperation, and cross-border affairs.",
      bn: "বৈশ্বিক কূটনীতি, সমুদ্রবাণিজ্য করিডোর, জলবায়ু সহযোগিতা ও আন্তর্জাতিক ঘটনাপ্রবাহ।",
    },
    related: ["business", "politics", "technology"],
  },
  politics: {
    slug: "politics",
    title: { en: "Politics", bn: "রাজনীতি" },
    description: {
      en: "Parliamentary oversight, local governance, public policy, and institutional reform.",
      bn: "সংসদীয় তদারকি, স্থানীয় সরকার ব্যবস্থা, জননীতি ও প্রাতিষ্ঠানিক সংস্কার।",
    },
    related: ["national", "international", "business"],
  },
  business: {
    slug: "business",
    title: { en: "Business", bn: "বাণিজ্য" },
    description: {
      en: "Export finance, industrial sustainability, capital markets, and agribusiness innovation.",
      bn: "রপ্তানি অর্থায়ন, টেকসই শিল্প, পুঁজিবাজার ও কৃষি-বাণিজ্য উদ্ভাবন।",
    },
    related: ["national", "international", "technology"],
  },
  technology: {
    slug: "technology",
    title: { en: "Technology", bn: "প্রযুক্তি" },
    description: {
      en: "Semiconductor research, open-source language tools, and critical utility cybersecurity.",
      bn: "সেমিকন্ডাক্টর গবেষণা, ওপেন-সোর্স ভাষা প্রযুক্তি এবং গুরুত্বপূর্ণ অবকাঠামোর সাইবার নিরাপত্তা।",
    },
    related: ["business", "international", "national"],
  },
  sports: {
    slug: "sports",
    title: { en: "Sports", bn: "খেলাধুলা" },
    description: {
      en: "National cricket preparation, domestic football scouting, and athletics performance.",
      bn: "জাতীয় ক্রিকেট প্রস্তুতি, ঘরোয়া ফুটবল প্রতিভা অন্বেষণ ও অ্যাথলেটিক্স।",
    },
    related: ["national", "lifestyle", "entertainment"],
  },
  entertainment: {
    slug: "entertainment",
    title: { en: "Entertainment", bn: "বিনোদন" },
    description: {
      en: "Independent documentary cinema, acoustic heritage archives, and contemporary arts.",
      bn: "স্বাধীন প্রামাণ্যচিত্র, লোকসংগীত সংরক্ষণ ও সমসাময়িক শিল্প-সংস্কৃতি।",
    },
    related: ["lifestyle", "national", "sports"],
  },
  lifestyle: {
    slug: "lifestyle",
    title: { en: "Lifestyle", bn: "জীবনযাপন" },
    description: {
      en: "Walkable neighborhoods, urban ecology, community initiatives, and everyday living.",
      bn: "পথচারীবান্ধব নগর, পরিবেশবান্ধব উদ্যোগ ও দৈনন্দিন জীবনযাপন।",
    },
    related: ["entertainment", "national", "sports"],
  },
};

export function isValidCategory(slug: string): slug is CategorySlug {
  return slug in categories;
}

export function getCategoryInfo(slug: CategorySlug): CategoryInfo {
  return categories[slug];
}
