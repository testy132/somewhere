/** When each link or tool last opened the smartlink: target id → epoch ms. */
export type Opened = Record<string, number>;

/**
 * Which target a click belongs to: a link counts by where it goes, a tool by its
 * name, anything else by the page it is on.
 */
export function clickTarget(el: Element, pathname: string): string {
  const link = el.closest("a[href]") as HTMLAnchorElement | null;
  if (link) return `link:${new URL(link.href, location.href).pathname}`;
  const tool = el.closest("[data-smartlink-id]");
  if (tool) return `tool:${tool.getAttribute("data-smartlink-id")}`;
  return `page:${pathname}`;
}

/**
 * Should a click on `id` open the smartlink? Each target opens it once, then works
 * freely until `resetMs` has passed. Returns the updated record with expired entries dropped.
 */
export function decide(opened: Opened, id: string, now: number, resetMs: number): { open: boolean; opened: Opened } {
  const fresh: Opened = {};
  for (const [k, t] of Object.entries(opened)) if (typeof t === "number" && now - t < resetMs && t <= now) fresh[k] = t;
  if (id in fresh) return { open: false, opened: fresh };
  return { open: true, opened: { ...fresh, [id]: now } };
}
