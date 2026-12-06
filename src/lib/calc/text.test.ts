import { describe, expect, it } from "vitest";
import { charStats, convertCase, removeDuplicateLines, textStats, wordCount } from "./text";

describe("wordCount / textStats", () => {
  it("counts words, sentences and paragraphs", () => {
    const t = "Hello world. This is Kittara!\n\nSecond paragraph here?";
    expect(textStats(t)).toMatchObject({ words: 8, sentences: 3, paragraphs: 2 });
  });
  it("treats contractions and hyphenless numbers sensibly", () => {
    expect(wordCount("Don't stop: 3.5 million users")).toBe(5);
  });
  it("empty and whitespace-only text is zero", () => {
    expect(textStats("")).toMatchObject({ words: 0, sentences: 0, paragraphs: 0, characters: 0 });
    expect(textStats("   \n\n ")).toMatchObject({ words: 0, sentences: 0, paragraphs: 0 });
  });
  it("counts non-Latin words", () => expect(wordCount("Привет мир")).toBe(2));
});

describe("charStats", () => {
  it("counts user-perceived characters, not code units", () => {
    const t = "Hi 👋🏽 é";
    expect(charStats(t)).toMatchObject({ characters: 6, noSpaces: 4, utf16Units: 9, bytes: 14 });
  });
  it("counts lines with any line ending", () => {
    expect(charStats("a\r\nb\nc\rd").lines).toBe(4);
    expect(charStats("").lines).toBe(0);
  });
});

describe("convertCase", () => {
  const s = "the quick brownFox jumps_over the-lazy dog";
  it("code cases split on spaces, underscores, hyphens and camel humps", () => {
    expect(convertCase(s, "camel")).toBe("theQuickBrownFoxJumpsOverTheLazyDog");
    expect(convertCase(s, "pascal")).toBe("TheQuickBrownFoxJumpsOverTheLazyDog");
    expect(convertCase(s, "snake")).toBe("the_quick_brown_fox_jumps_over_the_lazy_dog");
    expect(convertCase(s, "kebab")).toBe("the-quick-brown-fox-jumps-over-the-lazy-dog");
    expect(convertCase(s, "constant")).toBe("THE_QUICK_BROWN_FOX_JUMPS_OVER_THE_LAZY_DOG");
    expect(convertCase("parseHTTPResponse", "snake")).toBe("parse_http_response");
  });
  it("title case keeps small words lower except at the start", () => {
    expect(convertCase("the lord of the rings: the return of the king", "title")).toBe("The Lord of the Rings: The Return of the King");
  });
  it("sentence case capitalises after sentence ends", () => {
    expect(convertCase("HELLO THERE. how ARE you? fine!", "sentence")).toBe("Hello there. How are you? Fine!");
  });
  it("handles accents", () => {
    expect(convertCase("élan vital", "upper")).toBe("ÉLAN VITAL");
    expect(convertCase("ÉCOLE normale", "pascal")).toBe("ÉcoleNormale");
  });
});

describe("removeDuplicateLines", () => {
  it("keeps the first occurrence in order", () => {
    expect(removeDuplicateLines("b\na\nb\nc\na", { ignoreCase: false, trim: false, removeEmpty: false })).toEqual({ output: "b\na\nc", total: 5, kept: 3, duplicates: 2, empty: 0 });
  });
  it("options: ignore case, trim, drop empty lines", () => {
    const r = removeDuplicateLines("Apple\n apple \n\nAPPLE\nPear\n", { ignoreCase: true, trim: true, removeEmpty: true });
    expect(r).toMatchObject({ output: "Apple\nPear", duplicates: 2, empty: 2 });
  });
  it("without trim, whitespace makes lines different", () => {
    expect(removeDuplicateLines("a\na ", { ignoreCase: false, trim: false, removeEmpty: false }).kept).toBe(2);
  });
});
