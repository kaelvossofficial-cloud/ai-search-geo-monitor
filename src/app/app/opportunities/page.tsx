"use client";

import { RefreshCw, Sparkles } from "lucide-react";
import { useCitera } from "@/lib/store";
import type { GeoOpportunity } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLUMNS: { status: GeoOpportunity["status"]; label: string; dot: string }[] = [
  { status: "To Do", label: "To Do", dot: "bg-slate-400" },
  { status: "In Progress", label: "In Progress", dot: "bg-blue-500" },
  { status: "Shipped", label: "Shipped", dot: "bg-emerald-500" },
];

export default function OpportunitiesPage() {
  const { workspace, setOpportunityStatus, refreshOpportunities } = useCitera();

  if (!workspace) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            GEO Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Prioritized actions derived from visibility, citation, and sentiment gaps.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshOpportunities}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh recommendations
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const items = workspace.opportunities.filter((o) => o.status === col.status);
          return (
            <section
              key={col.status}
              className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <span className={cn("h-2 w-2 rounded-full", col.dot)} />
                  {col.label}
                </h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200 tabular-nums">
                  {items.length}
                </span>
              </div>

              <div className="space-y-3">
                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center text-xs text-slate-400">
                    No items in {col.label}
                  </div>
                ) : (
                  items.map((o) => (
                    <article
                      key={o.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {o.category}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            o.priority === "Critical" && "bg-rose-50 text-rose-700",
                            o.priority === "High" && "bg-amber-50 text-amber-700",
                            o.priority === "Medium" && "bg-slate-100 text-slate-600"
                          )}
                        >
                          {o.priority}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">{o.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {o.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <Sparkles className="h-3 w-3" />
                          {o.estimatedLift}
                        </span>
                        <span className="text-slate-400">
                          {o.impactedPrompts} prompt{o.impactedPrompts === 1 ? "" : "s"}
                        </span>
                      </div>

                      <p className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                        <span className="font-semibold text-slate-700">Format:</span>{" "}
                        {o.recommendedFormat}
                      </p>

                      {o.targetKeywords.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {o.targetKeywords.slice(0, 3).map((kw) => (
                            <span
                              key={kw}
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-500"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="border-t border-slate-100 pt-2.5">
                        <label className="sr-only" htmlFor={`status-${o.id}`}>
                          Move status
                        </label>
                        <select
                          id={`status-${o.id}`}
                          value={o.status}
                          onChange={(e) =>
                            setOpportunityStatus(
                              o.id,
                              e.target.value as GeoOpportunity["status"]
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
                        >
                          <option value="To Do">Move to: To Do</option>
                          <option value="In Progress">Move to: In Progress</option>
                          <option value="Shipped">Move to: Shipped</option>
                        </select>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
