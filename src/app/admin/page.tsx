import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";
import { listOrders } from "@/lib/db";
import { cookies } from "next/headers";

import { coerceLocale, t } from "@/lib/i18n";

export const runtime = "nodejs";

export default async function AdminPage() {
  const c = await cookies();
  const locale = coerceLocale(c.get("locale")?.value);
  const orders = listOrders({ limit: 200 });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-text-main text-3xl font-black tracking-tight dark:text-white">
            {t(locale, "admin_orders_title")}
          </h1>
          <p className="text-text-muted text-base">{t(locale, "admin_orders_subtitle")}</p>
        </div>
      </div>

      <AdminOrdersClient initialOrders={orders} locale={locale} />
    </div>
  );
}
