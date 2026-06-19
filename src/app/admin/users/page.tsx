import { AdminSectionPage, AdminTable } from "@/components/admin/admin-section-page";
import { Badge } from "@/components/ui/badge";

export default function AdminUsersPage() {
  return (
    <AdminSectionPage
      title="帳號權限"
      description="目前以 HTTP Basic Auth (ADMIN_USERNAME / ADMIN_PASSWORD) 保護所有 /admin 路由。多帳號管理尚未啟用。"
      actionLabel="重設密碼"
      actionHref="https://dash.cloudflare.com/?to=/:account/workers/services"
    >
      <div className="rounded-md border border-[var(--line)] bg-[var(--surface-muted)] p-4 text-sm">
        <p>
          目前登入方式：HTTP Basic Auth，認證中介層在 <code>src/middleware.ts</code>，
          環境變數 <code>ADMIN_USERNAME</code> / <code>ADMIN_PASSWORD</code> 透過 Cloudflare Workers
          secrets 注入。要新增 / 變更帳號請在 Cloudflare Dashboard 操作 secrets 後重新部署。
        </p>
      </div>
      <AdminTable
        columns={["環境", "使用者", "角色", "狀態", "備註"]}
        rows={[
          [
            "Production",
            process.env.ADMIN_USERNAME ?? "已保護",
            "owner",
            <Badge tone="success" key="status">active</Badge>,
            "透過 Cloudflare Workers secret 設定"
          ]
        ]}
      />
    </AdminSectionPage>
  );
}
