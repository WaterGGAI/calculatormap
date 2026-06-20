import { NextResponse } from "next/server";
import { notifyAutomationFailure } from "@/lib/automation-notify";
import type { AutomationRunSummary } from "@/lib/ai-automation";
import { ensureAdminRequest } from "@/app/api/admin/_shared";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getAutomationSettingsFromDb } from "@/lib/site-settings";
import { slackValidationError, validateSlackWebhookUrl } from "@/lib/slack-validator";

type TestSlackRequest = {
  slackWebhookUrl?: string;
};

const TEST_RUN_SUMMARY: AutomationRunSummary = {
  runId: 0,
  triggerSource: "manual",
  status: "failed",
  startedAt: new Date().toISOString(),
  finishedAt: new Date().toISOString(),
  selectedCount: 1,
  processedCount: 1,
  successCount: 0,
  failureCount: 1,
  appliedSlugs: [],
  failures: [
    { slug: "smoke-test", error: "This is a test failure posted from /admin/settings." }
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

export async function POST(request: Request) {
  const auth = await ensureAdminRequest(request);
  if (!auth.ok) {
    return auth.response;
  }

  const body = (await request.json().catch(() => ({}))) as TestSlackRequest;
  const validation = validateSlackWebhookUrl(body.slackWebhookUrl);

  let webhookUrl: string | null = validation.valid ? validation.url : null;

  if (!webhookUrl) {
    const env = await getCloudflareEnv();
    const db = env?.DB;
    if (db) {
      const settings = await getAutomationSettingsFromDb(db);
      const fallback = validateSlackWebhookUrl(settings.slackWebhookUrl);
      if (fallback.valid) {
        webhookUrl = fallback.url;
      } else if (!validation.valid) {
        return NextResponse.json(
          { success: false, error: slackValidationError(validation.reason) },
          { status: 400 }
        );
      }
    } else if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: slackValidationError(validation.reason) },
        { status: 400 }
      );
    }
  }

  if (!webhookUrl) {
    return NextResponse.json(
      { success: false, error: slackValidationError("missing") },
      { status: 400 }
    );
  }

  const result = await notifyAutomationFailure({
    webhookUrl,
    run: TEST_RUN_SUMMARY
  });

  return NextResponse.json({ success: true, data: result });
}
