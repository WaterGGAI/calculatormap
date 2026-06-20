import { NextResponse } from "next/server";
import { notifyAutomationFailure } from "@/lib/automation-notify";
import { ensureAdminRequest } from "@/app/api/admin/_shared";

type TestSlackRequest = {
  slackWebhookUrl?: string;
};

const TEST_RUN_SUMMARY = {
  runId: 0,
  triggerSource: "manual" as const,
  status: "failed" as const,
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
    defaultTaskType: "full_refresh" as const,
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
  const webhookUrl = (body.slackWebhookUrl ?? "").trim();

  if (!webhookUrl) {
    return NextResponse.json(
      { success: false, error: "尚未設定 Slack Webhook URL。" },
      { status: 400 }
    );
  }

  const result = await notifyAutomationFailure({
    webhookUrl,
    run: TEST_RUN_SUMMARY
  });

  return NextResponse.json({ success: true, data: result });
}
