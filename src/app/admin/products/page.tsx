import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import { cookies } from "next/headers";

import { coerceLocale, t } from "@/lib/i18n";

export const runtime = "nodejs";

export default async function AdminProductsPage() {
  const c = await cookies();
  const locale = coerceLocale(c.get("locale")?.value);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main dark:text-white">{t(locale, "admin_products_title")}</h1>
        <p className="mt-1 text-sm text-text-muted">{t(locale, "admin_products_subtitle")}</p>
      </div>
      <AdminProductsClient />
    </div>
  );
}
