# Citera — SaaS Business & Launch Plan

**Product:** Citera (AI Search & GEO Visibility Monitor)  
**Version:** 1.0  
**Last Updated:** December 2026  

---

## 1. Business Model

Citera operates a **freemium + hybrid BYOK / managed-compute SaaS model** designed for rapid self-serve adoption among founders, in-house growth teams, and digital/SEO agencies.

- **Free / BYOK Entry:** Removes onboarding friction and eliminates COGS on non-paying accounts while proving product value with real live API syncing.
- **Pro & Agency Subscriptions:** Monetize automation (scheduled daily/weekly scans), historical cloud persistence, Slack/email alerts, multi-brand workspaces, white-label client reporting, and optional managed scan credits.

---

## 2. Pricing Tiers & Unit Economics

| Tier | Price | Workspaces | Prompts | Scans & Features | Target Buyer |
|---|---|---|---|---|---|
| **Free** | **$0/mo** | 1 | 10 | Manual scans, BYOK API sync, demo mode | Founders & evaluators |
| **Pro** | **$49/mo** | 3 | 100 | Daily scheduled scans, Slack drop alerts, CSV/JSON/PDF exports | In-house SEO & growth leads |
| **Agency** | **$199/mo** | 15 | 500 | White-label PDF reports, priority citation audits, Notion report sync | SEO, PR & content agencies |

### Estimated Managed-Compute Cost per Full Prompt Scan
Using cost-efficient production models (`gpt-4o-mini`, `sonar`, `gemini-2.5-flash`, `claude-sonnet-4-5`, SerpAPI):
- OpenAI (`gpt-4o-mini`, ~600 tokens): `~$0.0005`
- Perplexity (`sonar`, ~600 tokens + search fee): `~$0.006`
- Gemini (`gemini-2.5-flash` + Search grounding): `~$0.002`
- Anthropic (`claude-sonnet-4-5`, ~600 tokens): `~$0.009`
- SerpAPI (Google AI Overview lookup): `~$0.010`
- **Total per prompt across all 5 engines:** **`~$0.028`** (or **`~$0.01–$0.05`** depending on model mix / caching)

### Gross Margin Model (Managed Keys)
- **Pro ($49/mo):** 100 prompts scanned weekly (4×/mo) ≈ `400 prompt-scans × $0.028` = **`~$11.20/mo`** COGS → **~77% gross margin** (or **>90%** for BYOK customers). Daily scans use smart delta rotation / lighter model mixes to keep COGS under `$14/mo`.
- **Agency ($199/mo):** 500 prompts scanned weekly ≈ **`~$56/mo`** COGS → **~72% gross margin**; scales higher with annual billing (2 months free).

---

## 3. Go-to-Market (GTM) Strategy

1. **Product Hunt Launch:** Position as *"The open, BYOK alternative to $500/mo GEO suites — see how ChatGPT, Perplexity, Gemini, Claude & AI Overviews rank your brand in 60 seconds."* Include the instant *Lumen CRM* live demo link with zero signup wall.
2. **Free "AI Visibility Teardown" Lead Magnet:** Offer a public single-prompt audit page / weekly X & LinkedIn teardowns showing how well-known SaaS brands actually rank in Perplexity and ChatGPT.
3. **GEO Content Engine:** Publish benchmark studies (*"Which domains get cited most by Perplexity in B2B CRM?"*), `/llms.txt` templates, and JSON-LD schema checklists optimized to rank in both Google *and* LLM answers.
4. **Agency Partner Program:** Give SEO and digital PR agencies 25% recurring commission or discounted Agency seats to onboard 5–15 clients onto white-label reports.
5. **Community Distribution:** Share actionable build-in-public case studies in `r/SEO`, `r/SaaS`, `r/GrowthHacking`, and indie founder communities.

---

## 4. 90-Day Roadmap

| Phase | Timeline | Engineering & Product Milestones | Goal |
|---|---|---|---|
| **Phase 1: Public Launch (Complete)** | Days 1–14 | Ship Next.js app, BYOK Settings sync, deterministic demo mode, PRD/Plan docs, GitHub repo, Vercel prod deploy | First 250 demo users & 50 BYOK workspaces |
| **Phase 2: Cloud Persistence & Auth** | Days 15–45 | Add **Supabase Auth** (Google + Magic Link) & **Postgres** schema (`workspaces`, `prompts`, `scans`, `citations`, `opportunities`), encrypted BYOK key vault, multi-brand switcher | Retain active weekly users across devices |
| **Phase 3: Automation & Alerts** | Days 46–65 | Deploy **Vercel Cron** workers for daily/weekly scans, server-side managed keys, automated Slack & Resend email drop alerts, 3× sampling for rank stability | Unlock Pro tier value & automated retention |
| **Phase 4: Monetization & Scale** | Days 66–90 | Integrate **Stripe Billing** (Free/Pro/Agency + annual toggle), Notion automated report publishing, **Google Search Console** OAuth correlation, white-label agency domains | First $2,500–$5,000 MRR |

---

## 5. Key Success Metrics (KPIs)

- **Acquisition:** Landing page → `/onboarding` or `/app` demo click-through rate (`Target: ≥ 25%`)
- **Activation:** % of onboarded users who complete a scan or connect ≥ 1 live API key (`Target: ≥ 35%`)
- **Retention:** Week-4 active workspace retention (`Target: ≥ 40%` on Pro/Agency)
- **Conversion:** Free → Paid upgrade rate (`Target: 4–6%`)
- **Unit Economics:** Gross margin `≥ 75%` blended; payback period `< 2 months`

---

## 6. Production Launch Checklist

- [x] Next.js 16 + TypeScript + Tailwind v4 editorial UI built & responsive
- [x] 5 AI engine integrations + Slack + Notion test endpoints wired in Settings
- [x] Deterministic demo workspace & fallback simulation working offline/without keys
- [x] `robots.ts`, `sitemap.ts`, SVG icon, OpenGraph & Twitter metadata configured
- [x] Printable PDF report, CSV exports, and JSON backup/restore implemented
- [x] `npm run lint` and `npm run build` passing cleanly
- [x] Public GitHub repository published with `.env.example` & MIT License
- [x] Deployed to Vercel production with SSO protection disabled for public access
- [ ] Connect custom domain (e.g. `citera.ai` or `getcitera.com`)
- [ ] Set optional fallback env keys in Vercel project settings if offering hosted demo live scans
- [ ] Add PostHog / Plausible privacy-friendly analytics events
- [ ] Publish Product Hunt launch page & announcement thread
