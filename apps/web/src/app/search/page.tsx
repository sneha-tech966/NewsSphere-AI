"use client";

import { useState } from "react";
import Link from "next/link";
import { Search as SearchIcon, Mic, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ALL_CATEGORIES, searchArticlesApi, type ArticleItem } from "@/lib/api";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [publisher, setPublisher] = useState("");
  const [results, setResults] = useState<ArticleItem[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchArticlesApi(query, category, publisher);
      setResults(data);
    } finally {
      setLoading(false);
    }
  }

  function handleVoiceSearch() {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event: { results: { transcript: string }[][] }) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
    };
    recognition.start();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Search</h1>
          <p className="text-sm text-[#3E4C63]">
            Find stories by keyword, category, or publisher.
          </p>
        </div>

        <form onSubmit={handleSearch} className="ns-card p-5 space-y-4 text-[#0B1F4D]">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3.5 top-3 h-4 w-4 text-[#3E4C63]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topics, policies, or keywords..."
                aria-label="Search stories"
                className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] py-2.5 pl-10 pr-10 text-sm focus:border-[#0A5CFF] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleVoiceSearch}
                aria-label="Voice search"
                className="absolute right-2.5 top-2 rounded-lg p-1 text-[#3E4C63] hover:text-[#0A5CFF]"
              >
                <Mic className="h-4 w-4" />
              </button>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#0A5CFF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#084CE0]"
            >
              Search
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-sm"
            >
              {ALL_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="Filter by publisher..."
              aria-label="Filter by publisher"
              className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-sm"
            />
          </div>
        </form>

        {loading && <div className="ns-card h-32 animate-pulse p-6" />}

        {!loading && searched && results.length === 0 && (
          <div className="ns-card p-8 text-center text-[#0B1F4D]">
            <p className="font-semibold">No matching stories found.</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-4">
            {results.map((item) => (
              <article key={item.id} className="ns-card p-5 text-[#0B1F4D]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0A5CFF]">{item.category}</span>
                  <span className="text-[#3E4C63]">{item.publisher}</span>
                </div>
                <h2 className="mt-1.5 font-serif text-lg font-bold">{item.title}</h2>
                <p className="mt-1 text-sm text-[#3E4C63]">{item.excerpt}</p>
                <Link
                  href={`/article/${item.id}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0A5CFF] hover:underline"
                >
                  Open story <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
