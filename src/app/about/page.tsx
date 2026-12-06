import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${SITE.name} is a free, private finance calculator for loan EMI, SIP and lump sum returns.`,
  alternates: { canonical: "/about/" },
};

export default function About() {
  return (
    <ProsePage title={`About ${SITE.name}`} path="/about/" intro={SITE.tagline}>
      <section>
        <h2>What we make</h2>
        <p>
          {SITE.name} is a free finance calculator for the money questions that come up most: what a loan will cost each month, what a monthly SIP can grow to,
          and what a lump sum or fixed deposit will be worth.
        </p>
      </section>
      <section>
        <h2>How we build them</h2>
        <p>
          The maths has automated tests, checked against the standard EMI and compound-interest formulas, including zero rates and very large amounts. The page
          explains how each answer is worked out, so you can check it yourself.
        </p>
        <p>
          The calculator runs in your browser. What you type is never uploaded, which keeps them fast and means your data stays yours. There are no accounts to create.
        </p>
      </section>
      <section>
        <h2>How we keep it free</h2>
        <p>
          {SITE.name} may show clearly labelled advertising, placed so it never gets in the way of your work. See our <Link href="/privacy/" className="text-brand underline">privacy policy</Link> for details.
        </p>
      </section>
      <section>
        <h2>Get in touch</h2>
        <p>
          Found a wrong result or want another calculator? <Link href="/contact/" className="text-brand underline">Contact us</Link>.
        </p>
      </section>
    </ProsePage>
  );
}
