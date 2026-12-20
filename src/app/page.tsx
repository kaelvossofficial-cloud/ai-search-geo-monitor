import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  FileText,
  KeyRound,
  Layers,
  Link2,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { CiteraLogo } from "@/components/ui/Logo";
import { HeroPreview } from "@/components/marketing/HeroPreview";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";

const ENGINES_LIST = [
  { name: "ChatGPT", color: "#10a37f" },
  { name: "Perplexity", color: "#20808d" },
  { name: "Google Gemini", color: "#4285f4" },
  { name: "Claude", color: "#d97757" },
  { name: "Google AI Overviews", color: "#ea4335" },
];

const FEATURES = [
  {
    icon: Radar,
    title: "Multi-engine visibility tracking",
    desc: "Measure brand mentions, rank position (#1–#5), and weighted visibility scores across ChatGPT, Perplexity, Gemini, Claude, and AI Overviews.",
  },
  {
    icon: Link2,
    title: "Citation & source gap intelligence",
    desc: "See the exact domains LLMs trust in your category. Filter sources citing competitors without linking you and export outreach lists in one click.",
  },
  {
    icon: TrendingUp,
    title: "Competitive Share of Voice",
    desc: "Benchmark against up to 8 competitors with an engine × competitor heatmap, head-to-head rankings, and 12-week trend lines.",
  },
  {
    icon: Target,
    title: "Actionable GEO opportunities",
    desc: "Turn missing mentions, citation gaps, and negative sentiment into a prioritized To Do → In Progress → Shipped optimization board.",
  },
  {
    icon: KeyRound,
    title: "BYOK API sync in Settings",
    desc: "Connect OpenAI, Perplexity, Gemini, Anthropic, SerpAPI, Slack, and Notion directly. Test connections live with zero lock-in.",
  },
  {
    icon: FileText,
    title: "Executive-ready reporting",
    desc: "Generate clean, printable PDF stakeholder reports alongside full CSV and JSON exports for agencies and growth teams.",
  },
];

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Perfect for founders exploring how AI search perceives their brand.",
    cta: "Start free",
    href: "/onboarding",
    featured: false,
    items: [
      "1 brand workspace",
      "Up to 10 tracked prompts",
      "Manual on-demand scans",
      "Bring-Your-Own-Key (BYOK) sync",
      "Demo simulation fallback",
    ],
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    desc: "Built for in-house SEO, content, and growth teams winning AI citations.",
    cta: "Start with Pro",
    href: "/onboarding",
    featured: true,
    items: [
      "3 brand workspaces",
      "Up to 100 tracked prompts",
      "Automated daily scans",
      "Slack visibility-drop alerts",
      "CSV, JSON & PDF exports",
    ],
  },
  {
    name: "Agency",
    price: "$199",
    period: "/month",
    desc: "Manage client GEO retainers with executive reporting at scale.",
    cta: "Launch Agency",
    href: "/onboarding",
    featured: false,
    items: [
      "15 brand workspaces",
      "Up to 500 tracked prompts",
      "White-label executive reports",
      "Priority citation gap audits",
      "Dedicated Notion report sync",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg">
            <CiteraLogo />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How it works
            </a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/app"
              className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors sm:inline-flex"
            >
              View live demo
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Start free
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-white to-[#f8f9fb] pb-20 pt-16 sm:pt-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 text-xs font-medium text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Generative Engine Optimization (GEO) Platform
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl sm:leading-[1.08]">
              See how AI search talks about your brand.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Track your visibility score, citations, share of voice, and sentiment across ChatGPT,
              Perplexity, Gemini, Claude, and Google AI Overviews — and turn missing answers into
              measurable growth.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Start free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-xs hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                View live demo
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              No credit card required · Instant simulated workspace · Sync live APIs anytime in Settings
            </p>
          </div>

          <div className="mt-12 sm:mt-16">
            <HeroPreview />
          </div>

          {/* Engines Strip */}
          <div className="mt-12 text-center">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Monitor every major answer engine
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {ENGINES_LIST.map((e) => (
                <span
                  key={e.name}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 shadow-xs"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: e.color }}
                  />
                  {e.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              The shift in discovery
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              AI answers are replacing ten blue links.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Buyers no longer click five search results to build a shortlist. They ask ChatGPT or
              Perplexity which product to buy — and trust the top two brands cited in the response.
              Traditional rank trackers are blind to this channel.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Layers className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-slate-900">Invisible blind spots</p>
              <p className="mt-1.5 text-sm text-slate-600">
                You might rank #1 on Google while competitors get recommended first inside LLM
                shortlists.
              </p>
            </div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 shadow-xs">
              <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                <BarChart3 className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-slate-900">Measure & act with Citera</p>
              <p className="mt-1.5 text-sm text-slate-600">
                See the exact answer excerpt, cited domains, and priority content gaps to win your
                category.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-y border-slate-200/80 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Platform capabilities
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to own AI search
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Built for clarity, speed, and zero setup friction — ready out of the box with live API
              syncing when you want real-time responses.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-slate-200 bg-[#f8f9fb]/60 p-6 transition-all hover:border-blue-200 hover:bg-white hover:shadow-md hover:shadow-slate-900/5"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-blue-600 shadow-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            From zero to GEO visibility in 3 minutes
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Add your brand & prompts",
              desc: "Enter your domain and competitors. Citera auto-generates buyer-intent prompts across Discovery, Comparison, Pricing, and Best-of queries.",
            },
            {
              step: "02",
              title: "Sync AI engine APIs",
              desc: "Explore instantly with simulated data, or paste your own OpenAI, Perplexity, Gemini, Anthropic, and SerpAPI keys in Settings.",
            },
            {
              step: "03",
              title: "Close citation & content gaps",
              desc: "Prioritize missing third-party sources, track Share of Voice weekly, and export executive PDF reports for your team or clients.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 font-mono text-xs font-semibold text-blue-700">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-slate-200/80 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Pricing
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Simple, transparent plans
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Start free with Bring-Your-Own-Key syncing. Upgrade when your team needs automated
              schedules, alerts, and multi-brand reporting.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={
                  plan.featured
                    ? "relative flex flex-col rounded-2xl border-2 border-blue-600 bg-white p-7 shadow-xl shadow-blue-600/10"
                    : "flex flex-col rounded-2xl border border-slate-200 bg-[#f8f9fb]/50 p-7"
                }
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-6 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-semibold text-white shadow-sm">
                    Most popular
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="tabular-nums text-4xl font-semibold tracking-tight text-slate-900">
                      {plan.price}
                    </span>
                    <span className="text-sm text-slate-500">{plan.period}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{plan.desc}</p>
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={
                    plan.featured
                      ? "mt-8 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                      : "mt-8 inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                  }
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-slate-500">
            Note: In this public preview build, workspace data and API keys run locally in your
            browser. Cloud auth, Stripe billing, and scheduled cron workers are documented in our SaaS
            Plan roadmap.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">FAQ</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            Frequently asked questions
          </h2>
        </div>
        <FaqAccordion />
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-slate-900 px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy-first · BYOK architecture
          </div>
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Stop guessing how AI recommends your category.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Set up your brand workspace in under two minutes or explore the live Lumen CRM demo
            dashboard right now.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
            >
              Start free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/app"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
            >
              Open live demo
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <CiteraLogo size="sm" />
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500">AI Search &amp; GEO Visibility Monitor</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500">
            <Link href="/app" className="hover:text-slate-900">
              Demo Dashboard
            </Link>
            <Link href="/onboarding" className="hover:text-slate-900">
              Onboarding
            </Link>
            <Link href="/app/settings" className="hover:text-slate-900">
              API Settings
            </Link>
            <span>© 2026 Citera</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
