"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Zap,
  BookOpenText,
  ExternalLink,
  Sparkles,
  CalendarClock,
  GitBranch,
  BarChart3,
  Flame,
  Clock,
  Award,
  ArrowRight,
} from "lucide-react";
import { NewsSphereLogo } from "./Navbar";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

const READING_MODES = [
  {
    id: "quick",
    badge: "1 minute",
    title: "Quick Summary",
    description:
      "Three crisp bullet points, key numbers, and what changed today — ideal for busy mornings.",
    icon: Zap,
  },
  {
    id: "detailed",
    badge: "5–8 minutes",
    title: "Detailed Explanation",
    description:
      "Background context, stakeholder perspectives, and policy impact written in clear, calm prose.",
    icon: BookOpenText,
  },
  {
    id: "original",
    badge: "Source-attributed",
    title: "Original Coverage",
    description:
      "Read licensed full text where permitted, or a verified excerpt with direct attribution and link to the publisher.",
    icon: ExternalLink,
  },
];

const AI_QUICK_ACTIONS = [
  "Explain simply",
  "Why it matters",
  "Historical context",
  "Compare with yesterday",
  "Explain terms",
  "Summarize in 100 words",
];

const AI_RESPONSES: Record<string, string> = {
  "Explain simply":
    "Think of interest rates like the price of borrowing money. The central bank kept that price steady because inflation is cooling, but food prices are still unpredictable.",
  "Why it matters":
    "Home loan EMIs and business borrowing costs stay unchanged this quarter, giving small businesses predictable financing while bond markets stabilize.",
  "Historical context":
    "After 250 bps of tightening in 2022–2023, policy rates have held near multi-year highs; similar pauses in 2019 preceded gradual, data-dependent cuts.",
  "Compare with yesterday":
    "Yesterday's market preview expected a 25 bps cut; today's statement shifted consensus toward a Q2 move.",
  "Explain terms":
    "Repo rate: the rate at which the central bank lends short-term funds to commercial banks. Core inflation: price growth excluding volatile food and fuel.",
  "Summarize in 100 words":
    "The Monetary Policy Committee voted 5–1 to hold the benchmark rate steady at 6.5%. While core inflation eased to 4.1%, uneven monsoon distribution keeps food inflation elevated. Growth projections remain at 7.0% for the fiscal year.",
};

