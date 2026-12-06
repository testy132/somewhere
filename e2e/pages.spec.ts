import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { categories, toolPath, tools } from "../src/lib/tools/registry";

test.beforeEach(async ({ page }) => {
  await page.route(/abscloud\.org|bauval\.org/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await page.addInitScript(() => (window.open = () => null));
});

const pages = ["/", "/tools/", "/about/", "/contact/", "/privacy/", "/terms/", ...categories.map((c) => `/${c.slug}/`), ...tools.map(toolPath)];

for (const path of pages) {
  test(`renders without errors or a11y violations: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(path === "/" ? 0 : 1);
    // nothing in the page body may stick out past the right edge (mobile layout check)
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).map((e) => e.outerHTML.slice(0, 80)),
    );
    expect(overflowing).toEqual([]);
    const a11y = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(a11y.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("every tool page has unique SEO metadata", async ({ page }) => {
  const titles = new Set<string>();
  for (const t of tools) {
    await page.goto(toolPath(t));
    await expect(page).toHaveTitle(t.title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", t.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${toolPath(t)}$`));
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const types = ld.map((j) => JSON.parse(j)["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Organization", "BreadcrumbList", "WebApplication", "FAQPage"]));
    titles.add(await page.title());
  }
  expect(titles.size).toBe(tools.length);
});

test("sitemap lists every tool", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const t of tools) expect(xml).toContain(toolPath(t));
  for (const p of ["/tools/", "/about/", "/contact/", "/privacy/", "/terms/"]) expect(xml).toContain(p);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  const og = await request.get("/time-and-date/age-calculator/opengraph-image");
  expect(og.ok()).toBe(true);
  expect((await og.body()).subarray(1, 4).toString()).toBe("PNG");
  expect((await request.get("/ads.txt")).ok()).toBe(true);
  expect((await request.get("/manifest.webmanifest")).ok()).toBe(true);
});

test("search finds a tool and opens it with the keyboard", async ({ page }) => {
  await page.goto("/");
  // [0] is the header box, [1] the large one on the homepage
  const box = page.getByRole("searchbox", { name: "Search tools" }).nth(1);
  await box.fill("json");
  await box.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/developer\/json-formatter\/$/);
});
