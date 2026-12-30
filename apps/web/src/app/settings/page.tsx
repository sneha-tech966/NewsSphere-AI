"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, Plus, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ALL_CATEGORIES } from "@/lib/api";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

const ALL_PROVIDERS = [
  { id: "gemini", label: "Google Gemini" },
  { id: "openai", label: "OpenAI" },
  { id: "anthropic", label: "Anthropic" },
  { id: "xai", label: "xAI" },
  { id: "perplexity", label: "Perplexity" },
  { id: "mistral", label: "Mistral" },
  { id: "ollama", label: "Ollama (Server-reachable URL)" },
  { id: "other", label: "Other (Custom endpoint)" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { language } = useAppStore();
  const t = TRANSLATIONS[language];

  const [interests, setInterests] = useState<string[]>(["economy", "ai", "science", "india"]);
  const [customInterest, setCustomInterest] = useState("");
  const [showOtherInterest, setShowOtherInterest] = useState(false);

  const [dailyMinutes, setDailyMinutes] = useState(5);
  const [goalUnit, setGoalUnit] = useState<"minutes" | "articles">("articles");
  const [goalLockedUntil, setGoalLockedUntil] = useState<number>(0);
  const [isGoalLocked, setIsGoalLocked] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState("08:00");
  const [reminderFrequency, setReminderFrequency] = useState<"daily" | "weekdays" | "weekends">("daily");
  const [reminderChannel, setReminderChannel] = useState<"in-app" | "browser" | "email">("in-app");

  const [region, setRegion] = useState("india");
  const [summaryStyle, setSummaryStyle] = useState("concise");
  const [complexity, setComplexity] = useState("standard");
  const [quizDifficulty, setQuizDifficulty] = useState("medium");

  const [aiProvider, setAiProvider] = useState("gemini");
  const [useOwnKey, setUseOwnKey] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [ollamaUrl, setOllamaUrl] = useState("");
  const [customEndpoint, setCustomEndpoint] = useState("");

  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("newssphere_prefs");
      if (raw) {
        const p = JSON.parse(raw);
        if (Array.isArray(p.interests)) setInterests(p.interests);
        if (typeof p.dailyMinutes === "number") setDailyMinutes(p.dailyMinutes);
        if (p.goalUnit) setGoalUnit(p.goalUnit);
        if (typeof p.goalLockedUntil === "number") {
          setGoalLockedUntil(p.goalLockedUntil);
          setIsGoalLocked(p.goalLockedUntil > Date.now());
        }
        if (typeof p.notificationsEnabled === "boolean")
          setNotificationsEnabled(p.notificationsEnabled);
        if (p.reminderTime) setReminderTime(p.reminderTime);
        if (p.reminderFrequency) setReminderFrequency(p.reminderFrequency);
        if (p.reminderChannel) setReminderChannel(p.reminderChannel);
        if (p.region) setRegion(p.region);
        if (p.summaryStyle) setSummaryStyle(p.summaryStyle);
        if (p.complexity) setComplexity(p.complexity);
        if (p.quizDifficulty) setQuizDifficulty(p.quizDifficulty);
        if (p.aiProvider) setAiProvider(p.aiProvider);
        if (typeof p.useOwnKey === "boolean") setUseOwnKey(p.useOwnKey);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleInterest(slug: string) {
    setInterests((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
    setStatusMsg(null);
  }

  function addCustomInterest() {
    const trimmed = customInterest.trim().toLowerCase();
    if (!trimmed) return;
    if (!interests.includes(trimmed)) {
      setInterests((prev) => [...prev, trimmed]);
    }
    setCustomInterest("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);

    if (useOwnKey && aiProvider !== "ollama" && !apiKey.trim()) {
      setStatusMsg({ type: "err", text: "Please enter an API key or uncheck 'Use my own API key'." });
      return;
    }

    if (notificationsEnabled && reminderChannel === "browser" && typeof Notification !== "undefined") {
      if (Notification.permission === "default") {
        await Notification.requestPermission().catch(() => null);
      }
    }

    const nextLock =
      goalLockedUntil > Date.now()
        ? goalLockedUntil
        : Date.now() + 24 * 60 * 60 * 1000;

    const prefs = {
      interests,
      dailyMinutes,
      goalUnit,
      goalLockedUntil: nextLock,
      notificationsEnabled,
      reminderTime,
      reminderFrequency,
      reminderChannel,
      region,
      summaryStyle,
      complexity,
      quizDifficulty,
      aiProvider,
      useOwnKey,
    };
    localStorage.setItem("newssphere_prefs", JSON.stringify(prefs));
    try {
      const uRaw = localStorage.getItem("newssphere_user");
      if (uRaw) {
        const u = JSON.parse(uRaw);
        if (u?.email) localStorage.setItem(`newssphere_prefs_${u.email}`, JSON.stringify(prefs));
      }
    } catch {
      // ignore
    }

    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000")
        .trim()
        .replace(/\/+$/, "");
      const res = await fetch(`${apiBase}/api/settings/providers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: aiProvider,
          api_key: useOwnKey ? apiKey : "",
          ollama_base_url: aiProvider === "ollama" ? ollamaUrl : customEndpoint || null,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setStatusMsg({ type: "err", text: errData.detail || "API key validation failed." });
        return;
      }
    } catch {
      // Backend offline: preferences still saved locally
    }

    setStatusMsg({ type: "ok", text: t.preferencesSaved });
    router.push("/feed");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t.settingsTitle}
          </h1>
          <p className="text-sm text-[#3E4C63]">{t.settingsSubtitle}</p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Interests */}
          <section className="ns-card p-6 text-[#0B1F4D]">
            <h2 className="text-base font-bold">Your Interests</h2>
            <p className="mt-1 text-xs text-[#3E4C63]">
              Select topics or add your own custom interests for feed personalization.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {ALL_CATEGORIES.filter((c) => c.slug !== "all").map((cat) => {
                const active = interests.includes(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => toggleInterest(cat.slug)}
                    aria-pressed={active}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#0A5CFF] text-white"
                        : "bg-[#F4FAFF] text-[#0B1F4D] border border-[#0B1F4D]/12"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
              {interests
                .filter((i) => !ALL_CATEGORIES.some((c) => c.slug === i))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleInterest(custom)}
                    className="rounded-full bg-[#0A5CFF] px-3.5 py-1.5 text-xs font-semibold text-white capitalize"
                  >
                    {custom} ×
                  </button>
                ))}
              <button
                type="button"
                onClick={() => setShowOtherInterest((v) => !v)}
                className="rounded-full border border-dashed border-[#0A5CFF] px-3.5 py-1.5 text-xs font-semibold text-[#0A5CFF]"
              >
                + Other
              </button>
            </div>

            {showOtherInterest && (
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={customInterest}
                  onChange={(e) => setCustomInterest(e.target.value)}
                  placeholder="Enter custom topic (e.g. Robotics, Geopolitics)..."
                  className="flex-1 rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={addCustomInterest}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0A5CFF] px-3 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            )}
          </section>

          {/* Reading Goal & Reminders */}
          <section className="ns-card p-6 text-[#0B1F4D] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Daily Reading Goal &amp; Reminders</h2>
              {isGoalLocked && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700">
                  Locked for 24h to protect streak fairness
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <span>Daily goal:</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  disabled={isGoalLocked}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  aria-label="Daily goal amount"
                  className="w-16 rounded-lg border border-[#0B1F4D]/15 bg-[#F4FAFF] px-2 py-1 text-sm font-bold text-[#0A5CFF] disabled:opacity-60"
                />
                <select
                  disabled={isGoalLocked}
                  value={goalUnit}
                  onChange={(e) => setGoalUnit(e.target.value as "minutes" | "articles")}
                  aria-label="Goal unit"
                  className="rounded-lg border border-[#0B1F4D]/15 bg-[#F4FAFF] px-2 py-1 text-xs font-semibold disabled:opacity-60"
                >
                  <option value="articles">articles/day</option>
                  <option value="minutes">min/day</option>
                </select>
              </div>
              <input
                type="range"
                min={1}
                max={60}
                disabled={isGoalLocked}
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                aria-label="Daily goal slider"
                className="w-40 accent-[#0A5CFF] disabled:opacity-60"
              />
            </div>

            <div className="border-t border-[#0B1F4D]/10 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
                  <span className="text-sm font-medium">Daily reading reminder</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={notificationsEnabled}
                  onClick={() => setNotificationsEnabled((v) => !v)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                    notificationsEnabled
                      ? "bg-[#0A5CFF] text-white"
                      : "bg-[#F4FAFF] text-[#3E4C63]"
                  }`}
                >
                  {notificationsEnabled ? "On" : "Off"}
                </button>
              </div>

              {notificationsEnabled && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    aria-label="Reminder time"
                    className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  />
                  <select
                    value={reminderFrequency}
                    onChange={(e) =>
                      setReminderFrequency(e.target.value as "daily" | "weekdays" | "weekends")
                    }
                    aria-label="Reminder frequency"
                    className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    <option value="daily">Every day</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekends">Weekends</option>
                  </select>
                  <select
                    value={reminderChannel}
                    onChange={(e) =>
                      setReminderChannel(e.target.value as "in-app" | "browser" | "email")
                    }
                    aria-label="Notification channel"
                    className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    <option value="in-app">In-app alert</option>
                    <option value="browser">Browser push</option>
                    <option value="email">Email digest</option>
                  </select>
                </div>
              )}
            </div>
          </section>

          {/* Additional Personalization */}
          <section className="ns-card p-6 text-[#0B1F4D] space-y-4">
            <h2 className="text-base font-bold">Reading &amp; Quiz Preferences</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-1">Primary Region</label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                >
                  <option value="india">India</option>
                  <option value="global">Global</option>
                  <option value="us">United States</option>
                  <option value="europe">Europe</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Summary Style</label>
                <select
                  value={summaryStyle}
                  onChange={(e) => setSummaryStyle(e.target.value)}
                  className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                >
                  <option value="concise">Concise bullets</option>
                  <option value="narrative">Narrative explainer</option>
                  <option value="exam">Exam / UPSC focus</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Content Complexity</label>
                <select
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                >
                  <option value="simple">Simple &amp; accessible</option>
                  <option value="standard">Standard</option>
                  <option value="advanced">Deep analytical</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Default Quiz Difficulty</label>
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value)}
                  className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
          </section>

          {/* AI Provider */}
          <section className="ns-card p-6 text-[#0B1F4D] space-y-4">
            <div>
              <h2 className="text-base font-bold">AI Provider</h2>
              <p className="mt-1 text-xs text-[#3E4C63]">
                Google Gemini is used by default. Keys are encrypted at rest, never returned to the browser, and never logged.
              </p>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1F4D]">
              <input
                type="checkbox"
                checked={useOwnKey}
                onChange={(e) => setUseOwnKey(e.target.checked)}
                className="rounded accent-[#0A5CFF]"
              />
              Use my own API key
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                aria-label="AI Provider"
                value={aiProvider}
                onChange={(e) => setAiProvider(e.target.value)}
                className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-sm"
              >
                {(useOwnKey ? ALL_PROVIDERS : ALL_PROVIDERS.slice(0, 1)).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>

              {useOwnKey && aiProvider !== "ollama" && (
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={`Enter ${aiProvider} API key...`}
                  aria-label="Provider API key"
                  className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-sm"
                />
              )}

              {useOwnKey && aiProvider === "ollama" && (
                <input
                  type="url"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  placeholder="https://your-ollama-host.example.com"
                  aria-label="Ollama server-reachable URL"
                  className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-sm"
                />
              )}

              {useOwnKey && aiProvider === "other" && (
                <input
                  type="url"
                  value={customEndpoint}
                  onChange={(e) => setCustomEndpoint(e.target.value)}
                  placeholder="https://custom-llm-endpoint.example.com/v1"
                  aria-label="Custom provider endpoint"
                  className="rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-sm sm:col-span-2"
                />
              )}
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-[#0A5CFF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#084CE0]"
            >
              {t.savePreferences}
            </button>
            {statusMsg && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  statusMsg.type === "ok" ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {statusMsg.type === "ok" ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                {statusMsg.text}
              </span>
            )}
          </div>
        </form>
      </div>
    </AppShell>
  );
}
