import { NextResponse } from "next/server";
import { generateAiSeoBundle } from "@/lib/ai-seo";
import { buildAppliedOverride, type AiSeoTaskType } from "@/lib/ai-seo-core";
import { validateAiSeoBundle } from "@/lib/ai-seo-validate";
import { getCalculator } from "@/lib/data";
import {
  getCalculatorOverrideBySlug,
  insertAiGenerationLog,
  mergeCalculatorOverride,
  upsertCalculatorContentOverride
} from "@/lib/calculator-content";
import { ensureAdminRequest } from "@/app/api/admin/_shared";

type GenerateAiSeoRequest = {
  calculatorSlug?: string;
  taskType?: AiSeoTaskType;
  modelKey?: string;
  keyword?: string;
  tone?: string;
  length?: string;
  temperature?: number;
  autoApply?: boolean;
};

const supportedTaskTypes: AiSeoTaskType[] = [
  "full_refresh",
  "seo_title",
  "meta_description",
  "faq_generation",
  "intro_generation",
  "formula_explanation"
];

function toTaskType(taskType: string | undefined): AiSeoTaskType {
  return supportedTaskTypes.includes(taskType as AiSeoTaskType) ? (taskType as AiSeoTaskType) : "full_refresh";
}

function toTemperature(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? Math.min(Math.max(value, 0), 1.2) : 0.2;
}

export async function POST(request: Request) {
  const auth = await ensureAdminRequest(request);
  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json().catch(() => ({}))) as GenerateAiSeoRequest;
  const calculatorSlug = typeof body.calculatorSlug === "string" ? body.calculatorSlug : "";
  const taskType = toTaskType(body.taskType);
  const keyword =
    typeof body.keyword === "string" && body.keyword.trim().length > 0 ? body.keyword.trim() : calculatorSlug.replaceAll("-", " ");
  const tone = typeof body.tone === "string" && body.tone.trim().length > 0 ? body.tone.trim() : "professional";
  const length = typeof body.length === "string" && body.length.trim().length > 0 ? body.length.trim() : "medium";
  const modelKey = typeof body.modelKey === "string" ? body.modelKey : "";
  const autoApply = body.autoApply !== false;

  const calculator = getCalculator(calculatorSlug);

  if (!calculator) {
    return NextResponse.json({ success: false, error: "Calculator not found." }, { status: 404 });
  }

  const currentOverride = await getCalculatorOverrideBySlug(calculatorSlug);
  const effectiveCalculator = mergeCalculatorOverride(calculator, currentOverride);

  try {
    const generated = await generateAiSeoBundle({
      calculator: effectiveCalculator,
      taskType,
      modelKey,
      keyword,
      tone,
      length,
      temperature: toTemperature(body.temperature)
    });

    const validation = validateAiSeoBundle(generated.bundle.bundle);
    const bundleToApply = validation.ok ? validation.bundle : generated.bundle.bundle;
    const appliedOverride = validation.ok
      ? buildAppliedOverride(taskType, bundleToApply)
      : null;

    if (autoApply && appliedOverride) {
      await upsertCalculatorContentOverride({
        calculatorSlug,
        ...appliedOverride,
        lastAiTaskType: taskType,
        lastAiModelKey: generated.model.modelKey,
        updatedBy: "admin-ai-seo"
      });
    }

    const logId = await insertAiGenerationLog({
      calculatorId: calculator.id,
      taskType,
      modelId: generated.model.id,
      status: autoApply && appliedOverride ? "applied" : "generated",
      inputPayloadJson: JSON.stringify({
        calculatorSlug,
        taskType,
        keyword,
        tone,
        length,
        temperature: toTemperature(body.temperature),
        modelKey: generated.model.modelKey,
        autoApply
      }),
      outputPayloadJson: JSON.stringify({
        bundle: generated.bundle.bundle,
        applied: Boolean(appliedOverride),
        parseOk: generated.bundle.ok,
        parseReason: generated.bundle.ok ? null : generated.bundle.reason,
        validationOk: validation.ok,
        validationReason: validation.ok ? null : validation.reason
      }),
      latencyMs: generated.latencyMs
    });

    const appliedPreview =
      autoApply && appliedOverride
        ? mergeCalculatorOverride(effectiveCalculator, {
            calculatorSlug,
            h1: taskType === "full_refresh" ? bundleToApply.h1 : null,
            intro: taskType === "full_refresh" || taskType === "intro_generation" ? bundleToApply.intro : null,
            formulaExplanation:
              taskType === "full_refresh" || taskType === "formula_explanation" ? bundleToApply.formulaExplanation : null,
            seoTitle: taskType === "full_refresh" || taskType === "seo_title" ? bundleToApply.seoTitle : null,
            seoDescription:
              taskType === "full_refresh" || taskType === "meta_description" ? bundleToApply.metaDescription : null,
            faqJson:
              taskType === "full_refresh" || taskType === "faq_generation" ? JSON.stringify(bundleToApply.faqs) : null,
            lastAiTaskType: taskType,
            lastAiModelKey: generated.model.modelKey,
            updatedBy: "admin-ai-seo",
            updatedAt: new Date().toISOString()
          })
        : effectiveCalculator;

    return NextResponse.json({
      success: true,
      data: {
        applied: Boolean(appliedOverride),
        autoApplyRequested: autoApply,
        logId,
        latencyMs: generated.latencyMs,
        model: {
          id: generated.model.id,
          name: generated.model.name,
          modelKey: generated.model.modelKey
        },
        taskType,
        bundle: generated.bundle.bundle,
        validation: {
          ok: validation.ok,
          reason: validation.ok ? null : validation.reason,
          parseOk: generated.bundle.ok,
          parseReason: generated.bundle.ok ? null : generated.bundle.reason
        },
        appliedPreview: {
          seoTitle: appliedPreview.seo.title,
          metaDescription: appliedPreview.seo.description,
          h1: appliedPreview.h1,
          intro: appliedPreview.intro,
          formulaExplanation: appliedPreview.formulaExplanation,
          faqs: appliedPreview.faqs
        }
      }
    });
  } catch (error) {
    // Log full error for ops; never leak to the browser.
    console.error("[admin/ai/generate] failed", {
      calculatorSlug,
      taskType,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });

    return NextResponse.json(
      {
        success: false,
        error: "AI SEO generation failed. Check server logs for details."
      },
      { status: 500 }
    );
  }
}
