import { ogImage, OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = `${SITE.name}: ${SITE.tagline}`;

export default function Image() {
  return ogImage({ eyebrow: "Free finance calculator", title: "Loan EMI, SIP and lump sum returns", subtitle: "Year-by-year breakdown in your own currency. Private by design." });
}
