"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Activity, BarChart3, ChevronRight, Moon, Sun, Wifi } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AdSlot from "@/components/AdSlot";
import { legalPages } from "@/lib/legal";
import { seoPages } from "@/lib/seo";

const adSlotHome = process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME ?? "";

const SpeedTestPanel = dynamic(() => import("@/components/SpeedTestPanel"), {
  ssr: false,
  loading: () => (
    <div className="glass-strong min-h-[34rem] rounded-3xl p-6">
      <div className="h-8 w-44 animate-pulse rounded-full bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]" />
      <div className="mx-auto mt-10 size-64 animate-pulse rounded-full bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]" />
    </div>
  ),
});

const infoCards = [
  {
    title: "What is ping?",
    body: "Ping measures how quickly your device receives a response from a server. Lower ping helps games, voice calls, and interactive apps feel instant.",
  },
  {
    title: "What is upload speed?",
    body: "Upload speed is how fast your connection sends data. It matters for video calls, livestreaming, cloud backups, and sharing large files.",
  },
  {
    title: "Best internet speed for gaming",
    body: "For most players, low ping under 40 ms and stable jitter matter more than huge download numbers. A 50 Mbps plan can game beautifully if latency is clean.",
  },
  {
    title: "Best speed for streaming",
    body: "HD streaming works well around 10 Mbps per device. 4K streaming is more comfortable at 25 Mbps or higher, especially in busy homes.",
  },
];

const faqs = [
  ["How accurate is this internet speed test?", "SpeedPulse uses browser-based network measurements and Cloudflare test endpoints. Results can vary by WiFi signal, device load, VPNs, browser limits, and ISP congestion."],
  ["Can I run a mobile network speed test?", "Yes. Open SpeedPulse on your phone and test over cellular data or WiFi. For clean mobile results, close background downloads first."],
  ["What is a good ping test online result?", "Under 30 ms is excellent, 30 to 60 ms is good, and above 100 ms may feel delayed for gaming or live calls."],
  ["Why are download and upload speeds different?", "Many broadband plans are asymmetric, meaning download capacity is higher than upload. Router quality and ISP routing can widen that gap."],
];

export default function SpeedPulseApp() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const stored = localStorage.getItem("speedpulse-theme");
    const nextTheme = stored || "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("speedpulse-theme", nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  };

  const faqSchema = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      })),
    }),
    [],
  );

  return (
    <main className="min-h-screen overflow-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="SpeedPulse home">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--accent)] text-white">
            <Activity className="size-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-lg font-semibold tracking-tight">SpeedPulse</span>
            <span className="block text-xs font-medium text-muted">Internet speed test</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex" aria-label="Primary navigation">
          <a href="#results">Results</a>
          <a href="#history">History</a>
          <a href="#learn">Learn</a>
          <a href="#faq">FAQ</a>
        </nav>
        <button
          onClick={toggleTheme}
          className="glass inline-flex size-10 items-center justify-center rounded-xl transition hover:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          aria-label="Toggle dark and light mode"
        >
          {theme === "dark" ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
        </button>
      </header>

      <section className="mx-auto grid w-full max-w-6xl items-start gap-10 px-4 pb-12 pt-8 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8 lg:pb-20 lg:pt-14">
        <div className="relative z-10 order-2 lg:order-none">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-sm font-medium text-muted">
            Real download, upload, ping and jitter testing
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            A cleaner way to test your internet speed.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg">
            SpeedPulse is a fast internet speed test, wifi speed test, broadband speed checker, upload speed test, and ping test online with ISP details, history, sharing, and responsive charts.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#speed-test"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-base font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 focus:ring-offset-[var(--background)]"
            >
              Start Speed Test
              <ChevronRight className="size-5" aria-hidden="true" />
            </a>
            <a
              href="#learn"
              className="glass inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition hover:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              Learn speed basics
            </a>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-3 sm:max-w-xl sm:grid-cols-3">
            {[
              ["Real-time", "meter"],
              ["Local", "history"],
              ["Free", "to use"],
            ].map(([top, bottom]) => (
              <div key={top} className="glass rounded-2xl p-4">
                <div className="text-base font-semibold">{top}</div>
                <div className="text-sm text-muted">{bottom}</div>
              </div>
            ))}
          </div>
        </div>
        <div id="speed-test" className="relative order-1 lg:order-none">
          <SpeedTestPanel />
        </div>
      </section>

      {adSlotHome ? (
        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <AdSlot slot={adSlotHome} format="horizontal" />
        </section>
      ) : null}

      <section id="learn" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold text-[var(--accent)]">Speed guide</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Know what your result means</h2>
          </div>
          <Wifi className="hidden size-9 text-[var(--accent)] sm:block" aria-hidden="true" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {infoCards.map((card) => (
            <article key={card.title} className="glass rounded-2xl p-6 transition hover:border-[var(--accent)]">
              <h3 className="text-xl font-semibold">{card.title}</h3>
              <p className="mt-3 leading-7 text-muted">{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-5">
          {seoPages.map((page) => (
            <Link key={page.slug} href={`/${page.slug}`} className="glass group rounded-2xl p-5 transition hover:border-[var(--accent)]">
              <BarChart3 className="mb-5 size-5 text-[var(--accent)]" aria-hidden="true" />
              <h3 className="text-base font-semibold leading-tight">{page.title}</h3>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{page.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-semibold text-[var(--accent)]">FAQ</p>
        <h2 className="mt-3 text-center text-3xl font-semibold tracking-tight sm:text-4xl">Speed test questions</h2>
        <div className="mt-8 grid gap-4">
          {faqs.map(([question, answer]) => (
            <details key={question} className="glass rounded-2xl p-6">
              <summary className="cursor-pointer text-lg font-semibold">{question}</summary>
              <p className="mt-4 leading-7 text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="glass grid gap-8 rounded-2xl p-6 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="font-semibold">SpeedPulse</div>
            <p className="mt-1 text-sm text-muted">Internet speed test, wifi speed test, ping test online, and broadband speed checker.</p>
          </div>
          <div>
            <div className="text-sm font-semibold">Navigation</div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium text-muted">
              <a href="#speed-test">Test</a>
              <a href="#history">History</a>
              <a href="#learn">Guides</a>
              <a href="#faq">FAQ</a>
            </div>
          </div>
          <div>
            <div className="text-sm font-semibold">Company</div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium text-muted">
              {legalPages.map((page) => (
                <Link key={page.slug} href={`/${page.slug}`}>
                  {page.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
