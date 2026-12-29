"use client";

import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { LandingSections } from "@/components/LandingSections";
import { useAppStore } from "@/store/useAppStore";

export default function HomePage() {
  const { theme } = useAppStore();
  const isDark = theme === "dark";

  return (
    <div
      data-theme={theme}
      className={`min-h-screen flex flex-col transition-colors ${
        isDark ? "bg-[#081226] text-slate-100" : "bg-[#E8F5FD] text-[#0B1F4D]"
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#0A5CFF] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <LandingSections />
      </main>
    </div>
  );
}
