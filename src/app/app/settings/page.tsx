"use client";

import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  Building2,
} from "lucide-react";
import { useCitera } from "@/lib/store";
import { useToast } from "@/lib/toast";
import type { ApiKeysConfig, ModelConfig } from "@/lib/types";
import { cn, downloadJSON, timeAgo } from "@/lib/utils";

type TabId = "workspace" | "integrations" | "scans" | "data";

interface ProviderSpec {
  id: "openai" | "perplexity" | "gemini" | "anthropic" | "serpapi" | "slack" | "notion";
  name: string;
  subtitle: string;
  keyField: keyof ApiKeysConfig;
  placeholder: string;
  docsUrl: string;
  docsLabel: string;
  modelField?: keyof ModelConfig;
  modelPlaceholder?: string;
  color: string;
}

const PROVIDERS: ProviderSpec[] = [
  {
    id: "openai",
    name: "OpenAI (ChatGPT)",
    subtitle: "Query ChatGPT responses for brand mentions & positioning",
    keyField: "openaiApiKey",
    placeholder: "sk-proj-...",
    docsUrl: "https://platform.openai.com/api-keys",
    docsLabel: "Get OpenAI key",
    modelField: "openai",
    modelPlaceholder: "gpt-4o-mini",
    color: "#10a37f",
  },
  {
    id: "perplexity",
    name: "Perplexity AI",
    subtitle: "Real-time cited answers with verified web source links",
    keyField: "perplexityApiKey",
    placeholder: "pplx-...",
    docsUrl: "https://www.perplexity.ai/settings/api",
    docsLabel: "Get Perplexity key",
    modelField: "perplexity",
    modelPlaceholder: "sonar",
    color: "#20808d",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    subtitle: "Gemini with Google Search grounding & citation chunks",
    keyField: "geminiApiKey",
    placeholder: "AIza...",
    docsUrl: "https://aistudio.google.com/app/apikey",
    docsLabel: "Get Gemini key",
    modelField: "gemini",
    modelPlaceholder: "gemini-2.5-flash",
    color: "#4285f4",
  },
  {
    id: "anthropic",
    name: "Anthropic (Claude)",
    subtitle: "Monitor Claude recommendations and comparative sentiment",
    keyField: "anthropicApiKey",
    placeholder: "sk-ant-...",
    docsUrl: "https://console.anthropic.com/settings/keys",
    docsLabel: "Get Anthropic key",
    modelField: "anthropic",
    modelPlaceholder: "claude-sonnet-4-5",
    color: "#d97757",
  },
  {
    id: "serpapi",
    name: "SerpAPI (Google AI Overviews)",
    subtitle: "Fetch Google Search AI Overview text blocks & references",
    keyField: "serpApiKey",
    placeholder: "Enter SerpAPI key",
    docsUrl: "https://serpapi.com/manage-api-key",
    docsLabel: "Get SerpAPI key",
    color: "#ea4335",
  },
  {
    id: "slack",
    name: "Slack Incoming Webhook",
    subtitle: "Send visibility-drop alerts and weekly digests to Slack",
    keyField: "slackWebhookUrl",
    placeholder: "https://hooks.slack.com/services/...",
    docsUrl: "https://api.slack.com/messaging/webhooks",
    docsLabel: "Create webhook",
    color: "#4a154b",
  },
  {
    id: "notion",
    name: "Notion Integration Token",
    subtitle: "Reserved for upcoming automated Notion report publishing",
    keyField: "notionToken",
    placeholder: "ntn_... or secret_...",
    docsUrl: "https://www.notion.so/profile/integrations",
    docsLabel: "Get Notion token",
    color: "#0f172a",
  },
];

function SettingsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    workspace,
    apiKeys,
    models,
    syncStatus,
    prefs,
    scanProgress,
    updateWorkspaceInfo,
    setApiKey,
    setModel,
    setSyncStatus,
    setPrefs,
    scanPrompts,
    loadDemo,
    resetAll,
    importData,
  } = useCitera();

  const initialTab = (searchParams.get("tab") as TabId) || "integrations";
  const [tab, setTab] = useState<TabId>(
    ["workspace", "integrations", "scans", "data"].includes(initialTab)
      ? initialTab
      : "integrations"
  );
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [sendingDigest, setSendingDigest] = useState(false);

  if (!workspace) return null;

  const handleTest = async (spec: ProviderSpec) => {
    const key = apiKeys[spec.keyField].trim();
    if (!key) {
      toast({
        title: `Enter a ${spec.name} key first`,
        kind: "error",
      });
      return;
    }

    setSyncStatus(spec.id, { status: "testing", message: "Testing connection..." });
    try {
      const res = await fetch("/api/settings/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: spec.id,
          key,
          model: spec.modelField ? models[spec.modelField] : undefined,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      setSyncStatus(spec.id, {
        status: data.ok ? "connected" : "error",
        message: data.message,
        checkedAt: new Date().toISOString(),
      });
      toast({
        title: data.ok ? `${spec.name} connected` : `${spec.name} check failed`,
        description: data.message,
        kind: data.ok ? "success" : "error",
      });
    } catch {
      setSyncStatus(spec.id, {
        status: "error",
        message: "Network error reaching test endpoint.",
        checkedAt: new Date().toISOString(),
      });
    }
  };

  const handleClearKey = (spec: ProviderSpec) => {
    setApiKey(spec.keyField, "");
    setSyncStatus(spec.id, { status: "idle" });
    toast({ title: `Cleared ${spec.name}`, kind: "info" });
  };

  const handleSendTestDigest = async () => {
    if (!apiKeys.slackWebhookUrl.trim()) {
      toast({
        title: "Add a Slack webhook URL first",
        description: "Configure it in Settings → Integrations.",
        kind: "error",
      });
      return;
    }
    setSendingDigest(true);
    try {
      const res = await fetch("/api/alerts/slack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webhookUrl: apiKeys.slackWebhookUrl.trim(),
          text: `📊 *Citera GEO Digest — ${workspace.name}* (${workspace.domain})\nTracking ${workspace.prompts.length} prompts across 5 AI engines. Open your dashboard to review the latest visibility & citation gaps.`,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      toast({
        title: data.ok ? "Slack digest sent" : "Slack alert failed",
        description: data.message,
        kind: data.ok ? "success" : "error",
      });
    } catch {
      toast({ title: "Failed to send Slack digest", kind: "error" });
    } finally {
      setSendingDigest(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        importData(parsed);
      } catch {
        toast({ title: "Invalid JSON file", kind: "error" });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetAll = () => {
    if (
      window.confirm(
        "Reset Citera? This clears all local API keys, custom prompts, and restores the default Lumen CRM demo workspace."
      )
    ) {
      resetAll();
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "integrations", label: "Integrations & API Keys", icon: KeyRound },
    { id: "workspace", label: "Workspace", icon: Building2 },
    { id: "scans", label: "Scans & Alerts", icon: Bell },
    { id: "data", label: "Data", icon: Database },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure AI engine APIs, alerts, scan schedule, and workspace data.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs w-fit">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
                active
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab: Integrations & API Keys */}
      {tab === "integrations" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <div className="text-xs leading-relaxed text-blue-950 sm:text-sm">
                <p className="font-semibold">Bring-Your-Own-Key privacy</p>
                <p className="mt-0.5 text-blue-900/80">
                  Keys are stored only in this browser (localStorage) and sent directly to the
                  provider via Citera&apos;s serverless proxy per request; never stored on our
                  servers.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={scanProgress.active || !workspace.prompts.length}
              onClick={() => void scanPrompts(workspace.prompts.map((p) => p.id))}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:text-sm"
            >
              {scanProgress.active ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Syncing {scanProgress.done}/{scanProgress.total}
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Sync now
                </>
              )}
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {PROVIDERS.map((spec) => {
              const status = syncStatus[spec.id] ?? { status: "idle" };
              const isShown = Boolean(revealed[spec.id]);
              return (
                <div
                  key={spec.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: spec.color }}
                      />
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">{spec.name}</h3>
                        <p className="text-xs text-slate-500">{spec.subtitle}</p>
                      </div>
                    </div>

                    <a
                      href={spec.docsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline"
                    >
                      {spec.docsLabel}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="space-y-2.5">
                    <div className="relative">
                      <input
                        type={isShown ? "text" : "password"}
                        value={apiKeys[spec.keyField]}
                        onChange={(e) => setApiKey(spec.keyField, e.target.value)}
                        placeholder={spec.placeholder}
                        autoComplete="off"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-3 pr-10 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setRevealed((prev) => ({ ...prev, [spec.id]: !isShown }))
                        }
                        aria-label={isShown ? "Hide key" : "Show key"}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                      >
                        {isShown ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    {spec.modelField && (
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-medium text-slate-500 shrink-0">
                          Model:
                        </label>
                        <input
                          value={models[spec.modelField]}
                          onChange={(e) => setModel(spec.modelField!, e.target.value)}
                          placeholder={spec.modelPlaceholder}
                          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] text-slate-700 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="min-w-0 flex-1">
                      {status.status === "connected" && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            Connected{status.checkedAt ? ` · ${timeAgo(status.checkedAt)}` : ""}
                          </span>
                        </span>
                      )}
                      {status.status === "error" && (
                        <span
                          title={status.message}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{status.message || "Error"}</span>
                        </span>
                      )}
                      {status.status === "testing" && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Testing…
                        </span>
                      )}
                      {status.status === "idle" && (
                        <span className="text-[11px] text-slate-400">
                          {apiKeys[spec.keyField] ? "Ready to verify" : "Not configured"}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {apiKeys[spec.keyField] && (
                        <button
                          type="button"
                          onClick={() => handleClearKey(spec)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-rose-600"
                        >
                          Clear
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={status.status === "testing"}
                        onClick={() => void handleTest(spec)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Test connection
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Google Search Console (Coming soon) */}
            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Google Search Console
                  </h3>
                  <p className="text-xs text-slate-500">
                    Correlate organic impressions with AI Overview citations
                  </p>
                </div>
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                  Coming soon
                </span>
              </div>
              <input
                value={apiKeys.gscPropertyUrl}
                onChange={(e) => setApiKey("gscPropertyUrl", e.target.value)}
                placeholder="sc-domain:yourdomain.com"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400">
                Property URL is saved locally so it&apos;s ready once OAuth sync ships.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Workspace */}
      {tab === "workspace" && (
        <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Brand Details</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Brand name</label>
              <input
                value={workspace.name}
                onChange={(e) => updateWorkspaceInfo({ name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Domain</label>
              <input
                value={workspace.domain}
                onChange={(e) => updateWorkspaceInfo({ domain: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Category / Industry
              </label>
              <input
                value={workspace.industry}
                onChange={(e) => updateWorkspaceInfo({ industry: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Description</label>
              <textarea
                rows={3}
                value={workspace.description}
                onChange={(e) => updateWorkspaceInfo({ description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <p className="text-xs text-slate-400">Changes save automatically to this browser.</p>
        </div>
      )}

      {/* Tab: Scans & Alerts */}
      {tab === "scans" && (
        <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <h2 className="text-base font-semibold text-slate-900">Scan Schedule &amp; Alerts</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Auto-scan schedule
              </label>
              <select
                value={prefs.scanSchedule}
                onChange={(e) =>
                  setPrefs({
                    scanSchedule: e.target.value as "manual" | "daily" | "weekly",
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
              >
                <option value="manual">Manual only</option>
                <option value="daily">Daily (on app open)</option>
                <option value="weekly">Weekly (on app open)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Target region
              </label>
              <select
                value={prefs.defaultRegion}
                onChange={(e) => setPrefs({ defaultRegion: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
              >
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="Canada">Canada</option>
                <option value="European Union">European Union</option>
                <option value="Global">Global</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Visibility drop alert threshold (%)
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={prefs.alertDropThreshold}
              onChange={(e) =>
                setPrefs({ alertDropThreshold: Math.max(1, Number(e.target.value) || 10) })
              }
              className="w-36 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm tabular-nums"
            />
            <p className="mt-1 text-xs text-slate-400">
              Trigger Slack alerts when Visibility Score drops more than this percentage week over
              week.
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={sendingDigest}
              onClick={() => void handleSendTestDigest()}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 sm:text-sm"
            >
              {sendingDigest ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send test digest to Slack
            </button>
          </div>
        </div>
      )}

      {/* Tab: Data */}
      {tab === "data" && (
        <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Export workspace JSON</h3>
            <p className="text-xs text-slate-500">
              Download all prompts, answers, citations, competitors, and opportunities.
            </p>
            <button
              type="button"
              onClick={() => downloadJSON(`${workspace.domain}-citera-backup.json`, workspace)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download backup
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Import workspace JSON</h3>
            <p className="text-xs text-slate-500">
              Restore a previously exported Citera workspace file.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" />
              Choose JSON file
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Switch workspace</h3>
            <p className="text-xs text-slate-500">
              Load the sample Lumen CRM demo or onboard a brand-new website.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Load demo
              </button>
              <button
                type="button"
                onClick={() => router.push("/onboarding")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                New brand
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-rose-900">Reset all local data</h3>
            <p className="text-xs text-rose-700">
              Permanently clears all saved API keys, preferences, and edits from this browser.
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset workspace
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <SettingsInner />
    </Suspense>
  );
}
