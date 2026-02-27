"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Headset, PackageCheck, RefreshCcw, Search, ShieldCheck } from "lucide-react";

import { useCart, useLocale } from "@/components/cart/CartProvider";
import { formatDzd } from "@/lib/format";
import type { Wilaya } from "@/lib/types";

type SubmitState = "idle" | "submitting" | "error";

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, clear } = useCart();
  const { t } = useLocale();

  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState<number | "">("");
  const [commune, setCommune] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [address, setAddress] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"standard" | "yalidine">("standard");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/wilayas")
      .then(r => r.json())
      .then(data => setWilayas(data.wilayas ?? []))
      .catch(() => setWilayas([]));
  }, []);

  const selectedWilaya = useMemo(() => {
    if (wilayaCode === "") return null;
    return wilayas.find(w => w.code === wilayaCode) ?? null;
  }, [wilayas, wilayaCode]);

  const shipping = selectedWilaya?.shipping_cost ?? 0;
  const total = subtotal + shipping;

  async function submit() {
    if (!items.length) return;
    setSubmitState("submitting");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          wilayaCode,
          commune,
          items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });

      const data = (await res.json()) as { orderId?: string; message?: string };

      if (!res.ok || !data.orderId) {
        setSubmitState("error");
        setErrorMessage(data.message || t("checkout_error_create_order"));
        return;
      }

      clear();
      router.push(`/order/${encodeURIComponent(data.orderId)}`);
    } catch {
      setSubmitState("error");
      setErrorMessage(t("checkout_error_server_unreachable"));
    }
  }

  const disabled = submitState === "submitting" || !items.length;
  const submitDisabled =
    disabled ||
    !customerName.trim() ||
    !phone.trim() ||
    wilayaCode === "" ||
    !commune.trim();

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      <div className="flex-1 w-full space-y-6">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 shadow-sm border border-[#e6e4df] dark:border-[#3e362a]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-primary">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </span>
            {t("checkout_delivery_info")}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="space-y-2 md:col-span-2">
              <span className="block text-sm font-medium">{t("checkout_full_name")}</span>
              <input
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-background-light dark:bg-background-dark border border-transparent focus:border-primary focus:ring-primary placeholder:text-text-muted/70"
                placeholder={t("checkout_full_name_placeholder")}
                required
                type="text"
              />
            </label>
            <label className="space-y-2">
              <span className="block text-sm font-medium">
                {t("checkout_phone")} <span className="text-primary">*</span>
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                  <ShieldCheck className="size-4" />
                </span>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-lg bg-background-light dark:bg-background-dark border border-transparent focus:border-primary focus:ring-primary placeholder:text-text-muted/70"
                  placeholder={t("checkout_phone_placeholder")}
                  required
                  type="tel"
                />
              </div>
            </label>
            <label className="space-y-2">
              <span className="block text-sm font-medium">
                {t("checkout_secondary_phone")}{" "}
                <span className="text-xs font-normal text-text-muted">({t("checkout_optional")})</span>
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
                  <ShieldCheck className="size-4" />
                </span>
                <input
                  value={secondaryPhone}
                  onChange={e => setSecondaryPhone(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-lg bg-background-light dark:bg-background-dark border border-transparent focus:border-primary focus:ring-primary placeholder:text-text-muted/70"
                  placeholder={t("checkout_secondary_phone_placeholder")}
                  type="tel"
                />
              </div>
            </label>
            <label className="space-y-2">
              <span className="block text-sm font-medium">{t("checkout_wilaya")}</span>
              <div className="relative">
                <select
                  value={wilayaCode}
                  onChange={e => {
                    const next = e.target.value ? Number(e.target.value) : "";
                    setWilayaCode(next);
                    if (next !== "") setShippingMethod(next === 16 ? "standard" : "yalidine");
                  }}
                  className="w-full h-11 px-3 pr-10 appearance-none rounded-lg bg-background-light dark:bg-background-dark border border-transparent focus:border-primary focus:ring-primary cursor-pointer"
                  required
                >
                  <option value="">{t("checkout_wilaya_placeholder")}</option>
                  {wilayas.map(w => (
                    <option key={w.code} value={w.code}>
                      {w.code} - {w.name}
                    </option>
                  ))}
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                  <Search className="size-4 rotate-90" />
                </span>
              </div>
            </label>
            <label className="space-y-2">
              <span className="block text-sm font-medium">{t("checkout_commune")}</span>
              <div className="relative">
                <input
                  value={commune}
                  onChange={e => setCommune(e.target.value)}
                  className="w-full h-11 px-3 pr-10 rounded-lg bg-background-light dark:bg-background-dark border border-transparent focus:border-primary focus:ring-primary placeholder:text-text-muted/70"
                  placeholder={t("checkout_commune_placeholder")}
                  required
                  type="text"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                  <Search className="size-4" />
                </span>
              </div>
            </label>
            <label className="space-y-2">
              <span className="block text-sm font-medium">{t("checkout_zip")}</span>
              <input
                value={zipCode}
                onChange={e => setZipCode(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-background-light dark:bg-background-dark border border-transparent focus:border-primary focus:ring-primary placeholder:text-text-muted/70"
                placeholder={t("checkout_zip_placeholder")}
                type="text"
              />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="block text-sm font-medium">{t("checkout_address")}</span>
              <textarea
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full h-24 px-3 py-3 rounded-lg bg-background-light dark:bg-background-dark border border-transparent focus:border-primary focus:ring-primary placeholder:text-text-muted/70 resize-none"
                placeholder={t("checkout_address_placeholder")}
              />
            </label>
          </div>
          {selectedWilaya ? (
            <p className="mt-4 text-sm text-text-muted">
              {t("checkout_estimated_time_prefix")}{" "}
              <span className="font-medium text-text-main dark:text-white">{selectedWilaya.estimated_time}</span>
            </p>
          ) : null}
        </div>

        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 shadow-sm border border-[#e6e4df] dark:border-[#3e362a]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PackageCheck className="size-5" />
            </span>
            {t("checkout_shipping_method")}
          </h2>
          <div className="space-y-3">
            <label className="flex items-center p-4 border border-primary bg-primary/5 rounded-xl cursor-pointer transition-all hover:bg-primary/10">
              <div className="flex items-center h-5">
                <input
                  checked={shippingMethod === "standard"}
                  onChange={() => setShippingMethod("standard")}
                  className="w-5 h-5 text-primary focus:ring-primary border-gray-300"
                  name="shipping_method"
                  type="radio"
                />
              </div>
              <div className="ml-4 flex flex-1 justify-between items-center gap-4">
                <div>
                  <span className="block font-bold text-text-main dark:text-white">{t("checkout_shipping_standard_title")}</span>
                  <span className="block text-xs text-text-muted mt-1">{t("checkout_shipping_standard_subtitle")}</span>
                </div>
                <div className="text-right">
                  <span className="block text-lg font-bold text-primary">{formatDzd(wilayaCode === "" ? 0 : shipping)}</span>
                </div>
              </div>
            </label>

            <label className="flex items-center p-4 border border-[#e6e4df] dark:border-[#3e362a] rounded-xl cursor-pointer transition-all hover:border-primary/30">
              <div className="flex items-center h-5">
                <input
                  checked={shippingMethod === "yalidine"}
                  onChange={() => setShippingMethod("yalidine")}
                  className="w-5 h-5 text-primary focus:ring-primary border-gray-300"
                  name="shipping_method"
                  type="radio"
                />
              </div>
              <div className="ml-4 flex flex-1 justify-between items-center gap-4">
                <div>
                  <span className="block font-bold text-text-main dark:text-white">{t("checkout_shipping_yalidine_title")}</span>
                  <span className="block text-xs text-text-muted mt-1">{t("checkout_shipping_yalidine_subtitle")}</span>
                </div>
                <div className="text-right">
                  <span className="block text-lg font-bold text-text-main dark:text-white">{formatDzd(wilayaCode === "" ? 0 : shipping)}</span>
                </div>
              </div>
            </label>

            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/20 rounded-lg flex items-start gap-3">
              <span className="text-green-600 mt-0.5">
                <ShieldCheck className="size-5" />
              </span>
              <div className="text-sm text-green-800 dark:text-green-300">
                <span className="font-bold">{t("checkout_free_delivery_title")}</span>
                <p className="text-xs mt-0.5 opacity-90">{t("checkout_free_delivery_text")}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 shadow-sm border border-[#e6e4df] dark:border-[#3e362a]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <RefreshCcw className="size-5" />
            </span>
            {t("checkout_payment_method")}
          </h2>
          <div className="p-5 border-2 border-primary bg-surface-light dark:bg-surface-dark rounded-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg uppercase tracking-wider">
              {t("checkout_only_choice")}
            </div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-background-light dark:bg-background-dark rounded-full shrink-0 text-primary">
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">{t("checkout_cod_title")}</h3>
                <p className="text-sm text-text-muted mb-3">{t("checkout_cod_desc")}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-background-light dark:bg-background-dark rounded text-xs font-medium text-text-muted">
                    <span className="text-green-600">
                      <ShieldCheck className="size-4" />
                    </span>
                    {t("checkout_badge_no_prepay")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-background-light dark:bg-background-dark rounded text-xs font-medium text-text-muted">
                    <span className="text-green-600">
                      <ShieldCheck className="size-4" />
                    </span>
                    {t("checkout_badge_check_before_pay")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:w-[400px] shrink-0 space-y-6 w-full">
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 shadow-sm border border-[#e6e4df] dark:border-[#3e362a] sticky top-24">
          <h2 className="text-xl font-bold mb-6">{t("checkout_order_summary")}</h2>

          <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2">
            {items.map(i => (
              <div key={i.productId} className="flex gap-3 items-center">
                <div className="size-14 bg-background-light dark:bg-background-dark rounded-md overflow-hidden shrink-0 relative">
                  {i.image ? (
                    <Image src={i.image} alt={i.title} fill sizes="56px" className="object-cover" />
                  ) : (
                    <div className="grid h-full place-items-center text-xs text-text-muted">{t("no_image")}</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{i.title}</p>
                  <p className="text-xs text-text-muted">
                    {t("checkout_quantity_prefix")} {i.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold">{formatDzd(i.unitPrice * i.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#e6e4df] dark:border-[#3e362a] my-4" />
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-text-muted">
              <span>{t("cart_subtotal")}</span>
              <span className="font-medium text-text-main dark:text-white">{formatDzd(subtotal)}</span>
            </div>
            <div className="flex justify-between text-text-muted">
              <span>
                {t("checkout_shipping_label")}
                {selectedWilaya ? ` (${selectedWilaya.name})` : ""}
              </span>
              <span className="font-medium text-primary">{formatDzd(shipping)}</span>
            </div>
          </div>
          <div className="border-t border-[#e6e4df] dark:border-[#3e362a] mt-4 pt-4 flex justify-between items-center">
            <span className="text-lg font-bold">{t("checkout_total")}</span>
            <span className="text-2xl font-bold text-primary">{formatDzd(total)}</span>
          </div>

          {errorMessage ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
              {errorMessage}
            </p>
          ) : null}

          <div className="mt-6">
            <button
              type="button"
              disabled={submitDisabled}
              onClick={submit}
              className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitState === "submitting" ? t("checkout_submitting") : t("checkout_submit")}</span>
              <span aria-hidden>→</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-[#e6e4df] dark:border-[#3e362a]">
            <div className="flex flex-col items-center text-center gap-1">
              <ShieldCheck className="size-6 text-primary" />
              <span className="text-[10px] font-semibold leading-tight text-text-muted">{t("benefit_warranty")}</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1">
              <RefreshCcw className="size-6 text-primary" />
              <span className="text-[10px] font-semibold leading-tight text-text-muted">{t("benefit_return")}</span>
            </div>
            <div className="flex flex-col items-center text-center gap-1">
              <Headset className="size-6 text-primary" />
              <span className="text-[10px] font-semibold leading-tight text-text-muted">{t("benefit_support")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
