"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ENGINES } from "@/lib/engines";
import { computeWorkspaceMetrics } from "@/lib/metrics";
import { useCitera } from "@/lib/store";
import { useToast } from "@/lib/toast";
import { cn, formatPct } from "@/lib/utils";

function heatColor(pct: number): string {
  if (pct >= 75) return "bg-blue-600 text-white";
  if (pct >= 55) return "bg-blue-400 text-white";
  if (pct >= 35) return "bg-blue-200 text-blue-950";
  if (pct > 0) return "bg-blue-50 text-blue-800";
  return "bg-slate-50 text-slate-400";
}

export default function CompetitorsPage() {
  const { workspace, addCompetitor, removeCompetitor } = useCitera();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");

  const metrics = useMemo(
    () => (workspace ? computeWorkspaceMetrics(workspace) : null),
    [workspace]
  );

  if (!workspace || !metrics) return null;

  const sovData = [
    { name: workspace.name, value: metrics.shareOfVoice, color: "#2563eb" },
    ...metrics.competitorStats.map((c) => ({
      name: c.name,
      value: c.shareOfVoice,
      color: c.color,
    })),
  ];

  const allRows = [
    {
      id: "brand",
      isBrand: true,
      name: workspace.name,
      domain: workspace.domain,
      color: "#2563eb",
      shareOfVoice: metrics.shareOfVoice,
      visibilityScore: metrics.visibilityScore,
      avgRank: metrics.avgPosition ?? 0,
      sentimentScore: metrics.sentimentScore,
      engineScores: metrics.brandEngineScores,
    },
    ...metrics.competitorStats.map((c) => ({ ...c, isBrand: false })),
  ].sort((a, b) => b.shareOfVoice - a.shareOfVoice);

  const handleAdd = () => {
    if (!name.trim()) return;
    addCompetitor(name.trim(), domain.trim());
    toast({
      title: `Added ${name.trim()}`,
      description: "Recomputed Share of Voice across tracked prompts.",
      kind: "success",
    });
    setName("");
    setDomain("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Competitors &amp; Share of Voice
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Compare {workspace.name} against category rivals across every AI answer engine.
        </p>
      </div>

      {/* Add Competitor */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Competitor name (e.g. HubSpot)"
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Domain (e.g. hubspot.com)"
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add competitor
          </button>
        </div>
      </div>

      {/* Donut + Head-to-Head Table */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Share of Voice</h2>
          <p className="text-xs text-slate-500">Total mention share across all engines</p>
          <div className="mt-3 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sovData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {sovData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [`${v}%`, "SoV"]}
                  contentStyle={{ borderRadius: "12px", borderColor: "#e2e8f0", fontSize: "12px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5">
            {sovData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-slate-700">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.name}
                </span>
                <span className="tabular-nums font-semibold text-slate-900">
                  {formatPct(s.value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Head-to-Head Benchmark</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Brand</th>
                  <th className="px-3 py-3 text-right">SoV</th>
                  <th className="px-3 py-3 text-right">Visibility</th>
                  <th className="px-3 py-3 text-right">Avg Rank</th>
                  <th className="px-3 py-3 text-right">Sentiment</th>
                  <th className="px-5 py-3 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allRows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(row.isBrand && "bg-blue-50/60 font-medium")}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: row.color }}
                        />
                        <div>
                          <p className="text-slate-900">
                            {row.name}{" "}
                            {row.isBrand && (
                              <span className="ml-1 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400">{row.domain}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">
                      {formatPct(row.shareOfVoice)}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">
                      {formatPct(row.visibilityScore)}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">
                      {row.avgRank > 0 ? `#${row.avgRank.toFixed(1)}` : "—"}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">
                      {row.sentimentScore}/100
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {!row.isBrand && (
                        <button
                          type="button"
                          onClick={() => removeCompetitor(row.id)}
                          aria-label={`Remove ${row.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Engine × Competitor Mention Heatmap
          </h2>
          <p className="text-xs text-slate-500">
            Percentage of tracked prompts mentioning each brand per AI engine
          </p>
        </div>
        <div className="overflow-x-auto p-5">
          <table className="w-full min-w-[600px] border-separate border-spacing-1.5 text-xs">
            <thead>
              <tr>
                <th className="py-1 text-left font-semibold text-slate-500">Brand</th>
                {ENGINES.map((e) => (
                  <th key={e.id} className="py-1 text-center font-semibold text-slate-600">
                    {e.shortName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allRows.map((row) => (
                <tr key={`hm-${row.id}`}>
                  <td className="pr-3 font-medium text-slate-800 whitespace-nowrap">
                    {row.name}
                    {row.isBrand && " ★"}
                  </td>
                  {ENGINES.map((e) => {
                    const val = row.engineScores[e.id] ?? 0;
                    return (
                      <td
                        key={e.id}
                        className={cn(
                          "rounded-lg py-2.5 text-center font-semibold tabular-nums",
                          heatColor(val)
                        )}
                      >
                        {formatPct(val, 0)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
