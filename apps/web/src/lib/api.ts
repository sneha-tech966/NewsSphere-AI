export interface ArticleItem {
  id: number;
  title: string;
  url: string;
  image_url?: string | null;
  excerpt: string;
  category: string;
  category_slug: string;
  publisher: string;
  allows_full_text: boolean;
  licensed_full_text: string | null;
  published_at: string;
  summary: {
    quick: string;
    detailed: string;
    provider: string;
    language: string;
  } | null;
}

export const ALL_CATEGORIES = [
  { slug: "all", name: "All" },
  { slug: "india", name: "India" },
  { slug: "world", name: "World" },
  { slug: "business", name: "Business" },
  { slug: "economy", name: "Economy" },
  { slug: "technology", name: "Technology" },
  { slug: "ai", name: "AI" },
  { slug: "science", name: "Science" },
  { slug: "health", name: "Health" },
  { slug: "education", name: "Education" },
  { slug: "environment", name: "Environment" },
  { slug: "sports", name: "Sports" },
  { slug: "entertainment", name: "Entertainment" },
  { slug: "editorials", name: "Editorials" },
  { slug: "opinion", name: "Opinion" },
];

export const FALLBACK_ARTICLES: ArticleItem[] = [
  {
    id: 1,
    title: "Why central banks are pausing rate cuts this quarter",
    url: "https://example.com/articles/central-banks-pause-rates",
    excerpt:
      "Core inflation cooled to 4.1%, giving policymakers room to watch food supply chains before easing further.",
    category: "Economy",
    category_slug: "economy",
    publisher: "NewsSphere Sample Wire",
    allows_full_text: true,
    licensed_full_text:
      "Central bank policymakers voted to keep interest rates unchanged this quarter. While core inflation has moderated steadily, uneven rainfall and supply-chain pressures in food staples keep headline inflation sensitive.",
    published_at: new Date().toISOString(),
    summary: {
      quick:
        "• Benchmark rate held steady at 6.5%\n• Core inflation eased to 4.1%\n• Food price volatility remains the key watchpoint",
      detailed:
        "Central bank policymakers voted to keep interest rates unchanged this quarter. While core inflation has moderated steadily, uneven rainfall and supply-chain pressures in food staples keep headline inflation sensitive. Economists expect a data-dependent approach over the next two quarters.",
      provider: "mock",
      language: "en",
    },
  },
  {
    id: 2,
    title: "Open-weight climate models cut forecast errors by 18%",
    url: "https://example.com/articles/open-weight-climate-models",
    excerpt:
      "Researchers released a lightweight atmospheric model that runs on regional weather stations.",
    category: "AI",
    category_slug: "ai",
    publisher: "NewsSphere Sample Wire",
    allows_full_text: true,
    licensed_full_text:
      "A consortium of atmospheric scientists published an open-weight forecasting model trained on 40 years of reanalysis data, enabling faster localized storm warnings.",
    published_at: new Date().toISOString(),
    summary: {
      quick:
        "• 18% lower 72-hour rainfall forecast error\n• Runs on single-GPU regional servers\n• Open-weight license for public meteorological agencies",
      detailed:
        "A consortium of atmospheric scientists published an open-weight forecasting model trained on 40 years of reanalysis data, enabling faster localized storm warnings without supercomputer clusters.",
      provider: "mock",
      language: "en",
    },
  },
  {
    id: 3,
    title: "Digital public infrastructure expands to four new sectors",
    url: "https://example.com/articles/dpi-expansion",
    excerpt:
      "Open verification rails are rolling out across agriculture credit, skilling, and health records.",
    category: "India",
    category_slug: "india",
    publisher: "NewsSphere Sample Wire",
    allows_full_text: false,
    licensed_full_text: null,
    published_at: new Date().toISOString(),
    summary: {
      quick:
        "• Four new public sectors onboarded\n• Consent-based data sharing standards\n• Faster credit access for small farmers",
      detailed:
        "Open digital rails are expanding beyond payments into agriculture credit, vocational skilling, and portable health records, with strict user-consent controls.",
      provider: "mock",
      language: "en",
    },
  },
];

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000")
  .trim()
  .replace(/\/+$/, "");

export async function fetchArticles(category?: string): Promise<ArticleItem[]> {
  const url =
    category && category !== "all"
      ? `${API_BASE}/api/articles?category=${encodeURIComponent(category)}`
      : `${API_BASE}/api/articles`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load articles from API");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchArticleById(id: number): Promise<ArticleItem | null> {
  const res = await fetch(`${API_BASE}/api/articles/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Article not found");
  return await res.json();
}

export async function searchArticlesApi(
  q: string,
  category?: string,
  publisher?: string
): Promise<ArticleItem[]> {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category && category !== "all") params.set("category", category);
  if (publisher) params.set("publisher", publisher);
  const res = await fetch(`${API_BASE}/api/search?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Search failed");
  return await res.json();
}
