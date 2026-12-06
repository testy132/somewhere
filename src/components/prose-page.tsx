import type { ReactNode } from "react";
import { breadcrumbLd, JsonLd, PageHero } from "@/components/site";

/** Layout for text pages such as About, Contact, Terms and Privacy. */
export function ProsePage({ title, path, intro, children }: { title: string; path: string; intro?: string; children: ReactNode }) {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: title, path },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero crumbs={crumbs} title={title} intro={intro} />
      <article className="card-premium mx-auto max-w-3xl space-y-8 rounded-2xl p-6 leading-relaxed sm:p-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-primary [&_section]:space-y-2.5">
        {children}
      </article>
    </>
  );
}
