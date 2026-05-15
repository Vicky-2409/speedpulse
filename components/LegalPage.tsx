import Link from "next/link";
import { Activity, ArrowLeft } from "lucide-react";

type LegalPageProps = {
  page: {
    title: string;
    description: string;
    updated: string;
    intro: string;
    sections: Array<{
      title: string;
      body: string;
    }>;
  };
};

export default function LegalPage({ page }: LegalPageProps) {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <Link href="/" className="flex items-center gap-3" aria-label="SpeedPulse home">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--accent)] text-white">
            <Activity className="size-6" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold">SpeedPulse</span>
        </Link>
        <Link href="/" className="glass inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition hover:border-[var(--accent)]">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back home
        </Link>
      </header>

      <article className="mx-auto mt-12 w-full max-w-4xl">
        <div className="glass-strong rounded-3xl p-6 sm:p-10">
          <p className="text-sm font-semibold text-[var(--accent)]">Updated {page.updated}</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">{page.title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">{page.intro}</p>
        </div>

        <div className="mt-6 grid gap-4">
          {page.sections.map((section) => (
            <section key={section.title} className="glass rounded-2xl p-6">
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <p className="mt-3 leading-7 text-muted">{section.body}</p>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
