import { describe, expect, it } from "vitest";
import { decide } from "./smartlink";

const H = 60 * 60 * 1000;

describe("smartlink decide", () => {
  it("opens once per target, other targets still open", () => {
    let r = decide({}, "link:/a/", 0, H);
    expect(r.open).toBe(true);
    r = decide(r.opened, "link:/a/", 1000, H);
    expect(r.open).toBe(false);
    r = decide(r.opened, "tool:percentage-calculator", 2000, H);
    expect(r.open).toBe(true);
    expect(Object.keys(r.opened)).toEqual(["link:/a/", "tool:percentage-calculator"]);
  });

  it("opens again after the reset time and drops expired entries", () => {
    const r = decide({ "link:/a/": 0, "link:/b/": H / 2 }, "link:/a/", H, H);
    expect(r.open).toBe(true);
    expect(r.opened).toEqual({ "link:/b/": H / 2, "link:/a/": H });
  });

  it("ignores junk and future timestamps from storage", () => {
    const r = decide({ "link:/a/": "x" as unknown as number, "link:/b/": 10 * H }, "link:/b/", H, H);
    expect(r.open).toBe(true);
    expect(r.opened).toEqual({ "link:/b/": H });
  });
});
