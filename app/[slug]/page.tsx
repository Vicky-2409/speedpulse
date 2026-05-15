import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowLeft, CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import LegalPage from "@/components/LegalPage";
import { legalPages } from "@/lib/legal";
import { seoPages, siteUrl, webPageSchema } from "@/lib/seo";

const adSlotArticle = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE ?? "";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return [...seoPages, ...legalPages].map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = seoPages.find((item) => item.slug === slug);
  const legalPage = legalPages.find((item) => item.slug === slug);
  if (!page && !legalPage) return {};

  if (legalPage) {
    return {
      title: legalPage.title,
      description: legalPage.description,
      alternates: {
        canonical: `${siteUrl}/${legalPage.slug}`,
      },
      openGraph: {
        title: `${legalPage.title} | SpeedPulse`,
        description: legalPage.description,
        url: `${siteUrl}/${legalPage.slug}`,
        type: "website",
      },
    };
  }

  return {
    title: page!.title,
    description: page!.description,
    alternates: {
      canonical: `${siteUrl}/${page!.slug}`,
    },
    openGraph: {
      title: `${page!.title} | SpeedPulse`,
      description: page!.description,
      url: `${siteUrl}/${page!.slug}`,
      type: "article",
    },
  };
}

export default async function SeoPage({ params }: Props) {
  const { slug } = await params;
  const page = seoPages.find((item) => item.slug === slug);
  const legalPage = legalPages.find((item) => item.slug === slug);
  if (!page && !legalPage) notFound();

  if (legalPage) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: legalPage.title,
      description: legalPage.description,
      url: `${siteUrl}/${legalPage.slug}`,
      dateModified: legalPage.updated,
      publisher: {
        "@type": "Organization",
        name: "SpeedPulse",
      },
    };

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <LegalPage page={legalPage} />
      </>
    );
  }

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page!.title,
    description: page!.description,
    author: {
      "@type": "Organization",
      name: "SpeedPulse",
    },
    publisher: {
      "@type": "Organization",
      name: "SpeedPulse",
    },
    mainEntityOfPage: `${siteUrl}/${page!.slug}`,
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema(`/${page!.slug}`)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="flex items-center gap-3" aria-label="SpeedPulse home">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--accent)] text-white">
            <Activity className="size-6" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold">SpeedPulse</span>
        </Link>
        <Link href="/" className="glass inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition hover:border-[var(--accent)]">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Run speed test
        </Link>
      </header>

      <article className="mx-auto mt-12 w-full max-w-5xl">
        <div className="glass-strong rounded-3xl p-6 sm:p-10">
          <p className="text-sm font-semibold text-[var(--accent)]">SpeedPulse guide</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{page!.h1}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-muted">{page!.intro}</p>
          <div className="mt-10 grid gap-4">
            {page!.sections.map(([title, body]) => (
              <section key={title} className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6">
                <div className="mb-3 flex items-center gap-3">
                  <CheckCircle2 className="size-5 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-xl font-semibold">{title}</h2>
                </div>
                <p className="leading-7 text-muted">{body}</p>
              </section>
            ))}
          </div>
        </div>

        {adSlotArticle ? (
          <section className="mt-8">
            <AdSlot slot={adSlotArticle} format="auto" />
          </section>
        ) : null}

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-2xl font-semibold">Check your current connection</h2>
            <p className="mt-3 leading-7 text-muted">
              Use SpeedPulse to run an internet speed test, wifi speed test, upload speed test, ping test online, and broadband speed checker from the same browser.
            </p>
          </div>
          <Link href="/" className="rounded-2xl bg-[var(--accent)] p-6 text-white transition hover:opacity-90">
            <span className="block text-2xl font-semibold">Start Speed Test</span>
            <span className="mt-3 block leading-7 text-white/82">Measure download speed, upload speed, ping, jitter, ISP, and server location.</span>
          </Link>
        </section>
      </article>
    </main>
  );
}
