"use client";

import { useDeferredValue, useState } from "react";
import { ErrorNote, Headline, OutputBox, Result, Segmented, Stats, TextArea, Toggle, ToolLayout } from "@/components/tool-ui";
import { CASES, charStats, convertCase, MAX_TEXT, removeDuplicateLines, textStats, type CaseName } from "@/lib/calc/text";
import { useFormat } from "@/lib/format";

const SAMPLE =
  "Kittara keeps everyday tools fast and private. Everything runs in your browser, so nothing you type is uploaded.\n\nPaste your own text here to count it.";

const TooLong = () => <ErrorNote>This text is over {MAX_TEXT.toLocaleString("en-US")} characters. Shorten it to keep the page responsive.</ErrorNote>;

function minutes(m: number) {
  if (m === 0) return "0 sec";
  if (m < 1) return `${Math.max(1, Math.round(m * 60))} sec`;
  return `${Math.floor(m)} min ${Math.round((m % 1) * 60)} sec`;
}

export function WordCounter() {
  const [text, setText] = useState(SAMPLE);
  const deferred = useDeferredValue(text);
  const f = useFormat();
  const tooLong = deferred.length > MAX_TEXT;
  const r = tooLong ? null : textStats(deferred);
  return (
    <ToolLayout
      onReset={() => setText("")}
      examples={[{ label: "Sample text", apply: () => setText(SAMPLE) }]}
      inputs={<TextArea label="Your text" rows={12} value={text} onChange={setText} placeholder="Type or paste text…" />}
      result={
        <Result copy={r ? `${r.words} words, ${r.characters} characters` : undefined}>
          {tooLong ? (
            <TooLong />
          ) : (
            r && (
              <>
                <Headline>{f.num(r.words)} words</Headline>
                <Stats
                  items={[
                    ["Characters", f.num(r.characters)],
                    ["Sentences", f.num(r.sentences)],
                    ["Paragraphs", f.num(r.paragraphs)],
                    ["Reading time", minutes(r.readingMinutes)],
                    ["Speaking time", minutes(r.speakingMinutes)],
                    ["Avg. words / sentence", r.sentences ? f.num(r.words / r.sentences, 1) : "—"],
                  ]}
                />
              </>
            )
          )}
        </Result>
      }
    />
  );
}

export function CharacterCounter() {
  const [text, setText] = useState("Hello, world! 👋🏽 Ça va?");
  const deferred = useDeferredValue(text);
  const f = useFormat();
  const tooLong = deferred.length > MAX_TEXT;
  const r = tooLong ? null : charStats(deferred);
  return (
    <ToolLayout
      onReset={() => setText("")}
      examples={[
        { label: "Emoji & accents", apply: () => setText("Café ☕ naïve façade 👩‍💻🇨🇦") },
        { label: "Meta description", apply: () => setText("Count characters with and without spaces, lines and UTF-8 bytes. Emoji and accented letters count as one character.") },
      ]}
      inputs={<TextArea label="Your text" rows={10} value={text} onChange={setText} placeholder="Type or paste text…" />}
      result={
        <Result copy={r ? String(r.characters) : undefined}>
          {tooLong ? (
            <TooLong />
          ) : (
            r && (
              <>
                <Headline>{f.num(r.characters)} characters</Headline>
                <Stats
                  items={[
                    ["Without spaces", f.num(r.noSpaces)],
                    ["Lines", f.num(r.lines)],
                    ["UTF-8 bytes", f.num(r.bytes)],
                    ["UTF-16 units", f.num(r.utf16Units)],
                  ]}
                />
              </>
            )
          )}
        </Result>
      }
    />
  );
}

const CASE_LABELS: Record<CaseName, string> = {
  upper: "UPPER CASE",
  lower: "lower case",
  title: "Title Case",
  sentence: "Sentence case",
  camel: "camelCase",
  pascal: "PascalCase",
  snake: "snake_case",
  kebab: "kebab-case",
  constant: "CONSTANT_CASE",
};

export function CaseConverter() {
  const [text, setText] = useState("the quick brown fox jumps over the lazy dog");
  const [to, setTo] = useState<CaseName>("title");
  const deferred = useDeferredValue(text);
  const tooLong = deferred.length > MAX_TEXT;
  const out = tooLong ? "" : convertCase(deferred, to);
  return (
    <ToolLayout
      onReset={() => setText("")}
      examples={[
        { label: "Headline", apply: () => (setText("the lord of the rings: the return of the king"), setTo("title")) },
        { label: "Variable name", apply: () => (setText("user account ID"), setTo("camel")) },
      ]}
      inputs={
        <>
          <TextArea label="Your text" rows={6} value={text} onChange={setText} placeholder="Type or paste text…" />
          <Segmented label="Convert to" value={to} onChange={setTo} options={CASES.map((c) => [c, CASE_LABELS[c]])} />
        </>
      }
      result={<Result copy={out}>{tooLong ? <TooLong /> : <OutputBox mono={!["upper", "lower", "title", "sentence"].includes(to)}>{out}</OutputBox>}</Result>}
    />
  );
}

export function DuplicateLineRemover() {
  const init = "apple\nBanana\napple\ncherry\n  banana  \n\nCherry\ndate";
  const [text, setText] = useState(init);
  const [opts, setOpts] = useState({ ignoreCase: true, trim: true, removeEmpty: true });
  const deferred = useDeferredValue(text);
  const f = useFormat();
  const tooLong = deferred.length > MAX_TEXT;
  const r = tooLong ? null : removeDuplicateLines(deferred, opts);
  return (
    <ToolLayout
      onReset={() => setText("")}
      examples={[{ label: "Messy list", apply: () => setText(init) }]}
      inputs={
        <>
          <TextArea label="Your list (one item per line)" rows={10} value={text} onChange={setText} placeholder="Paste lines here…" />
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Toggle label="Ignore case" checked={opts.ignoreCase} onChange={(ignoreCase) => setOpts({ ...opts, ignoreCase })} />
            <Toggle label="Trim spaces" checked={opts.trim} onChange={(trim) => setOpts({ ...opts, trim })} />
            <Toggle label="Remove empty lines" checked={opts.removeEmpty} onChange={(removeEmpty) => setOpts({ ...opts, removeEmpty })} />
          </div>
        </>
      }
      result={
        <Result copy={r?.output}>
          {tooLong ? (
            <TooLong />
          ) : (
            r && (
              <>
                <Stats items={[["Lines kept", f.num(r.kept)], ["Duplicates removed", f.num(r.duplicates)], ["Empty removed", f.num(r.empty)]]} />
                <OutputBox>{r.output}</OutputBox>
              </>
            )
          )}
        </Result>
      }
    />
  );
}
