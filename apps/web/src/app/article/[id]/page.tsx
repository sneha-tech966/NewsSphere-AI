"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Sparkles, Type, Bookmark, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ArticleChatbot } from "@/components/ArticleChatbot";
import { AudioPlayer } from "@/components/AudioPlayer";
import { VocabHelper } from "@/components/VocabHelper";
import { fetchArticleById, type ArticleItem } from "@/lib/api";
import { useAppStore, type FontSize, type ReadingMode } from "@/store/useAppStore";

const FONT_CLASSES: Record<FontSize, string> = {
  small: "text-sm leading-relaxed",
  medium: "text-base leading-relaxed",
  large: "text-lg leading-loose",
};

function ArticlePageContent() {
  const params = useParams();
  const id = Number(params?.id || 1);
  const { readingMode, setReadingMode, fontSize, setFontSize } = useAppStore();
  const [article, setArticle] = useState<ArticleItem | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isRead, setIsRead] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchArticleById(id)
      .then((data) => {
        setArticle(data);
        if (data) {
          try {
            const raw = localStorage.getItem("newssphere_reading_logs");
            const logs: { articleId: number; category: string; minutes: number; date: string }[] =
              raw ? JSON.parse(raw) : [];
            const today = new Date().toISOString().slice(0, 10);
            if (!logs.some((l) => l.articleId === data.id && l.date === today)) {
              logs.push({
                articleId: data.id,
                category: data.category || "General",
                minutes: 2,
                date: today,
              });
              localStorage.setItem("newssphere_reading_logs", JSON.stringify(logs));
            }
          } catch {
            // ignore
          }
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/feed"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A5CFF] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Feed
        </Link>

        {loading || !article ? (
          <div className="ns-card h-64 animate-pulse p-8" />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <article className="ns-card p-6 sm:p-8 text-[#0B1F4D] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#E8F5FD] px-3 py-1 text-xs font-semibold text-[#0A5CFF]">
                  {article.category}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const raw = localStorage.getItem("newssphere_saved_articles");
                      const list: { collection: string; article: ArticleItem }[] = raw
                        ? JSON.parse(raw)
                        : [];
                      const exists = list.some((i) => i.article.id === article.id);
                      const updated = exists
                        ? list.filter((i) => i.article.id !== article.id)
                        : [...list, { collection: "UPSC", article }];
                      localStorage.setItem("newssphere_saved_articles", JSON.stringify(updated));
                      setIsSaved(!exists);
                    } catch {
                      // ignore
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold border ${
                    isSaved
                      ? "bg-[#0A5CFF] text-white border-[#0A5CFF]"
                      : "bg-[#F4FAFF] text-[#0B1F4D] border-[#0B1F4D]/12"
                  }`}
                >
                  <Bookmark className="h-3 w-3" fill={isSaved ? "currentColor" : "none"} />
                  {isSaved ? "Saved" : "Save"}
                </button>
              </div>

              {/* Font-size controls */}
              <div className="flex items-center gap-1.5" role="group" aria-label="Font size">
                <Type className="h-4 w-4 text-[#3E4C63]" aria-hidden="true" />
                {(["small", "medium", "large"] as FontSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontSize(sz)}
                    aria-pressed={fontSize === sz}
                    className={`rounded-lg px-2 py-1 text-xs font-semibold capitalize ${
                      fontSize === sz
                        ? "bg-[#0A5CFF] text-white"
                        : "bg-[#F4FAFF] text-[#3E4C63]"
                    }`}
                  >
                    {sz[0].toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <h1 className="mt-4 font-serif text-2xl font-bold leading-tight sm:text-3xl">
              {article.title}
            </h1>
            <p className="mt-2 text-xs font-medium text-[#3E4C63]">
              Published by {article.publisher}
            </p>

            <div className="mt-4">
              <AudioPlayer
                text={`${article.title}. ${
                  readingMode === "quick"
                    ? article.summary?.quick || article.excerpt
                    : article.summary?.detailed || article.excerpt
                }`}
              />
            </div>

            {/* 3 Reading Mode Tabs */}
            <div
              className="mt-6 flex flex-wrap gap-2 border-b border-[#0B1F4D]/10 pb-4"
              role="tablist"
              aria-label="Reading modes"
            >
              {(
                [
                  { id: "quick", label: "Quick Summary (1 min)" },
                  { id: "detailed", label: "Detailed Explanation (5–8 min)" },
                  { id: "original", label: "Original" },
                ] as { id: ReadingMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={readingMode === tab.id}
                  onClick={() => setReadingMode(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    readingMode === tab.id
                      ? "bg-[#0A5CFF] text-white"
                      : "bg-[#F4FAFF] text-[#0B1F4D] hover:bg-[#E8F5FD]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className={`mt-6 font-serif ${FONT_CLASSES[fontSize]}`}>
              {readingMode === "quick" && (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5FD] px-3 py-1 font-sans text-xs font-semibold text-[#0A5CFF]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    AI-generated summary · Source:{" "}
                    <a href={article.url} target="_blank" rel="noreferrer" className="underline">
                      {article.publisher}
                    </a>
                  </div>
                  <p className="whitespace-pre-line">
                    {article.summary?.quick || article.excerpt}
                  </p>
                </div>
              )}

              {readingMode === "detailed" && (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5FD] px-3 py-1 font-sans text-xs font-semibold text-[#0A5CFF]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    AI-generated explanation · Source:{" "}
                    <a href={article.url} target="_blank" rel="noreferrer" className="underline">
                      {article.publisher}
                    </a>
                  </div>
                  <p className="whitespace-pre-line">
                    {article.summary?.detailed || article.excerpt}
                  </p>
                </div>
              )}

              {readingMode === "original" && (
                <div className="space-y-4">
                  {article.allows_full_text && article.licensed_full_text ? (
                    <p>{article.licensed_full_text}</p>
                  ) : (
                    <div className="rounded-2xl bg-[#F4FAFF] p-5 border border-[#0A5CFF]/15 font-sans">
                      <p className="text-sm text-[#0B1F4D]">{article.excerpt}</p>
                      <p className="mt-3 text-xs text-[#3E4C63]">
                        Full text is hosted by {article.publisher}.
                      </p>
                    </div>
                  )}
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-[#0A5CFF] hover:underline"
                  >
                    Read at {article.publisher}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#0B1F4D]/10 pt-5 font-sans">
              <span className="text-xs text-[#3E4C63]">
                Finished reading? Mark this story to count toward your daily streak.
              </span>
              <button
                type="button"
                onClick={() => {
                  try {
                    const raw = localStorage.getItem("newssphere_reading_logs");
                    const logs: { articleId: number; category: string; minutes: number; date: string }[] =
                      raw ? JSON.parse(raw) : [];
                    const today = new Date().toISOString().slice(0, 10);
                    if (!logs.some((l) => l.articleId === article.id && l.date === today)) {
                      logs.push({
                        articleId: article.id,
                        category: article.category || "General",
                        minutes: 2,
                        date: today,
                        loggedAt: Date.now(),
                      } as never);
                      localStorage.setItem("newssphere_reading_logs", JSON.stringify(logs));
                    }
                    const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").trim().replace(/\/+$/, "");
                    fetch(`${apiBase}/api/reading-logs`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ article_id: article.id, mode: readingMode, duration_seconds: 120 }),
                    }).catch(() => null);
                    setIsRead(true);
                  } catch {
                    // ignore
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  isRead
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-[#0A5CFF] text-white hover:bg-[#084CE0]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isRead ? "Marked as Read" : "Mark as Read"}
              </button>
            </div>
            <VocabHelper />
          </article>
          <ArticleChatbot article={article} />
        </div>
        )}
      </div>
    </AppShell>
  );
}

export default function ArticlePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading article...</div>}>
      <ArticlePageContent />
    </Suspense>
  );
}
