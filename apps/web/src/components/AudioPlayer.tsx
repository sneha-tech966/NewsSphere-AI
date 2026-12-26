"use client";

import { useState } from "react";
import { Play, Pause, Volume2 } from "lucide-react";

export function AudioPlayer({ text }: { text: string }) {
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);

  function togglePlay() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.onend = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0B1F4D]/10 bg-[#F4FAFF] px-4 py-2.5 font-sans">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause audio narration" : "Play audio narration"}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0A5CFF] text-white hover:bg-[#084CE0]"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
        </button>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1F4D]">
          <Volume2 className="h-4 w-4 text-[#0A5CFF]" aria-hidden="true" />
          <span>Audio narration</span>
        </div>
      </div>

      <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
        {[0.9, 1, 1.25].map((speed) => (
          <button
            key={speed}
            type="button"
            onClick={() => setRate(speed)}
            className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
              rate === speed ? "bg-[#0A5CFF] text-white" : "bg-white text-[#3E4C63]"
            }`}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
}
