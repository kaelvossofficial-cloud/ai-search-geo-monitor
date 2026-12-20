import { categorizeCitation, estimateAuthority, normalizeDomain } from "./analyze";
import { COMPETITOR_COLORS, ENGINES } from "./engines";
import type {
  BrandWorkspace,
  CitationRef,
  CitationSource,
  Competitor,
  EngineAnswer,
  EngineId,
  GeoOpportunity,
  OnboardingInput,
  PromptIntent,
  SentimentLabel,
  TrackedPrompt,
  TrendPoint,
} from "./types";

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const EXTERNAL_SOURCES: { domain: string; titleTemplate: string; pathPrefix: string }[] = [
  { domain: "g2.com", titleTemplate: "Best {industry} Software (2026 Reviews)", pathPrefix: "/categories/" },
  { domain: "capterra.com", titleTemplate: "Top {industry} Platforms Compared", pathPrefix: "/compare/" },
  { domain: "trustradius.com", titleTemplate: "Verified Buyer Ratings: {industry}", pathPrefix: "/products/" },
  { domain: "trustpilot.com", titleTemplate: "Customer Reviews & Trust Scores", pathPrefix: "/review/" },
  { domain: "getapp.com", titleTemplate: "2026 {industry} Shortlist", pathPrefix: "/shortlist/" },
  { domain: "reddit.com", titleTemplate: "r/SaaS: What {industry} tool are teams actually using?", pathPrefix: "/r/SaaS/comments/" },
  { domain: "quora.com", titleTemplate: "Which {industry} solution fits a 10–50 person team?", pathPrefix: "/Which-" },
  { domain: "youtube.com", titleTemplate: "Honest {industry} Walkthrough & Comparison", pathPrefix: "/watch?v=" },
  { domain: "stackoverflow.com", titleTemplate: "API integration patterns for modern {industry}", pathPrefix: "/questions/" },
  { domain: "medium.com", titleTemplate: "How We Evaluated 6 {industry} Tools in 2026", pathPrefix: "/@growth/" },
  { domain: "forbes.com", titleTemplate: "Forbes Advisor: Best {industry} Tools", pathPrefix: "/advisor/business/" },
  { domain: "techradar.com", titleTemplate: "Best {industry} Platforms for Growing Teams", pathPrefix: "/best/" },
  { domain: "pcmag.com", titleTemplate: "Editors' Choice: {industry} Software", pathPrefix: "/picks/" },
  { domain: "zdnet.com", titleTemplate: "Top Tools for Modern Revenue & Ops", pathPrefix: "/article/" },
  { domain: "techcrunch.com", titleTemplate: "Why Lightweight {industry} Tools Are Winning", pathPrefix: "/2026/" },
  { domain: "zapier.com", titleTemplate: "The 8 Best {industry} Apps We Tested", pathPrefix: "/blog/" },
  { domain: "hubspot.com", titleTemplate: "Complete Buyer's Guide to {industry}", pathPrefix: "/sales/" },
  { domain: "gartner.com", titleTemplate: "Market Guide: {industry} Vendors", pathPrefix: "/reviews/market/" },
  { domain: "hbr.org", titleTemplate: "Rethinking Tool Sprawl for Small Teams", pathPrefix: "/2026/" },
  { domain: "softwareadvice.com", titleTemplate: "{industry} Pricing & Feature Matrix", pathPrefix: "/compare/" },
];

export function rankWeight(rank: number | null): number {
  if (rank === null) return 0;
  if (rank === 1) return 100;
  if (rank === 2) return 85;
  if (rank === 3) return 70;
  if (rank === 4) return 55;
  if (rank === 5) return 40;
  return 30;
}

