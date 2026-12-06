declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Send an event to GA4 if it is loaded. Only fixed event names and the tool's
 * slug may be sent: never anything a user typed.
 */
export function track(event: "copy_result" | "use_example" | "reset_tool", tool: string) {
  window.gtag?.("event", event, { tool });
}
