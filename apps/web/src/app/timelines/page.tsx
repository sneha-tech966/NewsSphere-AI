"use client";

import { useEffect, useState } from "react";
import { GitBranch, ExternalLink, Search, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface TimelineMilestone {
  id: number;
  date: string;
  title: string;
  what_happened: string;
  why_it_matters: string | null;
  publisher: string;
  url: string;
  category: string;
  ai_generated: boolean;
}

interface TimelineResponse {
  topic: string;
  enough_coverage: boolean;
  overview: string | null;
  ai_generated: boolean;
  milestones: TimelineMilestone[];
  suggested_topics: string[];
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000")
  .trim()
  .replace(/\/+$/, "");

export function formatMilestoneCount(count: number): string {
  return `${count} ${count === 1 ? "milestone" : "milestones"}`;
}

export default function TimelinesPage() {
  const [topic, setTopic] = useState("Artificial Intelligence");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [data, setData] = useState<TimelineResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/timelines/suggestions`)
      .then((r) => (r.ok ? r.json() : { suggestions: [] }))
      .then((res) => {
        if (Array.isArray(res.suggestions)) setSuggestions(res.suggestions);
      })
      .catch(() => null);
  }, []);

  async function buildTimeline(queryTopic: string) {
    const q = queryTopic.trim();
    if (!q) return;
    setTopic(q);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/timelines?topic=${encodeURIComponent(q)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed");
      const json: TimelineResponse = await res.json();
      setData(json);
    } catch {
      setError("Could not load timeline events from the backend.");
      setData(null);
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
            Trace how a story evolved over time, with AI-synthesized milestones and source links.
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
                placeholder="Enter topic (e.g. COVID-19 India, Artificial Intelligence)..."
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

          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {suggestions.map((t) => (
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
          )}
        </div>

        {loading && (
          <div className="space-y-4">
            <div className="ns-card h-24 animate-pulse p-6" />
            <div className="ns-card h-56 animate-pulse p-6" />
          </div>
        )}

        {!loading && error && (
          <div className="ns-card p-6 text-center text-sm font-semibold text-rose-600">
            {error}
          </div>
        )}

        {!loading && !error && data && !data.enough_coverage && (
          <div className="ns-card p-8 text-center text-[#0B1F4D] space-y-3">
            <p className="font-semibold">
              Not enough coverage to build a timeline yet for &ldquo;{data.topic}&rdquo;.
            </p>
            <p className="text-sm text-[#3E4C63]">
              Try one of these topics with active coverage:
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {data.suggested_topics.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => buildTimeline(t)}
                  className="rounded-full bg-[#E8F5FD] px-3.5 py-1.5 text-xs font-semibold text-[#0A5CFF] hover:bg-[#D3ECFC]"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {!loading && !error && data && data.enough_coverage && (
          <div className="space-y-4">
            {data.overview && (
              <div className="ns-card p-5 text-[#0B1F4D] border-l-4 border-l-[#0A5CFF]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0A5CFF]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  How this story developed · AI-generated
                </div>
                <p className="mt-1.5 text-sm leading-relaxed">{data.overview}</p>
              </div>
            )}

            <div className="ns-card p-6 sm:p-8 text-[#0B1F4D]">
              <div className="flex items-center justify-between gap-2 text-sm font-bold">
                <span className="inline-flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
                  Timeline: {data.topic} ({formatMilestoneCount(data.milestones.length)})
                </span>
                <span className="rounded-full bg-[#E8F5FD] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A5CFF]">
                  AI-generated
                </span>
              </div>

              <ol className="mt-6 space-y-6 border-l-2 border-[#0A5CFF]/25 pl-5">
                {data.milestones.map((ev) => (
                  <li key={ev.id} className="space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0A5CFF]">
                      {ev.date} · {ev.category}
                    </span>
                    <h2 className="font-serif text-lg font-bold">{ev.title}</h2>
                    <p className="text-sm text-[#0B1F4D]">
                      <span className="font-semibold">What happened: </span>
                      {ev.what_happened}
                    </p>
                    {ev.why_it_matters && (
                      <p className="text-xs text-[#3E4C63]">
                        <span className="font-semibold">Why it matters: </span>
                        {ev.why_it_matters}
                      </p>
                    )}
                    <a
                      href={ev.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A5CFF] hover:underline"
                    >
                      Source: {ev.publisher} ({ev.date})
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
