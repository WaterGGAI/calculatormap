import { test } from "node:test";
import assert from "node:assert/strict";
import { getCalculatorVisualTheme } from "@/lib/calculator-visuals";
import { categories } from "@/lib/data";

test("getCalculatorVisualTheme returns default for null", () => {
  const visual = getCalculatorVisualTheme(null);
  assert.equal(visual.code, "CM");
  assert.match(visual.imageUrl, /^data:image\/svg\+xml/);
  assert.match(visual.imageAlt, /CalculatorMap/);
});

test("getCalculatorVisualTheme returns default for unknown slug", () => {
  const visual = getCalculatorVisualTheme({ id: 999, slug: "nonexistent" } as never);
  assert.equal(visual.code, "CM");
});

test("every published category has a visual theme with inline SVG image", () => {
  for (const category of categories) {
    const visual = getCalculatorVisualTheme(category);
    assert.ok(visual.imageUrl.startsWith("data:image/svg+xml"), `${category.slug} should have inline SVG`);
    assert.ok(visual.imageAlt.length > 0, `${category.slug} should have alt text`);
    assert.ok(visual.panelClass.length > 0, `${category.slug} should have panel class`);
    assert.ok(visual.overlayClass.length > 0, `${category.slug} should have overlay class`);
  }
});
