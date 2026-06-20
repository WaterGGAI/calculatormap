import { NextResponse } from "next/server";
import { notifyAutomationFailure } from "@/lib/automation-notify";
import type { AutomationRunSummary } from "@/lib/ai-automation";
import { ensureAdminRequest } from "@/app/api/admin/_shared";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getAutomationSettingsFromDb } from "@/lib/site-settings";
import { slackValidationError, validateSlackWebhookUrl } from "@/lib/slack-validator";

function buildSimulatedRun(): AutomationRunSummary {
  return {
    runId: -1,
    triggerSource: "manual",
    status: "failed",
    startedAt: new Date(Date.now() - 5_000).toISOString(),
    finishedAt: new Date().toISOString(),
    selectedCount: 2,
    processedCount: 2,
    successCount: 0,
    failureCount: 2,
    appliedSlugs: [],
    failures: [
      { slug: "simulated-calculator-a", error: "Simulated Workers AI quota exceeded" },
      { slug: "simulated-calculator-b", error: "Simulated D1 write conflict" }
    ],
    settings: {
      enabled: true,
      batchSize: 1,
      minDaysBetweenRefresh: 7,
      manualRunCooldownMs: 60_000,
      defaultTaskType: "full_refresh",
      defaultModelKey: "@cf/meta/llama-3.1-8b-instruct-fp8",
      tone: "professional",
      length: "medium",
      temperature: 0.2,
      lastRunAt: null,
      lastStatus: null,
      lastSummaryJson: null,
      slackWebhookUrl: null
    }
  };
}

export async function POST(request: Request) {
  const auth = await ensureAdminRequest(request);
  if (!auth.ok) {
    return auth.response;
  }

  const env = await getCloudflareEnv();
  const db = env?.DB;
  if (!db) {
    return NextResponse.json(
      { success: false, error: "D1 binding is not configured." },
      { status: 500 }
    );
  }

  const settings = await getAutomationSettingsFromDb(db);
  const validation = validateSlackWebhookUrl(settings.slackWebhookUrl);
  if (!validation.valid) {
    return NextResponse.json(
      { success: false, error: slackValidationError(validation.reason) },
      { status: 400 }
    );
  }

  const result = await notifyAutomationFailure({
    webhookUrl: validation.url,
    run: buildSimulatedRun()
  });

  return NextResponse.json({ success: true, data: result });
}
