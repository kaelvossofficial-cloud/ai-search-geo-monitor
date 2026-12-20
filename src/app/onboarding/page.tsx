"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Plus,
  Sparkles,
  Trash2,
  Users,
  MessageSquareText,
} from "lucide-react";
import { CiteraLogo } from "@/components/ui/Logo";
import { generateWorkspaceFromOnboarding } from "@/lib/seed";
import { useCitera } from "@/lib/store";
import { useToast } from "@/lib/toast";
import { normalizeDomain } from "@/lib/analyze";
import type { PromptIntent } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PromptDraft {
  id: string;
  text: string;
  intent: PromptIntent;
}

const INTENTS: PromptIntent[] = [
  "Discovery",
  "Comparison",
  "Best-of",
  "Problem-Solution",
  "Pricing",
];

function suggestPrompts(
  brand: string,
  category: string,
  competitors: { name: string }[]
): PromptDraft[] {
  const b = brand.trim() || "your brand";
  const cat = category.trim() || "SaaS software";
  const c1 = competitors[0]?.name || "top competitor";
  const c2 = competitors[1]?.name;

  const list: { text: string; intent: PromptIntent }[] = [
    { text: `best ${cat} for small teams`, intent: "Best-of" },
    { text: `top ${cat} tools in 2026`, intent: "Best-of" },
    { text: `${b} vs ${c1}`, intent: "Comparison" },
    { text: `alternatives to ${c1}`, intent: "Comparison" },
    { text: `${b} pricing`, intent: "Pricing" },
    { text: `is ${b} worth it`, intent: "Comparison" },
    { text: `how to choose the right ${cat}`, intent: "Problem-Solution" },
    { text: `most affordable ${cat} for startups`, intent: "Pricing" },
  ];

  if (c2) {
    list.push({ text: `${b} vs ${c2}`, intent: "Comparison" });
    list.push({ text: `best ${c2} alternatives`, intent: "Discovery" });
  }

  return list.map((item, idx) => ({
    id: `draft-${idx}-${Date.now()}`,
    ...item,
  }));
}

