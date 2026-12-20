"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "What is Generative Engine Optimization (GEO)?",
    a: "GEO is the practice of measuring and improving how often your brand is recommended, cited, and accurately described inside AI-generated answers from ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews.",
  },
  {
    q: "How does Bring-Your-Own-Key (BYOK) syncing work?",
    a: "Citera lets you enter your own API keys in Settings → Integrations. Keys are stored only in your browser's localStorage and passed directly to each provider via our serverless proxy per scan — we never store or log them on our servers.",
  },
  {
    q: "Can I try Citera without adding any API keys?",
    a: "Yes. Out of the box, Citera includes a complete, realistic demo workspace (Lumen CRM) and deterministic simulation fallback so you can explore every report, citation gap, and workflow immediately.",
  },
  {
    q: "Which AI engines does Citera support?",
    a: "Citera tracks five leading answer engines: OpenAI ChatGPT, Perplexity AI, Google Gemini (with Search grounding), Anthropic Claude, and Google AI Overviews (via SerpAPI). You can also configure Slack alerts and Notion integration.",
  },
  {
    q: "How is Visibility Score calculated?",
    a: "Every prompt × engine answer receives a weighted rank score: #1 = 100, #2 = 85, #3 = 70, #4 = 55, #5 = 40, >#5 = 30, and not mentioned = 0. Your workspace Visibility Score is the average across all tracked prompts and engines.",
  },
  {
    q: "Can agencies share reports with clients?",
    a: "Yes. Citera includes a clean, print-ready executive report view (Save as PDF), CSV exports for prompts and citation gaps, and full JSON workspace backup/restore.",
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
            >
              <span className="text-sm font-semibold text-slate-900 sm:text-base">
                {item.q}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
                  isOpen && "rotate-180 text-blue-600"
                )}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
