import { NextResponse } from "next/server";
import { analyzeAnswer } from "@/lib/analyze";
import { ENGINES } from "@/lib/engines";
import { queryEngine } from "@/lib/providers";
import { simulateAnswer } from "@/lib/seed";
import type { ApiKeysConfig, EngineAnswer, EngineId, ModelConfig } from "@/lib/types";

export const maxDuration = 60;

interface ScanRequestBody {
  prompt?: string;
  brand?: { name?: string; domain?: string };
  competitors?: { name?: string; domain?: string }[];
  engines?: EngineId[];
  keys?: Partial<ApiKeysConfig>;
  models?: Partial<ModelConfig>;
}

const ENV_KEY_MAP: Record<EngineId, string | undefined> = {
  chatgpt: process.env.OPENAI_API_KEY,
  perplexity: process.env.PERPLEXITY_API_KEY,
  gemini: process.env.GEMINI_API_KEY,
  claude: process.env.ANTHROPIC_API_KEY,
  aio: process.env.SERPAPI_API_KEY,
};

const API_KEY_FIELD: Record<EngineId, keyof ApiKeysConfig> = {
  chatgpt: "openaiApiKey",
  perplexity: "perplexityApiKey",
  gemini: "geminiApiKey",
  claude: "anthropicApiKey",
  aio: "serpApiKey",
};

const MODEL_FIELD: Partial<Record<EngineId, keyof ModelConfig>> = {
  chatgpt: "openai",
  perplexity: "perplexity",
  gemini: "gemini",
  claude: "anthropic",
};

export async function POST(req: Request) {
  let body: ScanRequestBody;
  try {
    body = (await req.json()) as ScanRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = (body.prompt ?? "").trim();
  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }
  if (prompt.length > 500) {
    return NextResponse.json({ error: "Prompt must be 500 characters or fewer" }, { status: 400 });
  }

  const brandName = (body.brand?.name ?? "").trim();
  const brandDomain = (body.brand?.domain ?? "").trim();
  if (!brandName || !brandDomain) {
    return NextResponse.json({ error: "Brand name and domain are required" }, { status: 400 });
  }

  const competitors = (body.competitors ?? [])
    .filter((c) => c?.name?.trim())
    .slice(0, 10)
    .map((c) => ({
      name: c.name!.trim(),
      domain: (c.domain ?? "").trim(),
    }));

  const validEngineIds = new Set<EngineId>(ENGINES.map((e) => e.id));
  const requestedEngines = (body.engines ?? ENGINES.map((e) => e.id)).filter((e) =>
    validEngineIds.has(e)
  );

  const answers: Partial<Record<EngineId, EngineAnswer>> = {};
  const errors: Partial<Record<EngineId, string>> = {};

  await Promise.all(
    requestedEngines.map(async (engine) => {
      const userKey = body.keys?.[API_KEY_FIELD[engine]]?.trim();
      const apiKey = userKey || ENV_KEY_MAP[engine]?.trim() || "";

      if (!apiKey) {
        answers[engine] = simulateAnswer(
          prompt,
          { name: brandName, domain: brandDomain },
          competitors,
          engine,
          { daysAgo: 0, seedSuffix: new Date().toISOString().slice(0, 13) }
        );
        return;
      }

      try {
        const mf = MODEL_FIELD[engine];
        const model = mf ? body.models?.[mf] : undefined;
        const result = await queryEngine(engine, prompt, apiKey, model);
        const analysis = analyzeAnswer(
          result.text,
          result.citations,
          { name: brandName, domain: brandDomain },
          competitors
        );
        answers[engine] = {
          ...analysis,
          engine,
          scannedAt: new Date().toISOString(),
          mode: "live",
          latencyMs: result.latencyMs,
        };
      } catch (err) {
        errors[engine] = (err as Error)?.message || "Provider request failed";
      }
    })
  );

  return NextResponse.json({ answers, errors });
}
