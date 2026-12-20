"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  KeyRound,
  LayoutDashboard,
  Link2,
  Loader2,
  Menu,
  MessageSquareText,
  Play,
  Settings,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";
import { CiteraLogo } from "@/components/ui/Logo";
import { hasAnyEngineKey } from "@/lib/engines";
import { computeWorkspaceMetrics } from "@/lib/metrics";
import { useCitera } from "@/lib/store";
import { cn, timeAgo } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/app", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/app/prompts", label: "Prompts", icon: MessageSquareText },
  { href: "/app/competitors", label: "Competitors", icon: Users },
  { href: "/app/citations", label: "Citations", icon: Link2 },
  { href: "/app/opportunities", label: "Opportunities", icon: Target },
  { href: "/app/reports", label: "Reports", icon: FileText },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    hydrated,
    workspace,
    apiKeys,
    prefs,
    lastSyncAt,
    bannerDismissed,
    scanProgress,
    dismissBanner,
    scanPrompts,
  } = useCitera();

  const [mobileOpen, setMobileOpen] = useState(false);
  const autoScannedRef = useRef(false);

  const metrics = useMemo(
    () => (workspace ? computeWorkspaceMetrics(workspace) : null),
    [workspace]
  );

  const anyKeySet = hasAnyEngineKey(apiKeys);

  // Auto-run scan when schedule requires it
  useEffect(() => {
    if (!hydrated || !workspace || autoScannedRef.current) return;
    if (prefs.scanSchedule === "manual") return;
    const intervalMs =
      prefs.scanSchedule === "daily" ? 24 * 3600 * 1000 : 7 * 24 * 3600 * 1000;
    const last = lastSyncAt ? new Date(lastSyncAt).getTime() : 0;
    if (Date.now() - last > intervalMs && workspace.prompts.length > 0) {
      autoScannedRef.current = true;
      void scanPrompts(workspace.prompts.map((p) => p.id));
    }
  }, [hydrated, workspace, prefs.scanSchedule, lastSyncAt, scanPrompts]);

  const handleRunScan = () => {
    if (!workspace || workspace.prompts.length === 0 || scanProgress.active) return;
    void scanPrompts(workspace.prompts.map((p) => p.id));
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
          <CiteraLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-blue-600" : "text-slate-400")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <Link
          href="/app/settings?tab=integrations"
          onClick={() => setMobileOpen(false)}
          className="block rounded-xl border border-slate-200 bg-slate-50 p-3 transition-colors hover:border-blue-200 hover:bg-blue-50/40"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <KeyRound className="h-3.5 w-3.5 text-blue-600" />
            {anyKeySet ? "Live APIs configured" : "Connect API keys"}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-500">
            {anyKeySet
              ? "Manage OpenAI, Perplexity, Gemini, Claude & SerpAPI."
              : "Switch from simulated answers to live AI engine sync."}
          </p>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 border-r border-slate-200 bg-white lg:block">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-64 bg-white shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              {!hydrated || !workspace ? (
                <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />
              ) : (
                <div className="flex items-center gap-2.5">
                  <span className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                    {workspace.name}
                  </span>
                  <span className="hidden truncate text-xs text-slate-400 sm:inline">
                    {workspace.domain}
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                      metrics?.hasLiveData
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        metrics?.hasLiveData ? "bg-emerald-500" : "bg-amber-500"
                      )}
                    />
                    {metrics?.hasLiveData ? "Live" : "Demo data"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hydrated && lastSyncAt && (
              <span className="hidden text-xs text-slate-500 md:inline">
                Last synced {timeAgo(lastSyncAt)}
              </span>
            )}
            <button
              type="button"
              onClick={handleRunScan}
              disabled={!hydrated || scanProgress.active || !workspace?.prompts.length}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              {scanProgress.active ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span className="tabular-nums">
                    Scanning {scanProgress.done}/{scanProgress.total}
                  </span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Run scan</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Dismissible BYOK Banner */}
        {hydrated && !anyKeySet && !bannerDismissed && (
          <div className="no-print border-b border-blue-100 bg-blue-50/80 px-4 py-2.5 sm:px-6">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2 text-xs text-blue-900 sm:text-sm">
                <Sparkles className="h-4 w-4 shrink-0 text-blue-600" />
                <p className="truncate sm:whitespace-normal">
                  Running on simulated answers — connect your AI engine APIs in{" "}
                  <Link
                    href="/app/settings?tab=integrations"
                    className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-900"
                  >
                    Settings → Integrations
                  </Link>{" "}
                  to sync live data.
                </p>
              </div>
              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Dismiss banner"
                className="rounded-md p-1 text-blue-500 hover:bg-blue-100 hover:text-blue-800 shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Active Page */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8 print-container">
          {!hydrated || !workspace ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
                  />
                ))}
              </div>
              <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
