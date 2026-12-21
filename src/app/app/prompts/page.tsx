"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ENGINES, ENGINE_MAP } from "@/lib/engines";
import { useCitera } from "@/lib/store";
import { useToast } from "@/lib/toast";
import type { EngineId, PromptIntent, TrackedPrompt } from "@/lib/types";
import { cn, formatPct, timeAgo } from "@/lib/utils";

const INTENTS: PromptIntent[] = [
  "Discovery",
  "Comparison",
  "Best-of",
  "Problem-Solution",
  "Pricing",
];

function highlightBrand(text: string, brandName: string) {
  if (!brandName.trim()) return text;
  const escaped = brandName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === brandName.toLowerCase() ? (
      <mark key={i} className="rounded bg-blue-100 px-1 py-0.5 font-medium text-blue-900">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function PromptsPage() {
  const { workspace, addPrompts, removePrompt, scanPrompts, scanProgress } = useCitera();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [intentFilter, setIntentFilter] = useState<string>("All");
  const [topicFilter, setTopicFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activePromptId, setActivePromptId] = useState<string | null>(null);
  const [drawerEngine, setDrawerEngine] = useState<EngineId>("chatgpt");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addLines, setAddLines] = useState("");
  const [addIntent, setAddIntent] = useState<PromptIntent>("Discovery");
  const [addTopic, setAddTopic] = useState("");

  const topics = useMemo(() => {
    if (!workspace) return [];
    return Array.from(new Set(workspace.prompts.map((p) => p.topic))).sort();
  }, [workspace]);

  const filteredPrompts = useMemo(() => {
    if (!workspace) return [];
    return workspace.prompts.filter((p) => {
      if (query.trim() && !p.text.toLowerCase().includes(query.trim().toLowerCase())) {
        return false;
      }
      if (intentFilter !== "All" && p.intent !== intentFilter) return false;
      if (topicFilter !== "All" && p.topic !== topicFilter) return false;

      const mentionCount = ENGINES.filter((e) => p.answers[e.id]?.mentioned).length;
      if (statusFilter === "Mentioned" && mentionCount !== ENGINES.length) return false;
      if (statusFilter === "Not mentioned" && mentionCount !== 0) return false;
      if (
        statusFilter === "Partial" &&
        (mentionCount === 0 || mentionCount === ENGINES.length)
      ) {
        return false;
      }
      return true;
    });
  }, [workspace, query, intentFilter, topicFilter, statusFilter]);

  const activePrompt: TrackedPrompt | null = useMemo(() => {
    if (!workspace || !activePromptId) return null;
    return workspace.prompts.find((p) => p.id === activePromptId) ?? null;
  }, [workspace, activePromptId]);

  if (!workspace) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredPrompts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPrompts.map((p) => p.id));
    }
  };

  const handleBulkScan = async () => {
    if (!selectedIds.length) return;
    await scanPrompts(selectedIds);
    setSelectedIds([]);
  };

  const handleAddSubmit = () => {
    const lines = addLines
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) {
      toast({ title: "Enter at least one prompt", kind: "error" });
      return;
    }
    addPrompts(
      lines.map((text) => ({
        text,
        intent: addIntent,
        topic: addTopic.trim() || addIntent,
      }))
    );
    toast({
      title: `Added ${lines.length} prompt${lines.length === 1 ? "" : "s"}`,
      description: "Initial simulated scores created. Run scan to sync live engines.",
      kind: "success",
    });
    setAddLines("");
    setAddTopic("");
    setShowAddModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Tracked Prompts
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Inspect per-engine rankings, answer excerpts, and citations for every buyer query.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkScan}
              disabled={scanProgress.active}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60"
            >
              {scanProgress.active ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              Scan selected ({selectedIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            Add prompts
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={intentFilter}
          onChange={(e) => setIntentFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value="All">All intents</option>
          {INTENTS.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value="All">All topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value="All">All statuses</option>
          <option value="Mentioned">Mentioned (all engines)</option>
          <option value="Partial">Partial coverage</option>
          <option value="Not mentioned">Not mentioned</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {filteredPrompts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-slate-700">No matching prompts</p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your filters or add a new buyer-intent prompt to start tracking.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="w-9 px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all prompts"
                      checked={
                        filteredPrompts.length > 0 &&
                        selectedIds.length === filteredPrompts.length
                      }
                      onChange={toggleSelectAll}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-2 py-3">Prompt</th>
                  <th className="px-2 py-3">Intent</th>
                  <th className="px-2 py-3">Visibility</th>
                  {ENGINES.map((e) => (
                    <th key={e.id} className="px-1.5 py-3 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: e.color }}
                        />
                        {e.shortName === "AI Overviews" ? "AIO" : e.shortName}
                      </span>
                    </th>
                  ))}
                  <th className="px-2 py-3">Scanned</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPrompts.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setActivePromptId(p.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50/90"
                  >
                    <td
                      className="px-3 py-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select prompt ${p.text}`}
                        checked={selectedIds.includes(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="max-w-[210px] px-2 py-3">
                      <p className="truncate font-medium text-slate-900">{p.text}</p>
                      <p className="text-xs text-slate-400">
                        {p.topic} · ~{p.volumeEstimate.toLocaleString()}/mo
                      </p>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {p.intent}
                      </span>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${Math.min(100, p.visibilityScore)}%` }}
                          />
                        </div>
                        <span className="tabular-nums text-xs font-semibold text-slate-700">
                          {formatPct(p.visibilityScore, 0)}
                        </span>
                      </div>
                    </td>
                    {ENGINES.map((e) => {
                      const ans = p.answers[e.id];
                      return (
                        <td key={e.id} className="px-1.5 py-3 text-center whitespace-nowrap">
                          {ans?.error ? (
                            <span
                              title={ans.error}
                              className="inline-flex items-center justify-center text-rose-500"
                            >
                              <AlertCircle className="h-3.5 w-3.5" />
                            </span>
                          ) : ans?.mentioned ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 tabular-nums">
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: e.color }}
                              />
                              #{ans.rank ?? "—"}
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="whitespace-nowrap px-2 py-3 text-xs text-slate-500">
                      {timeAgo(p.lastScanned)}
                    </td>
                    <td
                      className="whitespace-nowrap px-3 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void scanPrompts([p.id])}
                          disabled={scanProgress.active}
                          aria-label={`Scan prompt ${p.text}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40"
                        >
                          <Play className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePrompt(p.id)}
                          aria-label={`Delete prompt ${p.text}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Prompts Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Add prompts</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Enter one buyer-intent prompt per line.
            </p>
            <div className="mt-4 space-y-3">
              <textarea
                rows={5}
                value={addLines}
                onChange={(e) => setAddLines(e.target.value)}
                placeholder={"best CRM for remote sales teams\nLumen CRM vs Salesforce Starter"}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Intent
                  </label>
                  <select
                    value={addIntent}
                    onChange={(e) => setAddIntent(e.target.value as PromptIntent)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                  >
                    {INTENTS.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Topic (optional)
                  </label>
                  <input
                    value={addTopic}
                    onChange={(e) => setAddTopic(e.target.value)}
                    placeholder="e.g. Competitors"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddSubmit}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add prompts
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      {activePrompt && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setActivePromptId(null)}
          />
          <aside className="relative flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                  Prompt Inspector · {activePrompt.intent}
                </p>
                <h2 className="mt-1 text-base font-semibold text-slate-900">
                  {activePrompt.text}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePromptId(null)}
                aria-label="Close prompt inspector"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Engine Tabs */}
            <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-4 py-2">
              {ENGINES.map((e) => {
                const active = drawerEngine === e.id;
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setDrawerEngine(e.id)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "bg-white text-slate-900 shadow-xs border border-slate-200"
                        : "text-slate-500 hover:text-slate-800"
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: e.color }}
                    />
                    {e.shortName}
                  </button>
                );
              })}
            </div>

            {/* Active Engine Details */}
            {(() => {
              const meta = ENGINE_MAP[drawerEngine];
              const ans = activePrompt.answers[drawerEngine];
              if (!ans) return null;
              return (
                <div className="flex-1 space-y-5 overflow-y-auto p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        ans.mentioned
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {ans.mentioned ? `Mentioned (#${ans.rank ?? "—"})` : "Not mentioned"}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                        ans.sentiment === "positive"
                          ? "bg-emerald-50 text-emerald-700"
                          : ans.sentiment === "negative"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {ans.sentiment} ({ans.sentimentScore}/100)
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium",
                        ans.mode === "live"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-amber-50 text-amber-700"
                      )}
                    >
                      {ans.mode === "live" ? "Live response" : "Demo simulation"}
                    </span>
                    {ans.latencyMs && (
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {ans.latencyMs}ms
                      </span>
                    )}
                  </div>

                  {ans.error && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <div>
                        <p className="font-semibold">Last {meta.name} sync error</p>
                        <p className="mt-0.5">{ans.error}</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Answer Excerpt
                    </p>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700">
                      {highlightBrand(ans.answerExcerpt, workspace.name)}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Competitors Mentioned
                    </p>
                    {ans.competitorsMentioned.length === 0 ? (
                      <p className="text-xs text-slate-500">None detected in this response.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {ans.competitorsMentioned.map((c) => (
                          <span
                            key={c}
                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Cited Sources ({ans.citations.length})
                    </p>
                    {ans.citations.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No external citation URLs returned by {meta.name}.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {ans.citations.map((c, idx) => (
                          <a
                            key={`${c.url}-${idx}`}
                            href={c.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-200 hover:bg-blue-50/30"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-900">
                                {c.title}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                <span>{c.domain}</span>
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                  {c.category}
                                </span>
                                <span className="tabular-nums">DA {c.authority}</span>
                              </div>
                            </div>
                            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </aside>
        </div>
      )}
    </div>
  );
}
