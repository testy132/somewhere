import { describe, expect, it } from "vitest";
import { makeFormat, plural } from "./format";

describe("format", () => {
  it("formats dates the local way", () => {
    expect(makeFormat("en-US").date(new Date(2026, 6, 4))).toBe("Saturday, July 4, 2026");
    expect(makeFormat("en-GB").date(new Date(2026, 6, 4))).toMatch(/^Saturday,? 4 July 2026$/);
  });
  it("shows wall times without shifting them", () => {
    // 02:30 on 8 Mar does not exist in New York (tests run there), but a wall time is shown as written.
    expect(makeFormat("en-GB").wall("2026-03-08T02:30")).toMatch(/8 Mar 2026.*\b0?2:30/);
  });
  it("formats money, durations and plurals", () => {
    expect(makeFormat("en-GB", "GBP").money(1234.5)).toBe("£1,234.50");
    expect(makeFormat("en-IN", "INR").money(123456.5)).toBe("₹1,23,456.50");
    expect(makeFormat("en-US").money(5)).toBe("$5.00");
    expect(makeFormat("en-US").hm(450)).toBe("7 h 30 min");
    expect(plural(1, "day")).toBe("1 day");
    expect(plural(2, "day")).toBe("2 days");
  });
});
