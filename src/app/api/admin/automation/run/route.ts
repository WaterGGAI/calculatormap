import { NextResponse } from "next/server";
import { runSeoAutomation } from "@/lib/ai-automation";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { ensureAdminRequest } from "@/app/api/admin/_shared";

type ManualAutomationRunRequest = {
  force?: boolean;
  batchSizeOverride?: number;
};

const MANUAL_COOLDOWN_MS = 60 * 1000;
let lastManualRunStartedAt = 0;

export async function POST(request: Request) {
  const auth = await ensureAdminRequest(request);
  if (!auth.ok) {
    return auth.response;
  }

  const env = await getCloudflareEnv();
  const db = env?.DB;
  const ai = env?.AI;

  if (!db || !ai) {
    return NextResponse.json({ success: false, error: "Cloudflare D1 or AI binding is not configured." }, { status: 500 });
  }

  const body = (await request.json().catch(() => ({}))) as ManualAutomationRunRequest;
  const force = body.force === true;
  const now = Date.now();

  if (force && now - lastManualRunStartedAt < MANUAL_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil((MANUAL_COOLDOWN_MS - (now - lastManualRunStartedAt)) / 1000);
    return NextResponse.json(
      {
        success: false,
        error: `Manual automation is cooling down. Retry in ${retryAfterSeconds}s.`
      },
      { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } }
    );
  }

  lastManualRunStartedAt = now;

  try {
    const summary = await runSeoAutomation(
      {
        DB: db,
        AI: ai
      },
      {
        triggerSource: "manual",
        force,
        batchSizeOverride: body.batchSizeOverride
      }
    );

    return NextResponse.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error("[admin/automation/run] failed", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });

    return NextResponse.json(
      {
        success: false,
        error: "Automation run failed. Check server logs for details."
      },
      { status: 500 }
    );
  }
}
