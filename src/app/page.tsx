import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { AdSlot } from "@/components/ads";
import { JsonLd, SectionTitle, TrustBadges } from "@/components/site";
import { SponsoredCard } from "@/components/smartlink";
import { calcPath, CALCS } from "@/lib/calculators";
import { SITE } from "@/lib/site";

const TITLE = "Finance Calculators: EMI, SIP, FD, RD, SWP, CAGR & GST";
const DESCRIPTION = "Free finance calculators: loan EMI, SIP, lump sum and FD, RD, SWP, goal planning, CAGR, inflation, simple interest and GST/VAT, in your currency.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/" },
};

const FAQS = [
  ["Are these calculators free?", "Yes. Every calculator is free to use, with no sign-up and no limits."],
  ["Is my data saved or sent anywhere?", "No. Every number is worked out in your browser and is never sent to a server or stored."],
  ["Can I use a different currency?", "Yes. The currency is picked from your location, and you can change it at the top of the page. Your choice is remembered in this browser."],
  ["How accurate are the results?", "The maths uses the standard formulas and is tested. Investment results assume a steady return, so treat them as estimates, not promises."],
] as const;

export default function Home() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: `${SITE.url}/`, description: DESCRIPTION }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Finance calculators",
          itemListElement: CALCS.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `${SITE.url}${calcPath(c)}` })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />

      <section className="hero-backdrop relative left-1/2 -mt-8 mb-10 w-screen -translate-x-1/2 px-4 pt-12 pb-10 text-center sm:px-6 sm:pt-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-card/80 px-3 py-1 text-xs font-medium text-brand shadow-xs">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden />
          {CALCS.length} free calculators · in your currency
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-primary sm:text-6xl">
          <span className="bg-gradient-to-r from-brand to-indigo-500 bg-clip-text text-transparent">Finance</span> calculators
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">Loan EMI, SIP, FD, RD, SWP, goal planning, CAGR, inflation, simple interest and GST or VAT, with clear breakdowns.</p>
        <TrustBadges className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground" />
      </section>

      <section aria-labelledby="all">
        <h2 id="all" className="sr-only">
          All calculators
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CALCS.map((c) => (
            <li key={c.id} className="flex">
              <Link
                href={calcPath(c)}
                className="card-premium card-hover group flex w-full flex-col rounded-2xl p-5 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <span aria-hidden className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-indigo-500 text-white shadow-sm">
                  <c.icon className="size-5" />
                </span>
                <span className="mt-4 font-semibold text-primary group-hover:text-brand">{c.name}</span>
                <span className="mt-1 flex-1 text-sm leading-snug text-muted-foreground">{c.intro}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">
                  Open <ArrowRight aria-hidden className="size-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <AdSlot placement="tool-after" />

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="faq" className="min-w-0">
          <SectionTitle id="faq">Frequently asked questions</SectionTitle>
          <div className="space-y-3">
            {FAQS.map(([q, a]) => (
              <details key={q} className="card-premium group rounded-2xl px-5 py-4 open:pb-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-primary marker:hidden">
                  {q}
                  <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition group-open:rotate-45">
                    <Plus className="size-4" />
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>
        <aside className="space-y-6">
          <SponsoredCard />
          <AdSlot placement="tool-sidebar" className="my-0 lg:sticky lg:top-24" />
        </aside>
      </div>
    </>
  );
}
