import { expect, test, type Page } from "@playwright/test";

// The smartlink tab is tested once below; elsewhere stop it opening real ad tabs.
test.beforeEach(async ({ page }, info) => {
  await page.route(/abscloud\.org|bauval\.org/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  if (!info.title.startsWith("smartlink")) await page.addInitScript(() => (window.open = () => null));
});

const result = (page: Page) => page.getByRole("region", { name: "Result" });
const field = (page: Page, label: string) => page.getByRole("textbox", { name: label, exact: true });

test("loan EMI matches the standard formula and the schedule pays off", async ({ page }) => {
  await page.goto("/loan-emi-calculator/");
  await field(page, "Loan amount").fill("250000");
  await field(page, "Interest rate (yearly)").fill("6.5");
  await field(page, "Loan term").fill("30");
  await expect(result(page)).toContainText("1,580.17");
  await expect(result(page)).toContainText("Monthly EMI for 360 months");
  await page.locator("summary", { hasText: "Year-by-year breakdown" }).click();
  await expect(page.getByRole("row").last()).toContainText("0.00");
});

test("SIP grows monthly instalments", async ({ page }) => {
  await page.goto("/sip-calculator/");
  await field(page, "Monthly investment").fill("100");
  await field(page, "Expected return (yearly)").fill("6");
  await field(page, "Time period").fill("1");
  await expect(result(page)).toContainText("1,233.56");
  await expect(result(page)).toContainText("1,200.00");
});

test("lump sum compounds quarterly like a fixed deposit", async ({ page }) => {
  await page.goto("/lumpsum-fd-calculator/");
  await field(page, "Investment").fill("1000");
  await field(page, "Interest rate (yearly)").fill("7");
  await field(page, "Time period").fill("3");
  await expect(result(page)).toContainText("1,225.04"); // yearly
  await page.getByText("Quarterly", { exact: true }).click();
  await expect(result(page)).toContainText("1,231.44");
});

const KNOWN: [path: string, fields: [string, string][], choice: string | null, expect: string][] = [
  ["/rd-calculator/", [["Monthly deposit", "1000"], ["Interest rate (yearly)", "6"], ["Time period", "2"]], null, "Total deposits"],
  ["/swp-calculator/", [["Total investment", "100000"], ["Monthly withdrawal", "10000"], ["Expected return (yearly)", "0"], ["Time period", "5"]], null, "runs out after 10 months"],
  ["/goal-sip-calculator/", [["Target amount", "12000"], ["Expected return (yearly)", "0"], ["Time period", "1"]], null, "1,000.00"],
  ["/cagr-calculator/", [["Starting value", "100"], ["Ending value", "200"], ["Time period", "5"]], null, "14.87%"],
  ["/inflation-calculator/", [["Amount today", "100"], ["Inflation rate (yearly)", "10"], ["Time period", "2"]], null, "121.00"],
  ["/simple-interest-calculator/", [["Principal", "10000"], ["Interest rate (yearly)", "8"], ["Time period", "3"]], null, "12,400.00"],
  ["/gst-vat-calculator/", [["Amount", "1180"], ["Tax rate", "18"]], "Including tax", "1,000.00"],
];

test("every extra calculator gives a known answer", async ({ page }) => {
  for (const [path, fields, choice, expected] of KNOWN) {
    await page.goto(path);
    for (const [label, value] of fields) await field(page, label).fill(value);
    if (choice) await page.getByText(choice, { exact: true }).click();
    await expect(result(page), path).toContainText(expected);
  }
});

test("sliders move the value and bad input shows an error", async ({ page }) => {
  await page.goto("/loan-emi-calculator/");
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
      await page.goto("/loan-emi-calculator/");
      await expect(result(page)).toContainText(symbol);
      await ctx.close();
    }
  });

  test("can be changed by the user and is remembered", async ({ page }) => {
    await page.goto("/loan-emi-calculator/");
    await expect(result(page)).toContainText("$");
    await page.getByRole("combobox", { name: /Currency/ }).selectOption("EUR");
    await expect(result(page)).toContainText("€");
    await page.goto("/sip-calculator/");
    await expect(result(page)).toContainText("€");
    await page.getByRole("combobox", { name: /Currency/ }).selectOption("auto");
    await expect(result(page)).toContainText("$");
  });
});

test("no input ever reaches the URL or the network", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url() + (r.postData() ?? "")));
  await page.goto("/loan-emi-calculator/");
  await field(page, "Loan amount").fill("987654321");
  await expect(result(page)).toContainText("987,654,321");
  expect(page.url()).not.toContain("987654321");
  expect(requests.filter((r) => r.includes("987654321"))).toEqual([]);
});

test("smartlink opens once per tool and per link, and the click still works", async ({ page, context }) => {
  await context.route(/asiafilm\.org/, (r) => r.fulfill({ body: "ad" }));
  await page.goto("/lumpsum-fd-calculator/");
  const popup = page.waitForEvent("popup");
  // A compounding choice is a radio, not a button: it must count too.
  await page.getByText("Quarterly", { exact: true }).click();
  expect((await popup).url()).toContain("asiafilm.org");
  await expect(page.getByRole("radio", { name: "Quarterly" })).toBeChecked();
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
