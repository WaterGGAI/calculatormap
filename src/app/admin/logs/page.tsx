import { AdminSectionPage, AdminTable } from "@/components/admin/admin-section-page";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { listRecentAutomationRunsFromDb } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

const PLACEHOLDER_ROWS: string[][] = [
  ["2026-04-12 10:00", "admin", "seed", "calculators", "建立示範 calculator 內容（本地）"],
  ["2026-04-12 10:05", "admin", "audit", "seo", "檢查 FAQ 與內部連結狀態（本地）"]
];

export default async function AdminLogsPage() {
  const env = await getCloudflareEnv();
  const db = env?.DB;

  let runs: Array<{
    id: number;
    triggerSource: string;
    status: string;
    selectedCount: number;
    successCount: number;
    failureCount: number;
    startedAt: string;
    finishedAt: string | null;
  }> = [];

  if (db) {
    try {
      runs = await listRecentAutomationRunsFromDb(db, 20);
    } catch {
      runs = [];
    }
  }

  const rows = runs.length > 0
    ? runs.map((run) => [
        run.startedAt,
        run.triggerSource,
        "seo-automation",
        `run #${run.id}`,
        `${run.status} (${run.successCount}/${run.selectedCount}, ${run.failureCount} failed)`
      ])
    : PLACEHOLDER_ROWS;

  return (
    <AdminSectionPage
      title="操作紀錄"
      description="追蹤 SEO 自動化、計算器覆寫與最近的人工操作。"
    >
      {runs.length === 0 ? (
        <div className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-4 text-sm">
          目前沒有綁定 D1 或 D1 中尚無記錄。設定後這頁會從 <code>seo_automation_runs</code> 與
          <code>ai_generation_logs</code> 自動取最近 20 筆。
        </div>
      ) : null}
      <AdminTable columns={["時間", "來源", "動作", "目標", "摘要"]} rows={rows} />
    </AdminSectionPage>
  );
}
