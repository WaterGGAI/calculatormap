import { AdminSectionPage, AdminTable, InlineAction } from "@/components/admin/admin-section-page";
import { Badge } from "@/components/ui/badge";
import { aiModels, calculators, categories } from "@/lib/data";
import { getAutomationStatus } from "@/lib/admin-status";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const published = calculators.filter((calculator) => calculator.status === "published").length;
  const drafts = calculators.length - published;
  const lowFaqCount = calculators.filter((calculator) => calculator.faqs.length < 3).length;
  const automation = await getAutomationStatus();

  return (
    <AdminSectionPage
      title="儀表板"
      description="查看計算器發布狀態、SEO 待辦、AI 任務與近期內容變更。"
      metrics={[
        { label: "已發布計算器", value: String(published), tone: "success" },
        { label: "草稿計算器", value: String(drafts), tone: drafts > 0 ? "warning" : "neutral" },
        { label: "FAQ 待補強 (<3)", value: String(lowFaqCount), tone: lowFaqCount > 0 ? "warning" : "success" },
        {
          label: "AI 自動化",
          value: automation?.enabled ? `啟用 (${automation.batchSize}/run)` : "停用",
          tone: automation?.enabled ? "success" : "neutral"
        }
      ]}
    >
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-end justify-between">
            <h2 className="text-lg font-bold">最近更新的計算器</h2>
            <p className="text-xs text-[var(--ink-muted)]">共 {calculators.length} 個 / {categories.length} 個分類</p>
          </div>
          <div className="mt-4 grid gap-3">
            {calculators
              .slice()
              .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
              .slice(0, 4)
              .map((calculator) => (
                <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] pb-3 last:border-b-0 last:pb-0" key={calculator.slug}>
                  <div>
                    <p className="font-semibold">{calculator.name}</p>
                    <p className="text-sm text-[var(--ink-muted)]">/{calculator.slug}</p>
                  </div>
                  <Badge tone={calculator.status === "published" ? "success" : "warning"}>{calculator.status}</Badge>
                </div>
              ))}
          </div>
        </section>
        <section className="rounded-md border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="text-lg font-bold">SEO 警示清單</h2>
          <div className="mt-4 grid gap-3 text-sm">
            <p className="rounded-md bg-[var(--surface-muted)] p-3">FAQ 數量低於 3：{lowFaqCount} 個計算器可加 FAQ。</p>
            <p className="rounded-md bg-[var(--surface-muted)] p-3">分類覆蓋：{categories.length} 個 category，{published} / {calculators.length} 個 published。</p>
            <p className="rounded-md bg-[var(--surface-muted)] p-3">Schema：{calculators.length} 個 calculator 都輸出 JSON-LD（WebPage + SoftwareApplication + HowTo + FAQPage）。</p>
            <p className="rounded-md bg-[var(--surface-muted)] p-3">AI 模型清單：{aiModels.length} 個可用模型。</p>
          </div>
        </section>
      </div>
      <AdminTable
        columns={["項目", "類型", "狀態", "最後更新", "操作"]}
        rows={calculators.map((calculator) => [
          calculator.name,
          categories.find((c) => c.id === calculator.categoryId)?.name ?? "—",
          <Badge tone={calculator.status === "published" ? "success" : "warning"} key="status">{calculator.status}</Badge>,
          calculator.updatedAt,
          <InlineAction href={`/admin/calculators/${calculator.slug}`} key="action">編輯</InlineAction>
        ])}
      />
    </AdminSectionPage>
  );
}
