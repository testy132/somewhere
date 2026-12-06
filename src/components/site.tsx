import Link from "next/link";
import { Lock, ShieldCheck, Zap } from "lucide-react";
import { CurrencyPicker } from "@/components/currency-picker";
import type { ReactNode } from "react";
import { calcPath, CALCS } from "@/lib/calculators";
import { SITE } from "@/lib/site";

const LEGAL = [
  ["/about/", "About"],
  ["/contact/", "Contact"],
  ["/privacy/", "Privacy"],
  ["/terms/", "Terms"],
] as const;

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
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Logo />
        <span className="hidden text-sm text-muted-foreground sm:inline">{SITE.tagline}</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">Currency</span>
          <CurrencyPicker />
        </div>
      </div>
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
          <p className="max-w-xs text-sm">{SITE.tagline}. Free, no sign-up, and your numbers never leave your browser.</p>
        </div>
        {[CALCS.slice(0, 5), CALCS.slice(5)].map((group, i) => (
          <ul key={i} className="space-y-2.5 text-sm">
            {group.map((c) => (
              <li key={c.id}>
                <Link href={calcPath(c)} className="hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        ))}
        <ul className="space-y-2.5 text-sm">
          {LEGAL.map(([href, label]) => (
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
  children,
}: {
  crumbs: Crumb[];
  title: string;
  intro?: string;
  eyebrow?: string;
  children?: ReactNode;
}) {
  return (
    <section className="hero-backdrop relative left-1/2 -mt-8 mb-8 w-screen -translate-x-1/2 border-b border-border/60 sm:mb-10">
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-9 sm:px-6 sm:pb-12">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6">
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
