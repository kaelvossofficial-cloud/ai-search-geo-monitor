# Citera — Product Requirements Document (PRD)

**Product:** Citera (AI Search & GEO Visibility Monitor)  
**Tagline:** *See how AI search talks about your brand.*  
**Status:** Ready-to-publish v1.0 (BYOK Preview)  
**Last Updated:** December 2026  

---

## 1. Executive Summary

Citera is a SaaS web application for **Generative Engine Optimization (GEO)** that measures how often a brand is mentioned, ranked, sentiment-scored, and cited inside answers from major AI search engines: **ChatGPT (OpenAI)**, **Perplexity**, **Google Gemini**, **Claude (Anthropic)**, and **Google AI Overviews (via SerpAPI)**.

It launches with a zero-friction, privacy-first **Bring-Your-Own-Key (BYOK)** architecture: teams can immediately explore a realistic demo workspace (*Lumen CRM*) or onboard their own brand with deterministic simulation, and connect live provider APIs inside **Settings → Integrations** to sync real-time answers on demand.

---

## 2. Problem Statement

Buyer discovery is rapidly shifting from "ten blue links" to synthesized answers inside ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews. Traditional SEO rank trackers cannot answer the questions marketing leaders now face:
- *Are we recommended when a buyer asks for the best tool in our category?*
- *Where do we rank compared to competitors, and is the wording positive or negative?*
- *Which third-party articles, review sites, and Reddit threads do LLMs cite instead of us?*
- *What exact actions will lift our visibility across engines next month?*

---

## 3. Target Personas & Jobs-to-be-Done (JTBD)

| Persona | Core Goal | Key JTBD |
|---|---|---|
| **In-house SEO / Growth Lead** | Defend & grow organic acquisition in AI-first search | *"When planning monthly content, I want to see which buyer-intent prompts omit my brand and which sources LLMs trust so I can ship the highest-impact pages and outreach."* |
| **Agency Strategist** | Deliver measurable GEO retainers to clients | *"When reporting monthly ROI, I want share-of-voice benchmarks and a clean PDF/CSV report comparing my client against competitors across every AI engine."* |
| **Startup Founder / PMM** | Validate positioning & catch perception gaps early | *"Before a launch, I want to know how ChatGPT and Perplexity describe our pricing and pros/cons so we can fix outdated or inaccurate narratives."* |

---

## 4. Competitive Landscape & Positioning

| Product | Primary Strength | Gap / Citera Wedge |
|---|---|---|
| **Profound** | Enterprise analytics & crawler logs | High enterprise pricing, long onboarding |
| **Peec AI** | Clean EU-focused prompt tracking | Limited BYOK flexibility & action board |
| **Otterly.ai** | Accessible SMB monitoring | Lighter citation gap & outreach prioritization |
| **Semrush AI Toolkit** | Bundled with legacy SEO suite | Complex suite UX; locked behind add-on tiers |
| **Ahrefs Brand Radar** | Massive web index backing | Less interactive prompt-level inspection & BYOK |

**Citera Positioning:** *The fast, transparent, editorial-grade GEO monitor that works in 60 seconds with BYOK API syncing, built-in citation gap workflows, and executive-ready reporting — no enterprise sales call required.*

---

## 5. Release Scope

### MVP (v1.0 — Shipped in this repo)
- Editorial marketing landing page with hero preview, engine strip, features, pricing, and FAQ
- 3-step onboarding wizard (Brand → Competitors → Auto-suggested Prompts)
- Full dashboard shell with responsive sidebar, Demo/Live indicator, and global Run Scan queue
- **Overview:** 5 KPI cards with WoW deltas, 12-week trend chart, per-engine bar chart, gaining/losing prompts, priority opportunities, top citations
- **Prompts:** search/intent/topic/status filters, multi-line Add modal, bulk scan, per-engine Inspector Drawer with brand highlighting
- **Competitors:** Share-of-Voice donut, head-to-head benchmark table, Engine × Competitor heatmap, add/remove competitor
- **Citations:** category filters, authority bars, Gap View toggle (uncited competitor sources), CSV export
- **Opportunities:** 3-column action board (`To Do` / `In Progress` / `Shipped`) with dynamic gap refresh
- **Reports:** printable executive PDF report, CSV export, JSON workspace backup/restore
- **Settings:** Workspace info, **Integrations & API Keys** (OpenAI, Perplexity, Gemini, Anthropic, SerpAPI, Slack, Notion, GSC placeholder) with live connection test & model overrides, Scans & Alerts, Data reset/import
- Server-side stateless proxy APIs: `/api/scan`, `/api/settings/test`, `/api/alerts/slack`, `/api/health`

