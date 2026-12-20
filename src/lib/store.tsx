"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { COMPETITOR_COLORS, DEFAULT_MODELS, EMPTY_API_KEYS, ENGINES } from "./engines";
import { aggregateCitationsFromWorkspace, buildOpportunities, computePromptVisibility, computeWorkspaceMetrics } from "./metrics";
import { createDemoWorkspace, simulateAnswer } from "./seed";
import { useToast } from "./toast";
import { normalizeDomain } from "./analyze";
import type {
  ApiKeysConfig,
  AppPreferences,
  BrandWorkspace,
  EngineAnswer,
  EngineId,
  GeoOpportunity,
  ModelConfig,
  PromptIntent,
  SyncStatus,
  TrackedPrompt,
} from "./types";

const STORAGE_KEY = "citera:v1";

interface PersistedState {
  workspace: BrandWorkspace | null;
  apiKeys: ApiKeysConfig;
  models: ModelConfig;
  syncStatus: Record<string, SyncStatus>;
  prefs: AppPreferences;
  onboarded: boolean;
  lastSyncAt: string | null;
  bannerDismissed?: boolean;
}

const DEFAULT_PREFS: AppPreferences = {
  scanSchedule: "manual",
  alertDropThreshold: 10,
  emailDigest: false,
  defaultRegion: "United States",
};

interface ScanProgress {
  active: boolean;
  done: number;
  total: number;
  currentPrompt: string;
}

interface CiteraContextValue {
  hydrated: boolean;
  workspace: BrandWorkspace | null;
  apiKeys: ApiKeysConfig;
  models: ModelConfig;
  syncStatus: Record<string, SyncStatus>;
  prefs: AppPreferences;
  onboarded: boolean;
  lastSyncAt: string | null;
  bannerDismissed: boolean;
  scanProgress: ScanProgress;
  dismissBanner: () => void;
  addPrompts: (items: { text: string; intent: PromptIntent; topic?: string }[]) => void;
  removePrompt: (id: string) => void;
  applyScanResult: (
    promptId: string,
    answers: Partial<Record<EngineId, EngineAnswer>>,
    errors?: Partial<Record<EngineId, string>>
  ) => void;
  addCompetitor: (name: string, domain: string) => void;
  removeCompetitor: (id: string) => void;
  setOpportunityStatus: (id: string, status: GeoOpportunity["status"]) => void;
  refreshOpportunities: () => void;
  updateWorkspaceInfo: (patch: Partial<Pick<BrandWorkspace, "name" | "domain" | "industry" | "description">>) => void;
  setApiKey: (key: keyof ApiKeysConfig, value: string) => void;
  setModel: (provider: keyof ModelConfig, value: string) => void;
  setSyncStatus: (provider: string, status: SyncStatus) => void;
  setPrefs: (patch: Partial<AppPreferences>) => void;
  completeOnboarding: (ws: BrandWorkspace) => void;
  loadDemo: () => void;
  resetAll: () => void;
  importData: (raw: unknown) => boolean;
  scanPrompts: (ids: string[]) => Promise<void>;
}

const CiteraContext = createContext<CiteraContextValue | null>(null);

function recalculateWorkspace(ws: BrandWorkspace, updateTrend = false): BrandWorkspace {
  const updatedPrompts = ws.prompts.map((p) => ({
    ...p,
    visibilityScore: computePromptVisibility(p),
  }));
  const withPrompts: BrandWorkspace = {
    ...ws,
    prompts: updatedPrompts,
  };
  const citationSources = aggregateCitationsFromWorkspace(withPrompts);
  const metrics = computeWorkspaceMetrics({ ...withPrompts, citationSources });

  let trendHistory = [...ws.trendHistory];
  if (updateTrend) {
    const today = new Date().toISOString().slice(0, 10);
    const point = {
      date: today,
      brand: metrics.visibilityScore,
      competitor1: metrics.competitorStats[0]?.visibilityScore ?? 0,
      competitor2: metrics.competitorStats[1]?.visibilityScore ?? 0,
      competitor3: metrics.competitorStats[2]?.visibilityScore ?? 0,
    };
    if (trendHistory.length && trendHistory[trendHistory.length - 1].date === today) {
      trendHistory[trendHistory.length - 1] = point;
    } else {
      trendHistory = [...trendHistory.slice(-11), point];
    }
  }

  return {
    ...withPrompts,
    competitors: metrics.competitorStats,
    citationSources,
    trendHistory,
  };
}