export default function OnboardingPage() {
  const router = useRouter();
  const { completeOnboarding } = useCitera();
  const { toast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1
  const [brandName, setBrandName] = useState("");
  const [domain, setDomain] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");

  // Step 2
  const [competitors, setCompetitors] = useState<{ name: string; domain: string }[]>([]);
  const [compName, setCompName] = useState("");
  const [compDomain, setCompDomain] = useState("");

  // Step 3
  const [prompts, setPrompts] = useState<PromptDraft[]>([]);
  const [newPromptText, setNewPromptText] = useState("");
  const [newPromptIntent, setNewPromptIntent] = useState<PromptIntent>("Discovery");

  const handleAddCompetitor = () => {
    const name = compName.trim();
    if (!name) return;
    if (competitors.length >= 8) {
      toast({ title: "Maximum 8 competitors", kind: "info" });
      return;
    }
    const cleanDomain = normalizeDomain(
      compDomain.trim() || `${name.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`
    );
    setCompetitors((prev) => [...prev, { name, domain: cleanDomain }]);
    setCompName("");
    setCompDomain("");
  };

  const goToStep2 = () => {
    if (!brandName.trim() || !domain.trim()) {
      toast({
        title: "Enter your brand name and domain",
        description: "Both fields are needed to track mentions and citations.",
        kind: "error",
      });
      return;
    }
    setStep(2);
  };

  const goToStep3 = () => {
    if (prompts.length === 0) {
      setPrompts(suggestPrompts(brandName, industry, competitors));
    }
    setStep(3);
  };

  const handleAddPrompt = () => {
    const text = newPromptText.trim();
    if (!text) return;
    setPrompts((prev) => [
      { id: `custom-${Date.now()}`, text, intent: newPromptIntent },
      ...prev,
    ]);
    setNewPromptText("");
  };

  const handleFinish = () => {
    if (prompts.length === 0) {
      toast({
        title: "Add at least one prompt",
        description: "Prompts are the buyer questions Citera tracks across AI engines.",
        kind: "error",
      });
      return;
    }
    const ws = generateWorkspaceFromOnboarding({
      name: brandName,
      domain,
      industry: industry || "SaaS",
      description,
      competitors,
      prompts: prompts.map((p) => ({ text: p.text, intent: p.intent })),
    });
    completeOnboarding(ws);
    toast({
      title: `${ws.name} workspace ready`,
      description: `Tracking ${ws.prompts.length} prompts across 5 AI engines (simulated until you add API keys).`,
      kind: "success",
    });
    router.push("/app");
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] pb-16">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
            <CiteraLogo />
          </Link>
          <Link
            href="/app"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Skip to demo →
          </Link>
        </div>
      </header>

      <main className="mx-auto mt-10 max-w-2xl px-4 sm:px-6">
        {/* Stepper */}
        <div className="mb-8 flex items-center justify-between gap-2">
          {[
            { num: 1, label: "Your brand", icon: Globe },
            { num: 2, label: "Competitors", icon: Users },
            { num: 3, label: "Prompts", icon: MessageSquareText },
          ].map((s, idx) => {
            const Icon = s.icon;
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div key={s.num} className="flex flex-1 items-center gap-2">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                    done && "border-emerald-600 bg-emerald-600 text-white",
                    active && "border-blue-600 bg-blue-600 text-white",
                    !active && !done && "border-slate-200 bg-white text-slate-500"
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <span
                  className={cn(
                    "text-xs font-medium sm:text-sm",
                    active ? "text-slate-900" : "text-slate-500"
                  )}
                >
                  {s.label}
                </span>
                {idx < 2 && <div className="mx-2 hidden h-px flex-1 bg-slate-200 sm:block" />}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Set up your brand workspace
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  Tell Citera which brand and domain to monitor across AI search engines.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Brand name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Acme Analytics"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Website domain <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="e.g. acmeanalytics.com"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Category / Industry
                  </label>
                  <input
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. product analytics SaaS"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Short description (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Who is your product for and what makes it stand out?"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={goToStep2}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Add competitors
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  Track Share of Voice and side-by-side citations against up to 8 competitors.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCompetitor()}
                  placeholder="Competitor name"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <input
                  value={compDomain}
                  onChange={(e) => setCompDomain(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddCompetitor()}
                  placeholder="domain.com (optional)"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={handleAddCompetitor}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>

              {competitors.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-sm text-slate-500">
                  No competitors added yet. Add a few to benchmark Share of Voice, or continue and
                  add them later.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {competitors.map((c, idx) => (
                    <span
                      key={`${c.name}-${idx}`}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-3.5 pr-2 text-sm text-slate-800"
                    >
                      <span className="font-medium">{c.name}</span>
                      <span className="text-xs text-slate-400">{c.domain}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCompetitors((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`Remove ${c.name}`}
                        className="rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={goToStep3}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Generate prompts
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  Review tracked prompts
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  Edit, remove, or add the buyer-intent prompts Citera should monitor across all 5
                  engines.
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-[1fr_140px_auto]">
                <input
                  value={newPromptText}
                  onChange={(e) => setNewPromptText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddPrompt()}
                  placeholder="Add a custom prompt..."
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <select
                  value={newPromptIntent}
                  onChange={(e) => setNewPromptIntent(e.target.value as PromptIntent)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {INTENTS.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddPrompt}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>

              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {prompts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2"
                  >
                    <input
                      value={p.text}
                      onChange={(e) =>
                        setPrompts((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, text: e.target.value } : x
                          )
                        )
                      }
                      className="min-w-0 flex-1 bg-transparent px-2 py-1 text-sm text-slate-800 focus:outline-none"
                    />
                    <span className="shrink-0 rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {p.intent}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPrompts((prev) => prev.filter((x) => x.id !== p.id))
                      }
                      aria-label="Remove prompt"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                >
                  <Sparkles className="h-4 w-4" />
                  Launch workspace ({prompts.length})
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