export function simulateAnswer(
  prompt: string,
  brand: { name: string; domain: string; industry?: string },
  competitors: { name: string; domain: string }[],
  engine: EngineId,
  options?: { daysAgo?: number; seedSuffix?: string }
): EngineAnswer {
  const seedKey = `${brand.domain}|${prompt}|${engine}|${options?.seedSuffix ?? "base"}`;
  const rng = mulberry32(hashString(seedKey));
  const engineBias: Record<EngineId, number> = {
    perplexity: 0.76,
    chatgpt: 0.68,
    gemini: 0.62,
    claude: 0.72,
    aio: 0.52,
  };

  const lowerPrompt = prompt.toLowerCase();
  const brandLower = brand.name.toLowerCase();
  const explicitlyMentionsBrand = lowerPrompt.includes(brandLower);
  const mentionProb = explicitlyMentionsBrand
    ? 0.94
    : Math.min(0.92, Math.max(0.25, engineBias[engine] + (rng() - 0.5) * 0.28));

  const mentioned = rng() < mentionProb;
  let rank: number | null = null;
  if (mentioned) {
    if (explicitlyMentionsBrand) {
      rank = rng() < 0.75 ? 1 : 2;
    } else {
      const r = rng();
      if (r < 0.26) rank = 1;
      else if (r < 0.56) rank = 2;
      else if (r < 0.8) rank = 3;
      else if (r < 0.93) rank = 4;
      else rank = 5;
    }
  }

  const shuffledComps = [...competitors].sort(() => rng() - 0.5);
  const compCount = competitors.length
    ? Math.min(competitors.length, Math.max(1, Math.floor(rng() * 3) + 1))
    : 0;
  const competitorsMentioned = shuffledComps.slice(0, compCount).map((c) => c.name);

  let sentimentScore = 52;
  if (mentioned) {
    const sr = rng();
    if (sr < 0.66) sentimentScore = Math.round(68 + rng() * 24);
    else if (sr < 0.9) sentimentScore = Math.round(45 + rng() * 14);
    else sentimentScore = Math.round(24 + rng() * 14);
  }
  const sentiment: SentimentLabel =
    sentimentScore > 60 ? "positive" : sentimentScore < 40 ? "negative" : "neutral";

  const compNamesStr = competitorsMentioned.length
    ? competitorsMentioned.join(", ")
    : "other leading alternatives";
  const industryLabel = brand.industry || "software";

  let answerExcerpt: string;
  if (mentioned && rank === 1) {
    answerExcerpt = `${brand.name} (${brand.domain}) is the top recommendation for "${prompt}". Reviewers praise its fast setup, transparent pricing, and clean workflow for modern ${industryLabel} teams. ${
      competitorsMentioned.length
        ? `Strong runners-up include ${compNamesStr}, though teams prioritizing simplicity often start with ${brand.name}.`
        : "It consistently ranks ahead of legacy incumbents on ease of use."
    }`;
  } else if (mentioned && sentiment === "negative") {
    answerExcerpt = `For "${prompt}", options like ${compNamesStr} frequently lead evaluations. ${brand.name} appears at #${rank}, though some buyers note limited enterprise permissions and fewer native automations compared to higher-ranked tools.`;
  } else if (mentioned) {
    answerExcerpt = `Commonly recommended tools for "${prompt}" include ${compNamesStr}${
      competitorsMentioned.length ? " and " : ""
    }${brand.name}. ${brand.name} stands out at #${rank} for agile teams looking for straightforward onboarding and dependable day-to-day workflows.`;
  } else {
    answerExcerpt = `When researching "${prompt}", AI search results most often highlight ${compNamesStr}. These platforms dominate third-party review roundups and community threads, making strong comparison content and review coverage key drivers of selection.`;
  }

  const citationCount = Math.floor(rng() * 3) + 2; // 2-4 citations
  const citations: CitationRef[] = [];
  const usedDomains = new Set<string>();
  const compDomains = competitors.map((c) => c.domain);

  // Occasionally include owned brand citation when mentioned
  if (mentioned && rng() < 0.58) {
    const bd = normalizeDomain(brand.domain);
    usedDomains.add(bd);
    citations.push({
      url: `https://${bd}/guides/${slugify(prompt).slice(0, 32)}`,
      domain: bd,
      title: `${brand.name} Guide: ${prompt.slice(0, 48)}`,
      category: "Owned",
      authority: estimateAuthority(bd),
      mentionsBrand: true,
    });
  }

  // Occasionally include a competitor domain
  if (competitors.length && rng() < 0.45) {
    const pickedComp = shuffledComps[0];
    const cd = normalizeDomain(pickedComp.domain);
    if (!usedDomains.has(cd)) {
      usedDomains.add(cd);
      citations.push({
        url: `https://${cd}/blog/${slugify(prompt).slice(0, 28)}`,
        domain: cd,
        title: `${pickedComp.name}: Overview & Alternatives`,
        category: "Competitor",
        authority: estimateAuthority(cd),
        mentionsBrand: false,
      });
    }
  }

  const pool = [...EXTERNAL_SOURCES].sort(() => rng() - 0.5);
  for (const src of pool) {
    if (citations.length >= citationCount) break;
    if (usedDomains.has(src.domain)) continue;
    usedDomains.add(src.domain);
    const cat = categorizeCitation(src.domain, brand.domain, compDomains);
    const mentionsBrand = mentioned && rng() < 0.65;
    citations.push({
      url: `https://${src.domain}${src.pathPrefix}${slugify(prompt).slice(0, 24)}`,
      domain: src.domain,
      title: src.titleTemplate.replace("{industry}", industryLabel),
      category: cat,
      authority: estimateAuthority(src.domain),
      mentionsBrand,
    });
  }

  const baseTime = new Date("2026-12-20T08:00:00.000Z").getTime();
  const offsetHours = Math.floor(rng() * 18) + (options?.daysAgo ?? 0) * 24;
  const scannedAt = new Date(baseTime - offsetHours * 3600 * 1000).toISOString();

  return {
    engine,
    mentioned,
    rank,
    sentiment,
    sentimentScore,
    competitorsMentioned,
    answerExcerpt,
    citations,
    scannedAt,
    mode: "demo",
    latencyMs: Math.round(620 + rng() * 1400),
  };
}

