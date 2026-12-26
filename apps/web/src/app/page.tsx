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
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <LandingSections />
      </main>
    </div>
  );
}
