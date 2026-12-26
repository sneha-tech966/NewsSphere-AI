"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, FolderPlus, ArrowRight, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import type { ArticleItem } from "@/lib/api";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

const INITIAL_COLLECTIONS = ["UPSC", "Finance", "Weekend Reading"];

interface SavedEntry {
  collection: string;
  article: ArticleItem;
}

export default function SavedPage() {
  const { language } = useAppStore();
  const t = TRANSLATIONS[language];
  const [collections, setCollections] = useState(INITIAL_COLLECTIONS);
  const [activeCollection, setActiveCollection] = useState("All");
  const [newCollection, setNewCollection] = useState("");
  const [savedItems, setSavedItems] = useState<SavedEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("newssphere_saved_articles");
      if (raw) setSavedItems(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  function handleAddCollection(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newCollection.trim();
    if (!trimmed || collections.includes(trimmed)) return;
    setCollections((prev) => [...prev, trimmed]);
    setActiveCollection(trimmed);
    setNewCollection("");
  }

  function removeSaved(id: number) {
    const updated = savedItems.filter((i) => i.article.id !== id);
    setSavedItems(updated);
    localStorage.setItem("newssphere_saved_articles", JSON.stringify(updated));
  }

  const visibleItems =
    activeCollection === "All"
      ? savedItems
      : savedItems.filter((i) => i.collection === activeCollection);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.savedTitle}
          </h1>
          <p className="text-sm text-[#3E4C63]">{t.savedSubtitle}</p>
        </div>

        {/* Collections bar */}
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...collections].map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => setActiveCollection(col)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCollection === col
                  ? "bg-[#0A5CFF] text-white"
                  : "bg-white text-[#0B1F4D] border border-[#0B1F4D]/12 hover:bg-[#F5FAFF]"
              }`}
            >
              {col}
            </button>
          ))}

          <form onSubmit={handleAddCollection} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newCollection}
              onChange={(e) => setNewCollection(e.target.value)}
              placeholder="New collection..."
              aria-label="New collection name"
              className="rounded-full border border-[#0B1F4D]/15 bg-white px-3 py-1.5 text-xs text-[#0B1F4D] focus:border-[#0A5CFF] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Create collection"
              className="rounded-full bg-[#E8F5FD] p-2 text-[#0A5CFF] hover:bg-[#D3ECFC]"
            >
              <FolderPlus className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Saved items */}
        {visibleItems.length === 0 ? (
          <div className="ns-card p-8 text-center text-[#0B1F4D]">
            <p className="font-semibold">No saved stories yet.</p>
            <p className="mt-1 text-sm text-[#3E4C63]">
              Tap &ldquo;Save&rdquo; on any story in your Home Feed to bookmark it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleItems.map(({ collection, article }) => (
              <article key={article.id} className="ns-card p-5 text-[#0B1F4D]">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0A5CFF]">
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    {collection}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSaved(article.id)}
                    aria-label="Remove bookmark"
                    className="text-[#3E4C63] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h2 className="mt-2 font-serif text-lg font-bold">{article.title}</h2>
                <p className="mt-1 text-sm text-[#3E4C63]">{article.excerpt}</p>
                <Link
                  href={`/article/${article.id}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0A5CFF] hover:underline"
                >
                  {t.readStory} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
