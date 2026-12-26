"use client";

import Link from "next/link";
import { CalendarClock, ArrowRight, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { FALLBACK_ARTICLES } from "@/lib/api";

export default function CatchUpPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Catch-Up Digest
            </h1>
            <p className="text-sm text-[#3E4C63]">
              The most important stories since your last visit, ranked by your interests.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1F4D] border border-[#0B1F4D]/12">
            <CalendarClock className="h-3.5 w-3.5 text-[#0A5CFF]" aria-hidden="true" />
            Since 3 days ago
          </span>
        </div>

        <div className="space-y-4">
          {FALLBACK_ARTICLES.map((article, idx) => (
            <article key={article.id} className="ns-card p-6 text-[#0B1F4D]">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-[#E8F5FD] px-2.5 py-1 font-semibold text-[#0A5CFF]">
                  #{idx + 1} Priority · {article.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[#3E4C63]">
                  <Sparkles className="h-3.5 w-3.5 text-[#0A5CFF]" aria-hidden="true" />
                  1 min brief
                </span>
              </div>
              <h2 className="mt-3 font-serif text-xl font-bold">{article.title}</h2>
              <p className="mt-1.5 text-sm text-[#3E4C63]">{article.excerpt}</p>
              <Link
                href={`/article/${article.id}`}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0A5CFF] hover:underline"
              >
                Read brief <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
