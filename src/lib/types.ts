export type EngineId = "chatgpt" | "perplexity" | "gemini" | "claude" | "aio";

export interface EngineMeta {
  id: EngineId;
  name: string;
  shortName: string;
  provider: string;
  model: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  apiSettingKey: keyof ApiKeysConfig;
}

export type PromptIntent =
  | "Discovery"
  | "Comparison"
  | "Best-of"
  | "Problem-Solution"
  | "Pricing";

export type SentimentLabel = "positive" | "neutral" | "negative";

export type CitationCategory =
  | "Owned"
  | "Earned Media"
  | "Review Site"
  | "Community / UGC"
  | "Competitor";

export interface CitationRef {
  url: string;
  domain: string;
  title: string;
  category: CitationCategory;
  authority: number; // 0-100
  mentionsBrand: boolean;
}

export interface EngineAnswer {
  engine: EngineId;
  mentioned: boolean;
  rank: number | null; // 1-5 if mentioned
  sentiment: SentimentLabel;
  sentimentScore: number; // 0-100
  competitorsMentioned: string[];
  answerExcerpt: string;
  citations: CitationRef[];
  scannedAt: string;
  mode: "live" | "demo";
  latencyMs?: number;
  error?: string;
}

export interface TrackedPrompt {
  id: string;
  text: string;
  intent: PromptIntent;
  topic: string;
  volumeEstimate: number; // est. monthly AI queries
  visibilityScore: number; // 0-100 aggregated across engines
  lastScanned: string;
  answers: Record<EngineId, EngineAnswer>;
}

export interface Competitor {
  id: string;
  name: string;
  domain: string;
  color: string;
  shareOfVoice: number;
  visibilityScore: number;
  avgRank: number;
  sentimentScore: number;
  engineScores: Record<EngineId, number>;
}

export interface CitationSource {
  id: string;
  domain: string;
  title: string;
  category: CitationCategory;
  authority: number;
  citationCount: number;
  enginesCiting: EngineId[];
  mentionsBrand: boolean;
  outreachPriority: "High" | "Medium" | "Low";
  sampleUrl: string;
}

export interface GeoOpportunity {
  id: string;
  title: string;
  description: string;
  category: "Content Gap" | "Citation Outreach" | "Schema & Entity" | "Sentiment Fix";
  priority: "Critical" | "High" | "Medium";
  estimatedLift: string;
  impactedPrompts: number;
  status: "To Do" | "In Progress" | "Shipped";
  targetKeywords: string[];
  recommendedFormat: string;
}

export interface TrendPoint {
  date: string;
  brand: number;
  competitor1: number;
  competitor2: number;
  competitor3: number;
}

export interface BrandWorkspace {
  id: string;
  name: string;
  domain: string;
  industry: string;
  description: string;
  createdAt: string;
  competitors: Competitor[];
  prompts: TrackedPrompt[];
  citationSources: CitationSource[];
  opportunities: GeoOpportunity[];
  trendHistory: TrendPoint[];
}

export interface ApiKeysConfig {
  openaiApiKey: string;
  perplexityApiKey: string;
  geminiApiKey: string;
  anthropicApiKey: string;
  serpApiKey: string;
  slackWebhookUrl: string;
  notionToken: string;
  gscPropertyUrl: string;
}

export interface ModelConfig {
  openai: string;
  perplexity: string;
  gemini: string;
  anthropic: string;
}

export interface SyncStatus {
  status: "idle" | "testing" | "connected" | "error";
  message?: string;
  checkedAt?: string;
}

export interface AppPreferences {
  scanSchedule: "manual" | "daily" | "weekly";
  alertDropThreshold: number; // % drop triggers alert
  emailDigest: boolean;
  defaultRegion: string;
}

export interface OnboardingInput {
  name: string;
  domain: string;
  industry: string;
  description?: string;
  competitors: { name: string; domain: string }[];
  prompts: { text: string; intent: PromptIntent; topic?: string }[];
}
