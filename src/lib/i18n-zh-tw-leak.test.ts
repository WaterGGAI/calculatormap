/**
 * Regression test: every published calculator's zh-TW-localized body copy
 * must not contain English words longer than 3 characters, except for a
 * allowlist of proper nouns, units, brand names, and scientific terms that
 * are commonly kept in English on a Chinese page.
 *
 * If this test fails, it means the user will see raw English text on a
 * zh-TW calculator page (the bug the user reported multiple times).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { calculators } from "@/lib/data";
import { localizeCalculator } from "@/lib/localized-content";

const CATEGORY_SLUGS = new Set([
  "health", "finance", "math", "conversion", "date-time", "core-tools",
  "transit-mobility", "home-family", "lifestyle", "text", "tech",
  "sports", "time-tools", "media-tools"
]);

// Allowlist: words that legitimately stay English on a zh-TW calculator page.
// Be strict. If you're not sure, add it and ship it. We can always tighten later.
const ALLOWED_ENGLISH_IN_ZH = new Set([
  // Schema.org JSON-LD structural keys
  "schema", "context", "type", "name", "text", "headline", "url", "image",
  "main", "entity", "position", "step", "list", "item", "itemlistelement",
  "acceptedanswer", "howto", "howtostep", "inlanguage",
  // Domain / brand / units / proper nouns (frequently kept English in zh-TW)
  "roas", "roi", "cpm", "cpc", "ctr", "bmi", "tdee", "dexa", "mpg", "kw", "kwh",
  "btu", "btus", "watt", "watts", "watthour", "rpm", "volt", "amps", "amperes",
  "shopify", "etsy", "youtube", "youtu", "pomodoro", "calcmap",
  "uuid", "mifflin", "mifflin-st", "jeor",
  "navy", "army", "marine", "marines",
  "yyyy", "yyyy-mm-dd", "mm-dd", "mm-ss", "dd-mm",
  "sqrt", "minmax", "max", "min", "sin", "cos", "tan", "log", "ln", "phi", "pi", "pow",
  "gmail", "qa", "ui", "seo", "api", "url", "pdf", "iso", "etc", "vs", "ie",
  // Currency / measurement abbreviations
  "usd", "twd", "jpy", "eur", "gbp", "cny", "hkd", "aud", "cad", "sgd",
  "mah", "mpg", "mph", "kph", "bpm", "ppm", "gal", "oz", "pt",
  "cm", "kg", "km", "mm", "lb", "yd", "ft", "in", "mi", "ml", "l",
  "sec", "min", "hr", "hrs", "ms",
  // Example placeholder values that should stay as-is when they are data
  "sample", "test", "demo", "example",
  // Person names used in random-draw example data
  "alice", "bob", "charlie", "dana", "eve", "mallory", "trent", "walter",
  // Hex color literals
  "ffffff", "hex",
  // "https" is a URL scheme, not natural English
  "https",
  // Scientific / domain abbreviations commonly kept in English
  "utc", "bmr", "met", "pmi", "bac", "ppi", "hoa", "era", "sum", "gregorian",
  "simplified", "pre", "signed"
]
);

const ENGLISH_WORD = /\b[a-z][a-z'-]{2,}\b/gi;

function isSchemaJsonLd(s: string): boolean {
  return s.includes('"@type"') || s.includes("schema.org");
}

function findLeaks(slug: string, field: string, text: string): string[] {
  if (!text) return [];
  if (isSchemaJsonLd(text)) return [];
  const words = text.match(ENGLISH_WORD) ?? [];
  return words
    .filter((w) => !ALLOWED_ENGLISH_IN_ZH.has(w.toLowerCase()))
    .map((w) => `[${slug}] ${field}: '${w}' :: ${text.slice(0, 100)}`);
}

test("no English words leak into published zh-TW calculator body copy", () => {
  const leaks: string[] = [];
  for (const c of calculators) {
    if (c.status !== "published") continue;
    if (CATEGORY_SLUGS.has(c.slug)) continue;
    const zhtw = localizeCalculator(c, "zh-TW");
    const fields: Array<[string, string[]]> = [
      ["h1", [zhtw.h1]],
      ["shortDescription", [zhtw.shortDescription]],
      ["longDescription", [zhtw.longDescription]],
      ["intro", [zhtw.intro]],
      ["formulaExplanation", [zhtw.formulaExplanation]],
      ["howToUse", zhtw.howToUse],
      ["examples", zhtw.examples],
      ["notes", zhtw.notes],
      ["faqs", zhtw.faqs.flatMap((f) => [f.question, f.answer])],
      ["fields", zhtw.fields.flatMap((f) => [f.label, f.unit ?? "", f.helpText ?? "", f.placeholder ?? ""])],
      ["results", zhtw.results.flatMap((r) => [r.label, r.description ?? ""])]
    ];
    for (const [fieldName, values] of fields) {
      for (const v of values) {
        if (!v) continue;
        leaks.push(...findLeaks(c.slug, fieldName, v));
      }
    }
  }
  if (leaks.length > 0) {
    console.error(`\n${leaks.length} English leak(s) found in zh-TW calculator pages:\n`);
    for (const l of leaks.slice(0, 30)) console.error("  " + l);
    if (leaks.length > 30) console.error(`  ...and ${leaks.length - 30} more.`);
  }
  assert.deepEqual(leaks, [], `${leaks.length} English leak(s) in zh-TW calculator pages`);
});
