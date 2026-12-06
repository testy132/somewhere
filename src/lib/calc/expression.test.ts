import { describe, expect, it } from "vitest";
import { evaluate } from "./expression";

const v = (s: string, angle: "deg" | "rad" = "deg", ans = 0) => {
  const r = evaluate(s, angle, ans);
  if (!r.ok) throw new Error(`${s}: ${r.error}`);
  return r.value;
};
const err = (s: string) => {
  const r = evaluate(s);
  return r.ok ? `no error, got ${r.value}` : r.error;
};

describe("evaluate", () => {
  it("follows operator precedence", () => {
    expect(v("2 + 3 × 4")).toBe(14);
    expect(v("(2 + 3) × 4")).toBe(20);
    expect(v("10 − 4 − 3")).toBe(3);
    expect(v("100 ÷ 10 ÷ 2")).toBe(5);
    expect(v("2^3^2")).toBe(512);
    expect(v("-2^2")).toBe(-4);
    expect(v("2^-1")).toBe(0.5);
    expect(v("--3")).toBe(3);
  });
  it("hides floating-point noise", () => {
    expect(v("0.1 + 0.2")).toBe(0.3);
    expect(v("1.1 * 3")).toBe(3.3);
  });
  it("supports implicit multiplication, constants and ans", () => {
    expect(v("2π")).toBeCloseTo(2 * Math.PI, 10);
    expect(v("3(4+1)")).toBe(15);
    expect(v("(1+1)(2+2)")).toBe(8);
    expect(v("2e")).toBeCloseTo(2 * Math.E, 10);
    expect(v("ans × 2", "deg", 21)).toBe(42);
    expect(v("1.5e3")).toBe(1500);
  });
  it("percent, factorial and roots", () => {
    expect(v("50%")).toBe(0.5);
    expect(v("200 × 15%")).toBe(30);
    expect(v("5!")).toBe(120);
    expect(v("0!")).toBe(1);
    expect(v("√16")).toBe(4);
    expect(v("√(9+16)")).toBe(5);
    expect(v("2√9")).toBe(6);
    expect(v("cbrt(-27)")).toBe(-3);
  });
  it("trig in degrees and radians", () => {
    expect(v("sin(30)")).toBe(0.5);
    expect(v("sin 30")).toBe(0.5);
    expect(v("sin(180)")).toBe(0);
    expect(v("cos(90)")).toBe(0);
    expect(v("tan(45)")).toBe(1);
    expect(v("asin(1)")).toBe(90);
    expect(v("sin(pi/2)", "rad")).toBe(1);
    expect(v("atan(1)", "rad")).toBeCloseTo(Math.PI / 4, 10);
  });
  it("logs", () => {
    expect(v("log(1000)")).toBe(3);
    expect(v("ln(e)")).toBe(1);
    expect(v("exp(0)")).toBe(1);
    expect(v("abs(-7)")).toBe(7);
  });
  it("explains errors instead of returning junk", () => {
    expect(err("")).toBe("Enter a calculation.");
    expect(err("1/0")).toBe("Can't divide by zero.");
    expect(err("(2+3")).toBe("Missing “)”.");
    expect(err("2+3)")).toBe("Unmatched “)”.");
    expect(err("2+")).toBe("The calculation ends too soon.");
    expect(err("2 $ 3")).toBe("Unexpected “$”.");
    expect(err("foo(2)")).toBe("Unknown name “foo”.");
    expect(err("sqrt(-1)")).toContain("negative");
    expect(err("ln(0)")).toContain("greater than 0");
    expect(err("tan(90)")).toContain("undefined");
    expect(err("2.5!")).toContain("whole number");
    expect(err("171!")).toContain("too large");
    expect(err("10^400")).toBe("The result is too large.");
    expect(err("(-8)^(1/3)")).toContain("no real answer");
    expect(err("asin(2)")).toContain("−1 to 1");
    expect(err("1".repeat(1001))).toContain("too long");
  });
  it("cannot reach JavaScript", () => {
    expect(err("alert(1)")).toBe("Unknown name “alert”.");
    expect(err("constructor")).toBe("Unknown name “constructor”.");
    expect(err("__proto__")).toBe("Unexpected “_”.");
  });
});
