"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";

import { useCart, useLocale } from "@/components/cart/CartProvider";
import { formatDzd } from "@/lib/format";

export default function CartPage() {
  const { items, subtotal, removeItem, setQuantity } = useCart();
  const { t } = useLocale();

  return (
    <div className="space-y-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between w-full relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-[#e6e4df] dark:bg-[#3e362a] -z-10 -translate-y-1/2 rounded-full" />
          <div className="absolute top-1/2 left-0 w-0 h-1 bg-primary -z-10 -translate-y-1/2 rounded-full" />

          <div className="flex flex-col items-center gap-2">
            <div className="size-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm ring-4 ring-background-light dark:ring-background-dark">
              1
            </div>
            <span className="text-xs font-semibold text-primary">{t("step_cart")}</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="size-8 rounded-full bg-surface-light dark:bg-surface-dark border-2 border-[#e6e4df] dark:border-[#3e362a] text-text-muted flex items-center justify-center font-bold text-sm ring-4 ring-background-light dark:ring-background-dark">
              2
            </div>
            <span className="text-xs font-medium text-text-muted">{t("step_delivery")}</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="size-8 rounded-full bg-surface-light dark:bg-surface-dark border-2 border-[#e6e4df] dark:border-[#3e362a] text-text-muted flex items-center justify-center font-bold text-sm ring-4 ring-background-light dark:ring-background-dark">
              3
            </div>
            <span className="text-xs font-medium text-text-muted">{t("step_review")}</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="size-8 rounded-full bg-surface-light dark:bg-surface-dark border-2 border-[#e6e4df] dark:border-[#3e362a] text-text-muted flex items-center justify-center font-bold text-sm ring-4 ring-background-light dark:ring-background-dark">
              4
            </div>
            <span className="text-xs font-medium text-text-muted">{t("step_confirm")}</span>
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main dark:text-white">{t("cart_title")}</h1>
          <p className="mt-1 text-sm text-text-muted">{t("cart_subtitle")}</p>
        </div>
        <Link href="/" className="text-sm font-bold text-primary hover:underline">
          {t("cart_continue_shopping")}
        </Link>
      </div>

      {items.length ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {items.map(item => (
                  <div key={item.productId} className="flex gap-4 p-4">
                    <div className="relative size-20 overflow-hidden rounded-xl bg-zinc-50 dark:bg-zinc-900">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.productId}`}
                        className="line-clamp-2 text-sm font-semibold text-zinc-900 hover:text-orange-600 dark:text-zinc-50"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{formatDzd(item.unitPrice)}</p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                          <button
                            type="button"
                            onClick={() => setQuantity(item.productId, Math.max(1, item.quantity - 1))}
                            className="grid size-10 place-items-center text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-900"
                            aria-label={t("cart_decrease")}
                          >
                            <Minus className="size-4" />
                          </button>
                          <span className="w-10 text-center text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item.productId, item.quantity + 1)}
                            className="grid size-10 place-items-center text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-900"
                            aria-label={t("cart_increase")}
                          >
                            <Plus className="size-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:text-zinc-200 dark:hover:bg-zinc-900"
                        >
                          <Trash2 className="size-4" />
                          <span>{t("cart_remove")}</span>
                        </button>
                      </div>
                    </div>

                    <div className="hidden w-32 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-50 sm:block">
                      {formatDzd(item.unitPrice * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{t("cart_summary")}</h2>
              <div className="mt-4 flex items-center justify-between text-sm text-zinc-700 dark:text-zinc-300">
                <span>{t("cart_subtotal")}</span>
                <span className="font-semibold">{formatDzd(subtotal)}</span>
              </div>
              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{t("cart_shipping_note")}</p>
              <Link
                href="/checkout"
                className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-white hover:bg-primary-dark"
              >
                {t("cart_checkout")}
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-zinc-700 dark:text-zinc-300">{t("cart_empty")}</p>
          <Link
            href="/"
            className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-white hover:bg-primary-dark"
          >
            {t("cart_start_shopping")}
          </Link>
        </div>
      )}
    </div>
  );
}
