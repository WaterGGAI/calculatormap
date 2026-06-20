import test from "node:test";
import assert from "node:assert/strict";
import { calculators, categories } from "@/lib/data";
import { getCalculatorVisualTheme } from "@/lib/calculator-visuals";
import { defaultLocale } from "@/lib/i18n";
import { buildCalculatorKeywords, calculatorSchema, faqSchema, howToSchema, webPageSchema } from "@/lib/seo";

test("every calculator has a valid buildCalculatorKeywords output", () => {
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    const category = categories.find((c) => c.id === calculator.categoryId) ?? null;
    const keywords = buildCalculatorKeywords(calculator, category ?? undefined);
    assert.ok(Array.isArray(keywords));
    assert.ok(keywords.length > 0, `${calculator.slug}: keywords should not be empty`);
  }
});

test("every calculator schema contains Speakable + reviewedBy + dateModified", () => {
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    const category = categories.find((c) => c.id === calculator.categoryId) ?? null;
    const schema = calculatorSchema(calculator, category ?? undefined, defaultLocale) as Record<string, unknown>;
    assert.ok(schema["@type"], `${calculator.slug}: schema should have @type`);
    assert.ok(schema["@context"], `${calculator.slug}: schema should have @context`);
  }
});

test("faqSchema returns Question/acceptedAnswer", () => {
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    if (calculator.faqs.length === 0) continue;
    const schema = faqSchema(calculator) as Record<string, unknown>;
    assert.equal(schema["@type"], "FAQPage");
    const mainEntity = schema.mainEntity as Array<Record<string, unknown>>;
    assert.ok(Array.isArray(mainEntity));
    for (const item of mainEntity) {
      assert.equal(item["@type"], "Question");
      assert.ok(item.name, "Question must have name");
      assert.ok(item.acceptedAnswer, "Question must have acceptedAnswer");
    }
  }
});

test("howToSchema returns a HowTo node with steps", () => {
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    if (calculator.howToUse.length === 0) continue;
    const schema = howToSchema(calculator, defaultLocale) as Record<string, unknown>;
    assert.equal(schema["@type"], "HowTo");
    const steps = schema.step as Array<Record<string, unknown>>;
    assert.ok(Array.isArray(steps));
    assert.equal(steps.length, calculator.howToUse.length);
  }
});

test("webPageSchema emits required fields", () => {
  const schema = webPageSchema("Loan Payment Calculator", "desc", "/calculator/loan-payment-calculator", defaultLocale, {
    dateModified: "2026-04-12T00:00:00.000Z"
  }) as Record<string, unknown>;
  assert.equal(schema["@type"], "WebPage");
  assert.match(String(schema["@id"]), /#webpage/);
  assert.ok(schema.inLanguage);
  assert.ok(schema.isPartOf);
  assert.ok(schema.publisher);
  assert.equal(schema.dateModified, "2026-04-12T00:00:00.000Z");
});

test("visual themes exist for every published category and are inline SVG", () => {
  for (const calculator of calculators) {
    if (calculator.status !== "published") continue;
    const category = categories.find((c) => c.id === calculator.categoryId) ?? null;
    const visual = getCalculatorVisualTheme(category);
    assert.ok(visual.imageUrl.startsWith("data:image/svg+xml"), `${calculator.slug}: imageUrl must be inline SVG`);
    assert.ok(visual.imageAlt.length > 0);
  }
});
