import type { CategorySlug, Locale, NewsArticle } from "@/types/news";

/**
 * DEMONSTRATION DATA NOTICE:
 * All articles, names, quotes, and figures below are fictional demonstration
 * content created strictly for the Phase 1 frontend foundation of Newsora.
 * They do not represent real news events or current affairs.
 */
export const IS_DEMONSTRATION_CONTENT = true;

const enArticles: NewsArticle[] = [
  {
    id: "en-1",
    slug: "regional-rail-corridor-modernization-plan",
    category: "national",
    title:
      "Multi-modal rail corridor blueprint sets ten-year target for faster intercity freight",
    excerpt:
      "Transport planners outlined a phased electrification and signaling upgrade connecting major river ports with northern industrial zones to cut transit bottlenecks.",
    content: [
      "Demonstration Report — Urban and regional transport planners have released a consolidated ten-year blueprint aimed at modernizing intercity rail corridors and reducing highway congestion between major commercial hubs.",
      "Under the proposed framework, priority freight lines linking riverine terminals with northern manufacturing clusters would transition to automated signaling and dual-gauge capacity in three phases.",
      "Economists reviewing the draft noted that predictable rail schedules could lower cold-chain logistics costs for agricultural producers while easing pressure on national highways.",
      "Public consultations with municipal authorities, commuter associations, and port operators are scheduled to continue over the coming quarter before final budget allocations are tabled.",
    ],
    author: "Tariq Mahmud",
    authorRole: "Senior Infrastructure Correspondent",
    publishedAt: "18 mins ago",
    readTime: "4 min read",
    image: "/images/news/lead-infrastructure.svg",
    imageAlt: "Editorial illustration of modern rail corridor and bridge infrastructure",
    imageCaption:
      "Conceptual editorial graphic representing intercity rail corridor upgrades (Demonstration Visual).",
    featured: true,
    breaking: true,
    trendingRank: 1,
  },
  {
    id: "en-2",
    slug: "coastal-microgrid-resilience-initiative",
    category: "national",
    title:
      "Coastal districts test solar-battery microgrids to keep clinics online during cyclones",
    excerpt:
      "Local energy cooperatives across four southern sub-districts have commissioned storm-hardened storage units for primary health centers.",
    content: [
      "Demonstration Report — Four coastal sub-districts have completed pilot installations of storm-hardened solar microgrids designed to keep rural clinics and cyclone shelters powered when main transmission lines are offline.",
      "Engineers involved in the project explained that elevated battery enclosures and modular inverters allow rapid reconnection within minutes of grid disruption.",
      "District health administrators reported that uninterrupted cold storage for vaccines and emergency lighting has already improved overnight preparedness.",
    ],
    author: "Nusrat Jahan",
    authorRole: "Environment & Energy Desk",
    publishedAt: "42 mins ago",
    readTime: "3 min read",
    image: "/images/news/climate-delta.svg",
    imageAlt: "Editorial illustration of coastal delta and solar energy",
    imageCaption:
      "Coastal resilience and clean microgrid deployment concept (Demonstration Visual).",
    featured: true,
    trendingRank: 3,
  },
  {
    id: "en-3",
    slug: "global-maritime-trade-standards-accord",
    category: "international",
    title:
      "Maritime nations agree on shared digital customs manifest to speed port clearances",
    excerpt:
      "Trade delegates from twenty-eight countries endorsed an interoperable shipping document standard expected to trim container dwell times.",
    content: [
      "Demonstration Report — Delegates representing twenty-eight maritime trading nations have endorsed a unified digital customs manifest protocol designed to streamline container inspection and port clearance.",
      "Shipping associations welcomed the agreement, noting that paperless pre-arrival verification can reduce port dwell times by up to a third for perishable goods.",
      "Implementation will begin on a voluntary corridor basis later this year, with technical assistance earmarked for emerging port authorities.",
    ],
    author: "Elena Vance",
    authorRole: "Global Trade Correspondent",
    publishedAt: "1 hour ago",
    readTime: "4 min read",
    image: "/images/news/global-summit.svg",
    imageAlt: "Editorial illustration of global maritime and trade network",
    imageCaption:
      "International trade delegates finalized the digital manifest framework (Demonstration Visual).",
    featured: true,
    breaking: true,
  },
  {
    id: "en-4",
    slug: "municipal-budget-transparency-portal",
    category: "politics",
    title:
      "Parliamentary committee backs open-data mandate for municipal development tenders",
    excerpt:
      "Lawmakers recommended publishing itemized civic contract milestones in machine-readable formats for public audit.",
    content: [
      "Demonstration Report — A bipartisan parliamentary oversight committee has recommended that all municipal infrastructure tenders above a statutory threshold be published in standardized open-data formats.",
      "Committee members stated that real-time milestone tracking will help local citizens and independent auditors monitor drainage, road repair, and school construction projects.",
      "The ministry of local governance is expected to submit an implementation timeline during the upcoming legislative session.",
    ],
    author: "Rafiqul Islam",
    authorRole: "Parliamentary Affairs Editor",
    publishedAt: "2 hours ago",
    readTime: "3 min read",
    image: "/images/news/politics-parliament.svg",
    imageAlt: "Editorial illustration of parliamentary columns",
    imageCaption:
      "Legislative oversight committee session on civic transparency (Demonstration Visual).",
    featured: true,
  },
  {
    id: "en-5",
    slug: "regional-semiconductor-packaging-talent-hub",
    category: "technology",
    title:
      "Universities launch joint semiconductor verification lab to train chip design graduates",
    excerpt:
      "Three engineering faculties partnered with regional foundries to offer hands-on silicon testing and EDA coursework.",
    content: [
      "Demonstration Report — A consortium of three public engineering universities has inaugurated a shared semiconductor verification and testing laboratory aimed at preparing graduates for global chip design roles.",
      "Curriculum leads said students will gain access to industry-standard electronic design automation suites and wafer-level validation workflows.",
      "Industry advisors noted that specialized verification engineers remain in high demand across Asian and European electronics supply chains.",
    ],
    author: "Samira Karim",
    authorRole: "Technology Editor",
    publishedAt: "2 hours ago",
    readTime: "4 min read",
    image: "/images/news/tech-semiconductor.svg",
    imageAlt: "Editorial illustration of a semiconductor microchip",
    imageCaption:
      "Next-generation silicon verification and engineering training initiative (Demonstration Visual).",
    featured: true,
    breaking: true,
    trendingRank: 2,
  },
  {
    id: "en-6",
    slug: "central-bank-liquidity-window-sme-exports",
    category: "business",
    title:
      "Export credit facility expands working capital access for mid-sized textile suppliers",
    excerpt:
      "Updated refinancing rules prioritize factories investing in water-recycling dye houses and certified green compliance.",
    content: [
      "Demonstration Report — Financial regulators have widened a targeted refinancing window to help small and mid-sized export manufacturers finance raw material imports at predictable rates.",
      "Under the revised guidelines, factories adopting closed-loop water treatment and rooftop solar installations will receive priority processing.",
      "Industry chambers described the move as timely support ahead of autumn sourcing orders from European retail buyers.",
    ],
    author: "Farhan Chowdhury",
    authorRole: "Markets & Banking Reporter",
    publishedAt: "3 hours ago",
    readTime: "3 min read",
    image: "/images/news/business-markets.svg",
    imageAlt: "Editorial illustration of financial market growth bars",
    imageCaption:
      "Export financing and sustainable manufacturing benchmarks (Demonstration Visual).",
    trendingRank: 4,
  },
  {
    id: "en-7",
    slug: "test-cricket-pace-academy-high-performance-camp",
    category: "sports",
    title:
      "National pace bowling camp introduces biomechanics tracking ahead of away Test series",
    excerpt:
      "Coaches are combining workload telemetry with red-ball seam drills on newly laid clay-enriched practice strips.",
    content: [
      "Demonstration Report — The national cricket board’s high-performance unit has rolled out wearable workload telemetry for its fast-bowling squad ahead of a demanding overseas Test calendar.",
      "Bowling coaches emphasized that balancing red-ball match intensity with recovery metrics has already reduced soft-tissue strains during domestic four-day fixtures.",
      "Two uncapped seamers from the regional academy have been invited to join the senior training block later this month.",
    ],
    author: "Ashfaqur Rahman",
    authorRole: "Sports Correspondent",
    publishedAt: "3 hours ago",
    readTime: "3 min read",
    image: "/images/news/sports-stadium.svg",
    imageAlt: "Editorial illustration of a cricket stadium pitch",
    imageCaption:
      "High-performance red-ball preparation camp (Demonstration Visual).",
    trendingRank: 5,
  },
  {
    id: "en-8",
    slug: "river-ferry-night-navigation-beacons",
    category: "national",
    title:
      "Inland waterways authority upgrades fog-penetrating beacons along southern river routes",
    excerpt:
      "New radar reflectors and automated weather buoys aim to keep winter ferry crossings safe without prolonged night closures.",
    content: [
      "Demonstration Report — Maritime safety teams have installed automated radar reflectors and visibility sensors across twelve high-traffic river junctions to assist winter ferry navigation.",
      "Vessel masters testing the corridor reported clearer channel alignment during early morning mist.",
    ],
    author: "Mehnaz Akter",
    authorRole: "National Desk",
    publishedAt: "4 hours ago",
    readTime: "2 min read",
    image: "/images/news/national-grid.svg",
    imageAlt: "Editorial illustration of national infrastructure",
    imageCaption:
      "Inland waterway navigation safety upgrades (Demonstration Visual).",
  },
  {
    id: "en-9",
    slug: "urban-public-library-network-expansion",
    category: "national",
    title:
      "District library network adds late-evening reading rooms and digital archive terminals",
    excerpt:
      "Twelve regional libraries will extend study hours and offer free access to digitized historical newspapers.",
    content: [
      "Demonstration Report — Public libraries across twelve district headquarters are opening extended evening reading rooms equipped with high-speed digital archive terminals for students and researchers.",
    ],
    author: "Kazi Tanvir",
    authorRole: "Civic Affairs Reporter",
    publishedAt: "5 hours ago",
    readTime: "2 min read",
    image: "/images/news/culture-literature.svg",
    imageAlt: "Editorial illustration of library volumes",
    imageCaption: "Regional library modernization program (Demonstration Visual).",
  },
  {
    id: "en-10",
    slug: "european-grid-interconnector-investment-pledge",
    category: "international",
    title:
      "Northern European energy ministers back offshore wind interconnector links",
    excerpt:
      "Cross-border transmission cables are slated to balance peak renewable generation across coastal grids by 2031.",
    content: [
      "Demonstration Report — Energy ministers from six northern European states signed a joint planning memorandum to accelerate high-voltage subsea interconnectors linking offshore wind arrays.",
    ],
    author: "Lukas Meyer",
    authorRole: "Europe Desk",
    publishedAt: "5 hours ago",
    readTime: "3 min read",
    image: "/images/news/global-summit.svg",
    imageAlt: "Editorial illustration of international energy cooperation",
    imageCaption: "Cross-border grid planning summit (Demonstration Visual).",
  },
  {
    id: "en-11",
    slug: "southeast-asia-disaster-response-satellite-sharing",
    category: "international",
    title:
      "Regional space agencies expand flood-mapping satellite data sharing for monsoon season",
    excerpt:
      "Near-real-time radar imagery will be routed directly to municipal emergency operations centers.",
    content: [
      "Demonstration Report — Participating space agencies have agreed to waive turnaround delays on synthetic aperture radar imagery during severe monsoon flooding events.",
    ],
    author: "Priya Nair",
    authorRole: "Asia-Pacific Correspondent",
    publishedAt: "6 hours ago",
    readTime: "3 min read",
    image: "/images/news/climate-delta.svg",
    imageAlt: "Editorial illustration of monsoon delta monitoring",
    imageCaption: "Satellite flood-mapping coordination (Demonstration Visual).",
  },
  {
    id: "en-12",
    slug: "electoral-roll-digital-verification-briefing",
    category: "politics",
    title:
      "Election commission outlines independent audit steps for updated voter registry",
    excerpt:
      "Civil society observers and party representatives reviewed field-level verification protocols ahead of local polls.",
    content: [
      "Demonstration Report — Technical briefings this week focused on transparent duplicate-removal checks and accessible polling station lists for first-time voters.",
    ],
    author: "Rafiqul Islam",
    authorRole: "Parliamentary Affairs Editor",
    publishedAt: "6 hours ago",
    readTime: "3 min read",
    image: "/images/news/politics-parliament.svg",
    imageAlt: "Editorial illustration of civic governance",
    imageCaption: "Voter registry audit briefing (Demonstration Visual).",
  },
  {
    id: "en-13",
    slug: "local-government-fiscal-devolution-debate",
    category: "politics",
    title:
      "Policy forum debates greater revenue autonomy for metropolitan city corporations",
    excerpt:
      "Urban economists argued that predictable block grants improve multi-year waste and transit planning.",
    content: [
      "Demonstration Report — Mayors and fiscal researchers met to examine how predictable multi-year municipal transfers can reduce delays in urban transit maintenance.",
    ],
    author: "Anika Tabassum",
    authorRole: "Political Correspondent",
    publishedAt: "7 hours ago",
    readTime: "4 min read",
    image: "/images/news/urban-lifestyle.svg",
    imageAlt: "Editorial illustration of city skyline",
    imageCaption: "Metropolitan governance policy forum (Demonstration Visual).",
  },
  {
    id: "en-14",
    slug: "agro-processing-cold-storage-bond-issuance",
    category: "business",
    title:
      "Agribusinesses tap green corporate bonds to build solar-cooled produce hubs",
    excerpt:
      "Institutional investors oversubscribed the initial tranche aimed at cutting post-harvest vegetable losses.",
    content: [
      "Demonstration Report — Domestic institutional funds backed a new green bond issuance dedicated to modular cold-storage facilities in major vegetable-producing districts.",
    ],
    author: "Farhan Chowdhury",
    authorRole: "Markets & Banking Reporter",
    publishedAt: "7 hours ago",
    readTime: "3 min read",
    image: "/images/news/business-markets.svg",
    imageAlt: "Editorial illustration of market indicators",
    imageCaption: "Green bond financing for cold-chain hubs (Demonstration Visual).",
  },
  {
    id: "en-15",
    slug: "tech-open-source-bengali-ocr-benchmark",
    category: "technology",
    title:
      "Researchers release open Bengali historical print benchmark for document digitization",
    excerpt:
      "The dataset covers nineteenth- and twentieth-century periodicals to help libraries preserve fragile archives.",
    content: [
      "Demonstration Report — Computational linguists have published an open-license optical character recognition benchmark trained on diverse historical Bengali typefaces and archival newsprint.",
    ],
    author: "Samira Karim",
    authorRole: "Technology Editor",
    publishedAt: "8 hours ago",
    readTime: "3 min read",
    image: "/images/news/tech-semiconductor.svg",
    imageAlt: "Editorial illustration of computing technology",
    imageCaption: "Open-source archival OCR initiative (Demonstration Visual).",
  },
  {
    id: "en-16",
    slug: "ai-cybersecurity-critical-utilities-playbook",
    category: "technology",
    title:
      "National CERT publishes zero-trust playbook for power and water utilities",
    excerpt:
      "The guidance prioritizes air-gapped telemetry backups and rapid incident drills for regional operators.",
    content: [
      "Demonstration Report — Cybersecurity specialists issued updated operational technology defense checklists tailored to regional electricity substations and municipal water treatment plants.",
    ],
    author: "Zayed Hossain",
    authorRole: "Cybersecurity Reporter",
    publishedAt: "9 hours ago",
    readTime: "4 min read",
    image: "/images/news/tech-semiconductor.svg",
    imageAlt: "Editorial illustration of digital security architecture",
    imageCaption: "Critical infrastructure resilience playbook (Demonstration Visual).",
  },
  {
    id: "en-17",
    slug: "womens-football-league-grassroots-scouting",
    category: "sports",
    title:
      "Women’s domestic football league expands regional scouting to forty-eight districts",
    excerpt:
      "Under-17 talent festivals will feed directly into club academies with certified coaching support.",
    content: [
      "Demonstration Report — Football federation officials announced a nationwide under-17 scouting calendar designed to widen the talent pipeline for the top-tier women’s league.",
    ],
    author: "Ashfaqur Rahman",
    authorRole: "Sports Correspondent",
    publishedAt: "9 hours ago",
    readTime: "3 min read",
    image: "/images/news/sports-stadium.svg",
    imageAlt: "Editorial illustration of stadium pitch",
    imageCaption: "Grassroots women’s football expansion (Demonstration Visual).",
  },
  {
    id: "en-18",
    slug: "asian-athletics-relay-qualification-trials",
    category: "sports",
    title:
      "Sprinters clock season-best relay splits at national athletics invitationals",
    excerpt:
      "Baton-exchange drills under floodlights highlighted steady gains ahead of the continental meet.",
    content: [
      "Demonstration Report — National track coaches praised cleaner baton transitions during the evening invitational meet at the central athletics complex.",
    ],
    author: "Nadia Sultana",
    authorRole: "Athletics Reporter",
    publishedAt: "10 hours ago",
    readTime: "2 min read",
    image: "/images/news/sports-stadium.svg",
    imageAlt: "Editorial illustration of athletics arena",
    imageCaption: "National relay qualification trials (Demonstration Visual).",
  },
  {
    id: "en-19",
    slug: "dhaka-independent-documentary-showcase",
    category: "entertainment",
    title:
      "Independent documentary showcase highlights young filmmakers from riverine towns",
    excerpt:
      "Twelve non-fiction shorts exploring music, craft, and changing waterways will screen across community halls.",
    content: [
      "Demonstration Report — Curators of the annual independent documentary showcase have selected twelve debut films for a traveling screening series across university campuses and community auditoriums.",
    ],
    author: "Tasfia Ahmed",
    authorRole: "Arts & Culture Desk",
    publishedAt: "11 hours ago",
    readTime: "3 min read",
    image: "/images/news/culture-literature.svg",
    imageAlt: "Editorial illustration of arts and cinema",
    imageCaption: "Independent documentary showcase (Demonstration Visual).",
  },
  {
    id: "en-20",
    slug: "walkable-neighborhood-markets-urban-design",
    category: "lifestyle",
    title:
      "Architects reimagine shaded pedestrian lanes for historic neighborhood markets",
    excerpt:
      "Low-cost tree canopies and permeable paving aim to cool busy afternoon shopping streets.",
    content: [
      "Demonstration Report — Urban designers are partnering with merchant associations to test shaded pedestrian corridors and permeable brickwork in older commercial neighborhoods.",
    ],
    author: "Raisa Kabir",
    authorRole: "Urban Living Desk",
    publishedAt: "12 hours ago",
    readTime: "3 min read",
    image: "/images/news/urban-lifestyle.svg",
    imageAlt: "Editorial illustration of urban architecture",
    imageCaption: "Pedestrian-friendly market redesign (Demonstration Visual).",
  },
  {
    id: "en-21",
    slug: "regional-folk-instrument-archive-recording",
    category: "entertainment",
    title:
      "Acoustic archive records disappearing riverine folk instruments across six districts",
    excerpt:
      "Sound engineers and ethnomusicologists are preserving lossless performances for public university listening rooms.",
    content: [
      "Demonstration Report — Field recordists have documented forty-two traditional string and percussion performances in an open-access digital sound collection.",
    ],
    author: "Tasfia Ahmed",
    authorRole: "Arts & Culture Desk",
    publishedAt: "13 hours ago",
    readTime: "3 min read",
    image: "/images/news/culture-literature.svg",
    imageAlt: "Editorial illustration of cultural heritage",
    imageCaption: "Acoustic folk heritage preservation project (Demonstration Visual).",
  },
  {
    id: "en-22",
    slug: "community-rooftop-composting-neighborhood-guide",
    category: "lifestyle",
    title:
      "Apartment cooperatives adopt modular rooftop composting to supply terrace gardens",
    excerpt:
      "Simple aerated bins are cutting household kitchen waste while enriching urban soil beds.",
    content: [
      "Demonstration Report — Neighborhood housing associations are sharing low-odor composting blueprints tailored for compact residential rooftops.",
    ],
    author: "Raisa Kabir",
    authorRole: "Urban Living Desk",
    publishedAt: "14 hours ago",
    readTime: "2 min read",
    image: "/images/news/climate-delta.svg",
    imageAlt: "Editorial illustration of sustainable urban greenery",
    imageCaption: "Community rooftop composting initiative (Demonstration Visual).",
  },
];

