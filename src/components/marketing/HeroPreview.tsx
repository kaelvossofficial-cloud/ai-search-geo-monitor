import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";

const ENGINE_DOTS = [
  { name: "ChatGPT", color: "#10a37f", pct: "74%" },
  { name: "Perplexity", color: "#20808d", pct: "82%" },
  { name: "Gemini", color: "#4285f4", pct: "68%" },
  { name: "Claude", color: "#d97757", pct: "71%" },
  { name: "AI Overviews", color: "#ea4335", pct: "56%" },
];

export function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-5xl rounded-2xl border border-slate-200/90 bg-white p-2 shadow-2xl shadow-slate-900/10 sm:p-3">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#f8f9fb]">
        {/* Window Chrome */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
            <span className="ml-3 rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] text-slate-500">
              app.citera.ai / overview
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            5 engines synced
          </span>
        </div>

        {/* Mock Content */}
        <div className="p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Active workspace</p>
              <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
                Lumen CRM <span className="font-normal text-slate-400">· lumencrm.com</span>
              </h3>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Run live scan
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Visibility Score", val: "68.4%", delta: "+6.2%", up: true },
              { label: "Share of Voice", val: "31.8%", delta: "+3.4%", up: true },
              { label: "Avg Position", val: "#2.1", delta: "-0.3", up: true },
              { label: "Citation Share", val: "24.5%", delta: "+2.8%", up: true },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
              >
                <p className="text-[11px] font-medium text-slate-500">{k.label}</p>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="tabular-nums text-lg font-semibold text-slate-900 sm:text-xl">
                    {k.val}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 tabular-nums">
                    <ArrowUpRight className="h-2.5 w-2.5" />
                    {k.delta}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Chart + Engine breakdown */}
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-800">
                  12-Week AI Visibility Trend
                </p>
                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                    Lumen CRM
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-slate-300" />
                    Northwind
                  </span>
                </div>
              </div>
              <svg viewBox="0 0 420 120" className="h-28 w-full" aria-hidden="true">
                {[20, 50, 80, 110].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="420"
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                ))}
                <path
                  d="M0 84 L42 80 L84 82 L126 74 L168 70 L210 64 L252 61 L294 55 L336 46 L378 39 L420 28"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M0 68 L42 66 L84 69 L126 65 L168 62 L210 66 L252 60 L294 59 L336 62 L378 58 L420 55"
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="420" cy="28" r="4.5" fill="#2563eb" stroke="white" strokeWidth="2" />
              </svg>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="mb-3 text-xs font-semibold text-slate-800">
                Engine Mention Rate
              </p>
              <div className="space-y-2.5">
                {ENGINE_DOTS.map((e) => (
                  <div key={e.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: e.color }}
                        />
                        {e.name}
                      </span>
                      <span className="tabular-nums font-medium text-slate-900">
                        {e.pct}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{ width: e.pct, backgroundColor: e.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom mini row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2.5 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-medium text-blue-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
              Top cited source: g2.com (authority 92) · 14 citations across 4 engines
            </span>
            <span className="text-[11px] font-medium text-blue-700">
              3 new citation gaps found →
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
