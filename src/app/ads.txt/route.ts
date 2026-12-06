import { ADSENSE, ADS_TXT_EXTRA } from "@/config/ads";

export const dynamic = "force-static";

/** /ads.txt declares which ad networks may sell space on this site; networks check it before paying. */
export function GET() {
  const lines = [...(ADSENSE.client ? [`google.com, ${ADSENSE.client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0`] : []), ...ADS_TXT_EXTRA];
  return new Response(lines.length ? `${lines.join("\n")}\n` : "# No ad networks configured yet.\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
