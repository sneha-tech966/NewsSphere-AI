"use client";

import { useEffect, useState } from "react";
import { Flame, Clock, BookOpen, BarChart3, Target } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface ReadingLogEntry {
  articleId: number;
  category: string;
  minutes: number;
  date: string;
  loggedAt?: number;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AnalyticsPage() {
  const [logs, setLogs] = useState<ReadingLogEntry[]>([]);
  const [dailyGoal, setDailyGoal] = useState(5);
  const [todayStr, setTodayStr] = useState("");

  useEffect(() => {
    setTodayStr(new Date().toISOString().slice(0, 10));
    try {
      const raw = localStorage.getItem("newssphere_reading_logs");
      if (raw) setLogs(JSON.parse(raw));
      const prefsRaw = localStorage.getItem("newssphere_prefs");
      if (prefsRaw) {
        const p = JSON.parse(prefsRaw);
        if (typeof p.dailyMinutes === "number") setDailyGoal(p.dailyMinutes);
      }
    } catch {
      // ignore
    }
  }, []);

  const todayCount = todayStr ? logs.filter((l) => l.date === todayStr).length : 0;
  const totalArticles = logs.length;
  const totalMinutes = logs.reduce((acc, l) => acc + l.minutes, 0);

  // Real-time streak: consecutive days ending today (or yesterday) meeting dailyGoal
  const countsByDate: Record<string, number> = {};
  for (const l of logs) {
    countsByDate[l.date] = (countsByDate[l.date] || 0) + 1;
  }
  const lastReadAt = logs.reduce((max, l) => Math.max(max, l.loggedAt || new Date(l.date).getTime()), 0);
  const within24h = todayStr ? Date.now() - lastReadAt <= 24 * 60 * 60 * 1000 : false;

  let streak = 0;
  if (todayStr && within24h) {
    const baseDate = new Date(todayStr);
    for (let i = 0; i < 365; i++) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if ((countsByDate[key] || 0) >= dailyGoal) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
  }

  const categoryCounts: Record<string, number> = {};
  for (const l of logs) {
    categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1;
  }
  const favoriteCategory =
    Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "None yet";

  // LeetCode-style 84-day (12-week) heatmap
  const heatmapDays = todayStr
    ? Array.from({ length: 84 }, (_, idx) => {
        const d = new Date(todayStr);
        d.setDate(d.getDate() - (83 - idx));
        const key = d.toISOString().slice(0, 10);
        return { date: key, count: countsByDate[key] || 0 };
      })
    : [];

  const weeklyData = DAYS.map((day, idx) => {
    const dayMinutes = logs
      .filter((l) => {
        const d = new Date(l.date);
        const jsDay = d.getDay();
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
            Evaluation &amp; Reading Analytics
          </h1>
          <p className="text-sm text-[#3E4C63]">
            Real-time streak, daily goal progress, and 12-week activity heatmap.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Flame, label: "Current Streak", value: `${streak} Days`, sub: `Goal: ${dailyGoal}/day` },
            { icon: Target, label: "Today's Progress", value: `${todayCount} / ${dailyGoal}`, sub: todayCount >= dailyGoal ? "Goal met!" : "Keep reading" },
            { icon: BookOpen, label: "Articles Completed", value: `${totalArticles}`, sub: `${totalMinutes} min total` },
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

        {/* LeetCode-style 12-week Activity Heatmap */}
        <div className="ns-card p-6 text-[#0B1F4D]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">12-Week Reading Activity</h2>
            <span className="text-xs text-[#3E4C63]">{totalArticles} reads logged</span>
          </div>
          <div className="mt-4 grid grid-cols-12 sm:grid-cols-14 md:grid-flow-col md:grid-rows-7 gap-1.5">
            {heatmapDays.map((cell) => (
              <div
                key={cell.date}
                title={`${cell.date}: ${cell.count} articles`}
                className={`h-3.5 w-3.5 rounded-sm ${
                  cell.count === 0
                    ? "bg-[#E8F5FD]"
                    : cell.count < dailyGoal
                    ? "bg-[#60A5FA]"
                    : "bg-[#0A5CFF]"
                }`}
              />
            ))}
          </div>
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
