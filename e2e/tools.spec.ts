import { expect, test, type Page } from "@playwright/test";

// The smartlink tab is tested once below; elsewhere stop it opening real ad tabs.
test.beforeEach(async ({ page }, info) => {
  await page.route(/abscloud\.org|bauval\.org/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  if (!info.title.startsWith("smartlink")) await page.addInitScript(() => (window.open = () => null));
});

const result = (page: Page) => page.getByRole("region", { name: "Result" });

test("date difference: fill dates, see result, copy and reset", async ({ page, context, browserName }) => {
  await page.goto("/time-and-date/date-difference-calculator/");
  await page.getByLabel("Start date").fill("2020-01-15");
  await page.getByLabel("End date").fill("2026-03-20");
  await expect(result(page)).toContainText("6 years, 2 months, 5 days");
  await expect(result(page)).toContainText("2,256");
  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await result(page).getByRole("button", { name: "Copy" }).click();
    await expect(result(page).getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("6 years, 2 months, 5 days");
  }
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByLabel("Start date")).toHaveValue("2024-01-15");
});

test("invalid input shows a helpful error, not a fake result", async ({ page }) => {
  await page.goto("/calculators/loan-payment-calculator/");
  await page.getByLabel("Loan amount").fill("abc");
  await expect(result(page)).toContainText("Loan amount must be a number.");
  await page.getByLabel("Loan amount").fill("250,000");
  await page.getByLabel("Annual interest rate (%)").fill("6.5");
  await page.getByLabel("Term (years)").fill("30");
  await expect(result(page)).toContainText("$1,580.17");
});

test("time zone converter handles the US/UK DST gap week", async ({ page }) => {
  await page.goto("/time-and-date/time-zone-converter/");
  await page.getByLabel("Date and time").fill("2026-03-10T09:00");
  // US has sprung forward on 8 March; the UK changes on 29 March, so the gap is 4 hours.
  await expect(result(page).getByRole("paragraph").first()).toHaveText(/Tue, Mar 10, 2026,? 1:00\s?PM/);
  await expect(result(page)).toContainText("UTC-04:00");
});

test("examples fill the tool", async ({ page }) => {
  await page.goto("/calculators/percentage-calculator/");
  await page.getByRole("button", { name: "1,200 → 1,500" }).click();
  await expect(result(page)).toContainText("+25%");
});

test("percentage mode switches with the keyboard", async ({ page }) => {
  await page.goto("/calculators/percentage-calculator/");
  await page.getByLabel("X% of Y").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByLabel("X is what % of Y")).toBeChecked();
  await expect(page.getByLabel("Value")).toBeVisible();
});

test("text tools count Unicode correctly", async ({ page }) => {
  await page.goto("/text/character-counter/");
  await page.getByLabel("Your text").fill("Hi 👋🏽 é");
  await expect(result(page)).toContainText("6 characters");
});

test("json formatter points at the error", async ({ page }) => {
  await page.goto("/developer/json-formatter/");
  await page.getByLabel("JSON input").fill('{\n  "a": 1,\n}');
  await expect(result(page)).toContainText("Line 3, column 1");
  await expect(result(page)).toContainText("Trailing comma");
});

test("base64 round trip", async ({ page }) => {
  await page.goto("/developer/base64-encoder-decoder/");
  await page.getByLabel("Text to encode").fill("naïve 😀");
  await expect(result(page)).toContainText("bmHDr3ZlIPCfmIA=");
  await page.getByText("Decode", { exact: true }).click();
  await expect(page.getByLabel("Decode", { exact: true })).toBeChecked();
  await page.getByLabel("Base64 to decode").fill("bmHDr3ZlIPCfmIA=");
  await expect(result(page)).toContainText("naïve 😀");
});

test("stopwatch runs, laps and stops", async ({ page }) => {
  await page.goto("/time-and-date/stopwatch/");
  await page.getByRole("button", { name: "Start" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Lap" }).click();
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByRole("timer")).not.toHaveText("00:00:00.00");
  await expect(page.getByRole("region", { name: "Laps" }).locator("tbody tr")).toHaveCount(1);
});

test("countdown reaches zero", async ({ page }) => {
  await page.goto("/time-and-date/countdown-timer/");
  await page.getByLabel("Minutes").fill("0");
  await page.getByLabel("Seconds").fill("1");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByText("Time's up!")).toBeVisible({ timeout: 5000 });
});

test("meeting planner flags working hours", async ({ page }) => {
  await page.goto("/work-and-productivity/meeting-planner/");
  await expect(result(page)).toContainText("Europe/London");
  await expect(result(page).getByText("Working hours").first()).toBeVisible();
  await page.getByRole("button", { name: "Remove Australia/Sydney" }).click();
  await expect(result(page)).not.toContainText("Sydney");
});

