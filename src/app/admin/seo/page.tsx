import { AdminSectionPage, AdminTable, InlineAction } from "@/components/admin/admin-section-page";
import { Badge } from "@/components/ui/badge";
import { calculators, categories } from "@/lib/data";

export default function AdminSeoPage() {
  const total = calculators.length;
  const missingTitle = calculators.filter((c) => !c.seo.title || c.seo.title.length < 20).length;
  const missingDescription = calculators.filter((c) => !c.seo.description || c.seo.description.length < 80).length;
  const noindex = calculators.filter((c) => c.seo.robots?.includes("noindex")).length;
  const lowFaq = calculators.filter((c) => c.faqs.length < 3).length;

  return (
    <AdminSectionPage
      title="SEO 管理"
      description="集中查看缺 title、缺 description、noindex、內容太薄、FAQ 不足與內部連結不足等問題。"
      metrics={[
        { label: "健康頁面", value: String(total), tone: "success" },
        { label: "FAQ 可補強", value: String(lowFaq), tone: lowFaq > 0 ? "warning" : "success" },
        { label: "noindex", value: String(noindex), tone: noindex > 0 ? "warning" : "success" },
        { label: "短 title", value: String(missingTitle), tone: missingTitle > 0 ? "warning" : "success" }
      ]}
    >
      <div className="grid gap-3 rounded-md border border-[var(--line)] bg-[var(--surface)] p-4 md:grid-cols-4">
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">缺 title 數：<strong>{missingTitle}</strong></p>
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">缺 description 數：<strong>{missingDescription}</strong></p>
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">FAQ 不足 3 條：<strong>{lowFaq}</strong></p>
        <p className="rounded-md bg-[var(--surface-muted)] p-3 text-sm">已 noindex：<strong>{noindex}</strong></p>
      </div>
      <AdminTable
        columns={["頁面名稱", "URL", "類型", "SEO Title", "Index 狀態", "FAQ 數", "操作"]}
        rows={calculators.map((calculator) => [
          calculator.name,
          `/calculator/${calculator.slug}`,
          categories.find((c) => c.id === calculator.categoryId)?.name ?? "—",
          calculator.seo.title,
          <Badge tone={calculator.seo.robots?.includes("noindex") ? "warning" : "success"} key="index">{calculator.seo.robots}</Badge>,
          <Badge tone={calculator.faqs.length < 3 ? "warning" : "success"} key="faq">{calculator.faqs.length}</Badge>,
          <InlineAction href={`/admin/calculators/${calculator.slug}`} key="action">編輯</InlineAction>
        ])}
      />
    </AdminSectionPage>
  );
}
