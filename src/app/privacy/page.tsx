import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.name} handles your data: tool inputs never leave your browser; analytics and advertising cookies are explained here.`,
  alternates: { canonical: "/privacy/" },
};

const ext = "text-brand underline";

export default function Privacy() {
  return (
    <ProsePage title="Privacy policy" path="/privacy/" intro="Short version: what you type into a tool never leaves your device.">
      <section>
        <h2>What you type stays on your device</h2>
        <p>
          Every {SITE.name} tool runs in your browser. Dates, amounts, text, JSON and anything else you enter are processed on your own device. They are never sent to
          our servers, stored by us, shared with advertisers or included in analytics. There are no accounts.
        </p>
        <p>
          Money results use a currency chosen from your time zone and browser language, worked out on your device. If you pick a different currency, that choice is
          saved in your browser&apos;s local storage so it sticks between visits. It is never sent to us.
        </p>
      </section>
      <section>
        <h2>Analytics</h2>
        <p>
          We use Google Analytics 4 to count visits and see which tools are used. We record the page and simple actions such as “copied a result”, never the values in
          a tool. Analytics cookies are set only if you accept them; if you decline, Google may receive cookieless, aggregated signals under Consent Mode.
        </p>
      </section>
      <section>
        <h2>Advertising</h2>
        <p>
          To keep the tools free, {SITE.name} may show ads from third-party networks, including Google AdSense and Adsterra. Ads are clearly labelled and placed apart
          from the tools.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to this and other sites. You can opt out of
            personalised advertising in{" "}
            <a href="https://adssettings.google.com" className={ext} rel="noopener noreferrer" target="_blank">
              Google Ads Settings
            </a>
            , or opt out of some third-party vendors&apos; use of cookies at{" "}
            <a href="https://www.aboutads.info/choices/" className={ext} rel="noopener noreferrer" target="_blank">
              aboutads.info
            </a>
            .
          </li>
          <li>
            Adsterra may use cookies and similar technologies to show and measure ads. See{" "}
            <a href="https://adsterra.com/privacy-policy/" className={ext} rel="noopener noreferrer" target="_blank">
              Adsterra&apos;s privacy policy
            </a>
            .
          </li>
          <li>Ad networks never receive what you type into a tool.</li>
        </ul>
        <p>
          Visitors in the UK, EEA and Switzerland are asked for consent before personalised ads are shown, where the law requires it. You can block or delete cookies
          in your browser settings at any time.
        </p>
      </section>
      <section>
        <h2>Hosting</h2>
        <p>Our hosting provider receives standard request information, such as IP address and browser type, to deliver pages and protect against abuse.</p>
      </section>
      <section>
        <h2>Children</h2>
        <p>{SITE.name} is a general-audience site and does not knowingly collect personal information from children.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions about this policy? <Link href="/contact/" className={ext}>Contact us</Link>.
        </p>
      </section>
    </ProsePage>
  );
}
