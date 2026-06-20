import { test } from "node:test";
import assert from "node:assert/strict";
import { categoryHeroConfig } from "@/lib/category-visuals";
import { paletteForCategoryCode, paletteForCategorySlug, OG_IMAGE_SIZE } from "@/lib/og/category-og";

test("OG_IMAGE_SIZE is 1200x630", () => {
  assert.deepEqual(OG_IMAGE_SIZE, { width: 1200, height: 630 });
});

test("paletteForCategoryCode returns known palette", () => {
  const finance = paletteForCategoryCode("FIN");
  assert.equal(finance.from, "#0d2c2a");
  assert.match(finance.accent, /^#/);
});

test("paletteForCategoryCode returns CalculatorMap palette for unknown", () => {
  const fallback = paletteForCategoryCode("ZZZZ");
  assert.equal(fallback.from, "#08211f");
});

test("paletteForCategorySlug aligns with categoryHeroConfig", () => {
  const slugs = ["finance", "health", "math", "tech", "text", "date-time", "transit-mobility", "home-family", "lifestyle", "conversion", "core-tools"];
  for (const slug of slugs) {
    const hero = categoryHeroConfig(slug);
    const palette = paletteForCategorySlug(slug);
    assert.equal(palette.from, paletteForCategoryCode(hero.code).from, `palette mismatch for ${slug}`);
  }
});

test("paletteForCategoryCode maps all 14 known categories", () => {
  const expected = ["FIN", "HLT", "MAT", "CVT", "DAT", "TRV", "HOM", "LFE", "TXT", "TEC", "TOL", "SPT", "MED", "CM"];
  for (const code of expected) {
    const palette = paletteForCategoryCode(code);
    assert.ok(palette.from, `palette for ${code} should have from`);
    assert.ok(palette.accent, `palette for ${code} should have accent`);
  }
});
