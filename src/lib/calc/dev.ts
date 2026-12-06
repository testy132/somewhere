// ---------- JSON ----------

export type JsonResult = { ok: true; output: string } | { ok: false; error: string; line?: number; column?: number };

/**
 * Find the first syntax error after JSON.parse has failed. Engines word (and
 * often omit) positions differently, so this gives one answer in every browser.
 */
export function jsonErrorAt(text: string): { pos: number; message: string } {
  let i = 0;
  const fail = (message: string): never => {
    throw { pos: i, message };
  };
  const ws = () => {
    while (i < text.length && " \t\n\r".includes(text[i])) i++;
  };
  const describe = () => (i >= text.length ? "end of input" : `“${text[i]}”`);
  const value = (): void => {
    ws();
    const c = text[i];
    if (c === "{") {
      i++;
      ws();
      if (text[i] === "}") return void i++;
      for (;;) {
        ws();
        if (text[i] !== '"') fail(`Expected a property name in double quotes, found ${describe()}.`);
        string();
        ws();
        if (text[i] !== ":") fail(`Expected “:” after the property name, found ${describe()}.`);
        i++;
        value();
        ws();
        if (text[i] === ",") {
          i++;
          ws();
          if (text[i] === "}") fail("Trailing comma before “}”.");
          continue;
        }
        if (text[i] === "}") return void i++;
        fail(`Expected “,” or “}”, found ${describe()}.`);
      }
    }
    if (c === "[") {
      i++;
      ws();
      if (text[i] === "]") return void i++;
      for (;;) {
        value();
        ws();
        if (text[i] === ",") {
          i++;
          ws();
          if (text[i] === "]") fail("Trailing comma before “]”.");
          continue;
        }
        if (text[i] === "]") return void i++;
        fail(`Expected “,” or “]”, found ${describe()}.`);
      }
    }
    if (c === '"') return string();
    const m = /^(-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?|true|false|null)/.exec(text.slice(i, i + 400));
    if (m) return void (i += m[0].length);
    fail(c === "'" ? "Strings must use double quotes." : `Unexpected ${describe()}.`);
  };
  const string = () => {
    i++;
    while (i < text.length && text[i] !== '"') {
      if (text[i] === "\\") {
        i++;
        if (!/^(["\\/bfnrt]|u[0-9a-fA-F]{4})/.test(text.slice(i, i + 5))) fail("Invalid escape in string.");
      } else if (text.charCodeAt(i) < 0x20) fail("Unescaped control character (such as a line break) in string.");
      i++;
    }
    if (i >= text.length) fail("Unterminated string.");
    i++;
  };
  try {
    value();
    ws();
    if (i < text.length) fail(`Unexpected ${describe()} after the JSON value.`);
  } catch (e) {
    return e as { pos: number; message: string };
  }
  return { pos: 0, message: "Invalid JSON." };
}

/** Pretty-print (indent > 0 or "\t") or minify (indent 0). Errors carry a 1-based line and column. */
export function formatJson(text: string, indent: number | "\t", sortKeys = false): JsonResult {
  if (!text.trim()) return { ok: false, error: "Paste some JSON to format." };
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    const { pos, message } = jsonErrorAt(text);
    const before = text.slice(0, pos);
    return { ok: false, error: message, line: before.split("\n").length, column: pos - before.lastIndexOf("\n") };
  }
  // shortcut: numbers beyond 2^53 lose precision through JSON.parse; a lossless parser is needed if users report it.
  return { ok: true, output: JSON.stringify(sortKeys ? sortDeep(value) : value, null, indent === 0 ? undefined : indent) };
}

function sortDeep(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortDeep((v as Record<string, unknown>)[k])]));
  return v;
}

// ---------- Base64 ----------

export function base64Encode(text: string, urlSafe: boolean) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const b64 = btoa(bin);
  return urlSafe ? b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : b64;
}

export function base64Decode(input: string): { ok: true; output: string } | { ok: false; error: string } {
  const s = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const body = s.replace(/=+$/, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s) || body.length % 4 === 1)
    return { ok: false, error: "This is not valid Base64. Only A–Z, a–z, 0–9, +, /, - and _ are allowed, with up to two = at the end." };
  const bin = atob(body + "=".repeat((4 - (body.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  try {
    return { ok: true, output: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { ok: false, error: "The Base64 decodes to binary data, not UTF-8 text, so it cannot be shown here." };
  }
}

// ---------- URL ----------

export function urlEncode(text: string, whole: boolean): { ok: true; output: string } | { ok: false; error: string } {
  try {
    return { ok: true, output: whole ? encodeURI(text) : encodeURIComponent(text) };
  } catch {
    return { ok: false, error: "The text contains a broken Unicode character (an unpaired surrogate) that cannot be encoded." };
  }
}

export function urlDecode(text: string, plusAsSpace: boolean): { ok: true; output: string } | { ok: false; error: string } {
  try {
    return { ok: true, output: decodeURIComponent(plusAsSpace ? text.replace(/\+/g, " ") : text) };
  } catch {
    const bad = text.match(/%(?![0-9A-Fa-f]{2}).{0,2}/);
    return {
      ok: false,
      error: bad
        ? `“${bad[0]}” is not a valid escape: each % must be followed by two hex digits.`
        : "The percent-escapes do not form valid UTF-8 text.",
    };
  }
}
