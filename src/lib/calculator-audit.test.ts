import test from "node:test";
import assert from "node:assert/strict";
import { calculators, categories, getCalculator } from "@/lib/data";
import { defaultLocale, isLocale, publicLocales } from "@/lib/i18n";
import { localizeCalculator } from "@/lib/localized-content";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

test("every published calculator has a complete, non-empty content surface", () => {
  const failures: string[] = [];
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    const requiredStringFields: Array<keyof typeof calculator> = [
      "name", "slug", "h1", "shortDescription", "longDescription", "intro", "formulaExplanation"
    ];
    for (const field of requiredStringFields) {
      const value = calculator[field];
      if (!isNonEmptyString(value)) {
        failures.push(`${calculator.slug}: missing or empty ${field}`);
      }
    }
    if (!Array.isArray(calculator.howToUse) || calculator.howToUse.length === 0) {
      failures.push(`${calculator.slug}: howToUse must be a non-empty array`);
    }
    if (!Array.isArray(calculator.examples) || calculator.examples.length === 0) {
      failures.push(`${calculator.slug}: examples must be a non-empty array`);
    }
    if (!Array.isArray(calculator.faqs) || calculator.faqs.length === 0) {
      failures.push(`${calculator.slug}: faqs must be a non-empty array`);
    }
    for (const faq of calculator.faqs) {
      if (!isNonEmptyString(faq.question) || !isNonEmptyString(faq.answer)) {
        failures.push(`${calculator.slug}: every FAQ must have a non-empty question and answer`);
      }
    }
  }
  assert.deepEqual(failures, [], `content surface failures: ${failures.slice(0, 5).join(" | ")}`);
});

test("every calculator's relatedSlugs reference an existing published calculator", () => {
  const slugs = new Set(calculators.filter((c) => c.status === "published").map((c) => c.slug));
  const failures: string[] = [];
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    for (const related of calculator.relatedSlugs) {
      if (!slugs.has(related)) {
        failures.push(`${calculator.slug}: related slug "${related}" not found in published set`);
      }
    }
    // Also detect self-references
    if (calculator.relatedSlugs.includes(calculator.slug)) {
      failures.push(`${calculator.slug}: relatedSlugs must not include the calculator itself`);
    }
  }
  assert.deepEqual(failures, [], `related slug failures: ${failures.slice(0, 5).join(" | ")}`);
});

test("every calculator's field and result keys are unique", () => {
  const failures: string[] = [];
  for (const calculator of calculators) {
    const fieldKeys = new Set<string>();
    for (const field of calculator.fields) {
      if (fieldKeys.has(field.key)) {
        failures.push(`${calculator.slug}: duplicate field key "${field.key}"`);
      }
      fieldKeys.add(field.key);
    }
    const resultKeys = new Set<string>();
    for (const result of calculator.results) {
      if (resultKeys.has(result.key)) {
        failures.push(`${calculator.slug}: duplicate result key "${result.key}"`);
      }
      resultKeys.add(result.key);
    }
  }
  assert.deepEqual(failures, [], `key uniqueness failures: ${failures.slice(0, 5).join(" | ")}`);
});

test("every calculator's categoryId maps to a published category", () => {
  const categoryIds = new Set(categories.map((c) => c.id));
  const failures: string[] = [];
  for (const calculator of calculators) {
    if (!categoryIds.has(calculator.categoryId)) {
      failures.push(`${calculator.slug}: unknown categoryId ${calculator.categoryId}`);
    }
  }
  assert.deepEqual(failures, [], `category failures: ${failures.slice(0, 5).join(" | ")}`);
});

test("every published calculator has a localized name in every public locale", () => {
  const failures: string[] = [];
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    for (const locale of publicLocales) {
      if (!isLocale(locale)) continue;
      const localized = localizeCalculator(calculator, locale);
      if (!isNonEmptyString(localized.name)) {
        failures.push(`${calculator.slug}/${locale}: missing localized name`);
      }
      if (!isNonEmptyString(localized.shortDescription)) {
        failures.push(`${calculator.slug}/${locale}: missing localized shortDescription`);
      }
    }
  }
  assert.deepEqual(failures, [], `i18n coverage failures: ${failures.slice(0, 5).join(" | ")}`);
});

test("every calculator's slug is unique and url-safe", () => {
  const seen = new Map<string, string>();
  const failures: string[] = [];
  const slugRe = /^[a-z0-9-]+$/;
  for (const calculator of calculators) {
    if (!slugRe.test(calculator.slug)) {
      failures.push(`${calculator.slug}: slug contains non-url-safe characters`);
    }
    const existing = seen.get(calculator.slug);
    if (existing) {
      failures.push(`${calculator.slug}: duplicated slug (also used by ${existing})`);
    }
    seen.set(calculator.slug, calculator.slug);
  }
  assert.deepEqual(failures, [], `slug failures: ${failures.slice(0, 5).join(" | ")}`);
});

test("getCalculator returns the right entry for every published slug", () => {
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    const fetched = getCalculator(calculator.slug);
    assert.ok(fetched, `${calculator.slug}: getCalculator should find a published calculator`);
    assert.equal(fetched?.slug, calculator.slug);
  }
});

test("default locale is in public locales", () => {
  assert.ok(publicLocales.includes(defaultLocale));
});
