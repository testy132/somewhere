import { expect, test, type Page } from "@playwright/test";

// The smartlink tab is tested once below; elsewhere stop it opening real ad tabs.
test.beforeEach(async ({ page }, info) => {
  await page.route(/abscloud\.org|bauval\.org/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  if (!info.title.startsWith("smartlink")) await page.addInitScript(() => (window.open = () => null));
});

const result = (page: Page) => page.getByRole("region", { name: "Result" });
const field = (page: Page, label: string) => page.getByRole("textbox", { name: label });

test("loan EMI matches the standard formula and the schedule pays off", async ({ page }) => {
  await page.goto("/");
  await field(page, "Loan amount").fill("250000");
  await field(page, "Interest rate (yearly)").fill("6.5");
  await field(page, "Loan term").fill("30");
  await expect(result(page)).toContainText("1,580.17");
  await expect(result(page)).toContainText("Monthly EMI for 360 months");
  await page.locator("summary", { hasText: "Year-by-year breakdown" }).click();
  await expect(page.getByRole("row").last()).toContainText("0.00");
});

test("SIP grows monthly instalments", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radiogroup", { name: "Calculator" }).getByText("SIP").click();
  await field(page, "Monthly investment").fill("100");
  await field(page, "Expected return (yearly)").fill("6");
  await field(page, "Time period").fill("1");
  await expect(result(page)).toContainText("1,233.56");
  await expect(result(page)).toContainText("1,200.00");
});

test("lump sum compounds quarterly like a fixed deposit", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radiogroup", { name: "Calculator" }).getByText("Lump sum").click();
  await field(page, "Investment").fill("1000");
  await field(page, "Interest rate (yearly)").fill("7");
  await field(page, "Time period").fill("3");
  await expect(result(page)).toContainText("1,225.04"); // yearly
  await page.getByText("Quarterly", { exact: true }).click();
  await expect(result(page)).toContainText("1,231.44");
});

test("sliders move the value and bad input shows an error", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider", { name: "Loan term slider" });
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(field(page, "Loan term")).toHaveValue("21");
  await field(page, "Loan amount").fill("abc");
  await expect(result(page)).toContainText("Loan amount must be a number");
});

test.describe("currency", () => {
  test("is detected from the visitor's time zone", async ({ browser }) => {
    for (const [timezoneId, symbol] of [["Asia/Kolkata", "₹"], ["Europe/London", "£"], ["America/New_York", "$"], ["Australia/Sydney", "A$"]]) {
      const ctx = await browser.newContext({ timezoneId, locale: "en-US" });
      const page = await ctx.newPage();
      await page.goto("/");
      await expect(result(page)).toContainText(symbol);
      await ctx.close();
    }
  });

  test("can be changed by the user and is remembered", async ({ page }) => {
    await page.goto("/");
    await expect(result(page)).toContainText("$");
    await page.getByRole("combobox", { name: /Currency/ }).selectOption("EUR");
    await expect(result(page)).toContainText("€");
    await page.reload();
    await expect(result(page)).toContainText("€");
    await page.getByRole("combobox", { name: /Currency/ }).selectOption("auto");
    await expect(result(page)).toContainText("$");
  });
});

test("no input ever reaches the URL or the network", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url() + (r.postData() ?? "")));
  await page.goto("/");
  await field(page, "Loan amount").fill("987654321");
  await expect(result(page)).toContainText("987,654,321");
  expect(page.url()).not.toContain("987654321");
  expect(requests.filter((r) => r.includes("987654321"))).toEqual([]);
});

test("smartlink opens once per tool and per link, and the click still works", async ({ page, context }) => {
  await context.route(/asiafilm\.org/, (r) => r.fulfill({ body: "ad" }));
  await page.goto("/");
  const popup = page.waitForEvent("popup");
  // A mode switch is a radio, not a button: it must count too.
  await page.getByRole("radiogroup", { name: "Calculator" }).getByText("SIP").click();
  expect((await popup).url()).toContain("asiafilm.org");
  await expect(page.getByRole("radio", { name: "SIP" })).toBeChecked();
  let popups = 0;
  page.on("popup", () => popups++);
  // Same tool again: no ad.
  await page.getByRole("button", { name: "Reset" }).click();
  await page.waitForTimeout(300);
  expect(popups).toBe(0);
  // A different link: ad once, and the link still navigates.
  const crumb = () => page.getByRole("contentinfo").getByRole("link", { name: "About" });
  const second = page.waitForEvent("popup");
  await crumb().click();
  await second;
  await expect(page).toHaveURL(/\/about\/$/);
  await page.goBack();
  await crumb().click();
  await expect(page).toHaveURL(/\/about\/$/);
  await page.waitForTimeout(300);
  expect(popups).toBe(1);
  await page.goBack();
  await expect(page.getByRole("complementary", { name: "Sponsored" }).getByRole("link")).toHaveAttribute("rel", /sponsored/);
});
