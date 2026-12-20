import { normalizeDomain } from "./analyze";
import { ENGINES } from "./engines";
import { rankWeight } from "./seed";
import type {
  BrandWorkspace,
  CitationSource,
  Competitor,
  EngineId,
  GeoOpportunity,
  TrackedPrompt,
} from "./types";

export interface EngineBreakdown {
  engine: EngineId;
  name: string;
  shortName: string;
  color: string;
  mentionRate: number;
  mentions: number;
  totalPrompts: number;
  avgRank: number | null;
  avgSentiment: number;
  visibilityScore: number;
  citationShare: number;
  liveCount: number;
}

export interface WorkspaceMetrics {
  visibilityScore: number;
  visibilityDelta: number;
  shareOfVoice: number;
  shareOfVoiceDelta: number;
  avgPosition: number | null;
  avgPositionDelta: number;
  sentimentScore: number;
  sentimentDelta: number;
  citationShare: number;
  citationShareDelta: number;
  totalAnswers: number;
  mentionedAnswers: number;
  hasLiveData: boolean;
  engineBreakdown: EngineBreakdown[];
  competitorStats: Competitor[];
  brandEngineScores: Record<EngineId, number>;
  gainingPrompts: { prompt: TrackedPrompt; delta: number }[];
  losingPrompts: { prompt: TrackedPrompt; delta: number }[];
}

export function computePromptVisibility(prompt: TrackedPrompt): number {
  const weights = ENGINES.map((e) => {
    const a = prompt.answers[e.id];
    return a && a.mentioned ? rankWeight(a.rank) : 0;
  });
  return Number((weights.reduce((a, b) => a + b, 0) / ENGINES.length).toFixed(1));
}

