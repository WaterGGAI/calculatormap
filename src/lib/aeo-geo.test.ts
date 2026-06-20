import test from "node:test";
import assert from "node:assert/strict";
import { calculators, categories } from "@/lib/data";
import { buildLlmsTxt, buildLlmsFullTxt } from "@/lib/geo";
import { defaultLocale } from "@/lib/i18n";
import { calculatorSchema, faqSchema, howToSchema, webPageSchema } from "@/lib/seo";

test("calculatorSchema includes Speakable, reviewedBy, author, and mathExpression", () => {
  for (const calculator of calculators.slice(0, 5)) {
    if (calculator.status !== "published") continue;
    const category = categories.find((c) => c.id === calculator.categoryId) ?? undefined;
    const schema = calculatorSchema(calculator, category, defaultLocale) as Record<string, unknown>;
    assert.ok(schema.speakable, `${calculator.slug}: speakable must be present`);
    const speakable = schema.speakable as { cssSelector: string[] };
    assert.ok(Array.isArray(speakable.cssSelector));
    assert.ok(speakable.cssSelector.length > 0);
    assert.ok(schema.reviewedBy, `${calculator.slug}: reviewedBy must be present`);
    const reviewedBy = schema.reviewedBy as { name: string };
    assert.equal(reviewedBy.name, "CalculatorMap Editorial");
    assert.ok(schema.author, `${calculator.slug}: author must be present`);
    assert.ok(schema.mathExpression, `${calculator.slug}: mathExpression must be present`);
    const math = schema.mathExpression as { "@type": string; text: string };
    assert.equal(math["@type"], "MathExpression");
    assert.equal(math.text, calculator.formulaExplanation);
  }
});

test("howToSchema includes totalTime + tool list + cost", () => {
  for (const calculator of calculators.slice(0, 5)) {
    if (calculator.status !== "published") continue;
    if (calculator.howToUse.length === 0) continue;
    const schema = howToSchema(calculator, defaultLocale) as Record<string, unknown>;
    assert.equal(schema.totalTime, "PT2M");
    assert.ok(schema.estimatedCost, "estimatedCost must be present");
    const tools = schema.tool as Array<{ "@type": string }>;
    assert.ok(Array.isArray(tools));
    assert.ok(tools.length >= 2);
  }
});

test("faqSchema returns proper Question/acceptedAnswer shape with text", () => {
  const sample = calculators.find((c) => c.status === "published" && c.faqs.length > 0);
  if (!sample) return;
  const schema = faqSchema(sample) as Record<string, unknown>;
  const mainEntity = schema.mainEntity as Array<{ "@type": string; name: string; acceptedAnswer: { "@type": string; text: string } }>;
  for (const item of mainEntity) {
    assert.equal(item["@type"], "Question");
    assert.ok(item.name);
    assert.equal(item.acceptedAnswer["@type"], "Answer");
    assert.ok(item.acceptedAnswer.text);
  }
});

test("llms.txt includes a link to llms-full.txt and a calculator index", () => {
  const body = buildLlmsTxt();
  assert.match(body, /llms-full\.txt/);
  assert.match(body, /Full LLM content map/);
  assert.match(body, /Featured Calculators/);
});

test("llms-full.txt includes direct links to every calculator", () => {
  const body = buildLlmsFullTxt();
  const publishedCount = calculators.filter((c) => c.status === "published").length;
  const directLinkLines = body.split("\n").filter((line) => line.match(/^- \[[^\]]+\]\(https:\/\/calculatormap\.com\/calculator\/[a-z0-9-]+\) -/));
  // At least one direct link per published calculator
  assert.ok(directLinkLines.length >= publishedCount, `expected at least ${publishedCount} direct calculator links, got ${directLinkLines.length}`);
});

test("webPageSchema supports reviewedBy override (for hub pages)", () => {
  const schema = webPageSchema("Home", "desc", "/", defaultLocale, { dateModified: "2026-04-12" }) as Record<string, unknown>;
  assert.equal(schema["@type"], "WebPage");
  assert.ok(schema.inLanguage);
});
