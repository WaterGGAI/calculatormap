import type { AiSeoBundle } from "./ai-seo-core";

export type AiSeoValidationResult =
  | { ok: true; bundle: AiSeoBundle }
  | { ok: false; reason: string };

const SEO_TITLE_MIN = 30;
const SEO_TITLE_MAX = 75;
const META_DESCRIPTION_MIN = 110;
const META_DESCRIPTION_MAX = 180;
const FAQ_MIN = 3;
const FAQ_MAX = 6;
const FAQ_QA_MIN_LENGTH = 12;
const FORMULA_MIN_LENGTH = 40;
const INTRO_MIN_LENGTH = 60;

function withinRange(value: string, min: number, max: number) {
  const length = value.trim().length;
  return length >= min && length <= max;
}

export function validateAiSeoBundle(bundle: Partial<AiSeoBundle>): AiSeoValidationResult {
  if (typeof bundle.seoTitle !== "string" || !withinRange(bundle.seoTitle, SEO_TITLE_MIN, SEO_TITLE_MAX)) {
    return { ok: false, reason: `seoTitle length out of range (${SEO_TITLE_MIN}-${SEO_TITLE_MAX})` };
  }

  if (
    typeof bundle.metaDescription !== "string" ||
    !withinRange(bundle.metaDescription, META_DESCRIPTION_MIN, META_DESCRIPTION_MAX)
  ) {
    return { ok: false, reason: `metaDescription length out of range (${META_DESCRIPTION_MIN}-${META_DESCRIPTION_MAX})` };
  }

  if (typeof bundle.h1 !== "string" || bundle.h1.trim().length < 8) {
    return { ok: false, reason: "h1 missing or too short" };
  }

  if (typeof bundle.intro !== "string" || bundle.intro.trim().length < INTRO_MIN_LENGTH) {
    return { ok: false, reason: `intro too short (< ${INTRO_MIN_LENGTH} chars)` };
  }

  if (typeof bundle.formulaExplanation !== "string" || bundle.formulaExplanation.trim().length < FORMULA_MIN_LENGTH) {
    return { ok: false, reason: `formulaExplanation too short (< ${FORMULA_MIN_LENGTH} chars)` };
  }

  if (!Array.isArray(bundle.faqs)) {
    return { ok: false, reason: "faqs must be an array" };
  }

  if (bundle.faqs.length < FAQ_MIN || bundle.faqs.length > FAQ_MAX) {
    return { ok: false, reason: `faqs count out of range (${FAQ_MIN}-${FAQ_MAX})` };
  }

  for (const faq of bundle.faqs) {
    if (!faq || typeof faq !== "object") {
      return { ok: false, reason: "faq entry must be an object" };
    }
    const q = typeof faq.question === "string" ? faq.question.trim() : "";
    const a = typeof faq.answer === "string" ? faq.answer.trim() : "";
    if (q.length < FAQ_QA_MIN_LENGTH || a.length < FAQ_QA_MIN_LENGTH) {
      return { ok: false, reason: "faq Q/A below minimum length" };
    }
  }

  return {
    ok: true,
    bundle: {
      seoTitle: bundle.seoTitle,
      metaDescription: bundle.metaDescription,
      h1: bundle.h1,
      intro: bundle.intro,
      formulaExplanation: bundle.formulaExplanation,
      faqs: bundle.faqs
    }
  };
}
