"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { ADS_ENABLED, ADSENSE, ADSTERRA, hasCodes, PLACEMENTS, type Placement } from "@/config/ads";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * A labelled ad position. Renders nothing until ads are enabled and the
 * placement's network has codes in src/config/ads.ts.
 */
export function AdSlot({ placement, className }: { placement: Placement; className?: string }) {
  const { network, format } = PLACEMENTS[placement];
  if (!ADS_ENABLED || !hasCodes(network, format)) return null;
  return (
    <aside aria-label="Advertisement" className={cn("my-10 flex flex-col items-center", className)}>
      <p className="mb-2 text-[11px] font-medium tracking-widest text-muted-foreground uppercase">Advertisement</p>
      {network === "adsense" ? <AdsenseUnit slot={ADSENSE.slots[format]} /> : format === "native" ? <AdsterraNative /> : <AdsterraBanner format={format} />}
    </aside>
  );
}

function AdsenseUnit({ slot }: { slot: string }) {
  useEffect(() => {
    try {
      (window.adsbygoogle ||= []).push({});
    } catch {
      // AdSense not loaded yet or blocked: leave the slot empty
    }
  }, []);
  return <ins className="adsbygoogle block w-full" data-ad-client={ADSENSE.client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />;
}

const wide = () => window.matchMedia("(min-width: 768px)").matches;
const subscribeWidth = (cb: () => void) => {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Adsterra banners read a global `atOptions`, so two on one page would clash.
 * Each runs in its own frame. The sandbox stops an ad from redirecting the page
 * on its own (a known problem with some ad creatives); only a click can open the
 * advertiser's site. allow-same-origin is needed or the ad script will not run.
 */
function AdsterraBanner({ format }: { format: "banner" | "rectangle" }) {
  const isWide = useSyncExternalStore(subscribeWidth, wide, () => null);
  if (isWide === null) return <div className={format === "rectangle" ? "h-[250px]" : "h-[50px] md:h-[90px]"} />; // hold the space until we know the size
  const unit =
    format === "rectangle"
      ? { ...ADSTERRA.banner300x250, w: 300, h: 250 }
      : isWide && ADSTERRA.banner728x90.key
        ? { ...ADSTERRA.banner728x90, w: 728, h: 90 }
        : ADSTERRA.banner320x50.key
          ? { ...ADSTERRA.banner320x50, w: 320, h: 50 }
          : null;
  if (!unit) return null;
  const html = `<!doctype html><html><head><meta name="referrer" content="origin"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body><script>atOptions=${JSON.stringify({ key: unit.key, format: "iframe", height: unit.h, width: unit.w, params: {} })};</script><script src=${JSON.stringify(unit.src)}></script></body></html>`;
  return (
    <iframe
      title="Advertisement"
      srcDoc={html}
      width={unit.w}
      height={unit.h}
      loading="lazy"
      scrolling="no"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
      className="max-w-full border-0"
    />
  );
}

/** Adsterra native banners fill a container div by id, so they load in the page once. */
function AdsterraNative() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el || el.childElementCount) return;
    const box = document.createElement("div");
    box.id = ADSTERRA.native.containerId;
    const s = document.createElement("script");
    s.async = true;
    s.dataset.cfasync = "false";
    s.src = ADSTERRA.native.src;
    el.append(s, box);
  }, []);
  return <div ref={host} className="w-full" />;
}
