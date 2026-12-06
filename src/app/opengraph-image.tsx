import { ogImage, OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";
import { tools } from "@/lib/tools/registry";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = `${SITE.name}: ${SITE.tagline}`;

export default function Image() {
  return ogImage({ eyebrow: `${tools.length} free tools`, title: SITE.tagline, subtitle: "Dates, time zones, pay, percentages, text and code. Private by design." });
}
