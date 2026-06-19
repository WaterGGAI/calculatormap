import type { Calculator } from "@/lib/calculators/types";
import type { CalculatorFaqItem } from "@/lib/calculator-content";
import { aiModels, categories } from "@/lib/data";

export type AiSeoTaskType =
  | "full_refresh"
  | "seo_title"
  | "meta_description"
  | "faq_generation"
  | "intro_generation"
  | "formula_explanation";

export type AiSeoBundle = {
  seoTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  formulaExplanation: string;
  faqs: CalculatorFaqItem[];
};

export type AiSeoPromptInput = {
  calculator: Calculator;
  taskType: AiSeoTaskType;
  keyword: string;
  tone: string;
  length: string;
};

export type AiSeoAppliedOverride = {
  h1?: string;
  intro?: string;
  formulaExplanation?: string;
  seoTitle?: string;
  seoDescription?: string;
  faqs?: CalculatorFaqItem[];
};

export type AiSeoModel = (typeof aiModels)[number];

export function getAiSeoModel(modelKey: string) {
  return aiModels.find((item) => item.modelKey === modelKey) ?? aiModels[0];
}

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseFaqs(value: unknown, fallbackFaqs: CalculatorFaqItem[]): CalculatorFaqItem[] {
  if (!Array.isArray(value)) {
    return fallbackFaqs;
  }

  const faqs = value
    .filter((item): item is { question?: unknown; answer?: unknown } => typeof item === "object" && item !== null)
    .map((item) => ({
      question: cleanText(item.question),
      answer: cleanText(item.answer)
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0)
    .slice(0, 5);

  return faqs.length > 0 ? faqs : fallbackFaqs;
}

/**
 * Strip a markdown ```json ... ``` fence if the LLM accidentally returned
 * one. Workers AI with `response_format: { type: "json_object" }` should not
 * do this, but model drift happens, and we want a clean parse.
 */
function unwrapJsonFence(rawText: string) {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

export function extractTextResponse(output: unknown) {
  if (typeof output === "string") {
    return output;
  }

  if (typeof output !== "object" || output === null) {
    return "";
  }

  const response = "response" in output ? output.response : undefined;
  return typeof response === "string" ? response : "";
}

export function buildAiSeoPrompt(input: AiSeoPromptInput) {
  const category = categories.find((item) => item.id === input.calculator.categoryId);

  return [
    "You write SEO content for CalculatorMap calculator pages.",
    "Return only a valid JSON object.",
    "Do not wrap the JSON in markdown fences.",
    "Keep the content practical, specific, and non-promotional.",
    "Use natural English for a calculator page.",
    "JSON shape:",
    JSON.stringify(
      {
        seoTitle: "string",
        metaDescription: "string",
        h1: "string",
        intro: "string",
        formulaExplanation: "string",
        faqs: [{ question: "string", answer: "string" }]
      },
      null,
      2
    ),
    "",
    "Constraints:",
    "- seoTitle: 30 to 75 characters when possible.",
    "- metaDescription: 110 to 180 characters when possible.",
    "- h1: clear and close to the keyword intent.",
    "- intro: at least 60 characters, 2 short paragraphs or 2 concise sentences.",
    "- formulaExplanation: at least 40 characters, 2 to 4 sentences, plain language.",
    "- faqs: 3 to 6 helpful items, each Q and A at least 12 characters.",
    "- Avoid unverifiable health, legal, or financial claims.",
    "",
    "Task:",
    input.taskType,
    "",
    "Context:",
    JSON.stringify(
      {
        keyword: input.keyword,
        tone: input.tone,
        length: input.length,
        calculator: {
          id: input.calculator.id,
          name: input.calculator.name,
          slug: input.calculator.slug,
          category: category?.name ?? null,
          shortDescription: input.calculator.shortDescription,
          intro: input.calculator.intro,
          formulaExplanation: input.calculator.formulaExplanation,
          howToUse: input.calculator.howToUse,
          examples: input.calculator.examples,
          notes: input.calculator.notes,
          currentSeoTitle: input.calculator.seo.title,
          currentMetaDescription: input.calculator.seo.description,
          faqs: input.calculator.faqs
        }
      },
      null,
      2
    )
  ].join("\n");
}

export type ParseAiSeoBundleResult =
  | { ok: true; bundle: AiSeoBundle }
  | { ok: false; reason: string; bundle: AiSeoBundle };

/**
 * Tolerant parser: never throws. Always returns a bundle (using calculator
 * fallbacks for any field that didn't make it through). Use the `ok` flag to
 * decide whether to apply the bundle via `validateAiSeoBundle`.
 */
export function parseAiSeoBundle(rawText: string, fallback: Calculator): ParseAiSeoBundleResult {
  const fallbackBundle: AiSeoBundle = {
    seoTitle: fallback.seo.title,
    metaDescription: fallback.seo.description,
    h1: fallback.h1,
    intro: fallback.intro,
    formulaExplanation: fallback.formulaExplanation,
    faqs: fallback.faqs
  };

  if (typeof rawText !== "string" || rawText.length === 0) {
    return { ok: false, reason: "empty response", bundle: fallbackBundle };
  }

  let parsed: Partial<AiSeoBundle> | null = null;
  const candidate = unwrapJsonFence(rawText);

  try {
    parsed = JSON.parse(candidate) as Partial<AiSeoBundle>;
  } catch {
    // Final fallback: try to grab the first {...} block in case the model
    // surrounded the JSON with prose.
    const objectMatch = candidate.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      try {
        parsed = JSON.parse(objectMatch[0]) as Partial<AiSeoBundle>;
      } catch {
        return { ok: false, reason: "could not parse JSON", bundle: fallbackBundle };
      }
    } else {
      return { ok: false, reason: "could not parse JSON", bundle: fallbackBundle };
    }
  }

  if (!parsed || typeof parsed !== "object") {
    return { ok: false, reason: "parsed value is not an object", bundle: fallbackBundle };
  }

  const bundle: AiSeoBundle = {
    seoTitle: cleanText(parsed.seoTitle) || fallback.seo.title,
    metaDescription: cleanText(parsed.metaDescription) || fallback.seo.description,
    h1: cleanText(parsed.h1) || fallback.h1,
    intro: cleanText(parsed.intro) || fallback.intro,
    formulaExplanation: cleanText(parsed.formulaExplanation) || fallback.formulaExplanation,
    faqs: parseFaqs(parsed.faqs, fallback.faqs)
  };

  return { ok: true, bundle };
}

export function buildAppliedOverride(taskType: AiSeoTaskType, bundle: AiSeoBundle): AiSeoAppliedOverride {
  switch (taskType) {
    case "seo_title":
      return { seoTitle: bundle.seoTitle };
    case "meta_description":
      return { seoDescription: bundle.metaDescription };
    case "faq_generation":
      return { faqs: bundle.faqs };
    case "intro_generation":
      return { intro: bundle.intro };
    case "formula_explanation":
      return { formulaExplanation: bundle.formulaExplanation };
    case "full_refresh":
    default:
      return {
        h1: bundle.h1,
        intro: bundle.intro,
        formulaExplanation: bundle.formulaExplanation,
        seoTitle: bundle.seoTitle,
        seoDescription: bundle.metaDescription,
        faqs: bundle.faqs
      };
  }
}
