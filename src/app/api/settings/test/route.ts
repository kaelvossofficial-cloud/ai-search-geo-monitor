import { NextResponse } from "next/server";
import { DEFAULT_MODELS } from "@/lib/engines";

export const maxDuration = 60;

type ProviderId =
  | "openai"
  | "perplexity"
  | "gemini"
  | "anthropic"
  | "serpapi"
  | "slack"
  | "notion";

async function fetchTimeout(url: string, init: RequestInit = {}, ms = 12000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  let body: { provider?: ProviderId; key?: string; model?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request payload" }, { status: 400 });
  }

  const provider = body.provider;
  const key = (body.key ?? "").trim();

  if (!provider || !key) {
    return NextResponse.json(
      { ok: false, message: "Please enter an API key or webhook URL first." },
      { status: 400 }
    );
  }

  try {
    switch (provider) {
      case "openai": {
        const res = await fetchTimeout("https://api.openai.com/v1/models", {
          headers: { Authorization: `Bearer ${key}` },
        });
        if (res.ok) return NextResponse.json({ ok: true, message: "Connected to OpenAI API." });
        if (res.status === 401 || res.status === 403) {
          return NextResponse.json({ ok: false, message: "Invalid API key." });
        }
        return NextResponse.json({ ok: false, message: `OpenAI returned status ${res.status}.` });
      }

      case "gemini": {
        const res = await fetchTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
        );
        if (res.ok) return NextResponse.json({ ok: true, message: "Connected to Google Gemini API." });
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          return NextResponse.json({ ok: false, message: "Invalid Gemini API key." });
        }
        return NextResponse.json({ ok: false, message: `Gemini returned status ${res.status}.` });
      }

      case "anthropic": {
        const res = await fetchTimeout("https://api.anthropic.com/v1/models", {
          headers: {
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
          },
        });
        if (res.ok) return NextResponse.json({ ok: true, message: "Connected to Anthropic API." });
        if (res.status === 401 || res.status === 403) {
          return NextResponse.json({ ok: false, message: "Invalid Anthropic API key." });
        }
        return NextResponse.json({ ok: false, message: `Anthropic returned status ${res.status}.` });
      }

      case "perplexity": {
        const res = await fetchTimeout("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: body.model?.trim() || DEFAULT_MODELS.perplexity,
            messages: [{ role: "user", content: "ping" }],
            max_tokens: 1,
          }),
        });
        if (res.ok) return NextResponse.json({ ok: true, message: "Connected to Perplexity API." });
        if (res.status === 401 || res.status === 403) {
          return NextResponse.json({ ok: false, message: "Invalid Perplexity API key." });
        }
        return NextResponse.json({ ok: false, message: `Perplexity returned status ${res.status}.` });
      }

      case "serpapi": {
        const res = await fetchTimeout(
          `https://serpapi.com/account.json?api_key=${encodeURIComponent(key)}`
        );
        if (res.ok) {
          const data = await res.json();
          const left = data?.plan_searches_left;
          return NextResponse.json({
            ok: true,
            message:
              typeof left === "number"
                ? `Connected (${left.toLocaleString()} searches left).`
                : "Connected to SerpAPI.",
          });
        }
        if (res.status === 401 || res.status === 403) {
          return NextResponse.json({ ok: false, message: "Invalid SerpAPI key." });
        }
        return NextResponse.json({ ok: false, message: `SerpAPI returned status ${res.status}.` });
      }

      case "slack": {
        if (!/^https:\/\/hooks\.slack\.com\//i.test(key)) {
          return NextResponse.json({
            ok: false,
            message: "Webhook URL must start with https://hooks.slack.com/",
          });
        }
        const res = await fetchTimeout(key, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: "Citera connected ✅" }),
        });
        if (res.ok) {
          return NextResponse.json({ ok: true, message: "Sent test message to Slack." });
        }
        return NextResponse.json({ ok: false, message: `Slack webhook returned status ${res.status}.` });
      }

      case "notion": {
        const res = await fetchTimeout("https://api.notion.com/v1/users/me", {
          headers: {
            Authorization: `Bearer ${key}`,
            "Notion-Version": "2022-06-28",
          },
        });
        if (res.ok) {
          return NextResponse.json({ ok: true, message: "Connected to Notion integration." });
        }
        if (res.status === 401 || res.status === 403) {
          return NextResponse.json({ ok: false, message: "Invalid Notion integration token." });
        }
        return NextResponse.json({ ok: false, message: `Notion returned status ${res.status}.` });
      }

      default:
        return NextResponse.json({ ok: false, message: "Unsupported provider." }, { status: 400 });
    }
  } catch (err) {
    const isAbort = (err as Error)?.name === "AbortError";
    return NextResponse.json({
      ok: false,
      message: isAbort ? "Request timed out." : "Network blocked / timeout reaching provider.",
    });
  }
}
