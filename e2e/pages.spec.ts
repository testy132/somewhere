import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { calcPath, CALCS } from "../src/lib/calculators";

test.beforeEach(async ({ page }) => {
  await page.route(/abscloud\.org|bauval\.org/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  await page.addInitScript(() => (window.open = () => null));
});

const pages = ["/", ...CALCS.map(calcPath), "/about/", "/contact/", "/privacy/", "/terms/"];

for (const path of pages) {
  test(`renders without errors or a11y violations: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    // nothing in the page body may stick out past the right edge (mobile layout check)
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll("main *")]
        // items inside a deliberate side-scrolling row (the calculator tabs) may sit past the edge
        .filter((e) => {
          for (let p = e.parentElement; p && p.tagName !== "MAIN"; p = p.parentElement) if (["auto", "scroll"].includes(getComputedStyle(p).overflowX)) return false;
          return true;
        })
        .filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1)
        .map((e) => e.outerHTML.slice(0, 80)),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "page must not scroll sideways").toBe(true);
    expect(overflowing).toEqual([]);
    const a11y = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(a11y.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("homepage SEO metadata", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Finance Calculators/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /loan EMI/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
  const types = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j)["@type"]);
  expect(types).toEqual(expect.arrayContaining(["Organization", "WebSite", "ItemList", "FAQPage"]));
  for (const c of CALCS) await expect(page.getByRole("link", { name: new RegExp(c.name) }).first()).toHaveAttribute("href", calcPath(c));
});

test("every calculator page has its own SEO metadata", async ({ page }) => {
  for (const c of CALCS) {
    await page.goto(calcPath(c));
    await expect(page).toHaveTitle(c.title);
    await expect(page.locator("h1")).toHaveText(c.name);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", c.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${calcPath(c)}$`));
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
    const types = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j)["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Organization", "BreadcrumbList", "WebApplication", "FAQPage"]));
    await expect(page.getByRole("navigation", { name: "Calculators" }).getByRole("link", { name: c.label, exact: true })).toHaveAttribute("aria-current", "page");
  }
});

test("sitemap, robots, share image, ads.txt and manifest", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/about/", "/contact/", "/privacy/", "/terms/", ...CALCS.map(calcPath)]) expect(xml).toContain(p);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  for (const path of ["/opengraph-image", "/sip-calculator/opengraph-image"]) {
    const og = await request.get(path);
    expect(og.ok(), path).toBe(true);
    expect((await og.body()).subarray(1, 4).toString()).toBe("PNG");
  }
  expect((await request.get("/ads.txt")).ok()).toBe(true);
  expect((await request.get("/manifest.webmanifest")).ok()).toBe(true);
});
