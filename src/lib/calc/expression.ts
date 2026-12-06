/**
 * Safe calculator expression evaluator (no eval). Supports + − × ÷ ^, parentheses,
 * implicit multiplication (2π, 3(4+1)), postfix ! and %, √, functions and constants.
 *
 * Precedence, low to high: + −, then × ÷ and implicit ×, then unary −, then ^ (right
 * associative), then postfix ! %. So -2^2 = -4 and 2^3^2 = 512, as on scientific calculators.
 */

export type Angle = "deg" | "rad";
export type EvalResult = { ok: true; value: number } | { ok: false; error: string };

type Tok = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };

const FUNCS = ["sin", "cos", "tan", "asin", "acos", "atan", "sqrt", "cbrt", "ln", "log", "abs", "exp"] as const;
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

class CalcError extends Error {}
const fail = (msg: string): never => {
  throw new CalcError(msg);
};

function tokenize(src: string): Tok[] {
  const s = src.replace(/[×✕]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/π/g, "pi").replace(/\*\*/g, "^").toLowerCase();
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
    if (num) {
      out.push({ t: "num", v: Number(num[0]) });
      i += num[0].length;
      continue;
    }
    const id = /^[a-z]+/.exec(s.slice(i));
    if (id) {
      out.push({ t: "id", v: id[0] });
      i += id[0].length;
      continue;
    }
    if ("+-*/^()!%√,".includes(c)) {
      out.push({ t: "op", v: c });
      i++;
      continue;
    }
    fail(`Unexpected “${src[i] ?? c}”.`);
  }
  return out;
}

export function evaluate(src: string, angle: Angle = "deg", ans = 0): EvalResult {
  if (!src.trim()) return { ok: false, error: "Enter a calculation." };
  if (src.length > 1000) return { ok: false, error: "That calculation is too long." };
  let toks: Tok[];
  try {
    toks = tokenize(src);
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === "op" && peek().v === v;
  const toRad = (x: number) => (angle === "deg" ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angle === "deg" ? (x * 180) / Math.PI : x);
  // Exact zeros for sin(180°) etc. instead of 1.2e-16.
  const snap = (x: number) => (Math.abs(x) < 1e-14 ? 0 : x);

  const apply = (fn: string, x: number): number => {
    switch (fn) {
      case "sin":
        return snap(Math.sin(toRad(x)));
      case "cos":
        return snap(Math.cos(toRad(x)));
      case "tan":
        if (angle === "deg" && Math.abs(x % 180) === 90) fail(`tan(${x}°) is undefined.`);
        return snap(Math.tan(toRad(x)));
      case "asin":
      case "acos":
        if (x < -1 || x > 1) fail(`${fn} only accepts values from −1 to 1.`);
        return fromRad(fn === "asin" ? Math.asin(x) : Math.acos(x));
      case "atan":
        return fromRad(Math.atan(x));
      case "sqrt":
        if (x < 0) fail("Can't take the square root of a negative number.");
        return Math.sqrt(x);
      case "cbrt":
        return Math.cbrt(x);
      case "ln":
      case "log":
        if (x <= 0) fail(`${fn} needs a number greater than 0.`);
        return fn === "ln" ? Math.log(x) : Math.log10(x);
      case "abs":
        return Math.abs(x);
      default:
        return Math.exp(x);
    }
  };

  const startsOperand = () => {
    const k = peek();
    return !!k && (k.t === "num" || k.t === "id" || (k.t === "op" && (k.v === "(" || k.v === "√")));
  };

  const expr = (): number => {
    let v = term();
    while (isOp("+") || isOp("-")) {
      const op = toks[p++].v;
      v = op === "+" ? v + term() : v - term();
    }
    return v;
  };
  const term = (): number => {
    let v = unary();
    for (;;) {
      if (isOp("*")) {
        p++;
        v *= unary();
      } else if (isOp("/")) {
        p++;
        const d = unary();
        if (d === 0) fail("Can't divide by zero.");
        v /= d;
      } else if (startsOperand()) v *= power(); // implicit: 2π, 3(4), (1)(2)
      else return v;
    }
  };
  const unary = (): number => {
    if (isOp("-")) return p++, -unary();
    if (isOp("+")) return p++, unary();
    return power();
  };
  const power = (): number => {
    const base = postfix();
    if (isOp("^")) {
      p++;
      const v = Math.pow(base, unary());
      if (Number.isNaN(v)) fail("That power has no real answer.");
      return v;
    }
    return base;
  };
  const postfix = (): number => {
    let v = primary();
    for (;;) {
      if (isOp("!")) {
        p++;
        if (!Number.isInteger(v) || v < 0) fail("Factorial needs a whole number of 0 or more.");
        if (v > 170) fail("That factorial is too large.");
        let f = 1;
        for (let i = 2; i <= v; i++) f *= i;
        v = f;
      } else if (isOp("%")) {
        p++;
        v /= 100;
      } else return v;
    }
  };
  const primary = (): number => {
    const k = toks[p++];
    if (!k) return fail("The calculation ends too soon.");
    if (k.t === "num") return k.v;
    if (k.t === "op" && k.v === "(") {
      const v = expr();
      if (!isOp(")")) fail("Missing “)”.");
      p++;
      return v;
    }
    if (k.t === "op" && k.v === "√") return apply("sqrt", postfix());
    if (k.t === "id") {
      if (k.v === "ans") return ans;
      if (Object.hasOwn(CONSTS, k.v)) return CONSTS[k.v];
      if ((FUNCS as readonly string[]).includes(k.v)) {
        // sin30 and sin(30) both work
        return apply(k.v, isOp("(") ? primary() : postfix());
      }
      return fail(`Unknown name “${k.v}”.`);
    }
    return fail(`Unexpected “${k.v}”.`);
  };

  try {
    const v = expr();
    if (p < toks.length) fail(isOp(")") ? "Unmatched “)”." : `Unexpected “${toks[p].v}”.`);
    if (!Number.isFinite(v)) fail("The result is too large.");
    // 12 significant digits hides binary noise: 0.1 + 0.2 shows 0.3.
    return { ok: true, value: Number(v.toPrecision(12)) };
  } catch (e) {
    if (e instanceof CalcError) return { ok: false, error: e.message };
    throw e;
  }
}
