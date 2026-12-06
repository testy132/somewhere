import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads";
import { SmartlinkGate, SponsoredCard } from "@/components/smartlink";
import Link from "next/link";
import { ArrowRight, Lightbulb, Lock, Plus } from "lucide-react";
import { breadcrumbLd, JsonLd, PageHero, SectionTitle, ToolCard, TrustBadges } from "@/components/site";
import { toolComponents } from "@/components/tools";
import { SITE } from "@/lib/site";
import { categoryBySlug, toolBySlug, toolPath, tools } from "@/lib/tools/registry";

export const dynamicParams = false;
export const generateStaticParams = () => tools.map((t) => ({ category: t.category, tool: t.slug }));

async function load(params: PageProps<"/[category]/[tool]">["params"]) {
  const { category, tool } = await params;
  const t = toolBySlug.get(tool);
  return t && t.category === category ? t : null;
}

export async function generateMetadata({ params }: PageProps<"/[category]/[tool]">): Promise<Metadata> {
  const t = await load(params);
  if (!t) return {};
  return {
    title: { absolute: t.title },
    description: t.description,
    alternates: { canonical: toolPath(t) },
    openGraph: { title: t.title, description: t.description, url: toolPath(t), siteName: SITE.name, type: "website" },
  };
}

export default async function ToolPage({ params }: PageProps<"/[category]/[tool]">) {
  const t = await load(params);
  if (!t) notFound();
  const Tool = toolComponents[t.slug];
  if (!Tool) throw new Error(`No component registered for ${t.slug}`);
  const category = categoryBySlug.get(t.category)!;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: category.name, path: `/${category.slug}/` },
    { name: t.name, path: toolPath(t) },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: t.name,
          url: `${SITE.url}${toolPath(t)}`,
          description: t.description,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <PageHero crumbs={crumbs} category={t.category} tool={t.slug} eyebrow={category.name} title={t.name} intro={t.intro}>
        <TrustBadges className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" />
      </PageHero>

      <SmartlinkGate>
        <Tool />
      </SmartlinkGate>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock aria-hidden className="size-3.5" /> Nothing you enter is sent to {SITE.name} or stored.
      </p>

      <AdSlot placement="tool-after" />

      <section aria-labelledby="how-to" className="mt-14">
        <SectionTitle id="how-to">How to use the {t.name}</SectionTitle>
        <ol className="grid gap-4 sm:grid-cols-3">
          {t.howTo.map((step, i) => (
            <li key={step} className="card-premium relative rounded-2xl p-5">
              <span aria-hidden className="bg-gradient-to-br from-brand to-indigo-500 bg-clip-text text-4xl font-semibold text-transparent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-2 leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-14">
          <section aria-labelledby="how-it-works">
            <SectionTitle id="how-it-works">How it works</SectionTitle>
            <div className="card-premium flex gap-4 rounded-2xl p-6 sm:p-7">
              <span aria-hidden className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground sm:flex">
                <Lightbulb className="size-5" />
              </span>
              <p className="leading-relaxed">{t.about}</p>
            </div>
          </section>
          <section aria-labelledby="faq">
            <SectionTitle id="faq">Frequently asked questions</SectionTitle>
            <div className="space-y-3">
              {t.faqs.map((f) => (
                <details key={f.q} className="card-premium group rounded-2xl px-5 py-4 open:pb-5" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-primary marker:hidden">
                    {f.q}
                    <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition group-open:rotate-45">
                      <Plus className="size-4" />
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <aside aria-labelledby="related" className="space-y-6">
          <div className="card-premium rounded-2xl p-5">
            <h2 id="related" className="mb-4 text-sm font-semibold tracking-widest text-muted-foreground uppercase">
              Related tools
            </h2>
            <div className="space-y-3">
              {t.related.map((slug) => (
                <ToolCard key={slug} tool={toolBySlug.get(slug)!} compact />
              ))}
            </div>
            <Link href={`/${category.slug}/`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
              All {category.name.toLowerCase()} tools <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
          <SponsoredCard />
          <AdSlot placement="tool-sidebar" className="my-0 lg:sticky lg:top-24" />
        </aside>
      </div>

      <AdSlot placement="tool-bottom" />
    </>
  );
}
