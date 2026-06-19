import assert from "node:assert/strict";
import test from "node:test";
import { validateAiSeoBundle } from "./ai-seo-validate";

function makeBundle(
  overrides: Partial<{
    seoTitle: string;
    metaDescription: string;
    h1: string;
    intro: string;
    formulaExplanation: string;
    faqs: { question: string; answer: string }[];
  }> = {}
) {
  return {
    seoTitle: "BMI Calculator: Estimate Body Mass Index From Height and Weight",
    metaDescription:
      "Use this BMI calculator to estimate your body mass index from your height and weight. See weight classes and a quick formula explanation.",
    h1: "BMI Calculator",
    intro: "Body mass index is a quick way to estimate whether your weight is in a healthy range for your height.",
    formulaExplanation:
      "BMI equals weight in kilograms divided by height in meters squared. The result places you in one of four weight classes.",
    faqs: [
      { question: "How is BMI calculated?", answer: "BMI equals weight in kilograms divided by height in meters squared." },
      { question: "What is a healthy BMI range?", answer: "A BMI between 18.5 and 24.9 is generally considered a healthy adult range." },
      { question: "Does BMI apply to athletes?", answer: "BMI may overestimate body fat for muscular athletes and underestimate it for older adults." }
    ],
    ...overrides
  };
}

test("validateAiSeoBundle accepts a clean bundle", () => {
  const result = validateAiSeoBundle(makeBundle());
  assert.equal(result.ok, true);
});

test("validateAiSeoBundle rejects short seoTitle", () => {
  const result = validateAiSeoBundle(makeBundle({ seoTitle: "BMI" }));
  assert.equal(result.ok, false);
});

test("validateAiSeoBundle rejects bad faq length", () => {
  const result = validateAiSeoBundle(makeBundle({ faqs: [{ question: "Q?", answer: "A" }] }));
  assert.equal(result.ok, false);
});

test("validateAiSeoBundle rejects too many faqs", () => {
  const result = validateAiSeoBundle(
    makeBundle({
      faqs: Array.from({ length: 9 }, () => ({
        question: "What about the formula?",
        answer: "The formula uses kilograms and meters in this version."
      }))
    })
  );
  assert.equal(result.ok, false);
});
