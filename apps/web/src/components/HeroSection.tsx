"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Flame,
  MessageSquare,
  CheckCircle2,
  Globe,
  Clock,
  ArrowRight,
} from "lucide-react";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

const PHONE_PREVIEW = {
  EN: {
    feed: "Today's Feed",
    edition: "Morning Edition",
    left: "5 min left",
    tag: "Economy · Sample",
    min: "1 min",
    title: "Why central banks are pausing rate cuts this quarter",
    body: "Core inflation cooled to 4.1%, giving policymakers room to watch food supply chains before easing further.",
    quick: "Quick Summary",
    detailed: "Detailed",
    secondTag: "Science & AI",
    secondTitle: "Open-weight climate models cut forecast errors by 18%",
  },
  हिं: {
    feed: "आज की खबरें",
    edition: "प्रातःकालीन संस्करण",
    left: "5 मिनट शेष",
    tag: "अर्थव्यवस्था · नमूना",
    min: "1 मिनट",
    title: "इस तिमाही में केंद्रीय बैंक ब्याज दरों में कटौती क्यों रोक रहे हैं",
    body: "कोर महंगाई घटकर 4.1% पर आ गई है, जिससे नीति निर्माताओं को खाद्य कीमतों पर नज़र रखने का समय मिला है।",
    quick: "त्वरित सारांश",
    detailed: "विस्तृत",
    secondTag: "विज्ञान और AI",
    secondTitle: "ओपन-वेट जलवायु मॉडल ने पूर्वानुमान त्रुटि 18% कम की",
  },
  म: {
    feed: "आजच्या बातम्या",
    edition: "सकाळची आवृत्ती",
    left: "5 मिनिटे बाकी",
    tag: "अर्थव्यवस्था · नमुना",
    min: "1 मिनिट",
    title: "या तिमाहीत मध्यवर्ती बँका व्याजदर कपात का थांबवत आहेत",
    body: "मूळ महागाई 4.1% पर्यंत खाली आली आहे, त्यामुळे धोरणकर्त्यांना अन्न पुरवठ्यावर लक्ष ठेवता येत आहे.",
    quick: "जलद सारांश",
    detailed: "सविस्तर",
    secondTag: "विज्ञान आणि AI",
    secondTitle: "ओपन-वेट हवामान मॉडेलमुळे अंदाजातील त्रुटी 18% कमी",
  },
} as const;

