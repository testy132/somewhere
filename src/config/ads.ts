/**
 * Ad setup: the one file to edit when the ad codes arrive.
 *
 * Ads are on unless NEXT_PUBLIC_ADS_ENABLED=false is set at build time. A unit shows
 * only when its codes are filled in below; empty values simply hide that slot.
 */
export const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";

// ---- Google AdSense: from AdSense → Ads → By ad unit ----
export const ADSENSE = {
  client: "", // "ca-pub-1234567890123456"
  slots: {
    banner: "", // display ad unit id, e.g. "1234567890"
    rectangle: "",
    native: "", // in-feed / multiplex unit id
  },
};

// ---- Adsterra: from Adsterra → Websites → Get code ----
// A banner's code contains   atOptions = { 'key' : 'KEY', ... }   and   <script src="SRC">.
// Copy KEY and SRC (keep the leading // of SRC). Sizes are fixed by Adsterra per code.
export const ADSTERRA = {
  banner728x90: { key: "", src: "" }, // desktop/tablet leaderboard
  banner320x50: { key: "", src: "" }, // phone banner
  banner300x250: { key: "", src: "" }, // medium rectangle
  // A Native Banner's code is   <script ... src="SRC"></script>  <div id="CONTAINER_ID"></div>
  native: { src: "https://bauval.org/21/1223e22d5088cca83218a6b3608ee4a6", containerId: "container-1223e22d5088cca83218a6b3608ee4a6" },
  // Site-wide units: one <script src="SRC"> each, loaded on every page.
  popunder: "https://abscloud.org/1/494158e85edbb6696ee98a93094190bd",
  socialBar: "https://bauval.org/14/810cff85a18af0d2c08bdbef0645d771",
};

// Extra lines for /ads.txt (Adsterra shows these in its dashboard). The AdSense line is added automatically.
export const ADS_TXT_EXTRA: string[] = [];

// ---- Where each network shows ----
// Slots sit below the tool, never next to inputs or buttons, so nobody clicks an ad by accident.
export type Format = "banner" | "rectangle" | "native";
export type Network = "adsense" | "adsterra";

export type Placement = "tool-after" | "tool-sidebar" | "tool-bottom" | "home-mid" | "category-bottom" | "page-bottom";

export const PLACEMENTS: Record<Placement, { network: Network; format: Format }> = {
  "tool-after": { network: "adsterra", format: "banner" }, // under the tool, after the privacy note
  "tool-sidebar": { network: "adsterra", format: "rectangle" }, // under "Related tools"
  // The native code fills one container id, so it can show once per page: page-bottom has it.
  "tool-bottom": { network: "adsterra", format: "banner" }, // after the how-to and FAQ
  "home-mid": { network: "adsterra", format: "banner" }, // between homepage sections
  "category-bottom": { network: "adsterra", format: "banner" }, // under a category's tool list
  "page-bottom": { network: "adsterra", format: "native" }, // end of every page, above the footer
};

/** True when a network has the codes this format needs. */
export function hasCodes(network: Network, format: Format) {
  if (network === "adsense") return !!ADSENSE.client && !!ADSENSE.slots[format];
  if (format === "native") return !!ADSTERRA.native.src && !!ADSTERRA.native.containerId;
  if (format === "rectangle") return !!ADSTERRA.banner300x250.key;
  return !!ADSTERRA.banner728x90.key || !!ADSTERRA.banner320x50.key;
}

export const usesAdsense = ADS_ENABLED && Object.values(PLACEMENTS).some((p) => p.network === "adsense" && hasCodes("adsense", p.format));

// ---- Adsterra Smartlink: Adsterra → Websites → Smartlink ----
// Live without NEXT_PUBLIC_ADS_ENABLED: a smartlink needs no site approval. Use the two switches below.
export const SMARTLINK = {
  url: "https://asiafilm.org/4/fb9fd2cff9891c8a338078b8ca53fac4",
  // A card marked "Sponsored" on tool pages that people choose to click.
  sponsoredCard: true,
  // The first click on each link, each tool and each page's other spots also opens the link in
  // a new tab; the click still does its job in this tab. That link or tool then works freely
  // until resetMinutes pass, then asks again. The cookie banner is left out.
  // Risk: Chrome's abusive-experience filter and AdSense policy can treat this as forced clicks.
  // Set to false before adding AdSense codes or if Chrome warns in Search Console.
  clickGate: true,
  resetMinutes: 30,
};
