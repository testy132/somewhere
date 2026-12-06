import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ProsePage } from "@/components/prose-page";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact the ${SITE.name} team about a bug, a tool request, a correction or advertising.`,
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  return (
    <ProsePage title="Contact us" path="/contact/" intro="We read every message.">
      <section>
        <h2>Email</h2>
        {SITE.email ? (
          <p>
            <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground hover:bg-primary/90">
              <Mail aria-hidden className="size-4" /> {SITE.email}
            </a>
          </p>
        ) : (
          <p className="text-muted-foreground">Our contact address is being set up. Please check back soon.</p>
        )}
      </section>
      <section>
        <h2>What to include</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>For a wrong result: the tool, what you entered and what you expected. Please leave out anything private.</li>
          <li>For a tool request: what you are trying to work out.</li>
          <li>For advertising or partnerships: your company and what you have in mind.</li>
        </ul>
      </section>
    </ProsePage>
  );
}
