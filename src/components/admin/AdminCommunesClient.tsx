"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Locale = "ar" | "fr";

type WilayaLite = {
  code: number;
  name: string;
};

type CommuneRow = {
  id: number;
  wilaya_code: number;
  name_en: string;
  name_ar: string;
  zip_code: string;
  is_active: 0 | 1;
};

type Stats = {
  total: number;
  active: number;
  inactive: number;
};

export function AdminCommunesClient(props: { initialWilayas: WilayaLite[]; locale: Locale }) {
  const [wilayaCode, setWilayaCode] = useState<number | null>(() => props.initialWilayas[0]?.code ?? null);
  const [q, setQ] = useState("");
  const [showActive, setShowActive] = useState(true);
  const [showInactive, setShowInactive] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [communes, setCommunes] = useState<CommuneRow[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, active: 0, inactive: 0 });

  const selectedWilaya = useMemo(() => {
    if (wilayaCode == null) return null;
    return props.initialWilayas.find(w => w.code === wilayaCode) ?? null;
  }, [props.initialWilayas, wilayaCode]);

  const refresh = useCallback(async () => {
    if (wilayaCode == null) return;
    const params = new URLSearchParams();
    params.set("wilayaCode", String(wilayaCode));
    if (q.trim()) params.set("q", q.trim());
    params.set("showActive", showActive ? "1" : "0");
    params.set("showInactive", showInactive ? "1" : "0");
    const res = await fetch(`/api/communes?${params.toString()}`);
    const data = (await res.json()) as { communes?: CommuneRow[]; stats?: Stats };
    setCommunes(data.communes ?? []);
    setStats(data.stats ?? { total: 0, active: 0, inactive: 0 });
  }, [q, showActive, showInactive, wilayaCode]);

  useEffect(() => {
    const handle = setTimeout(() => {
      refresh();
    }, 250);
    return () => clearTimeout(handle);
  }, [refresh]);

  async function toggleActive(id: number, next: boolean) {
    setBusyId(id);
    try {
      await fetch(`/api/communes/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ isActive: next }),
      });
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  function exportZipList() {
    if (!selectedWilaya) return;
    const lines = communes.map(c => c.zip_code).filter(Boolean);
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wilaya-${selectedWilaya.code}-zip-list.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      <aside className="w-full lg:w-72 shrink-0 space-y-6">
        <div className="bg-surface-light rounded-xl border border-[#e6e4df] shadow-sm overflow-hidden dark:bg-surface-dark dark:border-[#3e362a]">
          <div className="p-5 border-b border-[#e6e4df] bg-background-light/50 dark:border-[#3e362a] dark:bg-background-dark/40">
            <h3 className="font-semibold text-text-main flex items-center gap-2 dark:text-white">
              <span className="text-primary">▦</span>
              <span>{props.locale === "ar" ? "السياق الحالي" : "Contexte actuel"}</span>
            </h3>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-text-muted uppercase tracking-wider mb-2">
                {props.locale === "ar" ? "الولاية المختارة" : "Wilaya sélectionnée"}
              </label>
              <select
                value={wilayaCode ?? ""}
                onChange={e => setWilayaCode(e.target.value ? Number(e.target.value) : null)}
                className="w-full rounded-lg bg-background-light border border-[#e6e4df] focus:border-primary focus:ring-primary text-text-main text-sm py-2.5 dark:bg-background-dark dark:border-[#3e362a] dark:text-white"
              >
                {props.initialWilayas.map(w => (
                  <option key={w.code} value={w.code}>
                    {w.code} - {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 border-t border-[#e6e4df] dark:border-[#3e362a]">
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-text-muted">{props.locale === "ar" ? "إجمالي البلديات" : "Total communes"}</span>
                <span className="text-sm font-bold text-text-main dark:text-white">{stats.total}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-text-muted">{props.locale === "ar" ? "نشطة" : "Actives"}</span>
                <span className="text-sm font-bold text-green-600">{stats.active}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-text-muted">{props.locale === "ar" ? "غير نشطة" : "Inactives"}</span>
                <span className="text-sm font-bold text-text-muted">{stats.inactive}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={exportZipList}
                disabled={wilayaCode == null || communes.length === 0}
                className="w-full py-2.5 px-4 bg-background-light border border-[#e6e4df] text-text-main font-medium rounded-lg hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-60 dark:bg-background-dark dark:border-[#3e362a] dark:text-white dark:hover:bg-[#3e362a]/30"
              >
                <span className="text-[18px]">↓</span>
                <span>{props.locale === "ar" ? "تصدير قائمة ZIP" : "Exporter ZIP"}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-primary/5 rounded-xl p-5 border border-primary/10">
          <h4 className="font-semibold text-primary mb-2 text-sm">{props.locale === "ar" ? "معلومة" : "Info"}</h4>
          <p className="text-xs text-text-muted leading-relaxed">
            {props.locale === "ar"
              ? 'جعل البلدية "غير نشطة" يمنع اختيارها في صفحة الدفع.'
              : "Rendre une commune inactive la masque dans le checkout."}
          </p>
        </div>
      </aside>

      <div className="flex-1 w-full min-w-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text-main dark:text-white">
              {props.locale === "ar" ? "إدارة البلديات" : "Gestion des communes"}
            </h1>
            <p className="text-text-muted text-sm mt-1">
              {props.locale === "ar"
                ? `إدارة مناطق التوصيل و رموز ZIP لـ ${selectedWilaya?.name ?? ""}.`
                : `Gérez les zones et ZIP pour ${selectedWilaya?.name ?? ""}.`}
            </p>
          </div>
        </div>

        <div className="bg-surface-light rounded-xl border border-[#e6e4df] shadow-sm p-4 mb-6 dark:bg-surface-dark dark:border-[#3e362a]">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-text-muted text-[18px]">⌕</span>
              </div>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 border border-[#e6e4df] rounded-lg leading-5 bg-background-light placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm text-text-main transition-colors dark:border-[#3e362a] dark:bg-background-dark dark:text-white"
                placeholder={props.locale === "ar" ? "بحث بالاسم أو ZIP..." : "Recherche par nom ou ZIP..."}
                type="text"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
              <label className="flex items-center gap-2 text-sm text-text-muted whitespace-nowrap cursor-pointer hover:text-primary transition-colors">
                <input
                  checked={showActive}
                  onChange={e => setShowActive(e.target.checked)}
                  className="rounded border-[#e6e4df] text-primary focus:ring-primary bg-background-light dark:border-[#3e362a] dark:bg-background-dark"
                  type="checkbox"
                />
                <span>{props.locale === "ar" ? "إظهار النشطة" : "Actives"}</span>
              </label>
              <label className="flex items-center gap-2 text-sm text-text-muted whitespace-nowrap cursor-pointer hover:text-primary transition-colors">
                <input
                  checked={showInactive}
                  onChange={e => setShowInactive(e.target.checked)}
                  className="rounded border-[#e6e4df] text-primary focus:ring-primary bg-background-light dark:border-[#3e362a] dark:bg-background-dark"
                  type="checkbox"
                />
                <span>{props.locale === "ar" ? "إظهار غير النشطة" : "Inactives"}</span>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-surface-light rounded-xl border border-[#e6e4df] shadow-sm overflow-hidden dark:bg-surface-dark dark:border-[#3e362a]">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-background-light dark:bg-background-dark">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider w-20">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">
                    {props.locale === "ar" ? "اسم البلدية (EN/AR)" : "Nom (EN/AR)"}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider w-32">
                    ZIP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider w-40">
                    {props.locale === "ar" ? "الحالة" : "Statut"}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wider w-32">
                    {props.locale === "ar" ? "إجراء" : "Action"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e6e4df] dark:divide-[#3e362a]">
                {communes.length ? (
                  communes.map(c => (
                    <tr
                      key={c.id}
                      className={`hover:bg-background-light/50 transition-colors group dark:hover:bg-background-dark/50 ${
                        c.is_active === 1 ? "" : "bg-red-50/30 dark:bg-red-900/10"
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">#{c.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-text-main dark:text-white">{c.name_en}</span>
                          <span className="text-xs text-text-muted">{c.name_ar}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-background-light text-text-main border border-[#e6e4df] font-mono dark:bg-background-dark dark:text-white dark:border-[#3e362a]">
                          {c.zip_code}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            checked={c.is_active === 1}
                            className="sr-only peer"
                            type="checkbox"
                            disabled={busyId === c.id}
                            onChange={e => toggleActive(c.id, e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-green-500" />
                          <span className="ml-3 text-sm font-medium text-text-muted group-hover:text-text-main transition-colors dark:group-hover:text-white">
                            {c.is_active === 1
                              ? props.locale === "ar"
                                ? "نشطة"
                                : "Active"
                              : props.locale === "ar"
                                ? "غير نشطة"
                                : "Inactive"}
                          </span>
                        </label>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <span className="text-text-muted">{props.locale === "ar" ? "-" : "-"}</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-text-muted">
                      {props.locale === "ar" ? "لا توجد بلديات." : "Aucune commune."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

