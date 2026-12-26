"use client";

import { useState } from "react";
import { BookOpen, X } from "lucide-react";

const SAMPLE_GLOSSARY: Record<
  string,
  { pronunciation: string; meaning: string; example: string; related: string[] }
> = {
  inflation: {
    pronunciation: "/ɪnˈfleɪʃən/",
    meaning: "A general rise in prices and fall in the purchasing value of money.",
    example: "Core inflation cooled to 4.1% this quarter.",
    related: ["CPI", "deflation", "monetary policy"],
  },
  policymakers: {
    pronunciation: "/ˈpɒlɪsiˌmeɪkərz/",
    meaning: "Officials responsible for formulating economic or public policy.",
    example: "Policymakers voted to keep benchmark rates steady.",
    related: ["central bank", "committee", "regulation"],
  },
  benchmark: {
    pronunciation: "/ˈbɛntʃmɑːrk/",
    meaning: "A standard or point of reference against which things may be compared.",
    example: "The benchmark interest rate remained at 6.5%.",
    related: ["repo rate", "reference rate", "baseline"],
  },
};

export function VocabHelper() {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const entry = selectedWord ? SAMPLE_GLOSSARY[selectedWord] : null;

  return (
    <div className="mt-6 rounded-2xl border border-[#0B1F4D]/10 bg-[#F4FAFF] p-4 font-sans">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F4D]">
          <BookOpen className="h-3.5 w-3.5 text-[#0A5CFF]" aria-hidden="true" />
          Tap a word for meaning &amp; pronunciation
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-2">
        {Object.keys(SAMPLE_GLOSSARY).map((word) => (
          <button
            key={word}
            type="button"
            onClick={() => setSelectedWord(word)}
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
              selectedWord === word
                ? "bg-[#0A5CFF] text-white"
                : "bg-white text-[#0B1F4D] border border-[#0B1F4D]/12 hover:bg-[#E8F5FD]"
            }`}
          >
            {word}
          </button>
        ))}
      </div>

      {entry && selectedWord && (
        <div className="mt-3 rounded-xl bg-white p-3.5 border border-[#0A5CFF]/15 text-xs text-[#0B1F4D]">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-bold capitalize text-sm">{selectedWord}</span>{" "}
              <span className="text-[#3E4C63]">{entry.pronunciation}</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedWord(null)}
              aria-label="Close vocabulary card"
              className="text-[#3E4C63] hover:text-[#0B1F4D]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-[#3E4C63]">{entry.meaning}</p>
          <p className="mt-1.5 italic text-[#0B1F4D]">&ldquo;{entry.example}&rdquo;</p>
          <p className="mt-1.5 text-[11px] text-[#0A5CFF] font-semibold">
            Related: {entry.related.join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}