const bnArticles: NewsArticle[] = [
  {
    id: "bn-1",
    slug: "regional-rail-corridor-modernization-plan",
    category: "national",
    title:
      "আন্তঃনগর পণ্য পরিবহন বাড়াতে দশ বছরমেয়াদি সমন্বিত রেল করিডোর পরিকল্পনা প্রকাশ",
    excerpt:
      "প্রধান নদীবন্দর ও উত্তরাঞ্চলীয় শিল্পাঞ্চলকে যুক্ত করতে স্বয়ংক্রিয় সিগন্যালিং ও ডুয়াল-গেজ উন্নয়নের তিন ধাপের রূপরেখা দিয়েছেন পরিবহন পরিকল্পনাবিদরা।",
    content: [
      "নমুনা প্রতিবেদন — প্রধান বাণিজ্যিক কেন্দ্রগুলোর মধ্যে মহাসড়কের চাপ কমাতে এবং আন্তঃনগর রেল যোগাযোগ আধুনিক করতে দশ বছরমেয়াদি একটি সমন্বিত পরিকল্পনা প্রকাশ করা হয়েছে।",
      "প্রস্তাবিত কাঠামো অনুযায়ী, নদীবন্দর টার্মিনাল ও উত্তরের উৎপাদন কেন্দ্রগুলোর সংযোগকারী গুরুত্বপূর্ণ রুটে তিন ধাপে স্বয়ংক্রিয় সিগন্যালিং ও ডুয়াল-গেজ সক্ষমতা বাড়ানো হবে।",
      "অর্থনীতিবিদদের মতে, নির্ধারিত সময়ে রেল পরিবহন নিশ্চিত করা গেলে কৃষিপণ্য ও কোল্ড-চেইন পরিবহন ব্যয় উল্লেখযোগ্যভাবে কমবে।",
      "চূড়ান্ত বাজেট বরাদ্দের আগে আগামী প্রান্তিকে পৌর কর্তৃপক্ষ, যাত্রী কল্যাণ সংগঠন এবং বন্দর পরিচালনাকারীদের সঙ্গে মতবিনিময় চলবে।",
    ],
    author: "তারিক মাহমুদ",
    authorRole: "জ্যেষ্ঠ অবকাঠামো প্রতিবেদক",
    publishedAt: "১৮ মিনিট আগে",
    readTime: "৪ মিনিট পাঠ",
    image: "/images/news/lead-infrastructure.svg",
    imageAlt: "আধুনিক রেল করিডোর ও সেতু অবকাঠামোর সম্পাদকীয় চিত্র",
    imageCaption:
      "আন্তঃনগর রেল করিডোর আধুনিকায়ন পরিকল্পনার প্রতীকী চিত্র (নমুনা ভিজ্যুয়াল)।",
    featured: true,
    breaking: true,
    trendingRank: 1,
  },
  {
    id: "bn-2",
    slug: "coastal-microgrid-resilience-initiative",
    category: "national",
    title:
      "ঘূর্ণিঝড়ের সময় স্বাস্থ্যকেন্দ্র সচল রাখতে উপকূলে সৌর-ব্যাটারি মাইক্রোগ্রিড পরীক্ষা",
    excerpt:
      "দক্ষিণাঞ্চলের চারটি উপজেলার স্থানীয় জ্বালানি সমবায় প্রাথমিক চিকিৎসাকেন্দ্রের জন্য দুর্যোগ-সহনশীল বিদ্যুৎ সংরক্ষণ ইউনিট চালু করেছে।",
    content: [
      "নমুনা প্রতিবেদন — মূল গ্রিড বিচ্ছিন্ন থাকলেও গ্রামীণ স্বাস্থ্যকেন্দ্র ও আশ্রয়কেন্দ্রে বিদ্যুৎ সরবরাহ সচল রাখতে উপকূলের চারটি উপজেলায় সৌর মাইক্রোগ্রিডের পাইলট প্রকল্প সম্পন্ন হয়েছে।",
      "প্রকৌশলীরা জানান, উঁচু প্ল্যাটফর্মে স্থাপিত ব্যাটারি ও মডুলার ইনভার্টারের কারণে ঝড়ের পরও কয়েক মিনিটের মধ্যে সংযোগ পুনঃস্থাপন করা সম্ভব হয়।",
      "জেলা স্বাস্থ্য কর্মকর্তারা জানিয়েছেন, টিকা সংরক্ষণের কোল্ড-স্টোরেজ ও জরুরি আলোর ব্যবস্থা নিরবচ্ছিন্ন থাকায় দুর্যোগ প্রস্তুতি আরও জোরদার হয়েছে।",
    ],
    author: "নুসরাত জাহান",
    authorRole: "পরিবেশ ও জ্বালানি ডেস্ক",
    publishedAt: "৪২ মিনিট আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/climate-delta.svg",
    imageAlt: "উপকূলীয় বদ্বীপ ও সৌর শক্তির সম্পাদকীয় চিত্র",
    imageCaption:
      "উপকূলীয় সহনশীলতা ও সৌর মাইক্রোগ্রিড উদ্যোগ (নমুনা ভিজ্যুয়াল)।",
    featured: true,
    trendingRank: 3,
  },
  {
    id: "bn-3",
    slug: "global-maritime-trade-standards-accord",
    category: "international",
    title:
      "বন্দর খালাস দ্রুত করতে অভিন্ন ডিজিটাল কাস্টমস ম্যানিফেস্টে সম্মত সমুদ্রবাণিজ্য দেশগুলো",
    excerpt:
      "আটাশটি দেশের বাণিজ্য প্রতিনিধিরা আন্তঃচালনাযোগ্য শিপিং নথি মানদণ্ড অনুমোদন করেছেন, যা কনটেইনার জট কমাবে বলে আশা করা হচ্ছে।",
    content: [
      "নমুনা প্রতিবেদন — কনটেইনার পরীক্ষা ও বন্দর খালাস প্রক্রিয়া সহজ করতে আটাশটি সমুদ্রবাণিজ্য দেশের প্রতিনিধিরা একটি অভিন্ন ডিজিটাল কাস্টমস ম্যানিফেস্ট প্রোটোকলে সম্মতি জানিয়েছেন।",
      "শিপিং অ্যাসোসিয়েশনগুলো এই চুক্তিকে স্বাগত জানিয়ে বলেছে, কাগজবিহীন আগাম যাচাইয়ের ফলে পচনশীল পণ্যের খালাস সময় প্রায় এক-তৃতীয়াংশ কমতে পারে।",
    ],
    author: "এলেনা ভ্যান্স",
    authorRole: "বৈশ্বিক বাণিজ্য প্রতিবেদক",
    publishedAt: "১ ঘণ্টা আগে",
    readTime: "৪ মিনিট পাঠ",
    image: "/images/news/global-summit.svg",
    imageAlt: "আন্তর্জাতিক সমুদ্রবাণিজ্য নেটওয়ার্কের সম্পাদকীয় চিত্র",
    imageCaption:
      "ডিজিটাল ম্যানিফেস্ট কাঠামো নিয়ে আন্তর্জাতিক বাণিজ্য সংলাপ (নমুনা ভিজ্যুয়াল)।",
    featured: true,
    breaking: true,
  },
  {
    id: "bn-4",
    slug: "municipal-budget-transparency-portal",
    category: "politics",
    title:
      "পৌর উন্নয়ন দরপত্রে উন্মুক্ত তথ্য নীতিমালা চালুর সুপারিশ সংসদীয় কমিটির",
    excerpt:
      "জনসাধারণের নিরীক্ষার জন্য নাগরিক অবকাঠামো চুক্তির অগ্রগতি মেশিন-রিডেবল ফরম্যাটে প্রকাশের আহ্বান জানিয়েছেন আইনপ্রণেতারা।",
    content: [
      "নমুনা প্রতিবেদন — নির্ধারিত সীমার ওপরের সব পৌর অবকাঠামো দরপত্র মানসম্মত ওপেন-ডেটা ফরম্যাটে প্রকাশের সুপারিশ করেছে একটি সংসদীয় তদারকি কমিটি।",
      "কমিটির সদস্যরা বলেন, তাৎক্ষণিক অগ্রগতি প্রকাশের মাধ্যমে নাগরিক ও স্বাধীন নিরীক্ষকরা ড্রেনেজ, সড়ক ও বিদ্যালয় নির্মাণকাজ পর্যবেক্ষণ করতে পারবেন।",
    ],
    author: "রফিকুল ইসলাম",
    authorRole: "সংসদীয় বিষয়ক সম্পাদক",
    publishedAt: "২ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/politics-parliament.svg",
    imageAlt: "সংসদীয় স্তম্ভের সম্পাদকীয় চিত্র",
    imageCaption:
      "নাগরিক স্বচ্ছতা বিষয়ক সংসদীয় কমিটির বৈঠক (নমুনা ভিজ্যুয়াল)।",
    featured: true,
  },
  {
    id: "bn-5",
    slug: "regional-semiconductor-packaging-talent-hub",
    category: "technology",
    title:
      "চিপ ডিজাইন দক্ষতা বাড়াতে বিশ্ববিদ্যালয়গুলোর যৌথ সেমিকন্ডাক্টর ভেরিফিকেশন ল্যাব চালু",
    excerpt:
      "সিলিকন টেস্টিং ও ইডিএ প্রশিক্ষণের সুযোগ দিতে আঞ্চলিক ফাউন্ড্রিগুলোর সঙ্গে যুক্ত হয়েছে তিনটি প্রকৌশল অনুষদ।",
    content: [
      "নমুনা প্রতিবেদন — বৈশ্বিক চিপ ডিজাইন খাতের জন্য দক্ষ স্নাতক গড়ে তুলতে তিনটি সরকারি প্রকৌশল বিশ্ববিদ্যালয় যৌথভাবে একটি সেমিকন্ডাক্টর ভেরিফিকেশন ও টেস্টিং ল্যাবরেটরি উদ্বোধন করেছে।",
      "পাঠ্যক্রম পরিচালনাকারীরা জানান, শিক্ষার্থীরা এখানে শিল্পমানের ইলেকট্রনিক ডিজাইন অটোমেশন সফটওয়্যার ও ওয়েফার-স্তরের যাচাইকরণ প্রক্রিয়ায় হাতে-কলমে কাজ করার সুযোগ পাবেন।",
    ],
    author: "সামিরা করিম",
    authorRole: "প্রযুক্তি সম্পাদক",
    publishedAt: "২ ঘণ্টা আগে",
    readTime: "৪ মিনিট পাঠ",
    image: "/images/news/tech-semiconductor.svg",
    imageAlt: "সেমিকন্ডাক্টর মাইক্রোচিপের সম্পাদকীয় চিত্র",
    imageCaption:
      "পরবর্তী প্রজন্মের সিলিকন ভেরিফিকেশন প্রশিক্ষণ উদ্যোগ (নমুনা ভিজ্যুয়াল)।",
    featured: true,
    breaking: true,
    trendingRank: 2,
  },
  {
    id: "bn-6",
    slug: "central-bank-liquidity-window-sme-exports",
    category: "business",
    title:
      "মাঝারি বস্ত্র সরবরাহকারীদের চলতি মূলধন বাড়াতে রপ্তানি ঋণ সুবিধা সম্প্রসারণ",
    excerpt:
      "সংশোধিত পুনঃঅর্থায়ন নীতিমালায় পানি পুনর্ব্যবহারযোগ্য ডাইং ও সবুজ সনদপ্রাপ্ত কারখানাকে অগ্রাধিকার দেওয়া হয়েছে।",
    content: [
      "নমুনা প্রতিবেদন — ক্ষুদ্র ও মাঝারি রপ্তানিমুখী শিল্পপ্রতিষ্ঠানগুলোকে সাশ্রয়ী হারে কাঁচামাল আমদানিতে সহায়তা করতে একটি বিশেষ পুনঃঅর্থায়ন তহবিলের পরিসর বাড়ানো হয়েছে।",
      "নতুন নির্দেশনা অনুযায়ী, ক্লোজড-লুপ পানি শোধনাগার ও ছাদে সৌরবিদ্যুৎ স্থাপনকারী কারখানাগুলো দ্রুত ঋণ প্রক্রিয়াকরণের সুবিধা পাবে।",
    ],
    author: "ফারহান চৌধুরী",
    authorRole: "বাজার ও ব্যাংকিং প্রতিবেদক",
    publishedAt: "৩ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/business-markets.svg",
    imageAlt: "অর্থনৈতিক সূচক ও বাজারের সম্পাদকীয় চিত্র",
    imageCaption:
      "রপ্তানি অর্থায়ন ও টেকসই উৎপাদন মানদণ্ড (নমুনা ভিজ্যুয়াল)।",
    trendingRank: 4,
  },
  {
    id: "bn-7",
    slug: "test-cricket-pace-academy-high-performance-camp",
    category: "sports",
    title:
      "বিদেশের মাঠে টেস্ট সিরিজের আগে পেস বোলিং ক্যাম্পে বায়োমেকানিক্স বিশ্লেষণ",
    excerpt:
      "নতুন প্রস্তুতকৃত কাদামাটি-সমৃদ্ধ অনুশীলন উইকেটে লাল বলের সিম বোলিংয়ের পাশাপাশি ওয়ার্কলোড টেলিমেট্রি ব্যবহার করছেন কোচরা।",
    content: [
      "নমুনা প্রতিবেদন — আসন্ন ব্যস্ত টেস্ট মৌসুমকে সামনে রেখে জাতীয় ক্রিকেট বোর্ডের হাই-পারফরম্যান্স ইউনিট ফাস্ট বোলারদের জন্য পরিধানযোগ্য ওয়ার্কলোড টেলিমেট্রি চালু করেছে।",
      "বোলিং কোচরা জানান, লাল বলের ম্যাচের চাপ ও বিশ্রামের ভারসাম্য রক্ষা করায় ঘরোয়া চার দিনের ম্যাচে চোটের ঝুঁকি অনেকটা কমেছে।",
    ],
    author: "আশফাকুর রহমান",
    authorRole: "ক্রীড়া প্রতিবেদক",
    publishedAt: "৩ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/sports-stadium.svg",
    imageAlt: "ক্রিকেট স্টেডিয়াম ও পিচের সম্পাদকীয় চিত্র",
    imageCaption:
      "লাল বলের উচ্চতর অনুশীলন ক্যাম্প (নমুনা ভিজ্যুয়াল)।",
    trendingRank: 5,
  },
  {
    id: "bn-8",
    slug: "river-ferry-night-navigation-beacons",
    category: "national",
    title:
      "দক্ষিণাঞ্চলীয় নৌপথে কুয়াশাভেদী বীকন ও রাডার প্রতিফলক স্থাপন",
    excerpt:
      "স্বয়ংক্রিয় আবহাওয়া বয়া ও নতুন নির্দেশক বাতির মাধ্যমে শীতকালীন ফেরি চলাচল নিরাপদ রাখার উদ্যোগ নেওয়া হয়েছে।",
    content: [
      "নমুনা প্রতিবেদন — শীতকালীন কুয়াশায় ফেরি চলাচল নিরাপদ রাখতে বারোটি ব্যস্ত নৌ-মোড়ে স্বয়ংক্রিয় রাডার প্রতিফলক ও দৃশ্যমানতা সেন্সর স্থাপন করা হয়েছে।",
    ],
    author: "মেহনাজ আক্তার",
    authorRole: "জাতীয় ডেস্ক",
    publishedAt: "৪ ঘণ্টা আগে",
    readTime: "২ মিনিট পাঠ",
    image: "/images/news/national-grid.svg",
    imageAlt: "জাতীয় নৌপথ অবকাঠামোর সম্পাদকীয় চিত্র",
    imageCaption: "নৌপথ নিরাপত্তা আধুনিকায়ন (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-9",
    slug: "urban-public-library-network-expansion",
    category: "national",
    title:
      "জেলা গণগ্রন্থাগারে সন্ধ্যাকালীন পাঠকক্ষ ও ডিজিটাল আর্কাইভ টার্মিনাল সংযোজন",
    excerpt:
      "বারোটি আঞ্চলিক গ্রন্থাগারে অধ্যয়নের সময় বাড়ানো হচ্ছে এবং পুরোনো সংবাদপত্রের ডিজিটাল সংগ্রহ বিনামূল্যে পড়া যাবে।",
    content: [
      "নমুনা প্রতিবেদন — শিক্ষার্থী ও গবেষকদের সুবিধার্থে বারোটি জেলা সদরের গণগ্রন্থাগারে উচ্চগতির ডিজিটাল আর্কাইভ টার্মিনালসহ সন্ধ্যাকালীন পাঠকক্ষ চালু করা হচ্ছে।",
    ],
    author: "কাজী তানভীর",
    authorRole: "নাগরিক বিষয়ক প্রতিবেদক",
    publishedAt: "৫ ঘণ্টা আগে",
    readTime: "২ মিনিট পাঠ",
    image: "/images/news/culture-literature.svg",
    imageAlt: "গ্রন্থাগার ও বইয়ের সম্পাদকীয় চিত্র",
    imageCaption: "আঞ্চলিক গ্রন্থাগার আধুনিকায়ন কর্মসূচি (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-10",
    slug: "european-grid-interconnector-investment-pledge",
    category: "international",
    title:
      "অফশোর বায়ুবিদ্যুৎ সংযোগ বাড়াতে উত্তর ইউরোপীয় জ্বালানি মন্ত্রীদের চুক্তি",
    excerpt:
      "২০৩১ সালের মধ্যে উপকূলীয় গ্রিডে নবায়নযোগ্য শক্তির ভারসাম্য রক্ষায় আন্তঃদেশীয় কেবল স্থাপন করা হবে।",
    content: [
      "নমুনা প্রতিবেদন — সমুদ্রতলদেশীয় উচ্চ-ভোল্টেজ ইন্টারকানেক্টর নির্মাণের গতি বাড়াতে উত্তর ইউরোপের ছয়টি দেশের জ্বালানি মন্ত্রীরা একটি যৌথ পরিকল্পনা স্মারকে স্বাক্ষর করেছেন।",
    ],
    author: "লুকাস মেয়ার",
    authorRole: "ইউরোপ ডেস্ক",
    publishedAt: "৫ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/global-summit.svg",
    imageAlt: "আন্তর্জাতিক জ্বালানি সহযোগিতার সম্পাদকীয় চিত্র",
    imageCaption: "আন্তঃসীমান্ত গ্রিড পরিকল্পনা সম্মেলন (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-11",
    slug: "southeast-asia-disaster-response-satellite-sharing",
    category: "international",
    title:
      "বর্ষা মৌসুমে বন্যা মানচিত্র তৈরিতে স্যাটেলাইট তথ্য বিনিময় বাড়াচ্ছে আঞ্চলিক সংস্থাগুলো",
    excerpt:
      "তাৎক্ষণিক রাডার চিত্র সরাসরি পৌর জরুরি নিয়ন্ত্রণ কক্ষে পাঠানোর ব্যবস্থা নেওয়া হয়েছে।",
    content: [
      "নমুনা প্রতিবেদন — বর্ষাকালীন ভারী বন্যার সময় সিন্থেটিক অ্যাপারচার রাডার চিত্র দ্রুত সরবরাহের ক্ষেত্রে বিলম্ব কমাতে সম্মত হয়েছে অংশগ্রহণকারী মহাকাশ সংস্থাগুলো।",
    ],
    author: "প্রিয়া নায়ার",
    authorRole: "এশিয়া-প্যাসিফিক প্রতিবেদক",
    publishedAt: "৬ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/climate-delta.svg",
    imageAlt: "বর্ষাকালীন বদ্বীপ পর্যবেক্ষণের সম্পাদকীয় চিত্র",
    imageCaption: "স্যাটেলাইট বন্যা-মানচিত্র সমন্বয় (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-12",
    slug: "electoral-roll-digital-verification-briefing",
    category: "politics",
    title:
      "হালনাগাদ ভোটার তালিকা যাচাইয়ে স্বাধীন নিরীক্ষা প্রক্রিয়া তুলে ধরল নির্বাচন কমিশন",
    excerpt:
      "স্থানীয় নির্বাচনের আগে মাঠপর্যায়ের যাচাই নীতিমালা পর্যালোচনা করেছেন নাগরিক পর্যবেক্ষক ও দলীয় প্রতিনিধিরা।",
    content: [
      "নমুনা প্রতিবেদন — নতুন ভোটারদের জন্য সহজলভ্য কেন্দ্র তালিকা এবং দ্বৈত নাম বাদ দেওয়ার স্বচ্ছ পদ্ধতি নিয়ে এই সপ্তাহে কারিগরি ব্রিফিং অনুষ্ঠিত হয়েছে।",
    ],
    author: "রফিকুল ইসলাম",
    authorRole: "সংসদীয় বিষয়ক সম্পাদক",
    publishedAt: "৬ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/politics-parliament.svg",
    imageAlt: "নাগরিক শাসনব্যবস্থার সম্পাদকীয় চিত্র",
    imageCaption: "ভোটার তালিকা নিরীক্ষা ব্রিফিং (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-13",
    slug: "local-government-fiscal-devolution-debate",
    category: "politics",
    title:
      "সিটি করপোরেশনগুলোর রাজস্ব স্বায়ত্তশাসন নিয়ে নীতি সংলাপে আলোচনা",
    excerpt:
      "নগর অর্থনীতিবিদরা বলছেন, পূর্বানুমেয় থোক বরাদ্দ বহুবার্ষিক বর্জ্য ও গণপরিবহন পরিকল্পনায় গতি আনে।",
    content: [
      "নমুনা প্রতিবেদন — নগর পরিবহন রক্ষণাবেক্ষণে বিলম্ব কমাতে পূর্বানুমেয় বহুবার্ষিক বরাদ্দ কীভাবে সহায়ক হতে পারে, তা নিয়ে মেয়র ও গবেষকরা মতবিনিময় করেছেন।",
    ],
    author: "আনিকা তাবাসসুম",
    authorRole: "রাজনৈতিক প্রতিবেদক",
    publishedAt: "৭ ঘণ্টা আগে",
    readTime: "৪ মিনিট পাঠ",
    image: "/images/news/urban-lifestyle.svg",
    imageAlt: "নগর অবকাঠামোর সম্পাদকীয় চিত্র",
    imageCaption: "মহানগর শাসন নীতি সংলাপ (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-14",
    slug: "agro-processing-cold-storage-bond-issuance",
    category: "business",
    title:
      "সৌরচালিত হিমাগার নির্মাণে গ্রিন কর্পোরেট বন্ডে ঝুঁকছে কৃষি প্রক্রিয়াজাত প্রতিষ্ঠান",
    excerpt:
      "ফসল কাটার পর সবজির অপচয় রোধে প্রথম ধাপের বন্ডে প্রাতিষ্ঠানিক বিনিয়োগকারীদের ব্যাপক সাড়া মিলেছে।",
    content: [
      "নমুনা প্রতিবেদন — প্রধান সবজি উৎপাদনকারী জেলাগুলোতে মডুলার হিমাগার স্থাপনের জন্য নতুন গ্রিন বন্ড ইস্যুতে বিনিয়োগ করেছে দেশীয় প্রাতিষ্ঠানিক তহবিলগুলো।",
    ],
    author: "ফারহান চৌধুরী",
    authorRole: "বাজার ও ব্যাংকিং প্রতিবেদক",
    publishedAt: "৭ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/business-markets.svg",
    imageAlt: "বাজার সূচকের সম্পাদকীয় চিত্র",
    imageCaption: "কোল্ড-চেইন হাবের জন্য গ্রিন বন্ড অর্থায়ন (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-15",
    slug: "tech-open-source-bengali-ocr-benchmark",
    category: "technology",
    title:
      "ঐতিহাসিক বাংলা মুদ্রণ সংরক্ষণে ওপেন-সোর্স ওসিআর বেঞ্চমার্ক প্রকাশ",
    excerpt:
      "ঊনবিংশ ও বিংশ শতাব্দীর সাময়িকী নিয়ে তৈরি এই ডেটাসেট গ্রন্থাগারগুলোর আর্কাইভ সংরক্ষণে সহায়তা করবে।",
    content: [
      "নমুনা প্রতিবেদন — ঐতিহাসিক বাংলা টাইপফেস ও পুরোনো সংবাদপত্রের পাঠ উদ্ধারে প্রশিক্ষিত একটি উন্মুক্ত লাইসেন্সের ওসিআর বেঞ্চমার্ক প্রকাশ করেছেন কম্পিউটেশনাল ভাষাবিদরা।",
    ],
    author: "সামিরা করিম",
    authorRole: "প্রযুক্তি সম্পাদক",
    publishedAt: "৮ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/tech-semiconductor.svg",
    imageAlt: "কম্পিউটিং প্রযুক্তির সম্পাদকীয় চিত্র",
    imageCaption: "ওপেন-সোর্স আর্কাইভ ওসিআর উদ্যোগ (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-16",
    slug: "ai-cybersecurity-critical-utilities-playbook",
    category: "technology",
    title:
      "বিদ্যুৎ ও পানি সরবরাহ সংস্থার জন্য জিরো-ট্রাস্ট সাইবার নিরাপত্তা নির্দেশিকা প্রকাশ",
    excerpt:
      "আঞ্চলিক অপারেটরদের জন্য এয়ার-গ্যাপড ব্যাকআপ ও নিয়মিত মহড়ার ওপর জোর দেওয়া হয়েছে।",
    content: [
      "নমুনা প্রতিবেদন — আঞ্চলিক বিদ্যুৎ উপকেন্দ্র ও পৌর পানি শোধনাগারগুলোর অপারেশনাল প্রযুক্তি সুরক্ষায় হালনাগাদ চেকলিস্ট প্রকাশ করেছেন সাইবার নিরাপত্তা বিশেষজ্ঞরা।",
    ],
    author: "জায়েদ হোসেন",
    authorRole: "সাইবার নিরাপত্তা প্রতিবেদক",
    publishedAt: "৯ ঘণ্টা আগে",
    readTime: "৪ মিনিট পাঠ",
    image: "/images/news/tech-semiconductor.svg",
    imageAlt: "ডিজিটাল নিরাপত্তা স্থাপত্যের সম্পাদকীয় চিত্র",
    imageCaption: "গুরুত্বপূর্ণ অবকাঠামো সুরক্ষা নির্দেশিকা (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-17",
    slug: "womens-football-league-grassroots-scouting",
    category: "sports",
    title:
      "আটচল্লিশ জেলায় বিস্তৃত হচ্ছে নারী ঘরোয়া ফুটবল লিগের তৃণমূল প্রতিভা অন্বেষণ",
    excerpt:
      "অনূর্ধ্ব-১৭ প্রতিভা উৎসব থেকে নির্বাচিত খেলোয়াড়রা সরাসরি ক্লাব একাডেমিতে প্রশিক্ষণের সুযোগ পাবে।",
    content: [
      "নমুনা প্রতিবেদন — শীর্ষ পর্যায়ের নারী লিগে খেলোয়াড় সরবরাহ বাড়াতে দেশব্যাপী অনূর্ধ্ব-১৭ প্রতিভা অন্বেষণ সূচি ঘোষণা করেছেন ফুটবল ফেডারেশনের কর্মকর্তারা।",
    ],
    author: "আশফাকুর রহমান",
    authorRole: "ক্রীড়া প্রতিবেদক",
    publishedAt: "৯ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/sports-stadium.svg",
    imageAlt: "ফুটবল স্টেডিয়ামের সম্পাদকীয় চিত্র",
    imageCaption: "তৃণমূল নারী ফুটবল সম্প্রসারণ (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-18",
    slug: "asian-athletics-relay-qualification-trials",
    category: "sports",
    title:
      "জাতীয় অ্যাথলেটিক্স বাছাইয়ে রিলে ইভেন্টে মৌসুমসেরা সময় স্প্রিন্টারদের",
    excerpt:
      "মহাদেশীয় প্রতিযোগিতার আগে ফ্লাডলাইটের আলোয় ব্যাটন বদলের অনুশীলনে ধারাবাহিক উন্নতি দেখা গেছে।",
    content: [
      "নমুনা প্রতিবেদন — কেন্দ্রীয় অ্যাথলেটিক্স কমপ্লেক্সে সন্ধ্যাকালীন আমন্ত্রণমূলক প্রতিযোগিতায় নিখুঁত ব্যাটন বদলের প্রশংসা করেছেন জাতীয় ট্র্যাক কোচরা।",
    ],
    author: "নাদিয়া সুলতানা",
    authorRole: "অ্যাথলেটিক্স প্রতিবেদক",
    publishedAt: "১০ ঘণ্টা আগে",
    readTime: "২ মিনিট পাঠ",
    image: "/images/news/sports-stadium.svg",
    imageAlt: "অ্যাথলেটিক্স ট্র্যাকের সম্পাদকীয় চিত্র",
    imageCaption: "জাতীয় রিলে বাছাইপর্ব (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-19",
    slug: "dhaka-independent-documentary-showcase",
    category: "entertainment",
    title:
      "স্বাধীন প্রামাণ্যচিত্র প্রদর্শনীতে নদীবিধৌত জনপদের তরুণ নির্মাতাদের কাজ",
    excerpt:
      "লোকসংগীত, কারুশিল্প ও পরিবর্তনশীল নদী নিয়ে নির্মিত বারোটি স্বল্পদৈর্ঘ্য প্রামাণ্যচিত্র বিভিন্ন মিলনায়তনে প্রদর্শিত হবে।",
    content: [
      "নমুনা প্রতিবেদন — বার্ষিক স্বাধীন প্রামাণ্যচিত্র প্রদর্শনীর কিউরেটররা বিশ্ববিদ্যালয় ক্যাম্পাস ও কমিউনিটি মিলনায়তনে ভ্রাম্যমাণ প্রদর্শনীর জন্য বারোটি প্রথম নির্মাণ নির্বাচন করেছেন।",
    ],
    author: "তাসফিয়া আহমেদ",
    authorRole: "শিল্প ও সংস্কৃতি ডেস্ক",
    publishedAt: "১১ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/culture-literature.svg",
    imageAlt: "শিল্প ও চলচ্চিত্রের সম্পাদকীয় চিত্র",
    imageCaption: "স্বাধীন প্রামাণ্যচিত্র প্রদর্শনী (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-20",
    slug: "walkable-neighborhood-markets-urban-design",
    category: "lifestyle",
    title:
      "পুরোনো পাড়ার বাজারে ছায়াঘেরা হাঁটাপথের নতুন নকশা করছেন স্থপতিরা",
    excerpt:
      "ব্যস্ত বিকেলের কেনাকাটায় তাপমাত্রা সহনীয় রাখতে বৃক্ষছায়া ও পানি-শোষক ইটের ব্যবহার পরীক্ষা করা হচ্ছে।",
    content: [
      "নমুনা প্রতিবেদন — পুরোনো বাণিজ্যিক এলাকাগুলোতে ছায়াযুক্ত হাঁটাপথ ও পরিবেশবান্ধব ফুটপাত পরীক্ষামূলকভাবে নির্মাণে বণিক সমিতির সঙ্গে কাজ করছেন নগর স্থপতিরা।",
    ],
    author: "রাইসা কবির",
    authorRole: "নগর জীবন ডেস্ক",
    publishedAt: "১২ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/urban-lifestyle.svg",
    imageAlt: "নগর স্থাপত্যের সম্পাদকীয় চিত্র",
    imageCaption: "পথচারীবান্ধব বাজার পুনর্নকশা (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-21",
    slug: "regional-folk-instrument-archive-recording",
    category: "entertainment",
    title:
      "ছয় জেলার বিলুপ্তপ্রায় লোকবাদ্যযন্ত্র সংরক্ষণে শব্দ আর্কাইভের উদ্যোগ",
    excerpt:
      "বিশ্ববিদ্যালয়ের শ্রবণকক্ষের জন্য ঐতিহ্যবাহী তার ও তালবাদ্যের উচ্চমানের রেকর্ডিং সংগ্রহ করছেন গবেষকরা।",
    content: [
      "নমুনা প্রতিবেদন — একটি উন্মুক্ত ডিজিটাল শব্দ সংগ্রহশালার জন্য মাঠপর্যায় থেকে বেয়াল্লিশটি ঐতিহ্যবাহী লোকসংগীত পরিবেশনা ধারণ করা হয়েছে।",
    ],
    author: "তাসফিয়া আহমেদ",
    authorRole: "শিল্প ও সংস্কৃতি ডেস্ক",
    publishedAt: "১৩ ঘণ্টা আগে",
    readTime: "৩ মিনিট পাঠ",
    image: "/images/news/culture-literature.svg",
    imageAlt: "সাংস্কৃতিক ঐতিহ্যের সম্পাদকীয় চিত্র",
    imageCaption: "লোকবাদ্যযন্ত্র সংরক্ষণ প্রকল্প (নমুনা ভিজ্যুয়াল)।",
  },
  {
    id: "bn-22",
    slug: "community-rooftop-composting-neighborhood-guide",
    category: "lifestyle",
    title:
      "ছাদবাগানের সার তৈরিতে মডুলার কম্পোস্টিং চালু করছে আবাসিক সমবায়গুলো",
    excerpt:
      "সহজ বায়ুচলাচলযুক্ত পাত্র ব্যবহার করে গৃহস্থালি জৈব বর্জ্য কমিয়ে ছাদের মাটি উর্বর করা হচ্ছে।",
    content: [
      "নমুনা প্রতিবেদন — ছোট আবাসিক ছাদের উপযোগী গন্ধহীন কম্পোস্ট তৈরির নকশা নিজেদের মধ্যে ভাগ করে নিচ্ছে স্থানীয় গৃহায়ণ সমিতিগুলো।",
    ],
    author: "রাইসা কবির",
    authorRole: "নগর জীবন ডেস্ক",
    publishedAt: "১৪ ঘণ্টা আগে",
    readTime: "২ মিনিট পাঠ",
    image: "/images/news/climate-delta.svg",
    imageAlt: "টেকসই নগর সবুজায়নের সম্পাদকীয় চিত্র",
    imageCaption: "কমিউনিটি ছাদ কম্পোস্টিং উদ্যোগ (নমুনা ভিজ্যুয়াল)।",
  },
];

