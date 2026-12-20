"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Download, ExternalLink, Filter } from "lucide-react";
import { ENGINE_MAP } from "@/lib/engines";
import { useCitera } from "@/lib/store";
import type { CitationCategory } from "@/lib/types";
import { cn, exportToCSV } from "@/lib/utils";

const CATEGORIES: ("All" | CitationCategory)[] = [
  "All",
  "Owned",
  "Earned Media",
  "Review Site",
  "Community / UGC",
  "Competitor",
];

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

export default function CitationsPage() {
  const { workspace } = useCitera();
  const [category, setCategory] = useState<"All" | CitationCategory>("All");
  const [gapOnly, setGapOnly] = useState(false);

  const filtered = useMemo(() => {
    if (!workspace) return [];
    let list = [...workspace.citationSources];
    if (category !== "All") {
      list = list.filter((s) => s.category === category);
    }
    if (gapOnly) {
      list = list
        .filter((s) => !s.mentionsBrand && s.category !== "Owned")
        .sort(
          (a, b) =>
            PRIORITY_ORDER[a.outreachPriority] - PRIORITY_ORDER[b.outreachPriority] ||
            b.authority - a.authority
        );
    }
    return list;
  }, [workspace, category, gapOnly]);

  if (!workspace) return null;

  const handleExport = () => {
    exportToCSV(
      `${workspace.domain}-citations.csv`,
      filtered.map((s) => ({
        domain: s.domain,
        title: s.title,
        category: s.category,
        authority: s.authority,
        citationCount: s.citationCount,
        engines: s.enginesCiting.join(" | "),
        mentionsBrand: s.mentionsBrand ? "Yes" : "No",
        outreachPriority: s.outreachPriority,
        sampleUrl: s.sampleUrl,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Citations &amp; Source Gaps
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover which domains AI engines cite most — and where competitors appear without you.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={!filtered.length}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* Category Chips + Gap toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                category === c
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setGapOnly((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
            gapOnly
              ? "border-blue-600 bg-blue-50 text-blue-700"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          )}
        >
          <Filter className="h-3.5 w-3.5" />
          Gap view {gapOnly ? "ON" : "OFF"}
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-slate-700">No citation sources found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing the category or Gap view filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Domain &amp; Sample Page</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Authority</th>
                  <th className="px-3 py-3 text-right">Citations</th>
                  <th className="px-3 py-3">Engines Citing</th>
                  <th className="px-3 py-3 text-center">Mentions You</th>
                  <th className="px-5 py-3 text-right">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="max-w-xs px-5 py-3.5">
                      <a
                        href={s.sampleUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-1.5 font-semibold text-slate-900 hover:text-blue-600"
                      >
                        {s.domain}
                        <ExternalLink className="h-3 w-3 text-slate-300 group-hover:text-blue-500" />
                      </a>
                      <p className="truncate text-xs text-slate-500">{s.title}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {s.category}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-slate-700"
                            style={{ width: `${s.authority}%` }}
                          />
                        </div>
                        <span className="tabular-nums text-xs font-medium text-slate-700">
                          {s.authority}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums font-semibold text-slate-800">
                      {s.citationCount}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-1">
                        {s.enginesCiting.map((eid) => {
                          const meta = ENGINE_MAP[eid];
                          return (
                            <span
                              key={eid}
                              title={meta?.name ?? eid}
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: meta?.color ?? "#64748b" }}
                            />
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      {s.mentionsBrand ? (
                        <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-600" />
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          s.outreachPriority === "High" && "bg-rose-50 text-rose-700",
                          s.outreachPriority === "Medium" && "bg-amber-50 text-amber-700",
                          s.outreachPriority === "Low" && "bg-slate-100 text-slate-500"
                        )}
                      >
                        {s.outreachPriority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