export function HeroSection() {
  const { language } = useAppStore();
  const [lang, setLang] = useState<"EN" | "हिं" | "म">("EN");
  const t = TRANSLATIONS[language];
  const p = PHONE_PREVIEW[lang];

  return (
    <section className="relative overflow-hidden ns-hero-gradient pt-12 pb-20 sm:pt-16 sm:pb-24">
      {/* Faint concentric globe lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        viewBox="0 0 1440 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="1040" cy="340" r="180" stroke="#0A5CFF" strokeOpacity="0.09" strokeWidth="1.2" />
        <circle cx="1040" cy="340" r="280" stroke="#0A5CFF" strokeOpacity="0.08" strokeWidth="1.2" />
        <circle cx="1040" cy="340" r="390" stroke="#0A5CFF" strokeOpacity="0.07" strokeWidth="1.2" />
        <circle cx="1040" cy="340" r="510" stroke="#0A5CFF" strokeOpacity="0.05" strokeWidth="1.2" />
        <ellipse cx="1040" cy="340" rx="220" ry="390" stroke="#0A5CFF" strokeOpacity="0.06" strokeWidth="1" />
        <path d="M530 340H1440" stroke="#0A5CFF" strokeOpacity="0.06" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left column */}
        <div className="lg:col-span-6">
          <div className="ns-enter-16 inline-flex items-center gap-2 rounded-full border border-[#0A5CFF]/20 bg-white/95 px-4 py-2 text-sm font-semibold text-[#0B1F4D] shadow-sm shadow-[#0A5CFF]/10">
            <span className="h-2 w-2 rounded-full bg-[#0A5CFF]" aria-hidden="true" />
            {t.heroBadge}
          </div>

          <h1
            className="ns-enter-16 mt-6 text-4xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.08]"
            style={{ animationDelay: "80ms" }}
          >
            {t.heroTitlePrefix}{" "}
            <span className="text-[#0A5CFF]">{t.heroTitleAccent}</span>
          </h1>

          <p
            className="ns-enter-16 mt-5 max-w-xl text-lg leading-relaxed text-[#3E4C63] sm:text-xl"
            style={{ animationDelay: "160ms" }}
          >
            {t.heroSubtitle}
          </p>

          <div
            className="ns-enter-16 mt-8 flex flex-wrap items-center gap-4"
            style={{ animationDelay: "240ms" }}
          >
            <Link
              href="/auth"
              className="inline-flex items-center gap-2 rounded-full bg-[#0A5CFF] px-7 py-4 text-base font-semibold text-white shadow-lg shadow-[#0A5CFF]/25 transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-0.5 hover:bg-[#084CE0] hover:shadow-xl hover:shadow-[#0A5CFF]/35 focus:outline-none focus-visible:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#0A5CFF] focus-visible:ring-offset-2 focus-visible:shadow-xl"
            >
              {t.heroCtaPrimary}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#ai-demo"
              className="inline-flex items-center gap-2 rounded-full border border-[#0B1F4D]/15 bg-white px-7 py-4 text-base font-semibold text-[#0B1F4D] shadow-sm transition-[transform,box-shadow,background-color] duration-150 hover:-translate-y-0.5 hover:bg-[#F5FAFF] hover:shadow-md focus:outline-none focus-visible:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#0A5CFF] focus-visible:ring-offset-2 focus-visible:shadow-md"
            >
              {t.heroCtaSecondary}
            </a>
          </div>

          <p
            className="ns-enter-16 mt-6 text-sm font-medium text-[#3E4C63]"
            style={{ animationDelay: "320ms" }}
          >
            {t.heroFootnote}
          </p>
        </div>

        {/* Right column: Phone mockup + non-overlapping floating cards */}
        <div className="relative mx-auto flex w-full max-w-[520px] flex-col items-center lg:col-span-6 lg:max-w-none">
          <div className="relative flex w-full items-center justify-center">
            {/* Phone frame */}
            <div className="ns-enter-24 relative z-10 w-[290px] sm:w-[304px] rounded-[36px] border-[6px] border-[#0B1F4D] bg-white p-3.5 shadow-2xl shadow-[#0B1F4D]/15">
              {/* Notch */}
              <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[#0B1F4D]/15" />

              {/* Phone header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#0B1F4D]/10">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0A5CFF]">
                    {p.feed}
                  </p>
                  <p className="text-sm font-bold text-[#0B1F4D]">{p.edition}</p>
                </div>
                <span className="rounded-full bg-[#E8F5FD] px-2.5 py-1 text-[11px] font-semibold text-[#0B1F4D]">
                  {p.left}
                </span>
              </div>

              {/* Active article preview inside phone */}
              <div className="mt-3 rounded-2xl bg-[#F4FAFF] p-3.5 border border-[#0A5CFF]/15">
                <div className="flex items-center justify-between text-[11px] text-[#3E4C63]">
                  <span className="font-semibold text-[#0A5CFF]">{p.tag}</span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Clock className="h-3 w-3" aria-hidden="true" /> {p.min}
                  </span>
                </div>
                <h2 className="mt-1.5 font-serif text-base font-semibold leading-snug text-[#0B1F4D]">
                  {p.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#3E4C63]">
                  {p.body}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="rounded-full bg-[#0A5CFF] px-2.5 py-1 text-[10px] font-semibold text-white">
                    {p.quick}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-[#0B1F4D] border border-[#0B1F4D]/15">
                    {p.detailed}
                  </span>
                </div>
              </div>

              {/* Second headline */}
              <div className="mt-3 rounded-2xl bg-white p-3 border border-[#0B1F4D]/10">
                <span className="text-[11px] font-semibold text-[#3E4C63]">
                  {p.secondTag}
                </span>
                <p className="mt-0.5 text-xs font-semibold text-[#0B1F4D]">
                  {p.secondTitle}
                </p>
              </div>
            </div>

            {/* Floating Card 1: Reading Streak (top-left, clear of phone) */}
            <div className="ns-card ns-chip-float-1 absolute -left-2 md:-left-4 lg:-left-6 xl:left-0 top-8 z-20 hidden md:flex items-center gap-2.5 px-3.5 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Flame className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#3E4C63]">Example streak</p>
                <p className="text-sm font-bold text-[#0B1F4D]">14 days</p>
              </div>
            </div>

            {/* Floating Card 2: Quiz score (top-right, clear of phone) */}
            <div className="ns-card ns-chip-float-2 absolute -right-2 md:-right-4 lg:-right-6 xl:right-0 top-20 z-20 hidden md:flex items-center gap-2.5 px-3.5 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#3E4C63]">Quiz score</p>
                <p className="text-sm font-bold text-[#0B1F4D]">4 / 5 · 80%</p>
              </div>
            </div>

            {/* Floating Card 3: Ask AI (bottom-left, clear of phone) */}
            <div className="ns-card ns-chip-float-3 absolute -left-2 md:-left-4 lg:-left-6 xl:left-0 bottom-12 z-20 hidden md:flex items-center gap-2.5 px-3.5 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A5CFF] text-white">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#0B1F4D]">Ask AI</p>
                <p className="text-[11px] font-medium text-[#3E4C63]">Cited &amp; context-aware</p>
              </div>
            </div>
          </div>

          {/* Language toggle cleanly below phone */}
          <div
            className="ns-card ns-chip-enter mt-5 flex items-center gap-2.5 px-4 py-2"
            style={{ animationDelay: "1160ms" }}
          >
            <Globe className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
            <div className="flex items-center gap-1" role="group" aria-label="Preview language toggle">
              {(["EN", "हिं", "म"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] ${
                    lang === code
                      ? "bg-[#0A5CFF] text-white"
                      : "text-[#3E4C63] hover:bg-[#E8F5FD]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
