import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOgSvg, buildDefaultOgSvg } from "@/lib/og/og-svg";
import { paletteForCategoryCode } from "@/lib/og/category-og";

test("buildOgSvg returns well-formed SVG", () => {
  const svg = buildOgSvg({
    palette: paletteForCategoryCode("FIN"),
    eyebrow: "Finance",
    title: "Loan Payment Calculator",
    description: "Estimate your monthly payments with a clear formula.",
    chips: ["payments", "savings", "pricing"],
    brandCode: "FIN",
    brandLabel: "CalculatorMap",
    url: "calculatormap.com/calculator/loan"
  });
  assert.match(svg, /^<svg /);
  assert.match(svg, /<\/svg>$/);
  assert.match(svg, /Loan Payment/);
  assert.match(svg, /Calculator/);
  assert.match(svg, /FINANCE/);
  assert.match(svg, /payments/i);
  assert.match(svg, /FIN/);
  assert.match(svg, /viewBox="0 0 1200 630"/);
  assert.match(svg, /width="1200" height="630"/);
});

test("buildOgSvg escapes XML special characters", () => {
  const svg = buildOgSvg({
    palette: paletteForCategoryCode("CM"),
    eyebrow: "Test < & >",
    title: "Calculator & 'quote' \"double\"",
    description: "Special <chars> & ampersands",
    chips: ["a & b"],
    brandCode: "CM",
    brandLabel: "CM",
    url: "https://example.com"
  });
  assert.match(svg, /TEST/);  // eyebrow is uppercased, escaping is the same
  // original unescaped string should not appear
  assert.doesNotMatch(svg, /Calculator & .quote./);
});

test("buildOgSvg truncates long input", () => {
  const longTitle = "x".repeat(500);
  const svg = buildOgSvg({
    palette: paletteForCategoryCode("CM"),
    eyebrow: "X",
    title: longTitle,
    description: longTitle,
    chips: [],
    brandCode: "X",
    brandLabel: "X",
    url: "https://x.com"
  });
  assert.ok(svg.length < 4000, "SVG should be small for long inputs (capped chars)");
  assert.match(svg, /…/);
});

test("buildDefaultOgSvg produces a brand-safe fallback", () => {
  const svg = buildDefaultOgSvg("CalculatorMap", "calculatormap.com");
  assert.match(svg, /CalculatorMap/);
  assert.match(svg, /calculatormap\.com/);
  assert.match(svg, /Online calculators/);
});
