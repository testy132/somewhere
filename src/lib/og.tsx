import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

/** The 1200×630 card shown when a page is shared on social media or chat apps. */
export function ogImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #172B4D 0%, #1e3a6e 60%, #2563EB 140%)", color: "white", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "white", color: "#172B4D", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>K</div>
          {SITE.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 28, color: "#93c5fd", textTransform: "uppercase", letterSpacing: 2 }}>{eyebrow}</div>
          <div style={{ fontSize: title.length > 28 ? 64 : 76, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
          <div style={{ fontSize: 30, color: "#dbeafe", maxWidth: 950 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", gap: 28, fontSize: 24, color: "#bfdbfe" }}>
          <span>Free</span>
          <span>·</span>
          <span>No sign-up</span>
          <span>·</span>
          <span>Runs in your browser</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
