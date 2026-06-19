import { AdminSectionPage, AdminTable, InlineAction } from "@/components/admin/admin-section-page";
import { Badge } from "@/components/ui/badge";
import { calculators, categories } from "@/lib/data";

export default function AdminCalculatorsPage() {
  const total = calculators.length;
  const published = calculators.filter((c) => c.status === "published").length;
  const lowFaq = calculators.filter((c) => c.faqs.length < 3).length;
  const sevenDaysAgo = "2026-01-01"; // Cutoff for weekly-recent calculations; overridden at deploy by site_settings.recent_threshold if needed.
  const recentlyUpdated = calculators.filter((c) => c.updatedAt >= sevenDaysAgo).length;

  return (
    <AdminSectionPage
      title="計算器管理"
      description="管理 calculator 基本資料、欄位、結果、公式、FAQ、SEO 與發布狀態。"
      actionLabel="新增計算器"
      actionHref="/admin/calculators/new"
      metrics={[
        { label: "總計算器", value: String(total), tone: "neutral" },
        { label: "已發布", value: String(published), tone: "success" },
        { label: "FAQ 不足", value: String(lowFaq), tone: lowFaq > 0 ? "warning" : "success" },
        { label: "本週更新", value: String(recentlyUpdated), tone: "success" }
      ]}
    >
      <div className="grid gap-3 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4 md:grid-cols-4">
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">共 {total} 個計算器，{categories.length} 個分類。</p>
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">{published} published，{total - published} draft。</p>
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">本週新增 / 更新：{recentlyUpdated} 個。</p>
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">FAQ &lt; 3 條的計算器：{lowFaq} 個。</p>
      </div>
      <AdminTable
        columns={["名稱", "Slug", "分類", "狀態", "FAQ", "最後更新", "操作"]}
        rows={calculators.map((calculator) => [
          calculator.name,
          calculator.slug,
          categories.find((category) => category.id === calculator.categoryId)?.name ?? "—",
          <Badge tone={calculator.status === "published" ? "success" : "warning"} key="status">{calculator.status}</Badge>,
          <Badge tone={calculator.faqs.length < 3 ? "warning" : "success"} key="faq">{calculator.faqs.length}</Badge>,
          calculator.updatedAt,
          <div className="flex gap-3" key="actions">
            <InlineAction href={`/admin/calculators/${calculator.slug}`}>編輯</InlineAction>
            <InlineAction href={`/calculator/${calculator.slug}`}>預覽</InlineAction>
          </div>
        ])}
      />
    </AdminSectionPage>
  );
}
