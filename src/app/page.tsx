import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { AdSlot } from "@/components/ads";
import { FinanceCalculator } from "@/components/finance-calculator";
import { JsonLd, SectionTitle, TrustBadges } from "@/components/site";
import { SponsoredCard } from "@/components/smartlink";
import { SITE } from "@/lib/site";

const TITLE = "Finance Calculator: Loan EMI, SIP & Lump Sum Returns";
const DESCRIPTION = "Free finance calculator for loan EMI, SIP and lump sum or fixed deposit returns, with a year-by-year breakdown in your own currency. Private: runs in your browser.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/" },
};

const HOW = [
  ["Loan EMI", "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the loan amount, r the monthly rate (yearly rate ÷ 12) and n the number of months. Early payments are mostly interest; later ones are mostly principal."],
  ["SIP", "Each monthly instalment grows at the monthly rate until the end of the period. The result is the future value of the instalments, assuming each one is invested at the end of its month and the return stays steady."],
  ["Lump sum", "A one-time amount grows as A = P × (1 + r ÷ k)^(k × t), where k is how many times a year interest compounds. Quarterly compounding matches most bank fixed deposits."],
] as const;

const FAQS = [
  ["What is an EMI?", "An equated monthly instalment is the fixed amount you pay each month to clear a loan, covering both interest and part of the principal."],
  ["How accurate are the SIP returns?", "They assume a steady yearly return. Real market returns go up and down, so treat the result as an estimate, not a promise."],
  ["Which compounding should I pick for a fixed deposit?", "Most banks compound fixed deposits quarterly. Check your bank's terms; the difference grows with the rate and the term."],
  ["Is my data saved or sent anywhere?", "No. Every number is worked out in your browser and is never sent to a server or stored."],
  ["Can I use a different currency?", "Yes. The currency is picked from your location, and you can change it at the top of the page. Your choice is remembered in this browser."],
] as const;

export default function Home() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: `${SITE.url}/`, description: DESCRIPTION }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Finance Calculator",
          url: `${SITE.url}/`,
          description: DESCRIPTION,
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
          mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />

      <section className="hero-backdrop relative left-1/2 -mt-8 mb-8 w-screen -translate-x-1/2 px-4 pt-12 pb-10 text-center sm:px-6 sm:pt-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-card/80 px-3 py-1 text-xs font-medium text-brand shadow-xs">
          <span className="size-1.5 rounded-full bg-brand" aria-hidden />
          Free · no sign-up · in your currency
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-primary sm:text-6xl">
          <span className="bg-gradient-to-r from-brand to-indigo-500 bg-clip-text text-transparent">Finance</span> calculator
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">Work out a loan EMI, what a monthly SIP grows to, or the return on a lump sum or fixed deposit, with a year-by-year breakdown.</p>
        <TrustBadges className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground" />
      </section>

      <FinanceCalculator />
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock aria-hidden className="size-3.5" /> Nothing you enter is sent to {SITE.name} or stored.
      </p>

      <AdSlot placement="tool-after" />

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-14">
          <section aria-labelledby="how">
            <SectionTitle id="how">How the calculator works</SectionTitle>
            <div className="grid gap-4 md:grid-cols-3">
              {HOW.map(([t, body]) => (
                <div key={t} className="card-premium rounded-2xl p-5">
                  <h3 className="font-semibold text-primary">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </section>
          <section aria-labelledby="faq">
            <SectionTitle id="faq">Frequently asked questions</SectionTitle>
            <div className="space-y-3">
              {FAQS.map(([q, a]) => (
                <details key={q} className="card-premium group rounded-2xl px-5 py-4 open:pb-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-primary marker:hidden">
                    {q}
                    <span aria-hidden className="text-xl leading-none text-brand transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <aside className="space-y-6">
          <SponsoredCard />
          <AdSlot placement="tool-sidebar" className="my-0 lg:sticky lg:top-24" />
        </aside>
      </div>
    </>
  );
}
