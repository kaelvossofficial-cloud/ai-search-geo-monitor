# Citera — AI Search & GEO Visibility Monitor

> **See how AI search talks about your brand.**  
> Track visibility score, citations, share of voice, and sentiment across **ChatGPT**, **Perplexity**, **Google Gemini**, **Claude**, and **Google AI Overviews**.

[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

---

## Features

- **Editorial Marketing Landing Page (`/`)** — Hero dashboard preview, engine overview, feature breakdown, pricing tiers, and interactive FAQ.
- **3-Step Onboarding Wizard (`/onboarding`)** — Configure your brand, competitors, and auto-suggested buyer-intent prompts in under 2 minutes.
- **Visibility Overview (`/app`)** — 5 KPI cards with week-over-week deltas, 12-week trend chart, per-engine mention rate bar chart, gaining/losing prompts, priority opportunities, and top citations.
- **Prompt Inspector (`/app/prompts`)** — Search & filter prompts by intent/topic/status, bulk scan selected prompts, add multi-line prompts, and open a per-engine response drawer with brand highlighting and citations.
- **Competitor Intelligence (`/app/competitors`)** — Share-of-Voice donut chart, head-to-head benchmark table, Engine × Competitor heatmap, and dynamic competitor add/remove.
- **Citation Gap Analysis (`/app/citations`)** — Category filter chips, authority bars, *Gap View* highlighting high-authority sources citing competitors without you, and CSV export.
- **GEO Opportunities Board (`/app/opportunities`)** — 3-column optimization board (`To Do` / `In Progress` / `Shipped`) with dynamic gap-based refresh.
- **Executive Reports (`/app/reports`)** — Print/Save PDF executive report, CSV matrix export (`prompts × engines`), and full JSON backup/restore.
- **Integrations & API Sync (`/app/settings`)** — Bring-Your-Own-Key (BYOK) configuration for:
  - OpenAI (ChatGPT)
  - Perplexity AI
  - Google Gemini (with Google Search grounding)
  - Anthropic (Claude)
  - SerpAPI (Google AI Overviews)
  - Slack Incoming Webhook (visibility-drop alerts & digests)
  - Notion Integration Token (connection test live; report sync roadmap)
  - Google Search Console property URL (saved locally, coming soon)

---

## Quick Start

```bash
git clone https://github.com/kaelvossofficial-cloud/ai-search-geo-monitor.git
cd ai-search-geo-monitor
npm install
cp .env.example .env.local # Optional: add server-side fallback keys
npm run dev
```

Open `http://localhost:3000`.  
Without any API keys configured, Citera loads a full deterministic demo workspace (**Lumen CRM**) and simulates scans smoothly. To sync live AI responses, navigate to **Settings → Integrations & API Keys**, paste your keys, click **Test connection**, and run a scan.

---

## Environment Variables (Optional)

Keys entered in **Settings → Integrations** stay strictly in your browser (`localStorage`) and are forwarded per request via stateless serverless routes. You may optionally provide server-side fallback environment variables in `.env.local` or Vercel Project Settings:

```env
OPENAI_API_KEY=
PERPLEXITY_API_KEY=
GEMINI_API_KEY=
ANTHROPIC_API_KEY=
SERPAPI_API_KEY=
```

---

## Documentation

- [Product Requirements Document (`docs/PRD.md`)](./docs/PRD.md)
- [SaaS Business & Launch Plan (`docs/SAAS_PLAN.md`)](./docs/SAAS_PLAN.md)

---

## Deploy to Vercel

1. Import this repository in [Vercel](https://vercel.com/new).
2. Keep the default Next.js build settings (`npm run build`).
3. (Optional) Add fallback API keys under **Project Settings → Environment Variables**.
4. Deploy.

---

## Privacy Note

In this v1.0 preview release, workspace data and BYOK API keys are stored locally in your browser (`localStorage` key `citera:v1`) and sent directly to providers per request via serverless proxy routes. Cloud authentication, Postgres persistence, scheduled cron jobs, and Stripe billing are planned in [`docs/SAAS_PLAN.md`](./docs/SAAS_PLAN.md).

## License

MIT © 2026 Citera
