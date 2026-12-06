import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck, Zap } from "lucide-react";
import { CurrencyPicker } from "@/components/currency-picker";
import { IconTile } from "@/components/icons";
import { ToolSearch, type SearchItem } from "@/components/search";
import type { ReactNode } from "react";
import { categories, categoryBySlug, toolPath, tools, toolsIn, type CategorySlug, type Tool } from "@/lib/tools/registry";
import { SITE } from "@/lib/site";

export const searchItems: SearchItem[] = tools.map((t) => ({ name: t.name, path: toolPath(t), category: categoryBySlug.get(t.category)!.name, intro: t.intro }));

export function Logo() {
  return (
    <Link href="/" aria-label={`${SITE.name} home`} className="flex items-center gap-2 rounded-md font-semibold tracking-tight text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect width="32" height="32" rx="8" fill="#172B4D" />
        <path d="M10 8v16M10 16l8-8M13.5 12.5 21 24" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="23" cy="9" r="2.5" fill="#2563EB" />
      </svg>
      <span className="hidden text-lg min-[400px]:inline">{SITE.name}</span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-card/85 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded focus:bg-card focus:px-3 focus:py-2 focus:shadow">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Logo />
        <nav aria-label="Categories" className="hidden flex-1 lg:block">
          <ul className="flex gap-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}/`} className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2 lg:w-80 lg:flex-none">
          <div className="w-full min-w-0 max-w-64">
            <ToolSearch items={searchItems} />
          </div>
          <CurrencyPicker />
        </div>
      </div>
      <nav aria-label="Categories" className="border-t lg:hidden">
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
          {categories.map((c) => (
            <li key={c.slug} className="shrink-0">
              <Link href={`/${c.slug}/`} className="rounded-md px-2.5 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 bg-primary text-blue-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-white">
            <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
              <rect width="32" height="32" rx="8" fill="#fff" />
              <path d="M10 8v16M10 16l8-8M13.5 12.5 21 24" stroke="#172B4D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx="23" cy="9" r="2.5" fill="#2563EB" />
            </svg>
            {SITE.name}
          </Link>
          <p className="max-w-xs text-sm">{SITE.tagline}. Free, no sign-up, and your inputs never leave your browser.</p>
        </div>
        {[categories.slice(0, 3), categories.slice(3)].map((group, i) => (
          <ul key={i} className="space-y-2.5 text-sm">
            {group.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}/`} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        ))}
        <ul className="space-y-2.5 text-sm">
          {[
            ["/tools/", "All tools"],
            ["/about/", "About"],
            ["/contact/", "Contact"],
            ["/privacy/", "Privacy"],
            ["/terms/", "Terms"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="hover:text-white">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-white/10 px-4 py-5 text-center text-xs text-blue-200">
        © {new Date().getFullYear()} {SITE.name}. Results are estimates for general information, not financial, legal or tax advice.
      </p>
    </footer>
  );
}

/** The three promises, shown in the hero and on tool pages. */
export function TrustBadges({ className }: { className?: string }) {
  return (
    <ul className={className}>
      {[
        [Zap, "Instant results"],
        [Lock, "Private: runs in your browser"],
        [ShieldCheck, "Free, no sign-up"],
      ].map(([Icon, text]) => {
        const I = Icon as typeof Zap;
        return (
          <li key={text as string} className="inline-flex items-center gap-1.5">
            <I aria-hidden className="size-4 text-brand" />
            {text as string}
          </li>
        );
      })}
    </ul>
  );
}

export function ToolCard({ tool, compact }: { tool: Tool; compact?: boolean }) {
  return (
    <Link
      href={toolPath(tool)}
      className="card-premium card-hover group flex items-start gap-3.5 rounded-2xl p-4 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none sm:p-5"
    >
      <IconTile category={tool.category} tool={tool.slug} size={compact ? "sm" : "md"} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 font-medium text-foreground group-hover:text-brand">
          {tool.name}
          <ArrowRight aria-hidden className="size-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
        </span>
        {!compact && <span className="mt-1 block text-sm leading-snug text-muted-foreground">{tool.intro}</span>}
      </span>
    </Link>
  );
}

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-foreground">
                {c.name}
              </span>
            ) : (
              <Link href={c.path} className="hover:text-foreground">
                {c.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Structured data; `<` is escaped so text can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const breadcrumbLd = (items: Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE.url}${c.path}` })),
});

/**
 * Full-width header band for inner pages: breadcrumbs, icon, title and intro on
 * the same glow-and-dots backdrop as the homepage.
 */
export function PageHero({
  crumbs,
  title,
  intro,
  eyebrow,
  category,
  tool,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  intro?: string;
  eyebrow?: string;
  category?: CategorySlug;
  tool?: string;
  children?: ReactNode;
}) {
  return (
    <section className="hero-backdrop relative left-1/2 -mt-8 mb-8 w-screen -translate-x-1/2 border-b border-border/60 sm:mb-10">
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-9 sm:px-6 sm:pb-12">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 flex items-start gap-4 sm:items-center sm:gap-5">
          {category && <IconTile category={category} tool={tool} size="lg" />}
          <div className="min-w-0">
            {eyebrow && <p className="text-xs font-semibold tracking-widest text-brand uppercase">{eyebrow}</p>}
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-primary sm:text-5xl">{title}</h1>
            {intro && <p className="mt-2 max-w-2xl text-base text-muted-foreground sm:text-lg">{intro}</p>}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Large category tile used on the homepage and at the foot of category pages. */
export function CategoryTile({ slug }: { slug: CategorySlug }) {
  const c = categoryBySlug.get(slug)!;
  return (
    <Link href={`/${c.slug}/`} className="card-premium card-hover group flex flex-col rounded-2xl p-5 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none">
      <IconTile category={c.slug} size="md" />
      <span className="mt-4 font-semibold text-primary group-hover:text-brand">{c.name}</span>
      <span className="mt-1 flex-1 text-sm leading-snug text-muted-foreground">{c.blurb}</span>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand">
        {toolsIn(c.slug).length} tools <ArrowRight aria-hidden className="size-3.5 transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

/** Section heading with a short gradient rule, used for page sections below the hero. */
export function SectionTitle({ id, children, sub }: { id?: string; children: ReactNode; sub?: string }) {
  return (
    <div className="mb-5">
      <span aria-hidden className="mb-2 block h-1 w-10 rounded-full bg-gradient-to-r from-brand to-indigo-400" />
      <h2 id={id} className="text-2xl font-semibold tracking-tight text-primary">
        {children}
      </h2>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}
