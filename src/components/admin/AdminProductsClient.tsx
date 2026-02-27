"use client";

import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { getLocaleFromBrowser, t } from "@/lib/i18n";

type Editing = null | Product;

export function AdminProductsClient() {
  const locale = getLocaleFromBrowser();
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<Partial<Product>>({
    title: "",
    title_fr: "",
    title_ar: "",
    price: 0,
    discount_price: null,
    image: "",
    category: "",
    description: "",
    description_fr: "",
    description_ar: "",
  });
  const [editing, setEditing] = useState<Editing>(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return products.filter(p => {
      if (!query) return true;
      return (
        p.title.toLowerCase().includes(query) ||
        (p.title_fr ?? "").toLowerCase().includes(query) ||
        (p.title_ar ?? "").toLowerCase().includes(query) ||
        (p.description ?? "").toLowerCase().includes(query) ||
        (p.description_fr ?? "").toLowerCase().includes(query) ||
        (p.description_ar ?? "").toLowerCase().includes(query) ||
        (p.category ?? "").toLowerCase().includes(query)
      );
    });
  }, [products, q]);

  const productTitle = (p: Product) => (locale === "fr" ? p.title_fr ?? p.title : p.title_ar ?? p.title);

  async function load() {
    const res = await fetch("/api/admin/products");
    const data = (await res.json()) as { products?: Product[] };
    setProducts(data.products ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createProduct() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: (form.title_fr ?? form.title)?.toString() ?? "",
          title_fr: form.title_fr ?? null,
          title_ar: form.title_ar ?? null,
          price: form.price,
          discount_price: form.discount_price,
          image: form.image,
          category: form.category,
          description: form.description,
          description_fr: form.description_fr ?? null,
          description_ar: form.description_ar ?? null,
        }),
      });
      if (res.ok) {
        setForm({
          title: "",
          title_fr: "",
          title_ar: "",
          price: 0,
          discount_price: null,
          image: "",
          category: "",
          description: "",
          description_fr: "",
          description_ar: "",
        });
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  async function updateProduct(id: number) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(editing ?? {}),
      });
      if (res.ok) {
        setEditing(null);
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(id: number) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-8">
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder={t(locale, "admin_search_products")}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">{t(locale, "admin_add_product")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={form.title ?? ""}
            onChange={e => setForm(s => ({ ...s, title: e.target.value }))}
            placeholder={t(locale, "admin_field_title")}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            value={form.title_fr ?? ""}
            onChange={e => setForm(s => ({ ...s, title_fr: e.target.value }))}
            placeholder={`${t(locale, "admin_field_title")} (FR)`}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            value={form.title_ar ?? ""}
            onChange={e => setForm(s => ({ ...s, title_ar: e.target.value }))}
            placeholder={`${t(locale, "admin_field_title")} (AR)`}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            type="number"
            value={form.price ?? 0}
            onChange={e => setForm(s => ({ ...s, price: Number(e.target.value) }))}
            placeholder={t(locale, "admin_field_price")}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            type="number"
            value={form.discount_price ?? 0}
            onChange={e => setForm(s => ({ ...s, discount_price: Number(e.target.value) || null }))}
            placeholder={t(locale, "admin_field_discount_price")}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            value={form.category ?? ""}
            onChange={e => setForm(s => ({ ...s, category: e.target.value }))}
            placeholder={t(locale, "admin_field_category")}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            value={form.image ?? ""}
            onChange={e => setForm(s => ({ ...s, image: e.target.value }))}
            placeholder={t(locale, "admin_field_image")}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            value={form.description ?? ""}
            onChange={e => setForm(s => ({ ...s, description: e.target.value }))}
            placeholder={t(locale, "admin_field_description")}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            value={form.description_fr ?? ""}
            onChange={e => setForm(s => ({ ...s, description_fr: e.target.value }))}
            placeholder={`${t(locale, "admin_field_description")} (FR)`}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <input
            value={form.description_ar ?? ""}
            onChange={e => setForm(s => ({ ...s, description_ar: e.target.value }))}
            placeholder={`${t(locale, "admin_field_description")} (AR)`}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={createProduct}
          className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
        >
          {t(locale, "admin_add")}
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full text-sm">
            <thead className="bg-zinc-50 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "admin_id")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "admin_field_title")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "admin_field_category")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "admin_field_price")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "admin_col_discount")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "admin_image")}</th>
                <th className="px-4 py-3 text-start font-semibold">{t(locale, "admin_col_edit")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filtered.length ? (
                filtered.map(p => (
                  <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                    <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-50">{p.id}</td>
                    <td className="px-4 py-3">
                      {editing?.id === p.id ? (
                        <div className="grid gap-2">
                          <input
                            value={editing.title}
                            onChange={e => setEditing(s => (s ? { ...s, title: e.target.value } : s))}
                            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                          />
                          <input
                            value={editing.title_fr ?? ""}
                            onChange={e => setEditing(s => (s ? { ...s, title_fr: e.target.value } : s))}
                            placeholder="FR"
                            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                          />
                          <input
                            value={editing.title_ar ?? ""}
                            onChange={e => setEditing(s => (s ? { ...s, title_ar: e.target.value } : s))}
                            placeholder="AR"
                            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                          />
                        </div>
                      ) : (
                        <div className="font-medium text-zinc-900 dark:text-zinc-50">{productTitle(p)}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing?.id === p.id ? (
                        <input
                          value={editing.category ?? ""}
                          onChange={e => setEditing(s => (s ? { ...s, category: e.target.value } : s))}
                          className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                        />
                      ) : (
                        <div className="text-zinc-700 dark:text-zinc-300">{p.category ?? "-"}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing?.id === p.id ? (
                        <input
                          type="number"
                          value={editing.price}
                          onChange={e => setEditing(s => (s ? { ...s, price: Number(e.target.value) } : s))}
                          className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                        />
                      ) : (
                        <div className="text-zinc-700 dark:text-zinc-300">{p.price}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing?.id === p.id ? (
                        <input
                          type="number"
                          value={editing.discount_price ?? 0}
                          onChange={e =>
                            setEditing(s => (s ? { ...s, discount_price: Number(e.target.value) || null } : s))
                          }
                          className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                        />
                      ) : (
                        <div className="text-zinc-700 dark:text-zinc-300">{p.discount_price ?? "-"}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing?.id === p.id ? (
                        <input
                          value={editing.image ?? ""}
                          onChange={e => setEditing(s => (s ? { ...s, image: e.target.value } : s))}
                          className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 outline-none focus:border-orange-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                        />
                      ) : (
                        <div className="text-zinc-700 dark:text-zinc-300 truncate max-w-[180px]">{p.image ?? "-"}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing?.id === p.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => updateProduct(p.id)}
                            className="h-9 rounded-xl bg-orange-600 px-4 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                          >
                            {t(locale, "admin_save")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing(null)}
                            className="h-9 rounded-xl border px-4 text-xs font-semibold"
                          >
                            {t(locale, "admin_cancel")}
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditing(p)}
                            className="h-9 rounded-xl border px-4 text-xs font-semibold"
                          >
                            {t(locale, "admin_edit")}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => deleteProduct(p.id)}
                            className="h-9 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                          >
                            {t(locale, "admin_delete")}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-zinc-600 dark:text-zinc-400">
                    {t(locale, "admin_no_products")}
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