export function LandingSections() {
  const { language } = useAppStore();
  const t = TRANSLATIONS[language];
  const [activeAction, setActiveAction] = useState<string>("Explain simply");

  return (
    <>
      {/* 1. Three Reading Modes */}
      <section id="reading-modes" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A5CFF]">
              {t.readingModesEyebrow}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
              {t.readingModesTitle}
            </h2>
            <p className="mt-3 text-base text-[#3E4C63]">
              {t.readingModesSubtitle}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {READING_MODES.map((mode) => {
              const Icon = mode.icon;
              return (
                <article key={mode.id} className="ns-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F5FD] text-[#0A5CFF]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="rounded-full bg-[#E8F5FD] px-3 py-1 text-xs font-semibold text-[#0B1F4D]">
                        {mode.badge}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-bold text-[#0B1F4D]">{mode.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#3E4C63]">
                      {mode.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. AI Assistant Demo */}
      <section id="ai-demo" className="py-20 bg-[#E8F5FD]/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A5CFF]">
                {t.aiEyebrow}
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
                {t.aiTitle}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#3E4C63]">
                {t.aiSubtitle}
              </p>
              <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="AI quick actions">
                {AI_QUICK_ACTIONS.map((action) => (
                  <button
                    key={action}
                    type="button"
                    onClick={() => setActiveAction(action)}
                    aria-pressed={activeAction === action}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] ${
                      activeAction === action
                        ? "bg-[#0A5CFF] text-white shadow-sm"
                        : "bg-white text-[#0B1F4D] border border-[#0B1F4D]/15 hover:bg-[#F5FAFF]"
                    }`}
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="ns-card p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B1F4D]/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A5CFF] text-white">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0B1F4D]">NewsSphere Assistant</p>
                      <p className="text-xs font-medium text-[#3E4C63]">
                        AI-generated · Grounded in sample sources
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#E8F5FD] px-3 py-1 text-xs font-semibold text-[#0B1F4D]">
                    {activeAction}
                  </span>
                </div>

                <div className="mt-5 rounded-2xl bg-[#F4FAFF] p-4 border border-[#0A5CFF]/15">
                  <p className="font-serif text-base leading-relaxed text-[#0B1F4D]">
                    {AI_RESPONSES[activeAction]}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#3E4C63]">
                  <span>Sample sources: RBI Bulletin · Mint · Reuters (preview)</span>
                  <span className="font-semibold text-[#0A5CFF]">Fact &amp; context separated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Catch-up & Timelines (Distinct Product Showcase Layout) */}
      <section id="catch-up" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0A5CFF]">
              {t.catchUpEyebrow}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
              {t.catchUpTitle}
            </h2>
            <p className="mt-3 text-base text-[#3E4C63]">
              {t.catchUpSubtitle}
            </p>
          </div>

          <div className="mt-10 rounded-3xl border border-[#0B1F4D]/10 bg-[#F4FAFF] p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left: Catch-up Digest */}
              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl bg-white p-6 border border-[#0B1F4D]/10">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1F4D]">
                      <CalendarClock className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
                      Missed-day Catch-Up Digest
                    </div>
                    <span className="rounded-full bg-[#E8F5FD] px-2.5 py-1 text-xs font-semibold text-[#0B1F4D]">
                      3 days away
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#3E4C63]">
                    Prioritized by your selected topics and reading time.
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    {
                      tag: "India & Economy",
                      title: "Digital public infrastructure expands to 4 new sectors",
                    },
                    {
                      tag: "World",
                      title: "UN climate talks agree on adaptation finance framework",
                    },
                    {
                      tag: "Tech & AI",
                      title: "Open-source reasoning benchmarks updated for 2026",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-[#0B1F4D]/8 bg-[#F9FCFF] px-4 py-3"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#0A5CFF]">
                        {item.tag}
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-[#0B1F4D]">
                        {item.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Balanced 4-milestone Developing Story Timeline */}
              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl bg-white p-6 border border-[#0B1F4D]/10">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0B1F4D]">
                      <GitBranch className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
                      Developing Story Timeline
                    </div>
                    <span className="rounded-full bg-[#E8F5FD] px-2.5 py-1 text-xs font-semibold text-[#0B1F4D]">
                      4 milestones
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#3E4C63]">
                    Every update linked to its original reporting.
                  </p>
                </div>

                <ol className="mt-5 space-y-4 border-l-2 border-[#0A5CFF]/25 pl-4">
                  {[
                    { date: "Day 1", text: "Draft policy released for public consultation" },
                    { date: "Day 12", text: "Industry & academic feedback incorporated" },
                    { date: "Day 24", text: "Parliamentary committee tables revised bill" },
                    { date: "Today", text: "Final framework approved with phased rollout" },
                  ].map((step) => (
                    <li key={step.date} className="text-sm">
                      <span className="font-bold text-[#0A5CFF]">{step.date}: </span>
                      <span className="font-medium text-[#0B1F4D]">{step.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Habit Analytics (Clearly labeled Example Dashboard) */}
      <section id="features" className="py-20 bg-[#E8F5FD]/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0A5CFF] border border-[#0A5CFF]/15">
              {t.exampleDashboard}
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
              {t.habitTitle}
            </h2>
            <p className="mt-3 text-sm text-[#3E4C63]">
              {t.habitSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Flame, label: "Daily Streak", value: "14 Days", sub: "Sample personal best: 21" },
              { icon: Clock, label: "Reading Time", value: "18 min/day", sub: "Calm, focused pace" },
              { icon: Award, label: "Quiz Accuracy", value: "84%", sub: "From articles you read" },
              { icon: BarChart3, label: "Top Topic", value: "Economy & AI", sub: "14 categories total" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="ns-card p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F5FD] text-[#0A5CFF]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-xs font-semibold text-[#3E4C63]">{stat.label}</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0B1F4D]">{stat.value}</p>
                  <p className="mt-1 text-xs text-[#3E4C63]">{stat.sub}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Closing CTA */}
      <section className="bg-white py-16 border-t border-[#0B1F4D]/8">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
            {t.closingTitle}
          </h2>
          <p className="mt-3 text-base text-[#3E4C63]">
            {t.closingSubtitle}
          </p>
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="ns-pulse-cta inline-flex items-center gap-2 rounded-full bg-[#0A5CFF] px-8 py-4 text-base font-semibold text-white transition hover:bg-[#084CE0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] focus-visible:ring-offset-2"
            >
              {t.heroCtaPrimary}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer id="languages" className="border-t border-[#0B1F4D]/10 bg-[#F4FAFF] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <NewsSphereLogo className="h-8 w-8" />
            <div>
              <p className="text-base font-bold text-[#0B1F4D]">NewsSphere AI</p>
              <p className="text-xs font-medium text-[#3E4C63]">Read. Understand. Remember.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-[#3E4C63]">
            <span>About: NewsSphere AI</span>
            <span>Sources: Licensed RSS &amp; Official Publishers</span>
            <span>Privacy: Keys encrypted at rest, never logged</span>
            <span>·</span>
            <span>English, हिन्दी &amp; मराठी</span>
            <span>·</span>
            <span>WCAG 2.1 AA</span>
          </div>
        </div>
      </footer>
    </>
  );
}
