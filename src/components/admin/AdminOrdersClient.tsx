"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Plus, Search } from "lucide-react";

import type { OrderStatus } from "@/lib/types";
import { formatDzd } from "@/lib/format";
import { getLocaleFromBrowser, t } from "@/lib/i18n";

type OrderRow = {
  id: string;
  customer_name: string;
  phone: string;
  wilaya_name: string | null;
  commune: string | null;
  items_count: number;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
};

type Wilaya = {
  code: number;
  name: string;
};

const STATUSES: OrderStatus[] = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export function AdminOrdersClient({ initialOrders, locale: localeProp }: { initialOrders: OrderRow[]; locale?: "ar" | "fr" }) {
  const locale = localeProp ?? getLocaleFromBrowser();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [wilayaCode, setWilayaCode] = useState<number | "ALL">("ALL");
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);

  const statusLabel = (s: OrderStatus | "ALL") => {
    if (s === "ALL") return t(locale, "admin_all_statuses");
    return t(locale, `status_${s}`);
  };

  useEffect(() => {
    fetch("/api/wilayas")
      .then(r => r.json())
      .then(data => setWilayas((data?.wilayas ?? []) as Wilaya[]))
      .catch(() => setWilayas([]));
  }, []);

  const refresh = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status !== "ALL") params.set("status", status);
    if (wilayaCode !== "ALL") params.set("wilayaCode", String(wilayaCode));
    const res = await fetch(`/api/orders?${params.toString()}`);
    const data = (await res.json()) as { orders?: OrderRow[] };
    setOrders(data.orders ?? []);
  }, [q, status, wilayaCode]);

  useEffect(() => {
    const handle = setTimeout(() => {
      refresh();
    }, 300);
    return () => clearTimeout(handle);
  }, [refresh]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const selectedWilayaName =
      wilayaCode === "ALL" ? null : (wilayas.find(w => w.code === wilayaCode)?.name ?? null);
    return orders.filter(o => {
      if (status !== "ALL" && o.status !== status) return false;
      if (selectedWilayaName && o.wilaya_name !== selectedWilayaName) return false;
      if (!query) return true;
      return (
        o.id.toLowerCase().includes(query) ||
        o.customer_name.toLowerCase().includes(query) ||
        o.phone.toLowerCase().includes(query)
      );
    });
  }, [orders, q, status, wilayaCode, wilayas]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === "PENDING").length;
    const shipped = orders.filter(o => o.status === "SHIPPED").length;
    const delivered = orders.filter(o => o.status === "DELIVERED").length;
    return { total, pending, shipped, delivered };
  }, [orders]);

  async function setOrderStatus(orderId: string, nextStatus: OrderStatus) {
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        await refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  function getInitials(name: string) {
    const parts = name
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const a = parts[0]?.[0] ?? "A";
    const b = parts[1]?.[0] ?? parts[0]?.[1] ?? "U";
    return `${a}${b}`.toUpperCase();
  }

  function formatDate(isoLike: string) {
    const d = new Date(isoLike);
    if (!Number.isFinite(d.getTime())) return isoLike;
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-DZ" : "fr-FR", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(d);
  }

  function statusPillClasses(s: OrderStatus) {
    switch (s) {
      case "PENDING":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "PROCESSING":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "SHIPPED":
        return "bg-indigo-100 text-indigo-700 border-indigo-200";
      case "DELIVERED":
        return "bg-green-100 text-green-700 border-green-200";
      case "CANCELLED":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-stone-100 text-stone-700 border-stone-200";
    }
  }

  function exportCsv() {
    const rows = [
      ["id", "customer_name", "phone", "wilaya", "commune", "items_count", "total_amount", "status", "created_at"],
      ...filtered.map(o => [
        o.id,
        o.customer_name,
        o.phone,
        o.wilaya_name ?? "",
        o.commune ?? "",
        String(o.items_count),
        String(o.total_amount),
        o.status,
        o.created_at,
      ]),
    ];

    const csv = rows
      .map(r =>
        r
          .map(v => {
            const s = String(v ?? "");
            if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
            return s;
          })
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3 justify-end">
        <button
          type="button"
          onClick={exportCsv}
          className="flex items-center justify-center gap-2 rounded-lg h-10 px-4 border border-stone-200 bg-surface-light text-text-main hover:bg-stone-50 text-sm font-bold transition-colors dark:border-[#3e362a] dark:bg-surface-dark dark:text-white dark:hover:bg-[#3e362a]/40"
        >
          <Download className="size-4" />
          <span>Export</span>
        </button>
        <Link
          href="/checkout"
          className="flex items-center justify-center gap-2 rounded-lg h-10 px-4 bg-primary text-white hover:bg-primary-dark text-sm font-bold transition-colors shadow-sm"
        >
          <Plus className="size-4" />
          <span>Create Order</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 lg:col-span-6 relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="size-4 text-text-muted" />
          </div>
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder={t(locale, "admin_search_orders")}
            className="block w-full pl-10 pr-3 py-2.5 border-stone-200 rounded-lg text-sm bg-surface-light placeholder:text-text-muted focus:ring-primary focus:border-primary transition-shadow shadow-sm dark:border-[#3e362a] dark:bg-surface-dark dark:text-white"
          />
        </div>

        <div className="md:col-span-3 lg:col-span-3">
          <select
            value={wilayaCode}
            onChange={e => setWilayaCode(e.target.value === "ALL" ? "ALL" : Number(e.target.value))}
            className="block w-full py-2.5 px-3 border-stone-200 rounded-lg text-sm bg-surface-light text-text-main focus:ring-primary focus:border-primary shadow-sm dark:border-[#3e362a] dark:bg-surface-dark dark:text-white"
          >
            <option value="ALL">All Wilayas</option>
            {wilayas.map(w => (
              <option key={w.code} value={w.code}>
                {w.code} - {w.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4 lg:col-span-3">
          <select
            value={status}
            onChange={e => setStatus((e.target.value as OrderStatus | "ALL") ?? "ALL")}
            className="block w-full py-2.5 px-3 border-stone-200 rounded-lg text-sm bg-surface-light text-text-main focus:ring-primary focus:border-primary shadow-sm dark:border-[#3e362a] dark:bg-surface-dark dark:text-white"
          >
            <option value="ALL">{t(locale, "admin_all_statuses")}</option>
            {STATUSES.map(s => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface-light p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col gap-1 dark:bg-surface-dark dark:border-[#3e362a]">
          <div className="flex items-center gap-2 text-text-muted mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">{t(locale, "admin_kpi_total_orders")}</span>
          </div>
          <p className="text-2xl font-bold text-text-main dark:text-white">{stats.total}</p>
        </div>
        <div className="bg-surface-light p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col gap-1 dark:bg-surface-dark dark:border-[#3e362a]">
          <div className="flex items-center gap-2 text-text-muted mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">{t(locale, "admin_kpi_pending")}</span>
          </div>
          <p className="text-2xl font-bold text-text-main dark:text-white">{stats.pending}</p>
          <p className="text-xs text-primary font-medium">Requires attention</p>
        </div>
        <div className="bg-surface-light p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col gap-1 dark:bg-surface-dark dark:border-[#3e362a]">
          <div className="flex items-center gap-2 text-text-muted mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">{t(locale, "admin_kpi_shipped")}</span>
          </div>
          <p className="text-2xl font-bold text-text-main dark:text-white">{stats.shipped}</p>
          <p className="text-xs text-text-muted">On the way</p>
        </div>
        <div className="bg-surface-light p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col gap-1 dark:bg-surface-dark dark:border-[#3e362a]">
          <div className="flex items-center gap-2 text-text-muted mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">{t(locale, "admin_kpi_delivered")}</span>
          </div>
          <p className="text-2xl font-bold text-text-main dark:text-white">{stats.delivered}</p>
          <p className="text-xs text-green-600 font-medium">Completed</p>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={refresh}
          className="flex items-center justify-center rounded-lg h-10 px-4 bg-primary text-white hover:bg-primary-dark text-sm font-bold transition-colors shadow-sm"
        >
          {t(locale, "admin_refresh")}
        </button>
      </div>

      <div className="bg-surface-light rounded-xl border border-stone-200 shadow-sm overflow-hidden flex flex-col dark:bg-surface-dark dark:border-[#3e362a]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-xs uppercase tracking-wider text-text-muted font-semibold dark:bg-[#3e362a]/20 dark:border-[#3e362a]">
                <th className="px-6 py-4">{t(locale, "admin_col_order")}</th>
                <th className="px-6 py-4">{t(locale, "admin_col_customer")}</th>
                <th className="px-6 py-4 hidden sm:table-cell">{t(locale, "admin_col_location")}</th>
                <th className="px-6 py-4 hidden md:table-cell">{t(locale, "admin_col_items")}</th>
                <th className="px-6 py-4 text-right">{t(locale, "admin_col_total")}</th>
                <th className="px-6 py-4 text-center">{t(locale, "admin_col_status")}</th>
                <th className="px-6 py-4 text-center">{t(locale, "admin_col_edit")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-[#3e362a]">
              {filtered.length ? (
                filtered.map(o => (
                  <tr key={o.id} className="hover:bg-stone-50 transition-colors group dark:hover:bg-[#3e362a]/30">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-text-main dark:text-white">{o.id}</span>
                      <div className="text-xs text-text-muted">{formatDate(o.created_at)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
                          {getInitials(o.customer_name)}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-text-main dark:text-white">{o.customer_name}</span>
                          <span className="text-xs text-text-muted">{o.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <div className="flex flex-col">
                        <span className="text-sm text-text-main dark:text-white">{o.wilaya_name ?? "-"}</span>
                        <span className="text-xs text-text-muted">{o.commune ?? ""}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <span className="text-sm text-text-main dark:text-white">{o.items_count}</span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <span className="text-sm font-bold text-text-main dark:text-white">{formatDzd(o.total_amount)}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${statusPillClasses(
                          o.status,
                        )}`}
                      >
                        <span className="size-1.5 rounded-full bg-current opacity-60" />
                        {statusLabel(o.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <select
                        value={o.status}
                        disabled={busyId === o.id}
                        onChange={e => setOrderStatus(o.id, e.target.value as OrderStatus)}
                        className="h-9 rounded-lg border border-stone-200 bg-surface-light px-3 text-sm outline-none focus:ring-primary focus:border-primary disabled:opacity-60 dark:border-[#3e362a] dark:bg-surface-dark dark:text-white"
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s}>
                            {statusLabel(s)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-text-muted">
                    {t(locale, "admin_no_orders")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
