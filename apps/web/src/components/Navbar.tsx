"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, Moon, Sun, Globe } from "lucide-react";
import { useAppStore, type LanguageCode } from "@/store/useAppStore";
import { TRANSLATIONS } from "@/lib/i18n";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Reading modes", href: "#reading-modes" },
  { label: "Catch-up", href: "#catch-up" },
  { label: "Languages", href: "#languages" },
];

export function NewsSphereLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="16" fill="#0A5CFF" />
      <circle cx="18" cy="18" r="11.5" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.25" />
      <ellipse cx="18" cy="18" rx="6.5" ry="11.5" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.25" />
      <path d="M6.5 18H29.5" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.25" />
      <circle cx="24" cy="12" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme, language, setLanguage } = useAppStore();
  const t = TRANSLATIONS[language];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const navLinks = [
    { label: t.navFeatures, href: "#features" },
    { label: t.navReadingModes, href: "#reading-modes" },
    { label: t.navCatchUpLink, href: "#catch-up" },
    { label: t.navLanguages, href: "#languages" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 bg-[#E8F5FD]/85 backdrop-blur-md transition-colors ${
        scrolled ? "border-b border-[#0B1F4D]/10 shadow-xs" : "border-b border-transparent"
      }`}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8"
        aria-label="Primary navigation"
      >
        <Link href="/" className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] rounded-lg">
          <NewsSphereLogo className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight text-[#0B1F4D]">
            NewsSphere <span className="text-[#0A5CFF]">AI</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-base font-medium text-[#3E4C63] transition-colors hover:text-[#0B1F4D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] rounded"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <div className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 border border-[#0B1F4D]/10">
            <Globe className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-semibold text-[#0B1F4D] focus:outline-none"
            >
              <option value="en">EN</option>
              <option value="hi">हिं</option>
              <option value="mr">म</option>
            </select>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="rounded-full bg-white/80 p-2.5 text-[#0B1F4D] border border-[#0B1F4D]/10 hover:bg-white"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link
            href="/auth"
            className="rounded-full bg-[#0A5CFF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#0A5CFF]/25 transition hover:bg-[#084CE0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] focus-visible:ring-offset-2"
          >
            {t.signInGetStarted}
          </Link>
        </div>

        {/* Mobile controls + menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <div className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 border border-[#0B1F4D]/10">
            <Globe className="h-3.5 w-3.5 text-[#0A5CFF]" aria-hidden="true" />
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-semibold text-[#0B1F4D] focus:outline-none"
            >
              <option value="en">EN</option>
              <option value="hi">हिं</option>
              <option value="mr">म</option>
            </select>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="rounded-full bg-white/80 p-2 text-[#0B1F4D] border border-[#0B1F4D]/10"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl p-2 text-[#0B1F4D] hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF]"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#0B1F4D]/8 bg-white/95 px-4 py-4 backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-base font-medium text-[#0B1F4D] hover:bg-[#E8F5FD]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/auth"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center rounded-full bg-[#0A5CFF] px-5 py-2.5 text-sm font-semibold text-white"
            >
              {t.signInGetStarted}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
