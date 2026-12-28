"use client";

import { useState } from "react";
import { GitBranch, ExternalLink, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { searchArticlesApi, type ArticleItem } from "@/lib/api";

const SUGGESTED_TOPICS = [
  "COVID-19 India",
  "Artificial Intelligence",
  "Economy & Rates",
  "Climate & Energy",
];

export default function TimelinesPage() {
  const [topic, setTopic] = useState("Artificial Intelligence");
  const [events, setEvents] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buildTimeline(queryTopic: string) {
    const q = queryTopic.trim();
    if (!q) return;
    setTopic(q);
    setLoading(true);
    setSearched(true);
    setError(null);
    try {
      const results = await searchArticlesApi(q);
      const sorted = [...results].sort(
        (a, b) => new Date(a.published_at).getTime() - new Date(b.published_at).getTime()
      );
      setEvents(sorted);
    } catch {
      setError("Could not load timeline events from the backend.");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Developing Story Timelines
          </h1>
          <p className="text-sm text-[#3E4C63]">
            Enter any topic or pick one below to build a chronological timeline from live news.
          </p>
        </div>

        <div className="ns-card p-5 text-[#0B1F4D] space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              buildTimeline(topic);
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#3E4C63]" />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter topic (e.g. COVID-19 in India, RBI Policy, AI)..."
                className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#0A5CFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#084CE0] disabled:opacity-50"
            >
              {loading ? "Building..." : "Build Timeline"}
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => buildTimeline(t)}
                className="rounded-full border border-[#0B1F4D]/12 bg-[#F4FAFF] px-3 py-1 text-xs font-semibold text-[#0B1F4D] hover:bg-[#E8F5FD]"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="ns-card p-6 text-center text-sm font-semibold text-rose-600">
            {error}
          </div>
        )}

        {!loading && searched && !error && events.length === 0 && (
          <div className="ns-card p-8 text-center text-[#0B1F4D]">
            <p className="font-semibold">No live articles found for &ldquo;{topic}&rdquo;.</p>
            <p className="mt-1 text-sm text-[#3E4C63]">
              Try a broader keyword or ingest more feeds.
            </p>
          </div>
        )}

        {events.length > 0 && (
          <div className="ns-card p-6 sm:p-8 text-[#0B1F4D]">
            <div className="flex items-center gap-2 text-sm font-bold">
              <GitBranch className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
              Timeline: {topic} ({events.length} milestones)
            </div>

            <ol className="mt-6 space-y-6 border-l-2 border-[#0A5CFF]/25 pl-5">
              {events.map((ev) => (
                <li key={ev.id} className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0A5CFF]">
                    {new Date(ev.published_at).toLocaleDateString()} · {ev.category}
                  </span>
                  <h2 className="font-serif text-lg font-bold">{ev.title}</h2>
                  <p className="text-sm text-[#3E4C63]">{ev.excerpt}</p>
                  <a
                    href={ev.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A5CFF] hover:underline"
                  >
                    Source: {ev.publisher}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </AppShell>
  );
}
