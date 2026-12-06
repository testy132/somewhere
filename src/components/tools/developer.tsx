"use client";

import { useDeferredValue, useState } from "react";
import { ErrorNote, OutputBox, Result, Segmented, Stats, TextArea, Toggle, ToolLayout } from "@/components/tool-ui";
import { base64Decode, base64Encode, formatJson, urlDecode, urlEncode } from "@/lib/calc/dev";
import { MAX_TEXT } from "@/lib/calc/text";
import { useFormat } from "@/lib/format";

const SAMPLE_JSON = '{"name":"Kittara","tools":25,"private":true,"categories":["time","work","calculators","text","developer"],"owner":{"country":"US"}}';

export function JsonFormatter() {
  const [text, setText] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<"2" | "4" | "tab" | "min">("2");
  const [sortKeys, setSortKeys] = useState(false);
  const deferred = useDeferredValue(text);
  const f = useFormat();
  const tooLong = deferred.length > MAX_TEXT;
  const r = tooLong ? null : formatJson(deferred, indent === "tab" ? "\t" : indent === "min" ? 0 : Number(indent), sortKeys);
  return (
    <ToolLayout
      onReset={() => setText("")}
      examples={[
        { label: "Valid sample", apply: () => setText(SAMPLE_JSON) },
        { label: "Broken JSON", apply: () => setText('{\n  "name": "Kittara",\n  "tools": 25,\n  "tags": ["fast", "private",],\n}') },
      ]}
      inputs={
        <>
          <TextArea label="JSON input" rows={10} mono value={text} onChange={setText} placeholder='{"paste": "JSON here"}' />
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <Segmented label="Output" value={indent} onChange={setIndent} options={[["2", "2 spaces"], ["4", "4 spaces"], ["tab", "Tabs"], ["min", "Minify"]]} />
            <Toggle label="Sort keys A–Z" checked={sortKeys} onChange={setSortKeys} />
          </div>
        </>
      }
      result={
        <Result copy={r?.ok ? r.output : undefined}>
          {tooLong ? (
            <ErrorNote>This input is over {MAX_TEXT.toLocaleString("en-US")} characters.</ErrorNote>
          ) : (
            r &&
            (r.ok ? (
              <>
                <p className="text-sm font-medium text-emerald-700">✓ Valid JSON · {f.num(r.output.length)} characters</p>
                <OutputBox mono>{r.output}</OutputBox>
              </>
            ) : (
              <ErrorNote>
                {r.line !== undefined && (
                  <strong>
                    Line {r.line}, column {r.column}:{" "}
                  </strong>
                )}
                {r.error}
              </ErrorNote>
            ))
          )}
        </Result>
      }
    />
  );
}

export function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [text, setText] = useState("Hello, Kittara! 👋");
  const [urlSafe, setUrlSafe] = useState(false);
  const deferred = useDeferredValue(text);
  const tooLong = deferred.length > MAX_TEXT;
  const r = tooLong ? null : mode === "encode" ? { ok: true as const, output: base64Encode(deferred, urlSafe) } : base64Decode(deferred);
  return (
    <ToolLayout
      onReset={() => setText("")}
      examples={[
        { label: "Encode text", apply: () => (setMode("encode"), setText("Hello, Kittara! 👋")) },
        { label: "Decode a JWT part", apply: () => (setMode("decode"), setText("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9")) },
      ]}
      inputs={
        <>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <Segmented label="Mode" value={mode} onChange={setMode} options={[["encode", "Encode"], ["decode", "Decode"]]} />
            {mode === "encode" && <Toggle label="URL-safe (Base64url)" checked={urlSafe} onChange={setUrlSafe} />}
          </div>
          <TextArea label={mode === "encode" ? "Text to encode" : "Base64 to decode"} rows={8} mono={mode === "decode"} value={text} onChange={setText} />
        </>
      }
      result={
        <Result copy={r?.ok ? r.output : undefined}>
          {tooLong ? <ErrorNote>This input is over {MAX_TEXT.toLocaleString("en-US")} characters.</ErrorNote> : r && (r.ok ? <OutputBox mono={mode === "encode"}>{r.output}</OutputBox> : <ErrorNote>{r.error}</ErrorNote>)}
        </Result>
      }
    />
  );
}

export function UrlTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [text, setText] = useState("café & croissants = 2 for £5");
  const [whole, setWhole] = useState(false);
  const [plus, setPlus] = useState(true);
  const deferred = useDeferredValue(text);
  const f = useFormat();
  const tooLong = deferred.length > MAX_TEXT;
  const r = tooLong ? null : mode === "encode" ? urlEncode(deferred, whole) : urlDecode(deferred, plus);
  return (
    <ToolLayout
      onReset={() => setText("")}
      examples={[
        { label: "Query value", apply: () => (setMode("encode"), setWhole(false), setText("café & croissants = 2 for £5")) },
        { label: "Full URL", apply: () => (setMode("encode"), setWhole(true), setText("https://example.com/search?q=time zone&city=São Paulo")) },
        { label: "Decode form data", apply: () => (setMode("decode"), setText("name=Jane+Doe&city=S%C3%A3o+Paulo")) },
      ]}
      inputs={
        <>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <Segmented label="Mode" value={mode} onChange={setMode} options={[["encode", "Encode"], ["decode", "Decode"]]} />
            {mode === "encode" ? (
              <Toggle label="Encode a full URL (keep : / ? & =)" checked={whole} onChange={setWhole} />
            ) : (
              <Toggle label="+ means space" checked={plus} onChange={setPlus} />
            )}
          </div>
          <TextArea label={mode === "encode" ? "Text to encode" : "Encoded text to decode"} rows={6} mono value={text} onChange={setText} />
        </>
      }
      result={
        <Result copy={r?.ok ? r.output : undefined}>
          {tooLong ? (
            <ErrorNote>This input is over {MAX_TEXT.toLocaleString("en-US")} characters.</ErrorNote>
          ) : (
            r &&
            (r.ok ? (
              <>
                <OutputBox mono>{r.output}</OutputBox>
                <Stats items={[["Input length", f.num(deferred.length)], ["Output length", f.num(r.output.length)]]} />
              </>
            ) : (
              <ErrorNote>{r.error}</ErrorNote>
            ))
          )}
        </Result>
      }
    />
  );
}
