import { cookies } from "next/headers";

import { AdminCommunesClient } from "@/components/admin/AdminCommunesClient";
import { listWilayas } from "@/lib/db";
import { coerceLocale } from "@/lib/i18n";

export const runtime = "nodejs";

export default async function AdminLocationsPage() {
  const c = await cookies();
  const locale = coerceLocale(c.get("locale")?.value);
  const wilayas = listWilayas().map(w => ({ code: w.code, name: w.name }));

  return <AdminCommunesClient initialWilayas={wilayas} locale={locale} />;
}

