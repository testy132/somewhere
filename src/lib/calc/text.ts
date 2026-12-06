const words = new Intl.Segmenter("en", { granularity: "word" });
const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });

export const MAX_TEXT = 5_000_000; // characters; keeps the tab responsive

export function wordCount(text: string) {
  let n = 0;
  for (const s of words.segment(text)) if (s.isWordLike) n++;
  return n;
}

export function textStats(text: string) {
  const w = wordCount(text);
  let sentenceCount = 0;
  for (const s of sentences.segment(text)) if (/[\p{L}\p{N}]/u.test(s.segment)) sentenceCount++;
  return {
    words: w,
    characters: charStats(text).characters,
    sentences: sentenceCount,
    paragraphs: text.split(/\n\s*\n/).filter((p) => p.trim()).length,
    readingMinutes: w / 238, // average silent reading speed for adults
    speakingMinutes: w / 150,
  };
}

export function charStats(text: string) {
  let characters = 0;
  let noSpaces = 0;
  for (const { segment } of graphemes.segment(text)) {
    characters++;
    if (!/^\s+$/u.test(segment)) noSpaces++;
  }
  return {
    characters,
    noSpaces,
    utf16Units: text.length,
    bytes: new TextEncoder().encode(text).length,
    lines: text === "" ? 0 : text.split(/\r\n|\r|\n/).length,
  };
}

// ---------- Case converter ----------

export const CASES = ["upper", "lower", "title", "sentence", "camel", "pascal", "snake", "kebab", "constant"] as const;
export type CaseName = (typeof CASES)[number];

const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "the", "to", "up", "via"]);

function splitWords(text: string) {
  return text
    .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

const cap = (w: string) => w.charAt(0).toLocaleUpperCase("en") + w.slice(1).toLocaleLowerCase("en");

export function convertCase(text: string, to: CaseName): string {
  switch (to) {
    case "upper":
      return text.toLocaleUpperCase("en");
    case "lower":
      return text.toLocaleLowerCase("en");
    case "title": {
      let i = 0;
      return text.replace(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu, (w, offset: number) => {
        const first = i++ === 0 || /[.!?:]\s*$/.test(text.slice(0, offset));
        return !first && SMALL_WORDS.has(w.toLowerCase()) ? w.toLowerCase() : cap(w);
      });
    }
    case "sentence":
      return text.toLocaleLowerCase("en").replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, pre: string, ch: string) => pre + ch.toLocaleUpperCase("en"));
    case "camel":
      return splitWords(text).map((w, i) => (i === 0 ? w.toLocaleLowerCase("en") : cap(w))).join("");
    case "pascal":
      return splitWords(text).map(cap).join("");
    case "snake":
      return splitWords(text).join("_").toLocaleLowerCase("en");
    case "kebab":
      return splitWords(text).join("-").toLocaleLowerCase("en");
    case "constant":
      return splitWords(text).join("_").toLocaleUpperCase("en");
  }
}

// ---------- Duplicate lines ----------

export function removeDuplicateLines(text: string, opts: { ignoreCase: boolean; trim: boolean; removeEmpty: boolean }) {
  const seen = new Set<string>();
  const kept: string[] = [];
  const lines = text === "" ? [] : text.split(/\r\n|\r|\n/);
  let duplicates = 0;
  let empty = 0;
  for (const line of lines) {
    const shown = opts.trim ? line.trim() : line;
    if (opts.removeEmpty && shown.trim() === "") {
      empty++;
      continue;
    }
    const key = opts.ignoreCase ? shown.toLocaleLowerCase("en") : shown;
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    kept.push(shown);
  }
  return { output: kept.join("\n"), total: lines.length, kept: kept.length, duplicates, empty };
}
