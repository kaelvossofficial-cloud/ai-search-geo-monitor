import type { ApiKeysConfig, EngineId, EngineMeta, ModelConfig } from "./types";

export const DEFAULT_MODELS: ModelConfig = {
  openai: "gpt-4o-mini",
  perplexity: "sonar",
  gemini: "gemini-2.5-flash",
  anthropic: "claude-sonnet-4-5",
};

export const EMPTY_API_KEYS: ApiKeysConfig = {
  openaiApiKey: "",
  perplexityApiKey: "",
  geminiApiKey: "",
  anthropicApiKey: "",
  serpApiKey: "",
  slackWebhookUrl: "",
  notionToken: "",
  gscPropertyUrl: "",
};

export const ENGINES: EngineMeta[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    shortName: "ChatGPT",
    provider: "OpenAI",
    model: DEFAULT_MODELS.openai,
    color: "#10a37f",
    bgClass: "bg-emerald-50",
    textClass: "text-emerald-700",
    borderClass: "border-emerald-200",
    apiSettingKey: "openaiApiKey",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    shortName: "Perplexity",
    provider: "Perplexity AI",
    model: DEFAULT_MODELS.perplexity,
    color: "#20808d",
    bgClass: "bg-cyan-50",
    textClass: "text-cyan-700",
    borderClass: "border-cyan-200",
    apiSettingKey: "perplexityApiKey",
  },
  {
    id: "gemini",
    name: "Gemini",
    shortName: "Gemini",
    provider: "Google",
    model: DEFAULT_MODELS.gemini,
    color: "#4285f4",
    bgClass: "bg-blue-50",
    textClass: "text-blue-700",
    borderClass: "border-blue-200",
    apiSettingKey: "geminiApiKey",
  },
  {
    id: "claude",
    name: "Claude",
    shortName: "Claude",
    provider: "Anthropic",
    model: DEFAULT_MODELS.anthropic,
    color: "#d97757",
    bgClass: "bg-orange-50",
    textClass: "text-orange-700",
    borderClass: "border-orange-200",
    apiSettingKey: "anthropicApiKey",
  },
  {
    id: "aio",
    name: "Google AI Overviews",
    shortName: "AI Overviews",
    provider: "SerpAPI",
    model: "google-aio",
    color: "#ea4335",
    bgClass: "bg-rose-50",
    textClass: "text-rose-700",
    borderClass: "border-rose-200",
    apiSettingKey: "serpApiKey",
  },
];

export const ENGINE_MAP: Record<EngineId, EngineMeta> = ENGINES.reduce(
  (acc, e) => {
    acc[e.id] = e;
    return acc;
  },
  {} as Record<EngineId, EngineMeta>
);

export const COMPETITOR_COLORS = [
  "#6366f1",
  "#f59e0b",
  "#ec4899",
  "#14b8a6",
  "#8b5cf6",
  "#f97316",
  "#06b6d4",
  "#84cc16",
];

export function hasAnyEngineKey(keys: ApiKeysConfig): boolean {
  return Boolean(
    keys.openaiApiKey.trim() ||
      keys.perplexityApiKey.trim() ||
      keys.geminiApiKey.trim() ||
      keys.anthropicApiKey.trim() ||
      keys.serpApiKey.trim()
  );
}
