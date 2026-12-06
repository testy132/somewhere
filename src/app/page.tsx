import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { AdSlot } from "@/components/ads";
import { FinanceCalculator } from "@/components/finance-calculator";
import { JsonLd, SectionTitle, TrustBadges } from "@/components/site";
import { SponsoredCard } from "@/components/smartlink";
import { SITE } from "@/lib/site";

const TITLE = "Finance Calculator: EMI, SIP, FD, RD, SWP, CAGR & GST";
const DESCRIPTION = "Free finance calculator: loan EMI, SIP, lump sum and FD, RD, SWP, goal planning, CAGR, inflation, simple interest and GST/VAT, in your own currency.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/" },
};

const HOW = [
  ["Loan EMI", "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), with r the monthly rate and n the number of months. Early payments are mostly interest."],
  ["SIP", "Each monthly instalment grows at the monthly rate until the end, assuming it is invested at the end of its month and returns stay steady."],
  ["Lump sum / FD", "A = P × (1 + r ÷ k)^(k × t), where k is how often interest compounds each year. Most bank fixed deposits compound quarterly."],
  ["RD", "Each monthly deposit, made at the start of the month, earns interest compounded quarterly for the months it stays in."],
  ["SWP", "The balance grows each month, then the withdrawal comes out. If withdrawals beat the growth, you see when the money runs out."],
  ["Goal", "The monthly SIP that grows to your target: target × r ÷ ((1 + r)ⁿ − 1), with r the monthly return."],
  ["CAGR", "CAGR = (end ÷ start)^(1 ÷ years) − 1: the one steady yearly rate that turns the start value into the end value."],
  ["Inflation", "Future cost = today's cost × (1 + inflation)^years. Dividing instead shows what today's money will really be worth."],
  ["Simple interest", "Interest = P × r × t. Interest is paid on the principal only, never on earlier interest."],
  ["GST / VAT", "Adding tax: price × (1 + rate). Taking it out of an inclusive price: price ÷ (1 + rate)."],
] as const;

const FAQS = [
  ["What is an EMI?", "An equated monthly instalment is the fixed amount you pay each month to clear a loan, covering both interest and part of the principal."],
  ["How accurate are SIP and SWP results?", "They assume a steady yearly return. Real market returns go up and down, so treat the result as an estimate, not a promise."],
  ["What is the difference between an FD and an RD?", "A fixed deposit is one lump sum; use the Lump sum tab with quarterly compounding. A recurring deposit is a fixed amount every month; use the RD tab."],
  ["What does CAGR tell me?", "The single steady yearly growth rate that would take an investment from its start value to its end value. It smooths out the ups and downs in between."],
  ["Does the GST tab work for VAT and sales tax?", "Yes. Enter your tax rate, then choose whether the price you have is before tax or already includes it."],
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
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">Ten calculators in one: loan EMI, SIP, lump sum and FD, RD, SWP, goal planning, CAGR, inflation, simple interest and GST or VAT.</p>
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
            <div className="grid gap-4 sm:grid-cols-2">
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
