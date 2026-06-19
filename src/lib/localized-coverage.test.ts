import assert from "node:assert/strict";
import test from "node:test";
import { calculators } from "./data";
import { localizeCalculator } from "./localized-content";

const CATEGORY_SLUGS = new Set([
  "health",
  "finance",
  "math",
  "conversion",
  "date-time",
  "core-tools",
  "transit-mobility",
  "home-family",
  "lifestyle",
  "text",
  "tech",
  "sports",
  "time-tools",
  "media-tools"
]);

function hasChinese(text: string) {
  return /[\u4e00-\u9fff]/.test(text);
}

test("every calculator localizes to a Chinese name in zh-TW", () => {
  const missing: string[] = [];
  for (const calculator of calculators) {
    if (CATEGORY_SLUGS.has(calculator.slug)) {
      continue;
    }
    const localized = localizeCalculator(calculator, "zh-TW");
    if (!hasChinese(localized.name)) {
      missing.push(calculator.slug);
    }
  }
  assert.deepEqual(missing, [], `Calculators without Chinese name in zh-TW: ${missing.join(", ")}`);
});

test("zh-TW localized calculator names are not identical to English", () => {
  const sameAsEnglish: string[] = [];
  for (const calculator of calculators) {
    if (CATEGORY_SLUGS.has(calculator.slug)) {
      continue;
    }
    const localized = localizeCalculator(calculator, "zh-TW");
    if (localized.name === calculator.name) {
      sameAsEnglish.push(calculator.slug);
    }
  }
  assert.deepEqual(sameAsEnglish, [], `Calculators still showing English name in zh-TW: ${sameAsEnglish.join(", ")}`);
});
