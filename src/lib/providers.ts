import type { EngineId } from "./types";
import { DEFAULT_MODELS } from "./engines";

export interface ProviderResponse {
  text: string;
  citations: string[];
  latencyMs: number;
}

const TIMEOUT_MS = 25000;

async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new Error("Request timed out after 25s");
    }
    throw new Error("Network error reaching provider");
  } finally {
    clearTimeout(timer);
  }
}

function cleanHttpError(status: number, bodyText: string, providerName: string): Error {
  if (status === 401 || status === 403) {
    return new Error(`Invalid or unauthorized ${providerName} API key (${status})`);
  }
  if (status === 429) {
    return new Error(`${providerName} rate limit or quota exceeded (429)`);
  }
  let detail = "";
  try {
    const parsed = JSON.parse(bodyText);
    detail =
      parsed?.error?.message ||
      parsed?.error ||
      parsed?.message ||
      "";
  } catch {
    detail = bodyText.slice(0, 120);
  }
  return new Error(
    detail
      ? `${providerName} error (${status}): ${String(detail).slice(0, 140)}`
      : `${providerName} request failed (${status})`
  );
}

export async function queryOpenAI(
  prompt: string,
  apiKey: string,
  model?: string
): Promise<ProviderResponse> {
  const start = Date.now();
  const res = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model?.trim() || DEFAULT_MODELS.openai,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 700,
    }),
  });

  if (!res.ok) {
    throw cleanHttpError(res.status, await res.text(), "OpenAI");
  }

  const data = await res.json();
  const text: string = data?.choices?.[0]?.message?.content ?? "";
  return { text, citations: [], latencyMs: Date.now() - start };
}

export async function queryPerplexity(
  prompt: string,
  apiKey: string,
  model?: string
): Promise<ProviderResponse> {
  const start = Date.now();
  const res = await fetchWithTimeout("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model?.trim() || DEFAULT_MODELS.perplexity,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
      max_tokens: 700,
    }),
  });

  if (!res.ok) {
    throw cleanHttpError(res.status, await res.text(), "Perplexity");
  }

  const data = await res.json();
  const text: string = data?.choices?.[0]?.message?.content ?? "";
  const citations: string[] = [];
  if (Array.isArray(data?.citations)) {
    for (const c of data.citations) {
      if (typeof c === "string") citations.push(c);
    }
  }
  if (Array.isArray(data?.search_results)) {
    for (const sr of data.search_results) {
      if (sr && typeof sr.url === "string") citations.push(sr.url);
    }
  }
  return { text, citations, latencyMs: Date.now() - start };
}

export async function queryGemini(
  prompt: string,
  apiKey: string,
  model?: string
): Promise<ProviderResponse> {
  const start = Date.now();
  const selectedModel = encodeURIComponent(model?.trim() || DEFAULT_MODELS.gemini);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
    }),
  });

  if (!res.ok) {
    throw cleanHttpError(res.status, await res.text(), "Gemini");
  }

  const data = await res.json();
  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts ?? [];
  const text = parts
    .map((p: { text?: string }) => (typeof p?.text === "string" ? p.text : ""))
    .join("\n")
    .trim();

  const citations: string[] = [];
  const chunks = candidate?.groundingMetadata?.groundingChunks;
  if (Array.isArray(chunks)) {
    for (const ch of chunks) {
      const uri = ch?.web?.uri;
      if (typeof uri === "string") citations.push(uri);
    }
  }

  return { text, citations, latencyMs: Date.now() - start };
}

export async function queryAnthropic(
  prompt: string,
  apiKey: string,
  model?: string
): Promise<ProviderResponse> {
  const start = Date.now();
  const res = await fetchWithTimeout("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: model?.trim() || DEFAULT_MODELS.anthropic,
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    throw cleanHttpError(res.status, await res.text(), "Anthropic");
  }

  const data = await res.json();
  const blocks = Array.isArray(data?.content) ? data.content : [];
  const text = blocks
    .filter((b: { type?: string; text?: string }) => b?.type === "text" && typeof b.text === "string")
    .map((b: { text: string }) => b.text)
    .join("\n")
    .trim();

  return { text, citations: [], latencyMs: Date.now() - start };
}

export async function querySerpApiAIO(
  prompt: string,
  apiKey: string
): Promise<ProviderResponse> {
  const start = Date.now();
  const url = `https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(
    prompt
  )}&api_key=${encodeURIComponent(apiKey)}`;

  const res = await fetchWithTimeout(url, { method: "GET" });
  if (!res.ok) {
    throw cleanHttpError(res.status, await res.text(), "SerpAPI");
  }

  const data = await res.json();
  if (data?.error) {
    throw new Error(`SerpAPI: ${String(data.error).slice(0, 140)}`);
  }

  const aio = data?.ai_overview;
  if (!aio) {
    return { text: "", citations: [], latencyMs: Date.now() - start };
  }

  const chunks: string[] = [];
  if (Array.isArray(aio.text_blocks)) {
    for (const block of aio.text_blocks) {
      if (typeof block?.snippet === "string") chunks.push(block.snippet);
      if (Array.isArray(block?.list)) {
        for (const item of block.list) {
          if (typeof item?.snippet === "string") chunks.push(item.snippet);
          else if (typeof item?.title === "string") chunks.push(item.title);
        }
      }
    }
  }

  const citations: string[] = [];
  if (Array.isArray(aio.references)) {
    for (const ref of aio.references) {
      if (typeof ref?.link === "string") citations.push(ref.link);
    }
  }

  return {
    text: chunks.join(" ").trim(),
    citations,
    latencyMs: Date.now() - start,
  };
}

export async function queryEngine(
  engine: EngineId,
  prompt: string,
  apiKey: string,
  model?: string
): Promise<ProviderResponse> {
  switch (engine) {
    case "chatgpt":
      return queryOpenAI(prompt, apiKey, model);
    case "perplexity":
      return queryPerplexity(prompt, apiKey, model);
    case "gemini":
      return queryGemini(prompt, apiKey, model);
    case "claude":
      return queryAnthropic(prompt, apiKey, model);
    case "aio":
      return querySerpApiAIO(prompt, apiKey);
  }
}
