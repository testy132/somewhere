import type { Metadata } from "next";
import { IconTile } from "@/components/icons";
import { breadcrumbLd, JsonLd, PageHero, ToolCard, TrustBadges } from "@/components/site";
import { SITE } from "@/lib/site";
import { categories, toolPath, tools, toolsIn } from "@/lib/tools/registry";

export const metadata: Metadata = {
  title: "All Tools",
  description: `Every free ${SITE.name} tool in one list: ${tools.length} calculators, converters and text and developer utilities. Private, no sign-up.`,
  alternates: { canonical: "/tools/" },
};

export default function AllTools() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "All tools", path: "/tools/" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${SITE.name} tools`,
          numberOfItems: tools.length,
          itemListElement: tools.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE.url}${toolPath(t)}` })),
        }}
      />
      <PageHero crumbs={crumbs} eyebrow="Directory" title={`All ${tools.length} tools`} intro="Free, private and ready to use. Nothing to install and nothing to sign up for.">
        <TrustBadges className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" />
      </PageHero>
      <div className="space-y-14">
        {categories.map((c) => (
          <section key={c.slug} aria-labelledby={`all-${c.slug}`}>
            <h2 id={`all-${c.slug}`} className="mb-5 flex items-center gap-3 text-2xl font-semibold tracking-tight text-primary">
              <IconTile category={c.slug} size="md" /> {c.name}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {toolsIn(c.slug).map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
