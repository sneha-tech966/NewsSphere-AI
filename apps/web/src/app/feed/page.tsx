"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, Clock, ArrowRight, Sparkles, ExternalLink, Bookmark } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ALL_CATEGORIES, fetchArticles, type ArticleItem } from "@/lib/api";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

export default function FeedPage() {
  const { language } = useAppStore();
  const t = TRANSLATIONS[language];
  const [selectedCategory, setSelectedCategory] = useState("for-you");
  const [userInterests, setUserInterests] = useState<string[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const prefsRaw = localStorage.getItem("newssphere_prefs");
      if (prefsRaw) {
        const parsed = JSON.parse(prefsRaw);
        if (Array.isArray(parsed.interests)) setUserInterests(parsed.interests);
      }
      const raw = localStorage.getItem("newssphere_saved_articles");
      if (raw) {
        const list = JSON.parse(raw) as { article: ArticleItem }[];
        setSavedIds(list.map((i) => i.article.id));
      }
      const logsRaw = localStorage.getItem("newssphere_reading_logs");
      if (logsRaw) {
        const logs = JSON.parse(logsRaw) as { date: string; loggedAt?: number }[];
        const lastReadAt = logs.reduce((max, l) => Math.max(max, l.loggedAt || new Date(l.date).getTime()), 0);
        const within24h = Date.now() - lastReadAt <= 24 * 60 * 60 * 1000;
        if (!within24h) {
          setStreakDays(0);
        } else {
          const counts: Record<string, number> = {};
          for (const l of logs) counts[l.date] = (counts[l.date] || 0) + 1;
          const goal = (() => {
            try {
              const p = JSON.parse(localStorage.getItem("newssphere_prefs") || "{}");
              return typeof p.dailyMinutes === "number" ? p.dailyMinutes : 5;
            } catch {
              return 5;
            }
          })();
          let s = 0;
          for (let i = 0; i < 365; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            if ((counts[key] || 0) >= goal) s++;
            else if (i > 0) break;
          }
          setStreakDays(s);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  function toggleSave(article: ArticleItem) {
    try {
      const raw = localStorage.getItem("newssphere_saved_articles");
      const list: { collection: string; article: ArticleItem }[] = raw ? JSON.parse(raw) : [];
      const exists = list.some((i) => i.article.id === article.id);
      const updated = exists
        ? list.filter((i) => i.article.id !== article.id)
        : [...list, { collection: "UPSC", article }];
      localStorage.setItem("newssphere_saved_articles", JSON.stringify(updated));
      setSavedIds(updated.map((i) => i.article.id));
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").trim().replace(/\/+$/, "");
      fetch(`${apiBase}/api/bookmarks/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article_id: article.id, collection_name: "UPSC" }),
      }).catch(() => null);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchArticles(selectedCategory === "for-you" ? "all" : selectedCategory)
      .then((data) => {
        if (!active) return;
        if (selectedCategory === "for-you" && userInterests.length > 0) {
          const prioritized = [...data].sort((a, b) => {
            const aMatch = userInterests.includes(a.category_slug) ? 1 : 0;
            const bMatch = userInterests.includes(b.category_slug) ? 1 : 0;
            return bMatch - aMatch;
          });
          setArticles(prioritized);
        } else {
          setArticles(data);
        }
      })
      .catch(() => {
        if (active) setError(t.errorStories);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header + Streak Card */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t.feedTitle}
            </h1>
            <p className="text-sm text-[#3E4C63]">
              {t.feedSubtitle}
            </p>
          </div>

          <div className="ns-card flex items-center gap-3 px-4 py-3 text-[#0B1F4D]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#3E4C63]">{t.dailyStreak}</p>
              <p className="text-sm font-bold">{streakDays} days · {t.keepGoing}</p>
            </div>
          </div>
        </div>

        {/* 14 Category Chips */}
        <div
          className="flex gap-2 overflow-x-auto pb-2"
          role="tablist"
          aria-label="News categories"
        >
          {[{ slug: "for-you", name: "For You" }, ...ALL_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] ${
                  active
                    ? "bg-[#0A5CFF] text-white shadow-sm"
                    : "bg-white text-[#0B1F4D] border border-[#0B1F4D]/12 hover:bg-[#F5FAFF]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* States */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="ns-card h-44 animate-pulse p-6" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="ns-card p-8 text-center text-[#0B1F4D]">
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <div className="ns-card p-8 text-center text-[#0B1F4D]">
            <p className="font-semibold">{t.noStories}</p>
            <p className="mt-1 text-sm text-[#3E4C63]">{t.noStoriesSub}</p>
          </div>
        )}

        {!loading && !error && articles.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {articles.map((article) => (
              <article
                key={article.id}
                className="ns-card overflow-hidden flex flex-col justify-between text-[#0B1F4D]"
              >
                <div>
                  {article.image_url && (
                    <img
                      src={article.image_url}
                      alt={article.title}
                      loading="lazy"
                      className="h-44 w-full object-cover"
                    />
                  )}
                  <div className="p-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-[#E8F5FD] px-2.5 py-1 font-semibold text-[#0A5CFF]">
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#3E4C63]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {t.briefLabel}
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-xl font-bold leading-snug">
                    {article.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#3E4C63]">
                    {article.excerpt}
                  </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 flex items-center justify-between border-t border-[#0B1F4D]/8">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#3E4C63] hover:text-[#0A5CFF] hover:underline"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#0A5CFF]" aria-hidden="true" />
                    {article.publisher}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSave(article)}
                      aria-label={savedIds.includes(article.id) ? "Unsave story" : "Save story"}
                      className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
                        savedIds.includes(article.id)
                          ? "text-[#0A5CFF]"
                          : "text-[#3E4C63] hover:text-[#0A5CFF]"
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={savedIds.includes(article.id) ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                      {savedIds.includes(article.id) ? "Saved" : "Save"}
                    </button>
                    <Link
                      href={`/article/${article.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0A5CFF] hover:underline"
                    >
                      {t.readStory} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
