import { expect, it } from "vitest";
import { CALCS } from "./calculators";

it("every calculator has unique ids, slugs and titles", () => {
  for (const key of ["id", "slug", "title", "description"] as const) expect(new Set(CALCS.map((c) => c[key])).size).toBe(CALCS.length);
});

it("SEO text fits search result limits", () => {
  for (const c of CALCS) {
    expect(c.title.length, c.title).toBeLessThanOrEqual(60);
    expect(c.description.length, c.slug).toBeGreaterThanOrEqual(100);
    expect(c.description.length, c.slug).toBeLessThanOrEqual(160);
    expect(c.slug).toMatch(/^[a-z0-9-]+$/);
    expect(c.faqs.length).toBeGreaterThanOrEqual(3);
  }
});
