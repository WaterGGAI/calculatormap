import { getCloudflareEnv } from "@/lib/cloudflare";
import { getAutomationSettingsFromDb } from "@/lib/site-settings";

export type AdminAutomationStatus = {
  enabled: boolean;
  batchSize: number;
  minDaysBetweenRefresh: number;
  manualRunCooldownMs: number;
  lastRunAt: string | null;
  lastStatus: string | null;
};

const DEFAULT_STATUS: AdminAutomationStatus = {
  enabled: false,
  batchSize: 0,
  minDaysBetweenRefresh: 0,
  manualRunCooldownMs: 0,
  lastRunAt: null,
  lastStatus: null
};

export async function getAutomationStatus(): Promise<AdminAutomationStatus> {
  const env = await getCloudflareEnv();
  const db = env?.DB;
  if (!db) {
    return DEFAULT_STATUS;
  }

  try {
    const settings = await getAutomationSettingsFromDb(db);
    return {
      enabled: settings.enabled,
      batchSize: settings.batchSize,
      minDaysBetweenRefresh: settings.minDaysBetweenRefresh,
      manualRunCooldownMs: settings.manualRunCooldownMs,
      lastRunAt: settings.lastRunAt,
      lastStatus: settings.lastStatus
    };
  } catch {
    return DEFAULT_STATUS;
  }
}
