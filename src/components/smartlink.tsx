"use client";

import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { ADS_ENABLED, SMARTLINK } from "@/config/ads";

const KEY = "kittara-smartlink-opened";

/**
 * Opens the smartlink in a new tab on the first button click inside `children`,
 * once per browser session. The click itself still reaches the tool.
 */
export function SmartlinkGate({ children }: { children: ReactNode }) {
  if (!ADS_ENABLED || !SMARTLINK.clickGate || !SMARTLINK.url) return children;
  const onClickCapture = (e: React.MouseEvent) => {
    if (!(e.target as Element).closest("button")) return;
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch {
      return; // storage blocked: never open on every click
    }
    // Fixed URL only: nothing the user typed goes to the ad network.
    window.open(SMARTLINK.url, "_blank", "noopener,noreferrer");
  };
  return <div onClickCapture={onClickCapture}>{children}</div>;
}

/** A clearly labelled sponsored link, away from tool controls. */
export function SponsoredCard({ className }: { className?: string }) {
  if (!ADS_ENABLED || !SMARTLINK.sponsoredCard || !SMARTLINK.url) return null;
  return (
    <aside aria-label="Sponsored" className={className}>
      <a
        href={SMARTLINK.url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="card-premium card-hover group flex items-center justify-between gap-3 rounded-2xl p-5 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
      >
        <span>
          <span className="block text-[11px] font-medium tracking-widest text-muted-foreground uppercase">Sponsored</span>
          <span className="mt-1 block font-medium text-primary group-hover:text-brand">Today&apos;s featured offer</span>
        </span>
        <ExternalLink aria-hidden className="size-4 shrink-0 text-brand" />
      </a>
    </aside>
  );
}
