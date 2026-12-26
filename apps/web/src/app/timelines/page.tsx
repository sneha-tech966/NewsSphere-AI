"use client";

import { GitBranch, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const TIMELINE_EVENTS = [
  {
    date: "Jan 15, 2026",
    title: "Draft framework published",
    summary: "Initial interoperability standards released for public comment.",
    source: "NewsSphere Sample Wire",
    url: "https://example.com/timeline/1",
  },
  {
    date: "Mar 02, 2026",
    title: "Industry & academic feedback incorporated",
    summary: "Consent-based data sharing rules refined after 400+ submissions.",
    source: "NewsSphere Sample Wire",
    url: "https://example.com/timeline/2",
  },
  {
    date: "Jun 10, 2026",
    title: "Pilot launched in 4 sectors",
    summary: "Regional banks and universities joined the open verification pilot.",
    source: "NewsSphere Sample Wire",
    url: "https://example.com/timeline/3",
  },
];

export default function TimelinesPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Developing Story Timelines
          </h1>
          <p className="text-sm text-[#3E4C63]">
            See how major stories evolved over time, with every milestone linked to its source.
          </p>
        </div>

        <div className="ns-card p-6 sm:p-8 text-[#0B1F4D]">
          <div className="flex items-center gap-2 text-sm font-bold">
            <GitBranch className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
            Digital Public Infrastructure Expansion (2026)
          </div>

          <ol className="mt-6 space-y-6 border-l-2 border-[#0A5CFF]/25 pl-5">
            {TIMELINE_EVENTS.map((ev) => (
              <li key={ev.date} className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0A5CFF]">
                  {ev.date}
                </span>
                <h2 className="font-serif text-lg font-bold">{ev.title}</h2>
                <p className="text-sm text-[#3E4C63]">{ev.summary}</p>
                <a
                  href={ev.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A5CFF] hover:underline"
                >
                  Source: {ev.source}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </AppShell>
  );
}
