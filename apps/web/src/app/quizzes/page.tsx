"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  XCircle,
  Sparkles,
  ExternalLink,
  RotateCcw,
  Shuffle,
  Layers,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ALL_CATEGORIES } from "@/lib/api";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

interface QuizQuestion {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  type: string;
  difficulty: string;
  article_id: number;
  source: string;
  source_url: string;
}

interface Flashcard {
  id: number;
  type: string;
  front: string;
  back: string;
  source: string;
  source_url: string;
  category: string;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000")
  .trim()
  .replace(/\/+$/, "");

export default function QuizzesPage() {
  const { language } = useAppStore();
  const t = TRANSLATIONS[language];

  const [activeTab, setActiveTab] = useState<"quiz" | "flashcards">("quiz");

  // Quiz state
  const [sourceType, setSourceType] = useState<"read_today" | "today" | "7d" | "30d">("today");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [numQuestions, setNumQuestions] = useState(3);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Flashcards state
  const [fcSource, setFcSource] = useState<"read" | "all">("read");
  const [fcCategory, setFcCategory] = useState("all");
  const [fcLimit, setFcLimit] = useState(6);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [fcIndex, setFcIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [fcRatings, setFcRatings] = useState<Record<number, "again" | "almost" | "got_it">>({});
  const [fcLoading, setFcLoading] = useState(false);
  const [fcLoadedOnce, setFcLoadedOnce] = useState(false);

  function getReadArticleIds(): number[] {
    try {
      const raw = localStorage.getItem("newssphere_reading_logs");
      if (!raw) return [];
      const logs = JSON.parse(raw) as { articleId: number }[];
      return Array.from(new Set(logs.map((l) => l.articleId)));
    } catch {
      return [];
    }
  }

  async function generateQuiz() {
    setLoading(true);
    setError(null);
    setSubmitted(false);
    setAnswers({});
    try {
      const res = await fetch(`${API_BASE}/api/quizzes/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_type: sourceType,
          difficulty,
          num_questions: numQuestions,
          article_ids: sourceType === "read_today" ? getReadArticleIds() : [],
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (!data.enough_articles) {
        setError(data.message || "Not enough articles in this range. Try a wider time range.");
        setQuestions([]);
        return;
      }
      setQuestions(data.questions || []);
    } catch {
      setError("Could not reach the backend to generate quiz questions.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmitQuiz() {
    setSubmitted(true);
    try {
      const score = questions.reduce(
        (acc, q, idx) => (answers[idx] === q.correct_index ? acc + 1 : acc),
        0
      );
      const raw = localStorage.getItem("newssphere_quiz_logs");
      const logs = raw ? JSON.parse(raw) : [];
      logs.push({
        date: new Date().toISOString().slice(0, 10),
        difficulty,
        score,
        total: questions.length,
      });
      localStorage.setItem("newssphere_quiz_logs", JSON.stringify(logs));
    } catch {
      // ignore
    }
  }

  function retryMissed() {
    const missed = questions.filter((q, idx) => answers[idx] !== q.correct_index);
    if (missed.length === 0) return;
    setQuestions(missed);
    setAnswers({});
    setSubmitted(false);
  }

  async function loadFlashcards() {
    setFcLoading(true);
    setFcLoadedOnce(true);
    setFlipped(false);
    setFcIndex(0);
    setFcRatings({});
    try {
      const ids = fcSource === "read" ? getReadArticleIds() : [];
      if (fcSource === "read" && ids.length === 0) {
        setCards([]);
        return;
      }
      const res = await fetch(`${API_BASE}/api/quizzes/flashcards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          article_ids: ids,
          category: fcCategory,
          limit: fcLimit,
          language,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setCards(data.cards || []);
    } catch {
      setCards([]);
    } finally {
      setFcLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab !== "flashcards" || cards.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === "ArrowRight") {
        setFlipped(false);
        setFcIndex((i) => Math.min(cards.length - 1, i + 1));
      } else if (e.code === "ArrowLeft") {
        setFlipped(false);
        setFcIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTab, cards.length]);

  const score = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correct_index ? acc + 1 : acc),
    0
  );

  const currentCard = cards[fcIndex];

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t.quizTitle}
            </h1>
            <p className="text-sm text-[#3E4C63]">{t.quizSubtitle}</p>
          </div>

