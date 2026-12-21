"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { computeWorkspaceMetrics } from "@/lib/metrics";
import { useCitera } from "@/lib/store";
import { cn, formatDelta, formatPct } from "@/lib/utils";

function KpiCard({
  label,
  value,
  delta,
  deltaSuffix = "%",
  invertGood = false,
  sublabel,
}: {
  label: string;
  value: string;
  delta: number;
  deltaSuffix?: string;
  invertGood?: boolean;
  sublabel?: string;
}) {
  const isGood = invertGood ? delta <= 0 : delta >= 0;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="tabular-nums text-2xl font-semibold tracking-tight text-slate-900">
          {value}
        </span>
        <span
          className={cn(
            "inline-flex shrink-0 whitespace-nowrap items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
            isGood
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          )}
        >
          {delta >= 0 ? (
            <ArrowUpRight className="h-3 w-3" />
          ) : (
            <ArrowDownRight className="h-3 w-3" />
          )}
          {formatDelta(delta, deltaSuffix)}
        </span>
      </div>
      {sublabel && <p className="mt-1.5 text-[11px] text-slate-400">{sublabel}</p>}
    </div>
  );
}

export default function OverviewPage() {
  const { workspace } = useCitera();

  const metrics = useMemo(
    () => (workspace ? computeWorkspaceMetrics(workspace) : null),
    [workspace]
  );

  if (!workspace || !metrics) return null;

  const topComps = metrics.competitorStats.slice(0, 3);
  const topOpps = workspace.opportunities
    .filter((o) => o.status !== "Shipped")
    .slice(0, 3);
  const topCitations = workspace.citationSources.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Visibility Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tracking {workspace.prompts.length} prompts across 5 AI engines for{" "}
            <span className="font-medium text-slate-700">{workspace.domain}</span>.
          </p>
        </div>
        <Link
          href="/app/reports"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Export report
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard
          label="Visibility Score"
          value={formatPct(metrics.visibilityScore)}
          delta={metrics.visibilityDelta}
          sublabel="Weighted by rank #1–#5"
        />
        <KpiCard
          label="Share of Voice"
          value={formatPct(metrics.shareOfVoice)}
          delta={metrics.shareOfVoiceDelta}
          sublabel={`${metrics.mentionedAnswers} brand mentions`}
        />
        <KpiCard
          label="Avg Position"
          value={metrics.avgPosition !== null ? `#${metrics.avgPosition.toFixed(1)}` : "—"}
          delta={metrics.avgPositionDelta}
          deltaSuffix=""
          invertGood
          sublabel="Across mentioned answers"
        />
        <KpiCard
          label="Sentiment"
          value={`${metrics.sentimentScore}/100`}
          delta={metrics.sentimentDelta}
          deltaSuffix=" pts"
          sublabel={
            metrics.sentimentScore > 60
              ? "Net positive tone"
              : metrics.sentimentScore < 40
              ? "Needs attention"
              : "Neutral tone"
          }
        />
        <KpiCard
          label="Citation Share"
          value={formatPct(metrics.citationShare)}
          delta={metrics.citationShareDelta}
          sublabel="Answers citing your domain"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 12-week trend line chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                12-Week Visibility Trend
              </h2>
              <p className="text-xs text-slate-500">
                {workspace.name} vs top {topComps.length} tracked competitors
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={workspace.trendHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickFormatter={(v: string) => v.slice(5)}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickFormatter={(v: number) => `${v}%`}
                  axisLine={false}
                  tickLine={false}
                  width={38}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="brand"
                  name={workspace.name}
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
                {topComps[0] && (
                  <Line
                    type="monotone"
                    dataKey="competitor1"
                    name={topComps[0].name}
                    stroke={topComps[0].color}
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                )}
                {topComps[1] && (
                  <Line
                    type="monotone"
                    dataKey="competitor2"
                    name={topComps[1].name}
                    stroke={topComps[1].color}
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                )}
                {topComps[2] && (
                  <Line
                    type="monotone"
                    dataKey="competitor3"
                    name={topComps[2].name}
                    stroke={topComps[2].color}
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Per-engine mention rate bar chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Mention Rate by Engine
            </h2>
            <p className="text-xs text-slate-500">
              % of tracked prompts mentioning {workspace.name}
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.engineBreakdown}
                layout="vertical"
                margin={{ left: 10, right: 12 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickFormatter={(v: number) => `${v}%`}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  tick={{ fontSize: 11, fill: "#334155" }}
                  axisLine={false}
                  tickLine={false}
                  width={78}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, "Mention rate"]}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="mentionRate" radius={[0, 8, 8, 0]} barSize={22}>
                  {metrics.engineBreakdown.map((entry) => (
                    <Cell key={entry.engine} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gaining / Losing Prompts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              Top Gaining Prompts
            </h2>
            <Link
              href="/app/prompts"
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {metrics.gainingPrompts.map(({ prompt, delta }) => (
              <div
                key={prompt.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {prompt.text}
                  </p>
                  <p className="text-xs text-slate-400">
                    {prompt.intent} · Visibility {formatPct(prompt.visibilityScore, 0)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums">
                  {formatDelta(delta)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
              <TrendingDown className="h-4 w-4 text-rose-600" />
              Top Losing Prompts
            </h2>
            <Link
              href="/app/prompts"
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Fix gaps →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {metrics.losingPrompts.map(({ prompt, delta }) => (
              <div
                key={prompt.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {prompt.text}
                  </p>
                  <p className="text-xs text-slate-400">
                    {prompt.intent} · Visibility {formatPct(prompt.visibilityScore, 0)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 tabular-nums">
                  {formatDelta(delta)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Opportunities + Where you're cited */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Priority GEO Opportunities
            </h2>
            <Link
              href="/app/opportunities"
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Open board →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {topOpps.length === 0 ? (
              <p className="text-sm text-slate-500 col-span-3">
                All opportunities shipped! Refresh recommendations on the Opportunities board.
              </p>
            ) : (
              topOpps.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {o.category}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wide",
                          o.priority === "Critical"
                            ? "text-rose-600"
                            : o.priority === "High"
                            ? "text-amber-600"
                            : "text-slate-500"
                        )}
                      >
                        {o.priority}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-slate-900 line-clamp-2">
                      {o.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-xs font-medium text-emerald-700">
                    Est. {o.estimatedLift}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Where You&apos;re Cited
            </h2>
            <Link
              href="/app/citations"
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              All sources →
            </Link>
          </div>
          <div className="space-y-3">
            {topCitations.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                      s.mentionsBrand
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-slate-100 text-slate-400"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                  <a
                    href={s.sampleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate font-medium text-slate-800 hover:text-blue-600 inline-flex items-center gap-1"
                  >
                    {s.domain}
                    <ExternalLink className="h-3 w-3 shrink-0 text-slate-300" />
                  </a>
                </div>
                <span className="shrink-0 tabular-nums text-xs text-slate-500">
                  {s.citationCount}×
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