export function CiteraProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [hydrated, setHydrated] = useState(false);
  const [workspace, setWorkspace] = useState<BrandWorkspace | null>(null);
  const [apiKeys, setApiKeys] = useState<ApiKeysConfig>(EMPTY_API_KEYS);
  const [models, setModels] = useState<ModelConfig>(DEFAULT_MODELS);
  const [syncStatus, setSyncStatusState] = useState<Record<string, SyncStatus>>({});
  const [prefs, setPrefsState] = useState<AppPreferences>(DEFAULT_PREFS);
  const [onboarded, setOnboarded] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [scanProgress, setScanProgress] = useState<ScanProgress>({
    active: false,
    done: 0,
    total: 0,
    currentPrompt: "",
  });

  const scanningRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWorkspace(parsed.workspace ?? createDemoWorkspace());
        setApiKeys({ ...EMPTY_API_KEYS, ...(parsed.apiKeys ?? {}) });
        setModels({ ...DEFAULT_MODELS, ...(parsed.models ?? {}) });
        setSyncStatusState(parsed.syncStatus ?? {});
        setPrefsState({ ...DEFAULT_PREFS, ...(parsed.prefs ?? {}) });
        setOnboarded(Boolean(parsed.onboarded));
        setLastSyncAt(parsed.lastSyncAt ?? null);
        setBannerDismissed(Boolean(parsed.bannerDismissed));
      } else {
        setWorkspace(createDemoWorkspace());
        setLastSyncAt("2026-12-20T07:30:00.000Z");
      }
    } catch {
      setWorkspace(createDemoWorkspace());
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        workspace,
        apiKeys,
        models,
        syncStatus,
        prefs,
        onboarded,
        lastSyncAt,
        bannerDismissed,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [hydrated, workspace, apiKeys, models, syncStatus, prefs, onboarded, lastSyncAt, bannerDismissed]);

  const dismissBanner = useCallback(() => setBannerDismissed(true), []);

  const addPrompts = useCallback(
    (items: { text: string; intent: PromptIntent; topic?: string }[]) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        const cleanItems = items
          .map((i) => ({ ...i, text: i.text.trim() }))
          .filter((i) => i.text.length > 0);
        if (!cleanItems.length) return prev;

        const nowIso = new Date().toISOString();
        const newPrompts: TrackedPrompt[] = cleanItems.map((item, idx) => {
          const answers = ENGINES.reduce((acc, e) => {
            acc[e.id] = simulateAnswer(
              item.text,
              { name: prev.name, domain: prev.domain, industry: prev.industry },
              prev.competitors.map((c) => ({ name: c.name, domain: c.domain })),
              e.id
            );
            return acc;
          }, {} as Record<EngineId, EngineAnswer>);

          const tempPrompt: TrackedPrompt = {
            id: `prompt-${Date.now()}-${idx}`,
            text: item.text,
            intent: item.intent,
            topic: item.topic?.trim() || item.intent,
            volumeEstimate: 450 + ((item.text.length * 73) % 1800),
            visibilityScore: 0,
            lastScanned: nowIso,
            answers,
          };
          tempPrompt.visibilityScore = computePromptVisibility(tempPrompt);
          return tempPrompt;
        });

        return recalculateWorkspace({
          ...prev,
          prompts: [...newPrompts, ...prev.prompts],
        });
      });
    },
    []
  );

  const removePrompt = useCallback((id: string) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      return recalculateWorkspace({
        ...prev,
        prompts: prev.prompts.filter((p) => p.id !== id),
      });
    });
  }, []);

  const applyScanResult = useCallback(
    (
      promptId: string,
      answers: Partial<Record<EngineId, EngineAnswer>>,
      errors?: Partial<Record<EngineId, string>>
    ) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        const nowIso = new Date().toISOString();
        const nextPrompts = prev.prompts.map((p) => {
          if (p.id !== promptId) return p;
          const mergedAnswers = { ...p.answers };
          for (const e of ENGINES) {
            if (answers[e.id]) {
              mergedAnswers[e.id] = {
                ...answers[e.id]!,
                error: errors?.[e.id],
              };
            } else if (errors?.[e.id]) {
              mergedAnswers[e.id] = {
                ...mergedAnswers[e.id],
                error: errors[e.id],
              };
            }
          }
          const updated: TrackedPrompt = {
            ...p,
            answers: mergedAnswers,
            lastScanned: nowIso,
          };
          updated.visibilityScore = computePromptVisibility(updated);
          return updated;
        });

        return recalculateWorkspace({ ...prev, prompts: nextPrompts }, true);
      });
    },
    []
  );

  const addCompetitor = useCallback((name: string, domain: string) => {
    const cleanName = name.trim();
    const cleanDomain = normalizeDomain(domain || `${cleanName.toLowerCase().replace(/\s+/g, "")}.com`);
    if (!cleanName) return;

    setWorkspace((prev) => {
      if (!prev) return prev;
      if (prev.competitors.some((c) => c.name.toLowerCase() === cleanName.toLowerCase())) {
        return prev;
      }
      const nextComp = {
        id: `comp-${Date.now()}`,
        name: cleanName,
        domain: cleanDomain,
        color: COMPETITOR_COLORS[prev.competitors.length % COMPETITOR_COLORS.length],
        shareOfVoice: 0,
        visibilityScore: 0,
        avgRank: 3.1,
        sentimentScore: 62,
        engineScores: { chatgpt: 0, perplexity: 0, gemini: 0, claude: 0, aio: 0 },
      };
      return recalculateWorkspace({
        ...prev,
        competitors: [...prev.competitors, nextComp],
      });
    });
  }, []);

  const removeCompetitor = useCallback((id: string) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      return recalculateWorkspace({
        ...prev,
        competitors: prev.competitors.filter((c) => c.id !== id),
      });
    });
  }, []);

  const setOpportunityStatus = useCallback((id: string, status: GeoOpportunity["status"]) => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === id ? { ...o, status } : o
        ),
      };
    });
  }, []);

  const refreshOpportunities = useCallback(() => {
    setWorkspace((prev) => {
      if (!prev) return prev;
      const opportunities = buildOpportunities(prev);
      return { ...prev, opportunities };
    });
    toast({
      title: "Recommendations refreshed",
      description: "Derived new opportunities from visibility, citation, and sentiment gaps.",
      kind: "success",
    });
  }, [toast]);

  const updateWorkspaceInfo = useCallback(
    (patch: Partial<Pick<BrandWorkspace, "name" | "domain" | "industry" | "description">>) => {
      setWorkspace((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ...patch,
          domain: patch.domain ? normalizeDomain(patch.domain) : prev.domain,
        };
      });
    },
    []
  );

  const setApiKey = useCallback((key: keyof ApiKeysConfig, value: string) => {
    setApiKeys((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setModel = useCallback((provider: keyof ModelConfig, value: string) => {
    setModels((prev) => ({ ...prev, [provider]: value }));
  }, []);

  const setSyncStatus = useCallback((provider: string, status: SyncStatus) => {
    setSyncStatusState((prev) => ({ ...prev, [provider]: status }));
  }, []);

  const setPrefs = useCallback((patch: Partial<AppPreferences>) => {
    setPrefsState((prev) => ({ ...prev, ...patch }));
  }, []);

  const completeOnboarding = useCallback((ws: BrandWorkspace) => {
    setWorkspace(ws);
    setOnboarded(true);
    setLastSyncAt(new Date().toISOString());
    setBannerDismissed(false);
  }, []);

  const loadDemo = useCallback(() => {
    setWorkspace(createDemoWorkspace());
    setOnboarded(true);
    setLastSyncAt(new Date().toISOString());
    toast({
      title: "Demo workspace loaded",
      description: "Showing simulated data for Lumen CRM.",
      kind: "info",
    });
  }, [toast]);

  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setWorkspace(createDemoWorkspace());
    setApiKeys(EMPTY_API_KEYS);
    setModels(DEFAULT_MODELS);
    setSyncStatusState({});
    setPrefsState(DEFAULT_PREFS);
    setOnboarded(false);
    setLastSyncAt(new Date().toISOString());
    setBannerDismissed(false);
    toast({
      title: "Workspace reset",
      description: "Cleared local API keys and restored default demo data.",
      kind: "info",
    });
  }, [toast]);

  const importData = useCallback(
    (raw: unknown): boolean => {
      try {
        const obj = raw as Partial<BrandWorkspace>;
        if (!obj || typeof obj.name !== "string" || !Array.isArray(obj.prompts)) {
          toast({
            title: "Invalid JSON file",
            description: "Expected a Citera workspace export containing name and prompts.",
            kind: "error",
          });
          return false;
        }
        setWorkspace(obj as BrandWorkspace);
        setOnboarded(true);
        setLastSyncAt(new Date().toISOString());
        toast({
          title: "Workspace imported",
          description: `Loaded ${obj.prompts.length} prompts for ${obj.name}.`,
          kind: "success",
        });
        return true;
      } catch {
        toast({ title: "Import failed", description: "Could not parse workspace JSON.", kind: "error" });
        return false;
      }
    },
    [toast]
  );

  const scanPrompts = useCallback(
    async (ids: string[]) => {
      if (!workspace || !ids.length || scanningRef.current) return;
      const targets = workspace.prompts.filter((p) => ids.includes(p.id));
      if (!targets.length) return;

      scanningRef.current = true;
      setScanProgress({
        active: true,
        done: 0,
        total: targets.length,
        currentPrompt: targets[0].text,
      });

      let completed = 0;
      let liveCount = 0;
      let errorCount = 0;
      const concurrency = 2;
      let cursor = 0;

      const worker = async () => {
        while (cursor < targets.length) {
          const item = targets[cursor++];
          setScanProgress((prev) => ({ ...prev, currentPrompt: item.text }));
          try {
            const res = await fetch("/api/scan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                prompt: item.text,
                brand: { name: workspace.name, domain: workspace.domain },
                competitors: workspace.competitors.map((c) => ({
                  name: c.name,
                  domain: c.domain,
                })),
                engines: ENGINES.map((e) => e.id),
                keys: apiKeys,
                models,
              }),
            });
            if (!res.ok) {
              errorCount++;
            } else {
              const data = (await res.json()) as {
                answers: Partial<Record<EngineId, EngineAnswer>>;
                errors: Partial<Record<EngineId, string>>;
              };
              const liveHits = Object.values(data.answers ?? {}).filter(
                (a) => a?.mode === "live"
              ).length;
              liveCount += liveHits;
              errorCount += Object.keys(data.errors ?? {}).length;
              applyScanResult(item.id, data.answers ?? {}, data.errors ?? {});
            }
          } catch {
            errorCount++;
          } finally {
            completed++;
            setScanProgress((prev) => ({ ...prev, done: completed }));
          }
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(concurrency, targets.length) }, () => worker())
      );

      const nowIso = new Date().toISOString();
      setLastSyncAt(nowIso);
      setScanProgress({ active: false, done: 0, total: 0, currentPrompt: "" });
      scanningRef.current = false;

      if (errorCount > 0) {
        toast({
          title: `Scan complete (${targets.length} prompt${targets.length === 1 ? "" : "s"})`,
          description: `${liveCount} live responses updated, ${errorCount} engine error(s). Check prompt details or Settings.`,
          kind: "info",
        });
      } else if (liveCount > 0) {
        toast({
          title: `Live scan complete`,
          description: `Synced ${liveCount} live engine responses across ${targets.length} prompt(s).`,
          kind: "success",
        });
      } else {
        toast({
          title: `Scan complete (demo mode)`,
          description: `Updated ${targets.length} prompt(s) with simulated answers. Add API keys in Settings for live data.`,
          kind: "success",
        });
      }
    },
    [workspace, apiKeys, models, applyScanResult, toast]
  );

  return (
    <CiteraContext.Provider
      value={{
        hydrated,
        workspace,
        apiKeys,
        models,
        syncStatus,
        prefs,
        onboarded,
        lastSyncAt,
        bannerDismissed,
        scanProgress,
        dismissBanner,
        addPrompts,
        removePrompt,
        applyScanResult,
        addCompetitor,
        removeCompetitor,
        setOpportunityStatus,
        refreshOpportunities,
        updateWorkspaceInfo,
        setApiKey,
        setModel,
        setSyncStatus,
        setPrefs,
        completeOnboarding,
        loadDemo,
        resetAll,
        importData,
        scanPrompts,
      }}
    >
      {children}
    </CiteraContext.Provider>
  );
}

export function useCitera() {
  const ctx = useContext(CiteraContext);
  if (!ctx) {
    throw new Error("useCitera must be used inside CiteraProvider");
  }
  return ctx;
}
