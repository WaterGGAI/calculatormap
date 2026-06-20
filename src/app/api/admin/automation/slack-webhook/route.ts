import { NextResponse } from "next/server";
import { ensureAdminRequest } from "@/app/api/admin/_shared";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { upsertAutomationSettingsInDb } from "@/lib/site-settings";
import { slackValidationError, validateSlackWebhookUrl } from "@/lib/slack-validator";

type SaveWebhookRequest = {
  slackWebhookUrl?: unknown;
};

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

  const body = (await request.json().catch(() => ({}))) as SaveWebhookRequest;
  const validation = validateSlackWebhookUrl(body.slackWebhookUrl);

  if (!validation.valid) {
    return NextResponse.json(
      { success: false, error: slackValidationError(validation.reason) },
      { status: 400 }
    );
  }

  try {
    const settings = await upsertAutomationSettingsInDb(db, {
      slackWebhookUrl: validation.url
    });
    return NextResponse.json({ success: true, data: { settings } });
  } catch (error) {
    console.error("[admin/automation/slack-webhook] failed", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    return NextResponse.json(
      { success: false, error: "Failed to save Slack webhook URL. Check server logs for details." },
      { status: 500 }
    );
  }
}