### v1.1 (Next 30–60 Days)
- User authentication & cloud Postgres persistence (Supabase + Row-Level Security)
- Encrypted server-side API key vault (optional managed keys vs BYOK)
- Vercel Cron scheduled scans (daily / weekly) with background job queue
- Automated Slack & email visibility-drop alerts

### v2.0 (60–90 Days)
- Stripe subscription billing & usage metering (Free / Pro / Agency)
- Multi-brand switching & role-based team seats
- White-label agency client portals & custom domains
- Google Search Console OAuth correlation & Notion automated report sync

---

## 6. User Stories & Acceptance Criteria

| Page | Story | Acceptance Criteria |
|---|---|---|
| **Onboarding (`/onboarding`)** | As a new user, I want to configure my brand and suggested prompts in under 2 minutes. | 3-step wizard validates name/domain; supports up to 8 competitors; generates intent-tagged prompt templates; persists workspace to state and redirects to `/app`. |
| **Overview (`/app`)** | As a growth lead, I want an instant health check of my AI visibility. | Displays 5 KPIs with WoW deltas, 12-week trend line vs top 3 competitors, engine mention-rate bar chart, top 5 gaining/losing prompts, 3 priority opportunities, and top 5 cited domains. |
| **Prompts (`/app/prompts`)** | As an analyst, I want to filter prompts and inspect raw engine outputs. | Filters by search, intent, topic, status; supports multi-line Add modal; bulk checkbox scan with progress; row click opens per-engine drawer highlighting brand mentions and citing sources. |
| **Competitors (`/app/competitors`)** | As a strategist, I want to benchmark rivals per engine. | SoV donut matches table totals; adding/removing a competitor immediately recomputes metrics; heatmap shades mention rate across all 5 engines. |
| **Citations (`/app/citations`)** | As a PR lead, I want a list of high-authority sites citing rivals without us. | Category filter chips work; Gap View filters to uncited non-owned sources sorted by priority & authority; exports clean CSV. |
| **Opportunities (`/app/opportunities`)** | As a marketer, I want concrete tasks derived from data gaps. | 3-column board allows status transitions; *Refresh recommendations* derives content, citation, sentiment, and schema tasks without overwriting existing statuses. |
| **Reports (`/app/reports`)** | As an agency, I want shareable client deliverables. | Print view hides app chrome (`no-print`); exports CSV (`prompts × engines`) and JSON workspace backup. |
| **Settings (`/app/settings`)** | As an admin, I want to plug in my own API keys and verify they work. | Masked password inputs with show/hide; editable model names; live *Test connection* button returning clear plain-English status; *Sync now* triggers full scan; keys never leave client localStorage except per-request proxy call. |

---

## 7. Exact Metric Formulas

1. **Rank Weight (per prompt × engine):**
   - Rank `#1` = `100`, `#2` = `85`, `#3` = `70`, `#4` = `55`, `#5` = `40`, `>#5` = `30`, Not mentioned = `0`
2. **Prompt Visibility Score:** Arithmetic mean of rank weights across all 5 engines (`0–100`).
3. **Workspace Visibility Score:** Arithmetic mean of Prompt Visibility Scores across all tracked prompts.
4. **Share of Voice (Brand & Competitors):**  
   `Entity Mentions ÷ (Brand Mentions + Sum of All Competitor Mentions) × 100`
5. **Average Position:** Mean numeric rank across *mentioned* answers only (null if zero mentions).
6. **Sentiment Score (`0–100`):** Lexicon score over sentences containing the brand name/domain: `clamp(0, 100, 50 + 12 × (positiveHits − negativeHits))`. `> 60` = Positive, `< 40` = Negative, else Neutral.
7. **Citation Share:** `%` of total answers whose citation URLs contain the brand's normalized domain.

---

## 8. Data Model (Core Entities)