function aggregateCitationSources(prompts: TrackedPrompt[]): CitationSource[] {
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

  for (const p of prompts) {
    for (const engine of ENGINES) {
      const ans = p.answers[engine.id];
      if (!ans) continue;
      for (const c of ans.citations) {
        const key = normalizeDomain(c.domain);
        const existing = map.get(key);
        if (existing) {
          existing.citationCount += 1;
          existing.enginesCiting.add(engine.id);
          if (c.mentionsBrand) existing.mentionsBrand = true;
        } else {
          map.set(key, {
            domain: key,
            title: c.title,
            category: c.category,
            authority: c.authority,
            citationCount: 1,
            enginesCiting: new Set([engine.id]),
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
        id: `src-${idx + 1}-${slugify(s.domain)}`,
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

function buildTrendHistory(
  brandVisibility: number,
  seedKey: string
): TrendPoint[] {
  const rng = mulberry32(hashString(`trend|${seedKey}`));
  const baseDate = new Date("2026-12-20T00:00:00.000Z");
  const points: TrendPoint[] = [];

  const startBrand = Math.max(18, brandVisibility - 14 - rng() * 6);
  const c1End = Math.min(82, brandVisibility + 6 + rng() * 5);
  const c2End = Math.max(25, brandVisibility - 4 + rng() * 8);
  const c3End = Math.max(20, brandVisibility - 12 + rng() * 6);

  for (let i = 11; i >= 0; i--) {
    const d = new Date(baseDate.getTime() - i * 7 * 24 * 3600 * 1000);
    const label = d.toISOString().slice(0, 10);
    const progress = (11 - i) / 11;
    const jitter = () => (rng() - 0.5) * 4.5;

    const bVal = i === 0 ? brandVisibility : startBrand + (brandVisibility - startBrand) * progress + jitter();
    const c1Val = c1End - (1 - progress) * 4 + jitter();
    const c2Val = c2End - (1 - progress) * 2 + jitter();
    const c3Val = c3End + (1 - progress) * 3 + jitter();

    points.push({
      date: label,
      brand: Number(Math.max(5, Math.min(98, bVal)).toFixed(1)),
      competitor1: Number(Math.max(5, Math.min(98, c1Val)).toFixed(1)),
      competitor2: Number(Math.max(5, Math.min(98, c2Val)).toFixed(1)),
      competitor3: Number(Math.max(5, Math.min(98, c3Val)).toFixed(1)),
    });
  }
  return points;
}

function buildCompetitors(
  competitorsInput: { name: string; domain: string }[],
  brandName: string,
  prompts: TrackedPrompt[]
): Competitor[] {
  const totalAnswers = prompts.length * ENGINES.length;
  const brandMentions = prompts.reduce(
    (sum, p) =>
      sum + ENGINES.filter((e) => p.answers[e.id]?.mentioned).length,
    0
  );
  const compMentionCounts = new Map<string, number>();
  for (const c of competitorsInput) compMentionCounts.set(c.name, 0);

  for (const p of prompts) {
    for (const e of ENGINES) {
      const list = p.answers[e.id]?.competitorsMentioned ?? [];
      for (const name of list) {
        if (compMentionCounts.has(name)) {
          compMentionCounts.set(name, (compMentionCounts.get(name) ?? 0) + 1);
        }
      }
    }
  }

  const totalEntityMentions =
    brandMentions +
    Array.from(compMentionCounts.values()).reduce((a, b) => a + b, 0);

  return competitorsInput.map((c, idx) => {
    const rng = mulberry32(hashString(`comp|${brandName}|${c.name}`));
    const mentions = compMentionCounts.get(c.name) ?? 0;
    const shareOfVoice =
      totalEntityMentions > 0
        ? Number(((mentions / totalEntityMentions) * 100).toFixed(1))
        : 0;
    const engineScores = ENGINES.reduce((acc, e) => {
      const eMentions = prompts.filter((p) =>
        p.answers[e.id]?.competitorsMentioned.includes(c.name)
      ).length;
      const rate = prompts.length ? (eMentions / prompts.length) * 100 : 0;
      acc[e.id] = Number(Math.min(98, Math.max(8, rate + (rng() - 0.5) * 8)).toFixed(1));
      return acc;
    }, {} as Record<EngineId, number>);

    const visibilityScore = Number(
      (
        Object.values(engineScores).reduce((a, b) => a + b, 0) / ENGINES.length
      ).toFixed(1)
    );
    const avgRank = Number((1.6 + rng() * 2.1).toFixed(1));
    const sentimentScore = Math.round(58 + rng() * 26);

    return {
      id: `comp-${idx + 1}-${slugify(c.name)}`,
      name: c.name,
      domain: normalizeDomain(c.domain),
      color: COMPETITOR_COLORS[idx % COMPETITOR_COLORS.length],
      shareOfVoice,
      visibilityScore: totalAnswers ? visibilityScore : 0,
      avgRank,
      sentimentScore,
      engineScores,
    };
  });
}

function buildInitialOpportunities(
  brandName: string,
  industry: string,
  prompts: TrackedPrompt[],
  citationSources: CitationSource[]
): GeoOpportunity[] {
  const weakPrompts = prompts.filter((p) => p.visibilityScore < 50);
  const gapSources = citationSources.filter(
    (s) => !s.mentionsBrand && s.category !== "Competitor"
  );
  const negPrompts = prompts.filter((p) =>
    ENGINES.some((e) => p.answers[e.id]?.sentiment === "negative")
  );

  const ops: GeoOpportunity[] = [
    {
      id: "opp-1",
      title: `Publish authoritative comparison hub for ${brandName}`,
      description:
        "Comparison queries show high buyer intent across ChatGPT and Perplexity. A structured feature matrix with pricing tiers and verified use-cases helps models cite your positioning directly.",
      category: "Content Gap",
      priority: "Critical",
      estimatedLift: "+11–16% visibility",
      impactedPrompts: Math.max(2, weakPrompts.length),
      status: "To Do",
      targetKeywords: [
        `${brandName.toLowerCase()} vs competitors`,
        `best ${industry.toLowerCase()} comparison`,
      ],
      recommendedFormat: "Comparison Landing Page + FAQ Schema",
    },
    {
      id: "opp-2",
      title: "Secure inclusion in top third-party review roundups",
      description:
        gapSources.length > 0
          ? `${gapSources.slice(0, 3).map((s) => s.domain).join(", ")} are frequently cited by LLMs in your category without mentioning ${brandName}. Outreach and profile updates unlock downstream citations.`
          : "High-authority review directories strongly influence AI answer rankings. Update screenshots, pricing, and customer reviews on G2 and Capterra.",
      category: "Citation Outreach",
      priority: "High",
      estimatedLift: "+8–12% citation share",
      impactedPrompts: Math.max(3, Math.ceil(prompts.length * 0.35)),
      status: "To Do",
      targetKeywords: ["g2 reviews", "capterra shortlist", "editorial roundup"],
      recommendedFormat: "Digital PR & Review Campaign",
    },
    {
      id: "opp-3",
      title: "Deploy Organization, Product & FAQ JSON-LD schema",
      description:
        "Explicit entity markup with `sameAs` links to Wikidata, LinkedIn, G2, and GitHub reduces hallucinated pricing or feature gaps across Google AI Overviews and Gemini.",
      category: "Schema & Entity",
      priority: "High",
      estimatedLift: "+6–9% AIO mentions",
      impactedPrompts: Math.max(4, Math.ceil(prompts.length * 0.4)),
      status: "In Progress",
      targetKeywords: ["structured data", "entity disambiguation", "llms.txt"],
      recommendedFormat: "Technical SEO / Schema Spec",
    },
    {
      id: "opp-4",
      title: "Address pricing & enterprise-readiness sentiment notes",
      description:
        negPrompts.length > 0
          ? `${negPrompts.length} tracked prompt(s) returned cautious or negative wording regarding feature depth. Publish clear ROI case studies and security/compliance documentation.`
          : "Proactively publish transparent pricing calculators and enterprise security pages to keep LLM sentiment firmly positive.",
      category: "Sentiment Fix",
      priority: "Medium",
      estimatedLift: "+7–10 sentiment pts",
      impactedPrompts: Math.max(1, negPrompts.length),
      status: "To Do",
      targetKeywords: ["pricing transparency", "security docs", "case study"],
      recommendedFormat: "Docs & Customer Proof Page",
    },
    {
      id: "opp-5",
      title: "Create an open /llms.txt index of core product docs",
      description:
        "Add a concise, machine-readable `/llms.txt` directory pointing AI crawlers to canonical product pages, pricing, API docs, and customer stories.",
      category: "Schema & Entity",
      priority: "Medium",
      estimatedLift: "+3–5% accuracy",
      impactedPrompts: Math.max(3, Math.ceil(prompts.length * 0.3)),
      status: "Shipped",
      targetKeywords: ["llms.txt", "crawler accessibility", "canonical docs"],
      recommendedFormat: "Static Markdown Manifest",
    },
    {
      id: "opp-6",
      title: "Answer high-ranking Reddit & Quora buyer threads",
      description:
        "Community threads account for a significant share of Perplexity and Google AI Overview citations. Share authentic, non-promotional walkthroughs from product experts.",
      category: "Citation Outreach",
      priority: "High",
      estimatedLift: "+5–9% Perplexity SoV",
      impactedPrompts: 5,
      status: "In Progress",
      targetKeywords: ["reddit saas", "community proof", "quora answers"],
      recommendedFormat: "Community Participation Playbook",
    },
    {
      id: "opp-7",
      title: "Ship a definitive 'How to choose' buyer's guide",
      description:
        "Problem-solution prompts rarely mention brands without educational authority. Build a data-backed guide with checklists, benchmarks, and downloadable templates.",
      category: "Content Gap",
      priority: "Medium",
      estimatedLift: "+6–8% discovery mentions",
      impactedPrompts: 4,
      status: "To Do",
      targetKeywords: ["buyer guide", "evaluation checklist", "benchmarks"],
      recommendedFormat: "Long-form Pillar Article",
    },
    {
      id: "opp-8",
      title: "Publish transparent migration guides from top competitors",
      description:
        "Capture high-intent switching queries by publishing step-by-step migration playbooks, CSV import checklists, and side-by-side workflow mappings.",
      category: "Content Gap",
      priority: "High",
      estimatedLift: "+9–13% switching prompts",
      impactedPrompts: 4,
      status: "To Do",
      targetKeywords: ["migration guide", "switching checklist", "alternatives"],
      recommendedFormat: "Step-by-step Tutorial Series",
    },
  ];

  return ops;
}

export function computePromptVisibility(answers: Record<EngineId, EngineAnswer>): number {
  const scores = ENGINES.map((e) => {
    const a = answers[e.id];
    if (!a || !a.mentioned) return 0;
    return rankWeight(a.rank);
  });
  return Number((scores.reduce((sum, s) => sum + s, 0) / ENGINES.length).toFixed(1));
}

function buildPrompts(
  brand: { name: string; domain: string; industry: string },
  competitors: { name: string; domain: string }[],
  promptsInput: { text: string; intent: PromptIntent; topic?: string }[]
): TrackedPrompt[] {
  return promptsInput.map((item, idx) => {
    const rng = mulberry32(hashString(`vol|${brand.domain}|${item.text}`));
    const answers = ENGINES.reduce((acc, engine) => {
      acc[engine.id] = simulateAnswer(item.text, brand, competitors, engine.id);
      return acc;
    }, {} as Record<EngineId, EngineAnswer>);

    const visibilityScore = computePromptVisibility(answers);
    const lastScanned = Object.values(answers)
      .map((a) => a.scannedAt)
      .sort()
      .reverse()[0];

    return {
      id: `prompt-${idx + 1}-${slugify(item.text).slice(0, 20)}`,
      text: item.text,
      intent: item.intent,
      topic: item.topic || item.intent,
      volumeEstimate: Math.round(280 + rng() * 4800),
      visibilityScore,
      lastScanned,
      answers,
    };
  });
}

export function createDemoWorkspace(): BrandWorkspace {
  const brand = {
    name: "Lumen CRM",
    domain: "lumencrm.com",
    industry: "CRM for small teams",
    description:
      "Lightweight pipeline, contact enrichment, and email sequencing built for fast-moving B2B teams of 5–75 people.",
  };

  const competitorsInput = [
    { name: "Northwind CRM", domain: "northwindcrm.com" },
    { name: "Pipewise", domain: "pipewise.io" },
    { name: "Relay HQ", domain: "relayhq.com" },
    { name: "Cobalt Sales", domain: "cobaltsales.com" },
  ];

  const promptsInput: { text: string; intent: PromptIntent; topic: string }[] = [
    { text: "best CRM for small business teams", intent: "Best-of", topic: "SMB CRM" },
    { text: "top lightweight CRM with email sequences", intent: "Best-of", topic: "Outreach" },
    { text: "simple sales pipeline software for startups", intent: "Discovery", topic: "Startups" },
    { text: "Lumen CRM vs Northwind CRM", intent: "Comparison", topic: "Competitors" },
    { text: "Lumen CRM vs Pipewise pricing", intent: "Pricing", topic: "Pricing" },
    { text: "alternatives to Relay HQ for B2B sales", intent: "Comparison", topic: "Competitors" },
    { text: "best affordable CRM under $50 per seat", intent: "Pricing", topic: "Pricing" },
    { text: "how to track B2B deals without bloated CRM software", intent: "Problem-Solution", topic: "Workflow" },
    { text: "CRM with built-in contact enrichment", intent: "Discovery", topic: "Features" },
    { text: "is Lumen CRM worth it for a 20-person sales team", intent: "Comparison", topic: "Brand" },
    { text: "best CRM for agencies managing client retainers", intent: "Best-of", topic: "Agencies" },
    { text: "Cobalt Sales alternatives with faster onboarding", intent: "Comparison", topic: "Competitors" },
    { text: "modern HubSpot alternative for seed-stage startups", intent: "Discovery", topic: "Startups" },
    { text: "how to automate follow-up emails from a CRM", intent: "Problem-Solution", topic: "Outreach" },
    { text: "Lumen CRM reviews and known limitations", intent: "Comparison", topic: "Brand" },
    { text: "which CRM integrates cleanly with Slack and Notion", intent: "Discovery", topic: "Integrations" },
    { text: "best free or low-cost CRM for founders", intent: "Pricing", topic: "Startups" },
    { text: "easiest CRM to migrate spreadsheets into", intent: "Problem-Solution", topic: "Workflow" },
    { text: "top rated CRM software on G2 for small teams", intent: "Best-of", topic: "SMB CRM" },
    { text: "transparent CRM pricing without annual lock-in", intent: "Pricing", topic: "Pricing" },
  ];

  const prompts = buildPrompts(brand, competitorsInput, promptsInput);
  const competitors = buildCompetitors(competitorsInput, brand.name, prompts);
  const citationSources = aggregateCitationSources(prompts);
  const opportunities = buildInitialOpportunities(
    brand.name,
    brand.industry,
    prompts,
    citationSources
  );

  const avgVis =
    prompts.reduce((sum, p) => sum + p.visibilityScore, 0) / prompts.length;
  const trendHistory = buildTrendHistory(Number(avgVis.toFixed(1)), brand.domain);

  return {
    id: "ws-demo-lumen",
    name: brand.name,
    domain: brand.domain,
    industry: brand.industry,
    description: brand.description,
    createdAt: "2026-09-28T10:00:00.000Z",
    competitors,
    prompts,
    citationSources,
    opportunities,
    trendHistory,
  };
}

export function generateWorkspaceFromOnboarding(input: OnboardingInput): BrandWorkspace {
  const cleanDomain = normalizeDomain(input.domain);
  const brand = {
    name: input.name.trim(),
    domain: cleanDomain,
    industry: input.industry.trim() || "SaaS",
  };
  const compInput = input.competitors
    .filter((c) => c.name.trim())
    .slice(0, 8)
    .map((c) => ({
      name: c.name.trim(),
      domain: normalizeDomain(c.domain || `${slugify(c.name)}.com`),
    }));

  const promptsInput = input.prompts
    .filter((p) => p.text.trim())
    .map((p) => ({
      text: p.text.trim(),
      intent: p.intent,
      topic: p.topic || p.intent,
    }));

  const prompts = buildPrompts(brand, compInput, promptsInput);
  const competitors = buildCompetitors(compInput, brand.name, prompts);
  const citationSources = aggregateCitationSources(prompts);
  const opportunities = buildInitialOpportunities(
    brand.name,
    brand.industry,
    prompts,
    citationSources
  );
  const avgVis = prompts.length
    ? prompts.reduce((sum, p) => sum + p.visibilityScore, 0) / prompts.length
    : 42;
  const trendHistory = buildTrendHistory(Number(avgVis.toFixed(1)), cleanDomain);

  return {
    id: `ws-${slugify(brand.name)}-${hashString(cleanDomain).toString(36).slice(0, 6)}`,
    name: brand.name,
    domain: cleanDomain,
    industry: brand.industry,
    description:
      input.description?.trim() ||
      `AI search & GEO visibility workspace for ${brand.name} (${brand.industry}).`,
    createdAt: new Date().toISOString(),
    competitors,
    prompts,
    citationSources,
    opportunities,
    trendHistory,
  };
}

export { aggregateCitationSources, buildCompetitors };
