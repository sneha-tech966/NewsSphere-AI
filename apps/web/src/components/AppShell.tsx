"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Search,
  Bookmark,
  CalendarClock,
  GitBranch,
  Award,
  BarChart3,
  Settings,
  Moon,
  Sun,
  Globe,
  LogOut,
} from "lucide-react";
import { NewsSphereLogo } from "./Navbar";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore, type LanguageCode } from "@/store/useAppStore";

const NAV_ITEMS = [
  { label: "Home Feed", href: "/feed", icon: Home },
  { label: "Search", href: "/search", icon: Search },
  { label: "Saved", href: "/saved", icon: Bookmark },
  { label: "Catch-up", href: "/catch-up", icon: CalendarClock },
  { label: "Timelines", href: "/timelines", icon: GitBranch },
  { label: "Quizzes", href: "/quizzes", icon: Award },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, language, setLanguage } = useAppStore();
  const t = TRANSLATIONS[language];
  const isDark = theme === "dark";

  function handleLogout() {
    localStorage.removeItem("newssphere_user");
    router.push("/");
  }

  const navItems = [
    { label: t.navFeed, href: "/feed", icon: Home },
    { label: t.navSearch, href: "/search", icon: Search },
    { label: t.navSaved, href: "/saved", icon: Bookmark },
    { label: t.navCatchUp, href: "/catch-up", icon: CalendarClock },
    { label: t.navTimelines, href: "/timelines", icon: GitBranch },
    { label: t.navQuizzes, href: "/quizzes", icon: Award },
    { label: t.navAnalytics, href: "/analytics", icon: BarChart3 },
    { label: t.navSettings, href: "/settings", icon: Settings },
  ];

  return (
    <div
      data-theme={theme}
      className={`min-h-screen flex flex-col md:flex-row transition-colors ${
        isDark ? "bg-[#081226] text-slate-100" : "bg-[#E8F5FD] text-[#0B1F4D]"
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex md:w-64 md:flex-col md:justify-between border-r px-4 py-6 ${
          isDark
            ? "border-slate-800 bg-[#0D1A33]"
            : "border-[#0B1F4D]/10 bg-white"
        }`}
        aria-label="App navigation"
      >
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-2">
            <NewsSphereLogo className="h-8 w-8" />
            <span className="text-lg font-bold tracking-tight">
              NewsSphere <span className="text-[#0A5CFF]">AI</span>
            </span>
          </Link>

          <nav className="mt-8 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5CFF] ${
                    active
                      ? "bg-[#0A5CFF] text-white"
                      : isDark
                      ? "text-slate-300 hover:bg-slate-800"
                      : "text-[#3E4C63] hover:bg-[#E8F5FD]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#0B1F4D]/10 pt-4">
          <div className="flex items-center justify-between px-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <Globe className="h-3.5 w-3.5 text-[#0A5CFF]" aria-hidden="true" />
              Language
            </span>
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-slate-100"
                  : "border-[#0B1F4D]/15 bg-[#F4FAFF] text-[#0B1F4D]"
              }`}
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
              isDark
                ? "bg-slate-800 text-slate-100 hover:bg-slate-700"
                : "bg-[#F4FAFF] text-[#0B1F4D] hover:bg-[#E8F5FD]"
            }`}
          >
            <span>{isDark ? "Light mode" : "Dark mode"}</span>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <span>{t.logout}</span>
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Mobile top bar */}
        <header
          className={`flex md:hidden items-center justify-between border-b px-4 py-3 ${
            isDark
              ? "border-slate-800 bg-[#0D1A33]"
              : "border-[#0B1F4D]/10 bg-white"
          }`}
        >
          <Link href="/" className="flex items-center gap-2">
            <NewsSphereLogo className="h-7 w-7" />
            <span className="text-base font-bold">NewsSphere AI</span>
          </Link>
          <div className="flex items-center gap-2">
            <select
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                isDark
                  ? "border-slate-700 bg-slate-800 text-slate-100"
                  : "border-[#0B1F4D]/15 bg-[#F4FAFF] text-[#0B1F4D]"
              }`}
            >
              <option value="en">EN</option>
              <option value="hi">हिं</option>
              <option value="mr">म</option>
            </select>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg p-2 hover:bg-[#E8F5FD]/50"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav
        className={`fixed bottom-0 inset-x-0 z-30 flex md:hidden items-center justify-around border-t py-2 ${
          isDark
            ? "border-slate-800 bg-[#0D1A33]"
            : "border-[#0B1F4D]/10 bg-white"
        }`}
        aria-label="Mobile navigation"
      >
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-semibold ${
                active ? "text-[#0A5CFF]" : isDark ? "text-slate-400" : "text-[#3E4C63]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
