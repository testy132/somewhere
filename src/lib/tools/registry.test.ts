import { describe, expect, it } from "vitest";
import { categories, toolBySlug, tools, toolsIn } from "./registry";

describe("tool registry", () => {
  it("ships the 25 MVP tools plus the all-in-one calculator", () => {
    expect(tools).toHaveLength(26);
    expect(categories.map((c) => toolsIn(c.slug).length)).toEqual([8, 5, 6, 4, 3]);
  });
  it("has unique slugs, titles and descriptions", () => {
    for (const key of ["slug", "title", "description"] as const) expect(new Set(tools.map((t) => t[key])).size).toBe(tools.length);
  });
  it("keeps SEO text within search result limits", () => {
    for (const t of tools) {
      expect(t.title.length, t.slug).toBeLessThanOrEqual(60);
      expect(t.description.length, t.slug).toBeLessThanOrEqual(160);
      expect(t.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });
  it("links only to real tools, never to itself", () => {
    for (const t of tools) {
      expect(t.related.length).toBeGreaterThan(0);
      for (const r of t.related) {
        expect(toolBySlug.has(r), `${t.slug} -> ${r}`).toBe(true);
        expect(r).not.toBe(t.slug);
      }
    }
  });
});
