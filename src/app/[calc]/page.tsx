import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lightbulb, Lock, Plus } from "lucide-react";
import { AdSlot } from "@/components/ads";
import { FinanceCalculator } from "@/components/finance-calculator";
import { breadcrumbLd, JsonLd, PageHero, SectionTitle, TrustBadges } from "@/components/site";
import { SponsoredCard } from "@/components/smartlink";
import { calcBySlug, calcPath, CALCS } from "@/lib/calculators";
import { SITE } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => CALCS.map((c) => ({ calc: c.slug }));

export async function generateMetadata({ params }: PageProps<"/[calc]">): Promise<Metadata> {
  const c = calcBySlug.get((await params).calc);
  if (!c) return {};
  return {
    title: { absolute: c.title },
    description: c.description,
    alternates: { canonical: calcPath(c) },
    openGraph: { title: c.title, description: c.description, url: calcPath(c), siteName: SITE.name, type: "website" },
  };
}

export default async function CalcPage({ params }: PageProps<"/[calc]">) {
  const c = calcBySlug.get((await params).calc);
  if (!c) notFound();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: c.name, path: calcPath(c) },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: c.name,
          url: `${SITE.url}${calcPath(c)}`,
          description: c.description,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: c.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />

      <PageHero crumbs={crumbs} eyebrow="Finance calculator" title={c.name} intro={c.intro}>
        <TrustBadges className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" />
      </PageHero>

      <FinanceCalculator id={c.id} />
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock aria-hidden className="size-3.5" /> Nothing you enter is sent to {SITE.name} or stored.
      </p>

      <AdSlot placement="tool-after" />

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-14">
          <section aria-labelledby="how">
            <SectionTitle id="how">How it works</SectionTitle>
            <div className="card-premium flex gap-4 rounded-2xl p-6 sm:p-7">
              <span aria-hidden className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground sm:flex">
                <Lightbulb className="size-5" />
              </span>
              <p className="leading-relaxed">{c.how}</p>
            </div>
          </section>
          <section aria-labelledby="faq">
            <SectionTitle id="faq">Frequently asked questions</SectionTitle>
            <div className="space-y-3">
              {c.faqs.map(([q, a]) => (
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
        </div>
        <aside aria-labelledby="more" className="space-y-6">
          <div className="card-premium rounded-2xl p-5">
            <h2 id="more" className="mb-3 text-sm font-semibold tracking-widest text-muted-foreground uppercase">
              More calculators
            </h2>
            <ul className="space-y-1">
              {CALCS.filter((o) => o.id !== c.id).map((o) => (
                <li key={o.id}>
                  <Link href={calcPath(o)} className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm font-medium hover:bg-muted hover:text-brand">
                    <span aria-hidden className={`flex size-8 items-center justify-center rounded-lg bg-gradient-to-br text-white ${o.tile}`}>
                      <o.icon className="size-4" />
                    </span>
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <SponsoredCard />
          <AdSlot placement="tool-sidebar" className="my-0 lg:sticky lg:top-24" />
        </aside>
      </div>
    </>
  );
}