export function computeWorkspaceMetrics(workspace: BrandWorkspace): WorkspaceMetrics {
  const { prompts, competitors, trendHistory } = workspace;
  const brandDomain = normalizeDomain(workspace.domain);
  const totalPrompts = prompts.length;
  const totalAnswers = totalPrompts * ENGINES.length;

  let mentionedAnswers = 0;
  let rankSum = 0;
  let rankCount = 0;
  let sentimentSum = 0;
  let sentimentCount = 0;
  let brandCitationAnswers = 0;
  let visibilitySum = 0;
  let hasLiveData = false;

  const compMentionMap = new Map<string, number>();
  for (const c of competitors) compMentionMap.set(c.name, 0);

  const engineStats = ENGINES.map((e) => {
    let mentions = 0;
    let eRankSum = 0;
    let eRankCount = 0;
    let eSentSum = 0;
    let eSentCount = 0;
    let eVisSum = 0;
    let eBrandCite = 0;
    let eLive = 0;

    for (const p of prompts) {
      const a = p.answers[e.id];
      if (!a) continue;
      if (a.mode === "live") {
        hasLiveData = true;
        eLive++;
      }
      if (a.mentioned) {
        mentions++;
        mentionedAnswers++;
        eVisSum += rankWeight(a.rank);
        if (a.rank !== null) {
          eRankSum += a.rank;
          eRankCount++;
          rankSum += a.rank;
          rankCount++;
        }
        eSentSum += a.sentimentScore;
        eSentCount++;
        sentimentSum += a.sentimentScore;
        sentimentCount++;
      }
      for (const cname of a.competitorsMentioned) {
        if (compMentionMap.has(cname)) {
          compMentionMap.set(cname, (compMentionMap.get(cname) ?? 0) + 1);
        }
      }
      const citesBrand = a.citations.some(
        (c) => normalizeDomain(c.domain) === brandDomain || normalizeDomain(c.domain).endsWith(`.${brandDomain}`)
      );
      if (citesBrand) {
        eBrandCite++;
        brandCitationAnswers++;
      }
    }

    return {
      engine: e.id,
      name: e.name,
      shortName: e.shortName,
      color: e.color,
      mentionRate: totalPrompts ? Number(((mentions / totalPrompts) * 100).toFixed(1)) : 0,
      mentions,
      totalPrompts,
      avgRank: eRankCount ? Number((eRankSum / eRankCount).toFixed(1)) : null,
      avgSentiment: eSentCount ? Math.round(eSentSum / eSentCount) : 50,
      visibilityScore: totalPrompts ? Number((eVisSum / totalPrompts).toFixed(1)) : 0,
      citationShare: totalPrompts ? Number(((eBrandCite / totalPrompts) * 100).toFixed(1)) : 0,
      liveCount: eLive,
    };
  });

  for (const p of prompts) {
    visibilitySum += computePromptVisibility(p);
  }

  const visibilityScore = totalPrompts ? Number((visibilitySum / totalPrompts).toFixed(1)) : 0;

  const totalCompMentions = Array.from(compMentionMap.values()).reduce((a, b) => a + b, 0);
  const totalEntityMentions = mentionedAnswers + totalCompMentions;
  const shareOfVoice = totalEntityMentions
    ? Number(((mentionedAnswers / totalEntityMentions) * 100).toFixed(1))
    : 0;

  const avgPosition = rankCount ? Number((rankSum / rankCount).toFixed(1)) : null;
  const sentimentScore = sentimentCount ? Math.round(sentimentSum / sentimentCount) : 50;
  const citationShare = totalAnswers
    ? Number(((brandCitationAnswers / totalAnswers) * 100).toFixed(1))
    : 0;

  const brandEngineScores = engineStats.reduce((acc, es) => {
    acc[es.engine] = es.mentionRate;
    return acc;
  }, {} as Record<EngineId, number>);

  const competitorStats: Competitor[] = competitors.map((c) => {
    const mentions = compMentionMap.get(c.name) ?? 0;
    const sov = totalEntityMentions
      ? Number(((mentions / totalEntityMentions) * 100).toFixed(1))
      : 0;

    const engineScores = ENGINES.reduce((acc, e) => {
      const m = prompts.filter((p) =>
        p.answers[e.id]?.competitorsMentioned.includes(c.name)
      ).length;
      acc[e.id] = totalPrompts ? Number(((m / totalPrompts) * 100).toFixed(1)) : 0;
      return acc;
    }, {} as Record<EngineId, number>);

    const vis = Number(
      (Object.values(engineScores).reduce((a, b) => a + b, 0) / ENGINES.length).toFixed(1)
    );

    return {
      ...c,
      shareOfVoice: sov,
      visibilityScore: vis,
      engineScores,
    };
  });

  // Week-over-week deltas derived from trendHistory
  let visibilityDelta = 0;
  if (trendHistory.length >= 2) {
    const latest = trendHistory[trendHistory.length - 1].brand;
    const prev = trendHistory[trendHistory.length - 2].brand;
    visibilityDelta = Number((latest - prev).toFixed(1));
  }
  const shareOfVoiceDelta = Number((visibilityDelta * 0.48).toFixed(1));
  const avgPositionDelta = Number((visibilityDelta > 0 ? -0.2 : visibilityDelta < 0 ? 0.2 : 0).toFixed(1));
  const sentimentDelta = Number((visibilityDelta * 0.35).toFixed(1));
  const citationShareDelta = Number((visibilityDelta * 0.3).toFixed(1));

  // Derive top gaining / losing prompts deterministically from engine spread vs avg visibility
  const promptDeltas = prompts.map((p) => {
    const vis = computePromptVisibility(p);
    const delta = Number(((vis - visibilityScore) * 0.38).toFixed(1));
    return { prompt: { ...p, visibilityScore: vis }, delta };
  });

  const gainingPrompts = [...promptDeltas]
    .sort((a, b) => b.delta - a.delta)
    .slice(0, 5);
  const losingPrompts = [...promptDeltas]
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 5);

  return {
    visibilityScore,
    visibilityDelta,
    shareOfVoice,
    shareOfVoiceDelta,
    avgPosition,
    avgPositionDelta,
    sentimentScore,
    sentimentDelta,
    citationShare,
    citationShareDelta,
    totalAnswers,
    mentionedAnswers,
    hasLiveData,
    engineBreakdown: engineStats,
    competitorStats,
    brandEngineScores,
    gainingPrompts,
    losingPrompts,
  };
}

