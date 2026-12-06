import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `The terms for using ${SITE.name}'s free online tools.`,
  alternates: { canonical: "/terms/" },
};

export default function Terms() {
  return (
    <ProsePage title="Terms of use" path="/terms/">
      <section>
        <h2>Using the tools</h2>
        <p>
          {SITE.name} tools are free to use for personal and business purposes. You may not try to disrupt the site, scrape it at a rate that affects other visitors, or
          present its pages as your own.
        </p>
      </section>
      <section>
        <h2>Results are estimates</h2>
        <p>
          We test every tool carefully, but results are provided as general information, without warranty. They are not financial, tax, legal, payroll or medical
          advice. Check important figures, such as loan payments, pay or deadlines, with a qualified professional or the official source before you rely on them.
        </p>
      </section>
      <section>
        <h2>Liability</h2>
        <p>To the extent the law allows, {SITE.name} is not liable for losses arising from the use of, or inability to use, the tools or their results.</p>
      </section>
      <section>
        <h2>Advertising and links</h2>
        <p>Pages may contain advertising and links to other websites. We are not responsible for the content or practices of advertisers or other sites.</p>
      </section>
      <section>
        <h2>Privacy and changes</h2>
        <p>
          How we handle data is described in our <Link href="/privacy/" className="text-brand underline">privacy policy</Link>. We may update these terms; the version on this page applies.
        </p>
      </section>
    </ProsePage>
  );
}
