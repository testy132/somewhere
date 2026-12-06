import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} – ${SITE.tagline}`,
    short_name: SITE.name,
    description: "Free, private finance calculators: loan EMI, SIP, FD, RD, SWP, CAGR, inflation and GST.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F8FA",
    theme_color: "#172B4D",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