test("no tool input ever reaches the URL or the network", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url() + (r.postData() ?? "")));
  await page.goto("/text/word-counter/");
  await page.getByLabel("Your text").fill("secret-canary-7731");
  await expect(result(page)).toContainText("words");
  expect(page.url()).not.toContain("canary");
  expect(requests.filter((r) => r.includes("canary"))).toEqual([]);
});

test.describe("currency", () => {
  test("is detected from the visitor's time zone", async ({ browser }) => {
    for (const [timezoneId, symbol] of [["Asia/Kolkata", "₹"], ["Europe/London", "£"], ["America/New_York", "$"], ["Australia/Sydney", "A$"]]) {
      const ctx = await browser.newContext({ timezoneId, locale: "en-US" });
      const page = await ctx.newPage();
      await page.goto("/calculators/discount-calculator/");
      await expect(result(page).getByRole("paragraph").first()).toContainText(symbol);
      await ctx.close();
    }
  });

  test("can be changed by the user and is remembered", async ({ page }) => {
    await page.goto("/calculators/loan-payment-calculator/");
    await expect(result(page)).toContainText("$");
    await page.getByRole("combobox", { name: /Currency/ }).selectOption("EUR");
    await expect(result(page)).toContainText("€");
    await page.goto("/work-and-productivity/overtime-calculator/");
    await expect(result(page)).toContainText("€");
    await page.getByRole("combobox", { name: /Currency/ }).selectOption("auto");
    await expect(result(page)).toContainText("$");
  });
});

test.describe("all-in-one calculator", () => {
  const display = (page: Page) => page.getByLabel("Calculation");

  test("keypad and keyboard give the same answer, saved in history", async ({ page }) => {
    await page.goto("/calculators/online-calculator/");
    for (const k of ["7", "multiply", "6"]) await page.getByRole("button", { name: k, exact: true }).click();
    await page.getByRole("button", { name: "equals" }).click();
    await expect(display(page)).toHaveValue("42");
    const history = page.getByRole("region", { name: "History" });
    await expect(history).toContainText("7×6 =");
    await display(page).fill("2^10 + sqrt(16)");
    await display(page).press("Enter");
    await expect(display(page)).toHaveValue("1028");
    await expect(history.getByRole("listitem")).toHaveCount(2);
  });

  test("scientific functions respect the angle unit", async ({ page }) => {
    await page.goto("/calculators/online-calculator/");
    await display(page).fill("sin(90)");
    await expect(page.getByText("= 1", { exact: true })).toBeVisible();
    await page.getByText("Radians", { exact: true }).click();
    await display(page).fill("cos(pi)");
    await display(page).press("Enter");
    await expect(display(page)).toHaveValue("-1");
  });

  test("shows errors instead of wrong answers", async ({ page }) => {
    await page.goto("/calculators/online-calculator/");
    await display(page).fill("5/0");
    await display(page).press("Enter");
    await expect(page.getByText("Can't divide by zero.")).toBeVisible();
    await expect(page.getByRole("region", { name: "History" }).getByRole("listitem")).toHaveCount(0);
  });
});

test("smartlink opens once per tool and per link, and the click still works", async ({ page, context }) => {
  await context.route(/asiafilm\.org/, (r) => r.fulfill({ body: "ad" }));
  await page.goto("/calculators/percentage-calculator/");
  const popup = page.waitForEvent("popup");
  // A mode switch is a radio, not a button: it must count too.
  await page.getByText("X is what % of Y").click();
  expect((await popup).url()).toContain("asiafilm.org");
  await expect(page.getByRole("radio", { name: "X is what % of Y" })).toBeChecked();
  let popups = 0;
  page.on("popup", () => popups++);
  // Same tool again: no ad.
  await page.getByRole("button", { name: "20% of 250" }).click();
  await page.waitForTimeout(300);
  expect(popups).toBe(0);
  // A different link: ad once, and the link still navigates.
  const crumb = () => page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Calculators" });
  const second = page.waitForEvent("popup");
  await crumb().click();
  await second;
  await expect(page).toHaveURL(/\/calculators\/$/);
  await page.goBack();
  await crumb().click();
  await expect(page).toHaveURL(/\/calculators\/$/);
  await page.waitForTimeout(300);
  expect(popups).toBe(1);
  await page.goBack();
  await expect(page.getByRole("complementary", { name: "Sponsored" }).getByRole("link")).toHaveAttribute("rel", /sponsored/);
});
