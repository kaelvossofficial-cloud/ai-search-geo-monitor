"use client";

import { useMemo } from "react";
import { Download, FileJson, Printer } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ENGINES } from "@/lib/engines";
import { computeWorkspaceMetrics } from "@/lib/metrics";
import { useCitera } from "@/lib/store";
import { downloadJSON, exportToCSV, formatDelta, formatPct } from "@/lib/utils";
import { CiteraLogo } from "@/components/ui/Logo";

export default function ReportsPage() {
  const { workspace } = useCitera();

  const metrics = useMemo(
    () => (workspace ? computeWorkspaceMetrics(workspace) : null),
    [workspace]
  );

  if (!workspace || !metrics) return null;

  const handleExportCsv = () => {
    const rows = workspace.prompts.map((p) => {
      const row: Record<string, unknown> = {
        prompt: p.text,
        intent: p.intent,
        topic: p.topic,
        visibilityScore: p.visibilityScore,
      };
      for (const e of ENGINES) {
        const a = p.answers[e.id];
        row[`${e.shortName}_mentioned`] = a?.mentioned ? "Yes" : "No";
        row[`${e.shortName}_rank`] = a?.rank ?? "";
        row[`${e.shortName}_sentiment`] = a?.sentiment ?? "";
        row[`${e.shortName}_mode`] = a?.mode ?? "";
      }
      return row;
    });
    exportToCSV(`${workspace.domain}-geo-report.csv`, rows);
  };

  const handleExportJson = () => {
    downloadJSON(`${workspace.domain}-citera-workspace.json`, workspace);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Executive Report
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stakeholder-ready snapshot for print/PDF, spreadsheet analysis, or backup.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileJson className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10 print-container">
        {/* Report Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <CiteraLogo size="sm" />
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              AI Search &amp; GEO Visibility Report
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {workspace.name} · {workspace.domain} · {workspace.industry}
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>Generated {new Date().toLocaleDateString()}</p>
            <p className="mt-1 font-medium text-slate-700">
              Data mode: {metrics.hasLiveData ? "Live + Simulated" : "Demo Simulation"}
            </p>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[
            { label: "Visibility Score", val: formatPct(metrics.visibilityScore), delta: formatDelta(metrics.visibilityDelta) },
            { label: "Share of Voice", val: formatPct(metrics.shareOfVoice), delta: formatDelta(metrics.shareOfVoiceDelta) },
            { label: "Avg Position", val: metrics.avgPosition ? `#${metrics.avgPosition.toFixed(1)}` : "—", delta: formatDelta(metrics.avgPositionDelta, "") },
            { label: "Sentiment", val: `${metrics.sentimentScore}/100`, delta: formatDelta(metrics.sentimentDelta, " pts") },
            { label: "Citation Share", val: formatPct(metrics.citationShare), delta: formatDelta(metrics.citationShareDelta) },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-[11px] font-medium text-slate-500">{k.label}</p>
              <p className="mt-1 tabular-nums text-xl font-semibold text-slate-900">{k.val}</p>
              <p className="mt-0.5 tabular-nums text-[11px] text-slate-500">{k.delta} WoW</p>
            </div>
          ))}
        </div>

        {/* Trend Chart */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">12-Week Visibility Trend</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={workspace.trendHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(v: string) => v.slice(5)} tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip />
                <Line type="monotone" dataKey="brand" name={workspace.name} stroke="#2563eb" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="competitor1" name={workspace.competitors[0]?.name ?? "Comp 1"} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Engine Table */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Performance by AI Engine</h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">Engine</th>
                  <th className="px-4 py-2.5 text-right">Mention Rate</th>
                  <th className="px-4 py-2.5 text-right">Avg Rank</th>
                  <th className="px-4 py-2.5 text-right">Sentiment</th>
                  <th className="px-4 py-2.5 text-right">Citation Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.engineBreakdown.map((e) => (
                  <tr key={e.engine}>
                    <td className="px-4 py-2.5 font-medium text-slate-800">{e.name}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatPct(e.mentionRate)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{e.avgRank ? `#${e.avgRank.toFixed(1)}` : "—"}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{e.avgSentiment}/100</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatPct(e.citationShare)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Prompts & Competitor SoV */}
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Top Performing Prompts</h3>
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {metrics.gainingPrompts.map(({ prompt }) => (
                <li key={prompt.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs">
                  <span className="truncate text-slate-700">{prompt.text}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-slate-900">
                    {formatPct(prompt.visibilityScore, 0)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Competitor Share of Voice</h3>
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              <li className="flex items-center justify-between bg-blue-50/60 px-4 py-2.5 text-xs font-semibold text-blue-900">
                <span>{workspace.name} (You)</span>
                <span className="tabular-nums">{formatPct(metrics.shareOfVoice)}</span>
              </li>
              {metrics.competitorStats.map((c) => (
                <li key={c.id} className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-700">
                  <span>{c.name}</span>
                  <span className="tabular-nums font-medium">{formatPct(c.shareOfVoice)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Top Opportunities */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Top Recommended Actions</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {workspace.opportunities.slice(0, 3).map((o) => (
              <div key={o.id} className="rounded-xl border border-slate-200 p-3.5 text-xs">
                <p className="font-semibold text-slate-900">{o.title}</p>
                <p className="mt-1 text-slate-500">{o.recommendedFormat}</p>
                <p className="mt-2 font-semibold text-emerald-700">{o.estimatedLift}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
