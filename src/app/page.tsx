import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AdSlot } from "@/components/ads";
import { IconTile } from "@/components/icons";
import { ToolSearch } from "@/components/search";
import { CategoryTile, JsonLd, searchItems, ToolCard, TrustBadges } from "@/components/site";
import { SITE } from "@/lib/site";
import { categories, toolBySlug, toolPath, tools, toolsIn } from "@/lib/tools/registry";

const POPULAR = ["online-calculator", "time-zone-converter", "percentage-calculator", "word-counter", "json-formatter", "loan-payment-calculator"];

export default function Home() {
  const calc = toolBySlug.get("online-calculator")!;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: `${SITE.url}/`, description: SITE.tagline }} />

      <section className="hero-backdrop relative left-1/2 -mt-8 w-screen -translate-x-1/2 px-4 pt-14 pb-12 text-center sm:px-6 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-card/80 px-3 py-1 text-xs font-medium text-brand shadow-xs">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden />
          {tools.length} free tools · no sign-up
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-primary sm:text-6xl">
          Tools for <span className="bg-gradient-to-r from-brand to-indigo-500 bg-clip-text text-transparent">everyday work</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
          Dates, time zones, pay, percentages, text and code: quick answers you can trust, worked out right in your browser so what you type stays with you.
        </p>
        <div className="mx-auto mt-8 max-w-xl text-left">
          <ToolSearch items={searchItems} large />
        </div>
        <ul className="mx-auto mt-5 flex max-w-2xl flex-wrap justify-center gap-2" aria-label="Popular tools">
          {POPULAR.map((slug) => {
            const t = toolBySlug.get(slug)!;
            return (
              <li key={slug}>
                <Link href={toolPath(t)} className="inline-block rounded-full border bg-card px-3 py-1 text-sm text-muted-foreground shadow-xs transition hover:border-brand/40 hover:text-brand">
                  {t.name}
                </Link>
              </li>
            );
          })}
        </ul>
        <TrustBadges className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground" />
      </section>

      <Link
        href={toolPath(calc)}
        className="group mt-4 flex flex-col gap-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#172B4D] to-[#1e3a6e] p-6 text-white shadow-xl shadow-blue-950/10 transition hover:shadow-2xl sm:flex-row sm:items-center sm:p-8"
      >
        <div className="flex-1">
          <p className="text-sm font-medium text-blue-200">New</p>
          <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">{calc.name}</h2>
          <p className="mt-2 max-w-lg text-blue-100">Everyday sums and scientific functions in one place: trig, powers, roots, logs, percentages and a running history.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-primary transition group-hover:gap-2.5">
            Open calculator <ArrowRight aria-hidden className="size-4" />
          </span>
        </div>
        <div aria-hidden className="grid w-full max-w-56 shrink-0 grid-cols-4 gap-1.5 self-center rounded-xl bg-white/10 p-3 font-mono text-sm sm:w-56">
          <div className="col-span-4 mb-1 rounded-md bg-black/20 px-2 py-2 text-right text-lg">= 42</div>
          {["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"].map((k) => (
            <span key={k} className={`rounded-md py-1.5 text-center ${k === "=" ? "bg-brand" : "bg-white/10"}`}>
              {k}
            </span>
          ))}
        </div>
      </Link>

      <section aria-labelledby="browse" className="mt-14">
        <h2 id="browse" className="text-2xl font-semibold tracking-tight text-primary">
          Browse by category
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c) => (
            <CategoryTile key={c.slug} slug={c.slug} />
          ))}
        </div>
      </section>

      <dl className="card-premium mt-10 grid grid-cols-2 divide-slate-200/80 rounded-2xl sm:grid-cols-4 sm:divide-x">
        {[
          [String(tools.length), "free tools"],
          ["0", "sign-ups needed"],
          ["100%", "runs in your browser"],
          ["0", "inputs uploaded"],
        ].map(([n, label]) => (
          <div key={label} className="px-5 py-5 text-center">
            <dt className="sr-only">{label}</dt>
            <dd>
              <span className="block bg-gradient-to-r from-brand to-indigo-500 bg-clip-text text-3xl font-semibold tracking-tight text-transparent">{n}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{label}</span>
            </dd>
          </div>
        ))}
      </dl>

      <AdSlot placement="home-mid" />

      <div className="mt-16 space-y-14">
        {categories.map((c) => {
          const list = toolsIn(c.slug);
          return (
            <section key={c.slug} aria-labelledby={`cat-${c.slug}`}>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div className="flex items-center gap-3">
                  <IconTile category={c.slug} size="md" />
                  <div>
                    <h2 id={`cat-${c.slug}`} className="text-xl font-semibold text-primary">
                      {c.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">{c.blurb}</p>
                  </div>
                </div>
                <Link href={`/${c.slug}/`} className="hidden shrink-0 items-center gap-1 text-sm font-medium text-brand hover:underline sm:inline-flex">
                  View all {list.length} <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

