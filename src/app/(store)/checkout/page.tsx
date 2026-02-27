"use client";

import Link from "next/link";
import { Check } from "lucide-react";

import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { useCart, useLocale } from "@/components/cart/CartProvider";

export default function CheckoutPage() {
  const { items } = useCart();
  const { t } = useLocale();

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-[#f4f3f0] bg-surface-light p-10 text-center dark:border-[#3e362a] dark:bg-surface-dark">
        <h1 className="text-2xl font-bold tracking-tight text-text-main dark:text-white">{t("checkout_title")}</h1>
        <p className="mt-2 text-text-muted">{t("checkout_empty")}</p>
        <Link
          href="/"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-white hover:bg-primary-dark"
        >
          {t("checkout_back_shopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between w-full relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-[#e6e4df] dark:bg-[#3e362a] -z-10 -translate-y-1/2 rounded-full" />
          <div className="absolute top-1/2 left-0 w-1/2 h-1 bg-primary -z-10 -translate-y-1/2 rounded-full" />

          <div className="flex flex-col items-center gap-2">
            <div className="size-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm ring-4 ring-background-light dark:ring-background-dark">
              <Check className="size-4" />
            </div>
            <span className="text-xs font-semibold text-primary">{t("step_cart")}</span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="size-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm ring-4 ring-background-light dark:ring-background-dark">
              2
            </div>
            <span className="text-xs font-semibold text-primary">{t("step_delivery")}</span>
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

      <CheckoutForm />
    </div>
  );
}
