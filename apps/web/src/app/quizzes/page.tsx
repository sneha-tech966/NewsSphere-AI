"use client";

import { useState } from "react";
import { Award, CheckCircle2, XCircle, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { fetchArticles, type ArticleItem } from "@/lib/api";
import { TRANSLATIONS } from "@/lib/i18n";
import { useAppStore } from "@/store/useAppStore";

interface GeneratedQuestion {
  id: number;
  article: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export default function QuizzesPage() {
  const { language } = useAppStore();
  const t = TRANSLATIONS[language];

  const [sourceType, setSourceType] = useState<"read_today" | "today" | "7d" | "30d">("today");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [numQuestions, setNumQuestions] = useState(3);

  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generateQuiz() {
    setLoading(true);
    setError(null);
    setSubmitted(false);
    setAnswers({});
    try {
      const articles: ArticleItem[] = await fetchArticles("all");
      if (articles.length === 0) {
        setError("No live articles available yet to generate a quiz.");
        setQuestions([]);
        return;
      }
      const selected = articles.slice(0, numQuestions);
      const generated: GeneratedQuestion[] = selected.map((art, idx) => ({
        id: idx + 1,
        article: `${art.title} (${art.publisher})`,
        question:
          difficulty === "easy"
            ? `Which category does "${art.title}" belong to?`
            : `What is the main focus of "${art.title}"?`,
        options:
          difficulty === "easy"
            ? [art.category, "Sports", "Entertainment"]
            : [
                art.excerpt || art.title,
                "Unrelated historical commentary",
                "None of the above",
              ],
        answerIndex: 0,
        explanation: `Source: ${art.publisher}. ${art.excerpt}`,
      }));
      setQuestions(generated);
    } catch {
      setError("Could not reach the backend to generate quiz questions.");
    } finally {
      setLoading(false);
    }
  }

  const score = questions.reduce(
    (acc, q) => (answers[q.id] === q.answerIndex ? acc + 1 : acc),
    0
  );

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
          {submitted && questions.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-bold text-emerald-700">
              <Award className="h-4 w-4" aria-hidden="true" />
              Score: {score} / {questions.length}
            </span>
          )}
        </div>

        {/* Quiz configurator */}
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
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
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

          <button
            type="button"
            onClick={generateQuiz}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-[#0A5CFF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#084CE0] disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {loading ? "Generating..." : t.quizGenerate}
          </button>
        </div>

        {error && (
          <div className="ns-card p-6 text-center text-sm font-semibold text-rose-600">
            {error}
          </div>
        )}

        {questions.length > 0 && (
          <div className="space-y-5">
            {questions.map((q, idx) => {
              const chosen = answers[q.id];
              return (
                <div key={q.id} className="ns-card p-6 text-[#0B1F4D]">
                  <p className="text-xs font-semibold text-[#0A5CFF]">
                    Question {idx + 1} · {q.article}
                  </p>
                  <h2 className="mt-1.5 font-serif text-lg font-bold">{q.question}</h2>

                  <div className="mt-4 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isCorrect = optIdx === q.answerIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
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
                onClick={() => setSubmitted(true)}
                className="rounded-full bg-[#0A5CFF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#084CE0]"
              >
                {t.quizSubmit}
              </button>
            ) : (
              <button
                type="button"
                onClick={generateQuiz}
                className="rounded-full border border-[#0B1F4D]/15 bg-white px-6 py-3 text-sm font-semibold text-[#0B1F4D] hover:bg-[#F5FAFF]"
              >
                {t.quizRetake}
              </button>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
