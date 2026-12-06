import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads";
import { breadcrumbLd, CategoryTile, JsonLd, PageHero, SectionTitle, ToolCard, TrustBadges } from "@/components/site";
import { SITE } from "@/lib/site";
import { categories, categoryBySlug, toolPath, toolsIn, type CategorySlug } from "@/lib/tools/registry";

export const dynamicParams = false;
export const generateStaticParams = () => categories.map((c) => ({ category: c.slug }));

export async function generateMetadata({ params }: PageProps<"/[category]">): Promise<Metadata> {
  const c = categoryBySlug.get((await params).category as CategorySlug);
  if (!c) return {};
  const list = toolsIn(c.slug);
  return {
    title: `${c.name} Tools`,
    description: `${list.length} free ${c.name.toLowerCase()} tools: ${list.map((t) => t.name).join(", ")}. Private, no sign-up.`.slice(0, 160),
    alternates: { canonical: `/${c.slug}/` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/[category]">) {
  const c = categoryBySlug.get((await params).category as CategorySlug);
  if (!c) notFound();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: c.name, path: `/${c.slug}/` },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${c.name} tools`,
          itemListElement: toolsIn(c.slug).map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE.url}${toolPath(t)}` })),
        }}
      />
      <PageHero crumbs={crumbs} category={c.slug} eyebrow={`${toolsIn(c.slug).length} free tools`} title={`${c.name} tools`} intro={c.blurb}>
        <TrustBadges className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" />
      </PageHero>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {toolsIn(c.slug).map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      <AdSlot placement="category-bottom" />
      <nav aria-labelledby="more-cats" className="mt-16">
        <SectionTitle id="more-cats">More categories</SectionTitle>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories
            .filter((o) => o.slug !== c.slug)
            .map((o) => (
              <li key={o.slug} className="flex">
                <CategoryTile slug={o.slug} />
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
}
