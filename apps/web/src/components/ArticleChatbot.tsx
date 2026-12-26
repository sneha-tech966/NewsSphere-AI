"use client";

import { useState } from "react";
import { Sparkles, Send, MessageSquare, X } from "lucide-react";
import type { ArticleItem } from "@/lib/api";

const QUICK_ACTIONS = [
  "Explain simply",
  "Why it matters",
  "Historical context",
  "Compare with yesterday",
  "Explain terms",
  "Impact",
  "Translate",
  "Summarize in 100 words",
];

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function ArticleChatbot({ article }: { article: ArticleItem }) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function sendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch(`${API_BASE}/api/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article_id: article.id, prompt: trimmed }),
      });

      if (!res.ok || !res.body) throw new Error("Stream unavailable");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const chunk = line.slice(6);
            if (chunk === "[DONE]") continue;
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: updated[updated.length - 1].content + chunk,
              };
              return updated;
            });
          }
        }
      }
    } catch {
      const fallback = `Based on "${article.title}": ${article.excerpt} [Fact] Grounded in ${article.publisher}. [Context] "${trimmed}" highlights the key policy and reader impact. (AI-generated · Mock Provider)`;
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: fallback };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  }

  const panelBody = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#0B1F4D]/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0A5CFF] text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0B1F4D]">Ask AI</p>
            <p className="text-[11px] text-[#3E4C63]">Cited · Fact &amp; context separated</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-[#3E4C63] lg:hidden"
          aria-label="Close AI assistant"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Quick actions */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => sendPrompt(action)}
            disabled={streaming}
            className="rounded-full border border-[#0B1F4D]/12 bg-[#F4FAFF] px-2.5 py-1 text-[11px] font-semibold text-[#0B1F4D] hover:bg-[#E8F5FD] disabled:opacity-50"
          >
            {action}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 min-h-[200px] max-h-[360px]">
        {messages.length === 0 && (
          <p className="text-xs text-[#3E4C63]">
            Ask anything about &ldquo;{article.title}&rdquo; or tap a quick action above.
          </p>
        )}
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
              m.role === "user"
                ? "ml-6 bg-[#0A5CFF] text-white"
                : "mr-4 bg-[#F4FAFF] text-[#0B1F4D] border border-[#0A5CFF]/15"
            }`}
          >
            {m.content || "..."}
          </div>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="mt-3 flex items-center gap-2 border-t border-[#0B1F4D]/10 pt-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this story..."
          aria-label="Ask about this story"
          className="flex-1 rounded-xl border border-[#0B1F4D]/15 bg-[#F4FAFF] px-3 py-2 text-xs text-[#0B1F4D] focus:border-[#0A5CFF] focus:outline-none"
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          aria-label="Send message"
          className="rounded-xl bg-[#0A5CFF] p-2 text-white hover:bg-[#084CE0] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );

  return (
    <>
      {/* Desktop side panel */}
      <aside className="hidden lg:block lg:col-span-4">
        <div className="ns-card sticky top-6 p-5">{panelBody}</div>
      </aside>

      {/* Mobile trigger button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#0A5CFF] px-4 py-3 text-xs font-semibold text-white shadow-lg lg:hidden"
      >
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
        Ask AI
      </button>

      {/* Mobile bottom sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40 lg:hidden">
          <div className="w-full rounded-t-3xl bg-white p-5 max-h-[82vh] flex flex-col">
            {panelBody}
          </div>
        </div>
      )}
    </>
  );
}