const articlesByLocale: Record<Locale, NewsArticle[]> = {
  en: enArticles,
  bn: bnArticles,
};

export function getArticlesByLocale(locale: Locale): NewsArticle[] {
  return articlesByLocale[locale];
}

export function getArticleBySlug(
  locale: Locale,
  slug: string,
): NewsArticle | undefined {
  return articlesByLocale[locale].find((item) => item.slug === slug);
}

export function getArticlesByCategory(
  locale: Locale,
  category: CategorySlug,
): NewsArticle[] {
  return articlesByLocale[locale].filter((item) => item.category === category);
}

export function getFeaturedArticles(locale: Locale): {
  lead: NewsArticle;
  supporting: NewsArticle[];
} {
  const featured = articlesByLocale[locale].filter((item) => item.featured);
  const [lead, ...supporting] = featured;
  return {
    lead: lead ?? articlesByLocale[locale][0],
    supporting: supporting.slice(0, 4),
  };
}

export function getLatestArticles(locale: Locale, limit = 6): NewsArticle[] {
  return articlesByLocale[locale].slice(1, 1 + limit);
}

export function getTrendingArticles(locale: Locale): NewsArticle[] {
  return articlesByLocale[locale]
    .filter((item) => typeof item.trendingRank === "number")
    .sort((a, b) => (a.trendingRank ?? 99) - (b.trendingRank ?? 99));
}

export function getBreakingArticles(locale: Locale): NewsArticle[] {
  return articlesByLocale[locale].filter((item) => item.breaking);
}
