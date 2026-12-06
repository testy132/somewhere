import { describe, expect, it } from "vitest";
import { base64Decode, base64Encode, formatJson, urlDecode, urlEncode } from "./dev";

describe("formatJson", () => {
  it("pretty-prints, minifies and sorts", () => {
    expect(formatJson('{"b":1,"a":[1,2]}', 2)).toEqual({ ok: true, output: '{\n  "b": 1,\n  "a": [\n    1,\n    2\n  ]\n}' });
    expect(formatJson('{ "a" : 1 }', 0)).toEqual({ ok: true, output: '{"a":1}' });
    expect(formatJson('{"b":{"d":1,"c":2},"a":0}', 0, true)).toEqual({ ok: true, output: '{"a":0,"b":{"c":2,"d":1}}' });
    expect(formatJson("[1]", "\t")).toEqual({ ok: true, output: "[\n\t1\n]" });
  });
  it("reports where the error is", () => {
    const r = formatJson('{\n  "a": 1,\n  "b": }', 2);
    expect(r).toMatchObject({ ok: false, line: 3, column: 8, error: "Unexpected “}”." });
  });
  it("explains common mistakes", () => {
    expect(formatJson("[1,]", 2)).toMatchObject({ error: "Trailing comma before “]”.", line: 1, column: 4 });
    expect(formatJson("{'a': 1}", 2)).toMatchObject({ error: expect.stringContaining("double quotes") });
    expect(formatJson('{"a": 1} x', 2)).toMatchObject({ error: "Unexpected “x” after the JSON value.", column: 10 });
    expect(formatJson('{"a": 01}', 2).ok).toBe(false);
    expect(formatJson('["a\nb"]', 2)).toMatchObject({ error: expect.stringContaining("control character") });
    expect(formatJson("[1", 2)).toMatchObject({ error: "Expected “,” or “]”, found end of input." });
  });
  it("rejects empty input", () => {
    expect(formatJson("  ", 2)).toMatchObject({ ok: false, error: "Paste some JSON to format." });
  });
  it("keeps Unicode intact", () => expect(formatJson('{"k":"日本 😀"}', 0)).toEqual({ ok: true, output: '{"k":"日本 😀"}' }));
});

describe("base64", () => {
  it("round-trips UTF-8 text", () => {
    for (const s of ["", "hello", "naïve café 😀", "a".repeat(100_000)]) {
      const enc = base64Encode(s, false);
      expect(base64Decode(enc)).toEqual({ ok: true, output: s });
    }
    expect(base64Encode("hello", false)).toBe("aGVsbG8=");
  });
  it("url-safe form drops padding and swaps characters", () => {
    expect(base64Encode("??>", true)).toBe("Pz8-");
    expect(base64Decode("Pz8-")).toEqual({ ok: true, output: "??>" });
    expect(base64Decode("aGVsbG8")).toEqual({ ok: true, output: "hello" });
  });
  it("ignores whitespace and line breaks", () => expect(base64Decode("aGVs\nbG8=")).toEqual({ ok: true, output: "hello" }));
  it("rejects invalid input and binary data", () => {
    expect(base64Decode("abc$").ok).toBe(false);
    expect(base64Decode("a").ok).toBe(false);
    expect(base64Decode("/w==")).toMatchObject({ ok: false, error: expect.stringContaining("binary") });
  });
});

describe("url", () => {
  it("encodes a component vs a whole URL", () => {
    expect(urlEncode("a b&c=d/é", false)).toEqual({ ok: true, output: "a%20b%26c%3Dd%2F%C3%A9" });
    expect(urlEncode("https://x.com/a b?q=1&r=é", true)).toEqual({ ok: true, output: "https://x.com/a%20b?q=1&r=%C3%A9" });
  });
  it("fails cleanly on lone surrogates", () => expect(urlEncode("\uD800", false).ok).toBe(false));
  it("decodes, optionally treating + as space", () => {
    expect(urlDecode("a%20b+c", false)).toEqual({ ok: true, output: "a b+c" });
    expect(urlDecode("a%20b+c", true)).toEqual({ ok: true, output: "a b c" });
  });
  it("explains malformed escapes", () => {
    expect(urlDecode("100%", false)).toMatchObject({ ok: false, error: expect.stringContaining("“%”") });
    expect(urlDecode("%E0%A4%A", false).ok).toBe(false);
    expect(urlDecode("%C3%28", false)).toMatchObject({ ok: false, error: "The percent-escapes do not form valid UTF-8 text." });
  });
});
