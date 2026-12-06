import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";
import { tools } from "@/lib/tools/registry";

export const metadata: Metadata = {
  title: "About",
  description: `${SITE.name} builds free, fast and private tools for everyday work: dates, time zones, pay, percentages, text and code.`,
  alternates: { canonical: "/about/" },
};

export default function About() {
  return (
    <ProsePage title={`About ${SITE.name}`} path="/about/" intro={SITE.tagline}>
      <section>
        <h2>What we make</h2>
        <p>
          {SITE.name} is a collection of {tools.length} free tools for the small calculations that fill a working day: how many working days are left, what time a
          meeting is in Sydney, what a salary works out to per hour, or why a JSON file will not parse.
        </p>
      </section>
      <section>
        <h2>How we build them</h2>
        <p>
          Every tool is tested before it is published. The maths behind each one has automated tests, including the awkward cases: leap years, daylight saving
          changes, emoji in text and very large numbers. Each page explains how its answer is worked out, so you can check it yourself.
        </p>
        <p>
          The tools run in your browser. What you type is never uploaded, which keeps them fast and means your data stays yours. There are no accounts to create.
        </p>
      </section>
      <section>
        <h2>How we keep it free</h2>
        <p>
          {SITE.name} may show clearly labelled advertising, placed away from the tools so it never gets in the way of your work. See our <Link href="/privacy/" className="text-brand underline">privacy policy</Link> for details.
        </p>
      </section>
      <section>
        <h2>Get in touch</h2>
        <p>
          Found a bug or want a tool we do not have yet? <Link href="/contact/" className="text-brand underline">Contact us</Link>.
        </p>
      </section>
    </ProsePage>
  );
}
