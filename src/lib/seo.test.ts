import { test } from "node:test";
import assert from "node:assert/strict";
import { collectionPageSchema, webPageSchema } from "@/lib/seo";
import { defaultLocale } from "@/lib/i18n";

test("collectionPageSchema defaults to base shape", () => {
  const schema = collectionPageSchema("Finance Calculators", "desc", "/category/finance");
  assert.equal(schema["@type"], "CollectionPage");
  assert.equal(schema.name, "Finance Calculators");
  assert.equal(schema.inLanguage, "en");
  assert.ok(schema.isPartOf);
});

test("collectionPageSchema includes dateModified when provided", () => {
  const schema = collectionPageSchema("Finance", "d", "/category/finance", defaultLocale, {
    dateModified: "2026-04-12T00:00:00.000Z"
  });
  assert.equal(schema.dateModified, "2026-04-12T00:00:00.000Z");
  assert.equal(schema.datePublished, "2026-04-12T00:00:00.000Z");
});

test("webPageSchema has @id + publisher + inLanguage", () => {
  const schema = webPageSchema("Home", "desc", "/", defaultLocale, { dateModified: "2026-04-12" });
  assert.equal(schema["@type"], "WebPage");
  assert.match(String(schema["@id"]), /#webpage/);
  assert.equal(schema.inLanguage, "en");
  assert.ok(schema.publisher);
});
