"use client";

import Link from "next/link";
import Script from "next/script";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const KEY = "kittara-analytics-consent";
const EVENT = "kittara-consent";

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

function choose(granted: boolean) {
  try {
    localStorage.setItem(KEY, granted ? "granted" : "denied");
  } catch {
    // storage blocked: the choice applies to this page view only
  }
  window.gtag?.("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
  window.dispatchEvent(new Event(EVENT));
}

/**
 * GA4 with Consent Mode: nothing is stored on the device until the visitor
 * accepts (required for UK visitors under PECR). Loads only when NEXT_PUBLIC_GA_ID is set.
 */
export function Analytics() {
  const stored = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(KEY) ?? "unset";
      } catch {
        return "unset";
      }
    },
    () => "ssr",
  );
  if (!GA_ID) return null;
  return (
    <>
      <Script id="ga-consent" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        window.gtag = gtag;
        var c = null; try { c = localStorage.getItem(${JSON.stringify(KEY)}); } catch (e) {}
        gtag('consent', 'default', { analytics_storage: c === 'granted' ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
        gtag('js', new Date());
        gtag('config', ${JSON.stringify(GA_ID)});
      `}</Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
      {stored === "unset" && (
        <div role="region" aria-label="Cookie choice" data-no-smartlink className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-col gap-3 rounded-xl border bg-card p-4 shadow-lg sm:flex-row sm:items-center">
          <p className="flex-1 text-sm">
            May we use analytics cookies to see which tools people use? We never record what you type.{" "}
            <Link href="/privacy/" className="underline">
              Privacy
            </Link>
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => choose(false)}>
              Decline
            </Button>
            <Button onClick={() => choose(true)}>Accept</Button>
          </div>
        </div>
      )}
    </>
  );
}
