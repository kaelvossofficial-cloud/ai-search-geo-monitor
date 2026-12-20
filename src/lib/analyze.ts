import type { CitationCategory, CitationRef, EngineAnswer, SentimentLabel } from "./types";

const REVIEW_DOMAINS = [
  "g2.com",
  "capterra.com",
  "trustradius.com",
  "trustpilot.com",
  "getapp.com",
];

const COMMUNITY_DOMAINS = [
  "reddit.com",
  "quora.com",
  "youtube.com",
  "stackoverflow.com",
  "medium.com",
];

const AUTHORITY_MAP: Record<string, number> = {
  "forbes.com": 95,
  "techcrunch.com": 94,
  "nytimes.com": 96,
  "gartner.com": 95,
  "hbr.org": 93,
  "zapier.com": 91,
  "hubspot.com": 93,
  "salesforce.com": 94,
  "g2.com": 92,
  "capterra.com": 90,
  "trustradius.com": 87,
  "trustpilot.com": 89,
  "getapp.com": 86,
  "techradar.com": 91,
  "pcmag.com": 91,
  "zdnet.com": 90,
  "reddit.com": 92,
  "quora.com": 86,
  "youtube.com": 97,
  "stackoverflow.com": 95,
  "medium.com": 88,
  "wikipedia.org": 96,
  "linkedin.com": 96,
};

const POSITIVE_WORDS = [
  "best",
  "top",
  "leading",
  "great",
  "excellent",
  "strong",
  "reliable",
  "intuitive",
  "affordable",
  "fast",
  "modern",
  "recommended",
  "standout",
  "popular",
  "powerful",
  "easy",
  "seamless",
  "loved",
  "ideal",
  "solid",
  "impressive",
  "flexible",
  "streamlined",
  "favorite",
  "praised",
];

const NEGATIVE_WORDS = [
  "expensive",
  "limited",
  "lacks",
  "missing",
  "slow",
  "buggy",
  "clunky",
  "complex",
  "steep",
  "poor",
  "weak",
  "dated",
  "overpriced",
  "drawback",
  "downside",
  "criticized",
  "confusing",
  "difficult",
  "basic",
  "frustrating",
  "outdated",
  "concern",
];

export function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0];
}

export function extractDomainFromUrl(url: string): string {
  try {
    return normalizeDomain(new URL(url).hostname);
  } catch {
    return normalizeDomain(url);
  }
}

export function categorizeCitation(
  domain: string,
  brandDomain: string,
  competitorDomains: string[]
): CitationCategory {
  const d = normalizeDomain(domain);
  const b = normalizeDomain(brandDomain);
  if (b && (d === b || d.endsWith(`.${b}`))) return "Owned";
  if (
    competitorDomains.some((cd) => {
      const n = normalizeDomain(cd);
      return n && (d === n || d.endsWith(`.${n}`));
    })
  ) {
    return "Competitor";
  }
  if (REVIEW_DOMAINS.some((rd) => d === rd || d.endsWith(`.${rd}`))) {
    return "Review Site";
  }
  if (COMMUNITY_DOMAINS.some((cd) => d === cd || d.endsWith(`.${cd}`))) {
    return "Community / UGC";
  }
  return "Earned Media";
}

