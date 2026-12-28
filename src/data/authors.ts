import type { AuthorProfile } from "@/types/news";

export const authors: readonly AuthorProfile[] = [
  {
    slug: "tariq-mahmud",
    name: { en: "Tariq Mahmud", bn: "তারিক মাহমুদ" },
    role: {
      en: "Senior Infrastructure Correspondent",
      bn: "জ্যেষ্ঠ অবকাঠামো প্রতিবেদক",
    },
    bio: {
      en: "Demonstration Profile — Covers intercity rail, inland waterways, port logistics, and public transit planning across South Asia.",
      bn: "নমুনা পরিচিতি — আন্তঃনগর রেল, অভ্যন্তরীণ নৌপথ, বন্দর লজিস্টিকস ও গণপরিবহন পরিকল্পনা নিয়ে প্রতিবেদন করেন।",
    },
    initials: "TM",
    social: {
      x: "https://x.com",
      email: "tariq.mahmud@newsora.example",
    },
    isDemo: true,
  },
  {
    slug: "nusrat-jahan",
    name: { en: "Nusrat Jahan", bn: "নুসরাত জাহান" },
    role: {
      en: "Environment & Energy Desk",
      bn: "পরিবেশ ও জ্বালানি ডেস্ক",
    },
    bio: {
      en: "Demonstration Profile — Reports on coastal climate resilience, decentralized solar microgrids, and deltaic water management.",
      bn: "নমুনা পরিচিতি — উপকূলীয় জলবায়ু সহনশীলতা, সৌর মাইক্রোগ্রিড ও বদ্বীপ পানি ব্যবস্থাপনা নিয়ে কাজ করেন।",
    },
    initials: "NJ",
    social: {
      email: "nusrat.jahan@newsora.example",
    },
    isDemo: true,
  },
  {
    slug: "elena-vance",
    name: { en: "Elena Vance", bn: "এলেনা ভ্যান্স" },
    role: {
      en: "Global Trade Correspondent",
      bn: "বৈশ্বিক বাণিজ্য প্রতিবেদক",
    },
    bio: {
      en: "Demonstration Profile — Tracks international maritime accords, digital customs standards, and cross-border supply chains.",
      bn: "নমুনা পরিচিতি — আন্তর্জাতিক সমুদ্রবাণিজ্য চুক্তি, ডিজিটাল কাস্টমস মানদণ্ড ও বৈশ্বিক সরবরাহ শৃঙ্খল পর্যবেক্ষণ করেন।",
    },
    initials: "EV",
    social: {
      x: "https://x.com",
    },
    isDemo: true,
  },
  {
    slug: "rafiqul-islam",
    name: { en: "Rafiqul Islam", bn: "রফিকুল ইসলাম" },
    role: {
      en: "Parliamentary Affairs Editor",
      bn: "সংসদীয় বিষয়ক সম্পাদক",
    },
    bio: {
      en: "Demonstration Profile — Covers legislative committees, municipal governance reform, and electoral transparency.",
      bn: "নমুনা পরিচিতি — সংসদীয় কমিটি, পৌর সুশাসন সংস্কার এবং নির্বাচনী স্বচ্ছতা নিয়ে বিশ্লেষণধর্মী প্রতিবেদন লেখেন।",
    },
    initials: "RI",
    social: {
      email: "rafiqul.islam@newsora.example",
    },
    isDemo: true,
  },
  {
    slug: "samira-karim",
    name: { en: "Samira Karim", bn: "সামিরা করিম" },
    role: {
      en: "Technology Editor",
      bn: "প্রযুক্তি সম্পাদক",
    },
    bio: {
      en: "Demonstration Profile — Writes on semiconductor talent pipelines, open-source Bengali language computing, and digital public infrastructure.",
      bn: "নমুনা পরিচিতি — সেমিকন্ডাক্টর গবেষণা, ওপেন-সোর্স বাংলা কম্পিউটিং ও ডিজিটাল অবকাঠামো নিয়ে লেখেন।",
    },
    initials: "SK",
    social: {
      x: "https://x.com",
      email: "samira.karim@newsora.example",
    },
    isDemo: true,
  },
  {
    slug: "farhan-chowdhury",
    name: { en: "Farhan Chowdhury", bn: "ফারহান চৌধুরী" },
    role: {
      en: "Markets & Banking Reporter",
      bn: "বাজার ও ব্যাংকিং প্রতিবেদক",
    },
    bio: {
      en: "Demonstration Profile — Focuses on SME export financing, green corporate bonds, and sustainable industrial policy.",
      bn: "নমুনা পরিচিতি — এসএমই রপ্তানি অর্থায়ন, গ্রিন কর্পোরেট বন্ড ও টেকসই শিল্পনীতি নিয়ে প্রতিবেদন করেন।",
    },
    initials: "FC",
    isDemo: true,
  },
  {
    slug: "ashfaqur-rahman",
    name: { en: "Ashfaqur Rahman", bn: "আশফাকুর রহমান" },
    role: {
      en: "Sports Correspondent",
      bn: "ক্রীড়া প্রতিবেদক",
    },
    bio: {
      en: "Demonstration Profile — Covers Test cricket preparation, sports biomechanics, and grassroots football development.",
      bn: "নমুনা পরিচিতি — টেস্ট ক্রিকেট প্রস্তুতি, ক্রীড়া বায়োমেকানিক্স ও তৃণমূল ফুটবল উন্নয়ন নিয়ে লেখেন।",
    },
    initials: "AR",
    isDemo: true,
  },
  {
    slug: "tasfia-ahmed",
    name: { en: "Tasfia Ahmed", bn: "তাসফিয়া আহমেদ" },
    role: {
      en: "Arts & Culture Desk",
      bn: "শিল্প ও সংস্কৃতি ডেস্ক",
    },
    bio: {
      en: "Demonstration Profile — Reports on independent documentary cinema, folk music archives, and regional literary initiatives.",
      bn: "নমুনা পরিচিতি — স্বাধীন প্রামাণ্যচিত্র, লোকসংগীত সংরক্ষণ ও আঞ্চলিক সাহিত্য উদ্যোগ নিয়ে প্রতিবেদন করেন।",
    },
    initials: "TA",
    isDemo: true,
  },
  {
    slug: "raisa-kabir",
    name: { en: "Raisa Kabir", bn: "রাইসা কবির" },
    role: {
      en: "Urban Living Desk",
      bn: "নগর জীবন ডেস্ক",
    },
    bio: {
      en: "Demonstration Profile — Explores walkable urban design, neighborhood markets, and community sustainability.",
      bn: "নমুনা পরিচিতি — পথচারীবান্ধব নগর নকশা, পাড়ার বাজার ও কমিউনিটি পরিবেশবাদ নিয়ে লেখেন।",
    },
    initials: "RK",
    isDemo: true,
  },
];

export function getAuthorBySlug(slug: string): AuthorProfile | undefined {
  return authors.find((author) => author.slug === slug);
}

export function getAllAuthors(): readonly AuthorProfile[] {
  return authors;
}