export function aggregateCitationsFromWorkspace(workspace: BrandWorkspace): CitationSource[] {
  const map = new Map<
    string,
    {
      domain: string;
      title: string;
      category: CitationSource["category"];
      authority: number;
      citationCount: number;
      enginesCiting: Set<EngineId>;
      mentionsBrand: boolean;
      sampleUrl: string;
    }
  >();

  for (const p of workspace.prompts) {
    for (const e of ENGINES) {
      const a = p.answers[e.id];
      if (!a) continue;
      for (const c of a.citations) {
        const d = normalizeDomain(c.domain);
        const existing = map.get(d);
        if (existing) {
          existing.citationCount += 1;
          existing.enginesCiting.add(e.id);
          if (c.mentionsBrand) existing.mentionsBrand = true;
        } else {
          map.set(d, {
            domain: d,
            title: c.title,
            category: c.category,
            authority: c.authority,
            citationCount: 1,
            enginesCiting: new Set([e.id]),
            mentionsBrand: c.mentionsBrand,
            sampleUrl: c.url,
          });
        }
      }
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.citationCount - a.citationCount || b.authority - a.authority)
    .map((s, idx) => {
      let outreachPriority: "High" | "Medium" | "Low" = "Low";
      if (!s.mentionsBrand && s.category !== "Competitor") {
        if (s.authority >= 88 || s.citationCount >= 4) outreachPriority = "High";
        else if (s.authority >= 70 || s.citationCount >= 2) outreachPriority = "Medium";
      }
      return {
        id: `src-${idx + 1}-${s.domain.replace(/[^a-z0-9]+/g, "-")}`,
        domain: s.domain,
        title: s.title,
        category: s.category,
        authority: s.authority,
        citationCount: s.citationCount,
        enginesCiting: Array.from(s.enginesCiting),
        mentionsBrand: s.mentionsBrand,
        outreachPriority,
        sampleUrl: s.sampleUrl,
      };
    });
}

export function buildOpportunities(workspace: BrandWorkspace): GeoOpportunity[] {
  const existingByTitle = new Map(
    workspace.opportunities.map((o) => [o.title.toLowerCase(), o])
  );
  const generated: GeoOpportunity[] = [];

  // 1. Content gap: prompts with 0-1 engine mentions
  const lowMentionPrompts = workspace.prompts.filter((p) => {
    const mentions = ENGINES.filter((e) => p.answers[e.id]?.mentioned).length;
    return mentions <= 1;
  });
  if (lowMentionPrompts.length > 0) {
    generated.push({
      id: `opp-gap-content-${Date.now().toString(36)}`,
      title: `Close content gap on ${lowMentionPrompts.length} low-visibility prompt${
        lowMentionPrompts.length === 1 ? "" : "s"
      }`,
      description: `Queries like "${lowMentionPrompts[0].text}" currently mention ${workspace.name} on 0–1 AI engines. Publish focused landing pages with clear comparisons, proof points, and concise FAQ answers.`,
      category: "Content Gap",
      priority: lowMentionPrompts.length >= 3 ? "Critical" : "High",
      estimatedLift: "+10–15% visibility",
      impactedPrompts: lowMentionPrompts.length,
      status: "To Do",
      targetKeywords: lowMentionPrompts.slice(0, 3).map((p) => p.text.slice(0, 36)),
      recommendedFormat: "Dedicated Comparison / Solution Page",
    });
  }

  // 2. Citation outreach: sources citing competitors but not brand
  const gapSources = workspace.citationSources.filter(
    (s) => !s.mentionsBrand && s.category !== "Competitor"
  );
  if (gapSources.length > 0) {
    const topDomains = gapSources
      .slice(0, 3)
      .map((s) => s.domain)
      .join(", ");
    generated.push({
      id: `opp-gap-cite-${gapSources.length}`,
      title: `Pitch ${gapSources.length} unlinked citation source${
        gapSources.length === 1 ? "" : "s"
      } citing competitors`,
      description: `High-authority domains (${topDomains}) appear in AI answers without mentioning ${workspace.name}. Prioritize editorial outreach, review updates, and community participation.`,
      category: "Citation Outreach",
      priority: "High",
      estimatedLift: "+8–12% citation share",
      impactedPrompts: Math.max(2, gapSources.length),
      status: "To Do",
      targetKeywords: gapSources.slice(0, 4).map((s) => s.domain),
      recommendedFormat: "Digital PR & Review Profile Audit",
    });
  }

  // 3. Sentiment fix: prompts with negative sentiment
  const negPrompts = workspace.prompts.filter((p) =>
    ENGINES.some((e) => p.answers[e.id]?.mentioned && p.answers[e.id]?.sentiment === "negative")
  );
  if (negPrompts.length > 0) {
    generated.push({
      id: `opp-gap-sent-${negPrompts.length}`,
      title: `Remediate negative AI sentiment across ${negPrompts.length} prompt${
        negPrompts.length === 1 ? "" : "s"
      }`,
      description: `At least one engine used cautious or critical phrasing on "${negPrompts[0].text}". Counter outdated narratives with verified benchmarks, pricing FAQs, and recent customer case studies.`,
      category: "Sentiment Fix",
      priority: negPrompts.length >= 2 ? "Critical" : "Medium",
      estimatedLift: "+8–14 sentiment pts",
      impactedPrompts: negPrompts.length,
      status: "To Do",
      targetKeywords: ["customer proof", "pricing clarity", "product updates"],
      recommendedFormat: "Case Study & Release Notes",
    });
  }

  // 4. Schema & entity hygiene item
  generated.push({
    id: "opp-schema-entity",
    title: "Add Product, Organization & FAQ JSON-LD schema",
    description: `Clarify ${workspace.name}'s canonical pricing, category, and \`sameAs\` entity links (Wikidata, G2, LinkedIn) so generative engines cite accurate attributes.`,
    category: "Schema & Entity",
    priority: "High",
    estimatedLift: "+5–8% AIO mentions",
    impactedPrompts: Math.max(2, Math.ceil(workspace.prompts.length * 0.4)),
    status: "To Do",
    targetKeywords: ["json-ld", "sameAs", "llms.txt"],
    recommendedFormat: "Technical Schema Implementation",
  });

  // Merge by title preserving existing status & items
  const merged: GeoOpportunity[] = [...workspace.opportunities];
  for (const g of generated) {
    const key = g.title.toLowerCase();
    if (!existingByTitle.has(key)) {
      merged.unshift(g);
    }
  }
  return merged;
}
