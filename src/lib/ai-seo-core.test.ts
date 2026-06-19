import assert from "node:assert/strict";
import test from "node:test";
import { parseAiSeoBundle } from "./ai-seo-core";
import type { Calculator } from "./calculators/types";

const fallback: Calculator = {
  id: 1,
  categoryId: 1,
  name: "BMI Calculator",
  slug: "bmi-calculator",
  h1: "BMI Calculator",
  shortDescription: "Estimate body mass index",
  longDescription: "",
  intro: "Body mass index helps you compare your weight to a healthy range.",
  howToUse: ["Enter height", "Enter weight"],
  formulaExplanation: "BMI is weight in kg divided by height in meters squared.",
  examples: ["70kg / 1.75m -> 22.9"],
  notes: [],
  formulaType: "bmi",
  fields: [],
  results: [],
  faqs: [
    { question: "What is BMI?", answer: "A number that estimates body fat from height and weight." }
  ],
  relatedSlugs: [],
  status: "published",
  updatedAt: "2026-04-12",
  seo: { title: "BMI Calculator", description: "Estimate body mass index.", canonical: "/calculator/bmi-calculator", robots: "index,follow" }
};

test("parseAiSeoBundle accepts clean JSON", () => {
  const result = parseAiSeoBundle(
    JSON.stringify({
      seoTitle: "BMI Calculator: Estimate Your Body Mass Index",
      metaDescription: "Use this BMI calculator to estimate body mass index from height and weight. Quick formula and BMI class guide.",
      h1: "BMI Calculator",
      intro: "Body mass index is a quick screening number that compares weight and height.",
      formulaExplanation: "BMI equals kilograms divided by meters squared.",
      faqs: [
        { question: "What does BMI mean?", answer: "It places you in one of four weight classes." }
      ]
    }),
    fallback
  );
  assert.equal(result.ok, true);
});

test("parseAiSeoBundle strips markdown fences", () => {
  const result = parseAiSeoBundle(
    "```json\n" +
      JSON.stringify({
        seoTitle: "BMI Calculator: Estimate Your Body Mass Index",
        metaDescription: "Use this BMI calculator to estimate body mass index from height and weight. Quick formula and BMI class guide.",
        h1: "BMI Calculator",
        intro: "Body mass index is a quick screening number that compares weight and height.",
        formulaExplanation: "BMI equals kilograms divided by meters squared.",
        faqs: [{ question: "What does BMI mean?", answer: "It places you in one of four weight classes." }]
      }) +
      "\n```",
    fallback
  );
  assert.equal(result.ok, true);
});

test("parseAiSeoBundle recovers from prose-wrapped JSON", () => {
  const result = parseAiSeoBundle(
    "Here you go:\n" +
      JSON.stringify({
        seoTitle: "BMI Calculator: Estimate Your Body Mass Index",
        metaDescription: "Use this BMI calculator to estimate body mass index from height and weight. Quick formula and BMI class guide.",
        h1: "BMI Calculator",
        intro: "Body mass index is a quick screening number that compares weight and height.",
        formulaExplanation: "BMI equals kilograms divided by meters squared.",
        faqs: [{ question: "What does BMI mean?", answer: "It places you in one of four weight classes." }]
      }),
    fallback
  );
  assert.equal(result.ok, true);
});

test("parseAiSeoBundle falls back when JSON is malformed", () => {
  const result = parseAiSeoBundle("not even close to JSON {oops", fallback);
  assert.equal(result.ok, false);
  assert.equal(result.bundle.seoTitle, fallback.seo.title);
  assert.equal(result.bundle.h1, fallback.h1);
  assert.equal(result.bundle.faqs.length, fallback.faqs.length);
});

test("parseAiSeoBundle falls back per-field when payload is partial", () => {
  const result = parseAiSeoBundle(
    JSON.stringify({
      seoTitle: "BMI Calculator",
      h1: "BMI Calculator"
    }),
    fallback
  );
  assert.equal(result.ok, true);
  assert.equal(result.bundle.seoTitle, "BMI Calculator");
  assert.equal(result.bundle.metaDescription, fallback.seo.description);
  assert.equal(result.bundle.intro, fallback.intro);
});