export function estimateAuthority(domain: string): number {
  const d = normalizeDomain(domain);
  if (AUTHORITY_MAP[d] !== undefined) return AUTHORITY_MAP[d];
  for (const [key, score] of Object.entries(AUTHORITY_MAP)) {
    if (d.endsWith(`.${key}`)) return score;
  }
  return 50;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function firstIndex(text: string, name: string, domain: string): number {
  const lower = text.toLowerCase();
  const candidates: number[] = [];
  const trimmedName = name.trim();
  const cleanDomain = normalizeDomain(domain);

  if (trimmedName.length >= 2) {
    const regex = new RegExp(`\\b${escapeRegExp(trimmedName.toLowerCase())}\\b`, "i");
    const match = regex.exec(text);
    if (match) candidates.push(match.index);
  }
  if (cleanDomain.length >= 3) {
    const idx = lower.indexOf(cleanDomain);
    if (idx !== -1) candidates.push(idx);
  }

  return candidates.length ? Math.min(...candidates) : -1;
}

function extractUrls(text: string): string[] {
  const regex = /https?:\/\/[^\s)>"'\]]+/gi;
  const matches = text.match(regex) ?? [];
  return matches.map((u) => u.replace(/[.,;:!?]+$/, ""));
}

function titleFromUrl(url: string, domain: string): string {
  try {
    const parsed = new URL(url);
    const seg = parsed.pathname
      .split("/")
      .filter(Boolean)
      .pop();
    if (seg) {
      const cleaned = decodeURIComponent(seg)
        .replace(/[-_]+/g, " ")
        .replace(/\.[a-z0-9]+$/i, "")
        .trim();
      if (cleaned.length > 3) {
        return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      }
    }
  } catch {
    // ignore
  }
  return domain;
}

function scoreSentiment(text: string, brandName: string, brandDomain: string): number {
  if (!text.trim()) return 50;
  const sentences = text.split(/(?<=[.!?])\s+/);
  const lowerName = brandName.trim().toLowerCase();
  const cleanDomain = normalizeDomain(brandDomain);

  const relevant = sentences.filter((s) => {
    const ls = s.toLowerCase();
    return (
      (lowerName && ls.includes(lowerName)) ||
      (cleanDomain && ls.includes(cleanDomain))
    );
  });

  const target = relevant.length ? relevant.join(" ").toLowerCase() : text.toLowerCase();
  let pos = 0;
  let neg = 0;

  for (const w of POSITIVE_WORDS) {
    if (new RegExp(`\\b${w}\\b`, "i").test(target)) pos++;
  }
  for (const w of NEGATIVE_WORDS) {
    if (new RegExp(`\\b${w}\\b`, "i").test(target)) neg++;
  }

  return Math.max(0, Math.min(100, 50 + 12 * (pos - neg)));
}

function sentimentLabelFromScore(score: number): SentimentLabel {
  if (score > 60) return "positive";
  if (score < 40) return "negative";
  return "neutral";
}

function makeExcerpt(text: string, mentionIndex: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "No AI Overview or response text was returned for this query.";
  if (clean.length <= 420) return clean;
  if (mentionIndex === -1 || mentionIndex < 160) {
    return `${clean.slice(0, 417).trim()}...`;
  }
  const start = Math.max(0, mentionIndex - 140);
  const end = Math.min(clean.length, start + 410);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < clean.length ? "..." : "";
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

export function analyzeAnswer(
  text: string,
  rawCitations: string[],
  brand: { name: string; domain: string },
  competitors: { name: string; domain: string }[]
): Omit<EngineAnswer, "engine" | "scannedAt" | "mode" | "latencyMs"> {
  const brandIdx = firstIndex(text, brand.name, brand.domain);
  const mentioned = brandIdx !== -1;

  const compPositions = competitors
    .map((c) => ({
      name: c.name,
      domain: c.domain,
      idx: firstIndex(text, c.name, c.domain),
    }))
    .filter((c) => c.idx !== -1);

  const competitorsMentioned = compPositions
    .sort((a, b) => a.idx - b.idx)
    .map((c) => c.name);

  let rank: number | null = null;
  if (mentioned) {
    const earlierCompetitors = compPositions.filter((c) => c.idx < brandIdx).length;
    rank = earlierCompetitors + 1;
  }

  const allUrls = [...rawCitations, ...extractUrls(text)];
  const seen = new Set<string>();
  const competitorDomains = competitors.map((c) => c.domain);
  const citations: CitationRef[] = [];

  for (const raw of allUrls) {
    const trimmed = raw.trim();
    if (!trimmed || !/^https?:\/\//i.test(trimmed)) continue;
    const key = trimmed.replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const domain = extractDomainFromUrl(trimmed);
    const category = categorizeCitation(domain, brand.domain, competitorDomains);
    const mentionsBrand = category === "Owned" || (mentioned && category !== "Competitor");

    citations.push({
      url: trimmed,
      domain,
      title: titleFromUrl(trimmed, domain),
      category,
      authority: estimateAuthority(domain),
      mentionsBrand,
    });
  }

  const sentimentScore = mentioned
    ? scoreSentiment(text, brand.name, brand.domain)
    : 50;

  return {
    mentioned,
    rank,
    sentiment: sentimentLabelFromScore(sentimentScore),
    sentimentScore,
    competitorsMentioned,
    answerExcerpt: makeExcerpt(text, brandIdx),
    citations: citations.slice(0, 8),
  };
}
