"use client";

import { useEffect, useState } from "react";
import { Flame, Clock, BookOpen, BarChart3 } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface ReadingLogEntry {
  articleId: number;
  category: string;
  minutes: number;
  date: string;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AnalyticsPage() {
  const [logs, setLogs] = useState<ReadingLogEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("newssphere_reading_logs");
      if (raw) setLogs(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const totalArticles = logs.length;
  const totalMinutes = logs.reduce((acc, l) => acc + l.minutes, 0);
  const uniqueDays = new Set(logs.map((l) => l.date)).size;

  const categoryCounts: Record<string, number> = {};
  for (const l of logs) {
    categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1;
  }
  const favoriteCategory =
    Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "None yet";

  const weeklyData = DAYS.map((day, idx) => {
    const dayMinutes = logs
      .filter((l) => {
        const d = new Date(l.date);
        const jsDay = d.getDay(); // 0=Sun..6=Sat
        const monIdx = jsDay === 0 ? 6 : jsDay - 1;
        return monIdx === idx;
      })
      .reduce((acc, l) => acc + l.minutes, 0);
    return { day, minutes: dayMinutes };
  });

  const maxMinutes = Math.max(1, ...weeklyData.map((d) => d.minutes));

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Reading Analytics
          </h1>
          <p className="text-sm text-[#3E4C63]">
            Your real reading streak, completed articles, and favorite categories.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Flame, label: "Active Days", value: `${uniqueDays} Days`, sub: "Tracked from your reading" },
            { icon: BookOpen, label: "Articles Completed", value: `${totalArticles}`, sub: "Total read" },
            { icon: Clock, label: "Reading Time", value: `${totalMinutes} min`, sub: "Total logged" },
            { icon: BarChart3, label: "Favorite Category", value: favoriteCategory, sub: "Most read topic" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="ns-card p-5 text-[#0B1F4D]">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F5FD] text-[#0A5CFF]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <p className="mt-3 text-xs font-medium text-[#3E4C63]">{stat.label}</p>
                <p className="mt-1 text-2xl font-extrabold">{stat.value}</p>
                <p className="mt-0.5 text-xs text-[#3E4C63]">{stat.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Weekly progress bar chart */}
        <div className="ns-card p-6 text-[#0B1F4D]">
          <h2 className="text-base font-bold">Weekly Reading Progress (minutes)</h2>
          <div className="mt-6 flex items-end justify-between gap-3 h-44">
            {weeklyData.map((d) => {
              const heightPct = d.minutes > 0 ? Math.max(8, Math.round((d.minutes / maxMinutes) * 100)) : 0;
              return (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#3E4C63]">{d.minutes}m</span>
                  <div className="w-full max-w-[36px] rounded-t-lg bg-[#E8F5FD] h-28 flex items-end">
                    <div
                      className="w-full rounded-t-lg bg-[#0A5CFF] transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
