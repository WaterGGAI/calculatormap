import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/cloudflare";
import {
  listRecentAutomationRunsFromDb,
  upsertAutomationSettingsInDb,
  type SeoAutomationSettings
} from "@/lib/site-settings";
import { ensureAdminRequest } from "@/app/api/admin/_shared";

type SaveAutomationSettingsRequest = Partial<SeoAutomationSettings>;

export async function POST(request: Request) {
  const auth = await ensureAdminRequest(request);
  if (!auth.ok) {
    return auth.response;
  }

  const env = await getCloudflareEnv();
  const db = env?.DB;

  if (!db) {
    return NextResponse.json({ success: false, error: "D1 binding is not configured." }, { status: 500 });
  }

  const body = (await request.json().catch(() => ({}))) as SaveAutomationSettingsRequest;

  try {
    const settings = await upsertAutomationSettingsInDb(db, body);
    const recentRuns = await listRecentAutomationRunsFromDb(db);

    return NextResponse.json({
      success: true,
      data: {
        settings,
        recentRuns
      }
    });
  } catch (error) {
    console.error("[admin/settings/automation] failed", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });

    return NextResponse.json(
      {
        success: false,
        error: "Failed to save automation settings. Check server logs for details."
      },
      { status: 500 }
    );
  }
}