- **`BrandWorkspace`**: `id`, `name`, `domain`, `industry`, `description`, `competitors[]`, `prompts[]`, `citationSources[]`, `opportunities[]`, `trendHistory[]`
- **`TrackedPrompt`**: `id`, `text`, `intent`, `topic`, `volumeEstimate`, `visibilityScore`, `lastScanned`, `answers: Record<EngineId, EngineAnswer>`
- **`EngineAnswer`**: `engine`, `mentioned`, `rank`, `sentiment`, `sentimentScore`, `competitorsMentioned[]`, `answerExcerpt`, `citations[]`, `scannedAt`, `mode ("live" | "demo")`, `latencyMs?`, `error?`
- **`CitationSource`**: `id`, `domain`, `title`, `category`, `authority`, `citationCount`, `enginesCiting[]`, `mentionsBrand`, `outreachPriority`, `sampleUrl`
- **`GeoOpportunity`**: `id`, `title`, `description`, `category`, `priority`, `estimatedLift`, `impactedPrompts`, `status`, `targetKeywords[]`, `recommendedFormat`
- **`ApiKeysConfig` & `ModelConfig`**: client-side keys & overridable model IDs (`gpt-4o-mini`, `sonar`, `gemini-2.5-flash`, `claude-sonnet-4-5`)

---

## 9. System Architecture

```mermaid
flowchart LR
  User["Browser (Next.js App Router)"]
  LS["localStorage (citera:v1)"]
  ScanAPI["POST /api/scan (Node Serverless)"]
  TestAPI["POST /api/settings/test"]
  SlackAPI["POST /api/alerts/slack"]
  Sim["Deterministic Simulator (fallback)"]
  Engines["OpenAI / Perplexity / Gemini / Anthropic / SerpAPI"]
  Analyze["analyzeAnswer() (Rank, Citations, Sentiment)"]
  Slack["Slack Incoming Webhook"]

  User <--> LS
  User --> ScanAPI
  User --> TestAPI
  User --> SlackAPI
  ScanAPI -->|"Key present"| Engines
  Engines --> Analyze
  Analyze --> ScanAPI
  ScanAPI -->|"No key"| Sim
  Sim --> ScanAPI
  TestAPI --> Engines
  SlackAPI --> Slack
```

---

## 10. Integrations Matrix

| Integration | Purpose | Auth Type | Status |
|---|---|---|---|
| **OpenAI API** | ChatGPT brand visibility checks | Bearer API key | Live (BYOK) |
| **Perplexity API** | Cited web search answers | Bearer API key | Live (BYOK) |
| **Google Gemini API** | Search-grounded Gemini responses | API key query param | Live (BYOK) |
| **Anthropic API** | Claude recommendation checks | `x-api-key` header | Live (BYOK) |
| **SerpAPI** | Google AI Overviews extraction | `api_key` param | Live (BYOK) |
| **Slack Webhook** | Alerts & weekly digest pushes | Incoming Webhook URL | Live (BYOK) |
| **Notion API** | Automated report syncing | Integration token | Connection test live; sync roadmap |
| **Google Search Console** | Organic vs AI citation correlation | OAuth 2.0 | Placeholder saved locally (Coming soon) |

---

## 11. Security, Privacy & Non-Functional Requirements

- **Privacy-first BYOK:** User API keys remain in browser `localStorage` and are transmitted over HTTPS per scan request to stateless serverless endpoints; never persisted to logs or databases.
- **Timeouts & Resilience:** Every upstream provider call enforces a 25s `AbortController` timeout (`12s` for connection tests). Single-engine failures return clean per-engine error messages without breaking the batch scan.
- **Performance:** Static prerendering for marketing & shell pages; client-side concurrency limit of `2` during bulk scans to avoid rate-limit spikes.
- **Accessibility:** Semantic tables, keyboard-focusable controls (`focus-visible` rings), ARIA labels on icon buttons, responsive mobile navigation drawer.

---

## 12. Analytics Events (Post-Launch Instrumentation)

- `onboarding_completed` (`competitor_count`, `prompt_count`)
- `api_key_tested` (`provider`, `ok`)
- `scan_started` / `scan_completed` (`prompt_count`, `live_engine_count`, `error_count`)
- `citation_gap_exported` (`row_count`)
- `opportunity_status_changed` (`from`, `to`, `category`)
- `report_exported` (`format: pdf | csv | json`)

---

## 13. Risks & Open Questions

- **Non-determinism of LLMs:** Answer rankings can shift between identical runs; multi-sample averaging (3× runs per prompt) is planned for Pro/Agency tiers.
- **Model deprecations:** Mitigated by editable model ID fields in Settings → Integrations.
- **Google AI Overview coverage:** Not every query triggers an AI Overview in SERPs; empty AI Overview returns cleanly as "not mentioned".
- **Open Question:** Should Citera ship managed default API credits (included in Pro/Agency subscriptions) alongside BYOK, or remain BYOK-first for lower subscription pricing?