          <div className="flex rounded-full bg-white p-1 border border-[#0B1F4D]/12">
            <button
              type="button"
              onClick={() => setActiveTab("quiz")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                activeTab === "quiz" ? "bg-[#0A5CFF] text-white" : "text-[#3E4C63]"
              }`}
            >
              Quiz
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("flashcards")}
              className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold ${
                activeTab === "flashcards" ? "bg-[#0A5CFF] text-white" : "text-[#3E4C63]"
              }`}
            >
              <Layers className="h-3.5 w-3.5" /> Flashcards
            </button>
          </div>
        </div>

        {activeTab === "quiz" && (
          <>
            <div className="ns-card p-5 text-[#0B1F4D] space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Source &amp; Time Range</label>
                  <select
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as typeof sourceType)}
                    className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    <option value="read_today">News I read today</option>
                    <option value="today">Today&apos;s news</option>
                    <option value="7d">Past 7 days</option>
                    <option value="30d">Past 30 days</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
                    className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    <option value="easy">Easy (Recall)</option>
                    <option value="medium">Medium (Understanding)</option>
                    <option value="hard">Hard (Analysis)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Questions</label>
                  <select
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    <option value={3}>3 questions</option>
                    <option value={5}>5 questions</option>
                    <option value={10}>10 questions</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={generateQuiz}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0A5CFF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#084CE0] disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {loading ? "Generating..." : t.quizGenerate}
                </button>
                {submitted && questions.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-bold text-emerald-700">
                    <Award className="h-4 w-4" aria-hidden="true" />
                    Score: {score} / {questions.length}
                  </span>
                )}
              </div>
            </div>

            {error && (
              <div className="ns-card p-6 text-center text-sm font-semibold text-rose-600">
                {error}
              </div>
            )}

            {questions.length > 0 && (
              <div className="space-y-5">
                {questions.map((q, idx) => {
                  const chosen = answers[idx];
                  return (
                    <div key={`${q.article_id}-${idx}`} className="ns-card p-6 text-[#0B1F4D]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0A5CFF]">
                          Question {idx + 1} · {q.difficulty.toUpperCase()}
                        </span>
                        <a
                          href={q.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#3E4C63] hover:text-[#0A5CFF]"
                        >
                          {q.source} <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <h2 className="mt-2 font-serif text-lg font-bold">{q.question}</h2>

                      <div className="mt-4 space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect = optIdx === q.correct_index;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submitted}
                              onClick={() => setAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                              className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition flex items-center justify-between ${
                                submitted && isCorrect
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                                  : submitted && isSelected && !isCorrect
                                  ? "border-rose-400 bg-rose-50 text-rose-900"
                                  : isSelected
                                  ? "border-[#0A5CFF] bg-[#E8F5FD] text-[#0B1F4D]"
                                  : "border-[#0B1F4D]/12 bg-[#F4FAFF] hover:bg-[#E8F5FD]"
                              }`}
                            >
                              <span>{opt}</span>
                              {submitted && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                              )}
                              {submitted && isSelected && !isCorrect && (
                                <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <p className="mt-3 rounded-xl bg-[#F4FAFF] p-3 text-xs text-[#3E4C63]">
                          <span className="font-bold text-[#0B1F4D]">Explanation: </span>
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                {!submitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="rounded-full bg-[#0A5CFF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#084CE0]"
                  >
                    {t.quizSubmit}
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={generateQuiz}
                      className="rounded-full border border-[#0B1F4D]/15 bg-white px-6 py-3 text-sm font-semibold text-[#0B1F4D] hover:bg-[#F5FAFF]"
                    >
                      {t.quizRetake}
                    </button>
                    {score < questions.length && (
                      <button
                        type="button"
                        onClick={retryMissed}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0A5CFF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#084CE0]"
                      >
                        <RotateCcw className="h-4 w-4" /> Retry the ones I missed
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === "flashcards" && (
          <div className="space-y-5">
            <div className="ns-card p-5 text-[#0B1F4D] space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Source</label>
                  <select
                    value={fcSource}
                    onChange={(e) => setFcSource(e.target.value as "read" | "all")}
                    className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    <option value="read">Articles I&apos;ve read</option>
                    <option value="all">All news</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={fcCategory}
                    onChange={(e) => setFcCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Card count</label>
                  <select
                    value={fcLimit}
                    onChange={(e) => setFcLimit(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs"
                  >
                    <option value={6}>6 cards</option>
                    <option value={10}>10 cards</option>
                    <option value={15}>15 cards</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={loadFlashcards}
                  disabled={fcLoading}
                  className="rounded-full bg-[#0A5CFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#084CE0]"
                >
                  {fcLoading ? "Loading..." : "Build Flashcard Deck"}
                </button>
                {cards.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCards((prev) => [...prev].sort(() => Math.random() - 0.5));
                      setFcIndex(0);
                      setFlipped(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#0B1F4D]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0B1F4D]"
                  >
                    <Shuffle className="h-3.5 w-3.5" /> Shuffle
                  </button>
                )}
              </div>
            </div>

            {fcLoadedOnce && !fcLoading && cards.length === 0 && (
              <div className="ns-card p-8 text-center text-[#0B1F4D] space-y-2">
                <p className="font-semibold">
                  You haven&apos;t read any stories in this period. Try a wider range.
                </p>
                <Link href="/feed" className="text-xs font-bold text-[#0A5CFF] hover:underline">
                  Go to Home Feed →
                </Link>
              </div>
            )}

            {currentCard && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#3E4C63]">
                  <span>
                    Card {fcIndex + 1} of {cards.length} · {currentCard.type.replace("_", " ")}
                  </span>
                  <span>Space to flip · Arrows to move</span>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setFlipped((f) => !f);
                  }}
                  className="ns-card cursor-pointer p-8 min-h-[220px] flex flex-col justify-between text-[#0B1F4D]"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0A5CFF]">
                    {flipped ? "Answer & Context" : `${currentCard.category} · Front`}
                  </span>
                  <p className="my-4 font-serif text-xl font-bold leading-snug">
                    {flipped ? currentCard.back : currentCard.front}
                  </p>
                  <div className="flex items-center justify-between text-xs text-[#3E4C63]">
                    <span>{currentCard.source}</span>
                    <span>Click or press Space to flip</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={fcIndex === 0}
                      onClick={() => {
                        setFlipped(false);
                        setFcIndex((i) => Math.max(0, i - 1));
                      }}
                      className="rounded-full border border-[#0B1F4D]/15 bg-white p-2 disabled:opacity-40"
                      aria-label="Previous card"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={fcIndex === cards.length - 1}
                      onClick={() => {
                        setFlipped(false);
                        setFcIndex((i) => Math.min(cards.length - 1, i + 1));
                      }}
                      className="rounded-full border border-[#0B1F4D]/15 bg-white p-2 disabled:opacity-40"
                      aria-label="Next card"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    {(
                      [
                        { id: "again", label: "Didn't know" },
                        { id: "almost", label: "Almost" },
                        { id: "got_it", label: "Got it" },
                      ] as const
                    ).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setFcRatings((prev) => ({ ...prev, [currentCard.id]: r.id }));
                          if (r.id === "again") {
                            setCards((prev) => [...prev, currentCard]);
                          }
                          if (fcIndex < cards.length - 1) {
                            setFlipped(false);
                            setFcIndex((i) => i + 1);
                          }
                        }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                          fcRatings[currentCard.id] === r.id
                            ? "bg-[#0A5CFF] text-white border-[#0A5CFF]"
                            : "bg-white text-[#0B1F4D] border-[#0B1F4D]/15"
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
