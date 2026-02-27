"use client";

import Link from "next/link";
import { ChevronDown, ChevronUp, Home, LayoutGrid, Menu, Percent, Search, ShoppingCart, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { getStoreName } from "@/lib/public-env";
import { useCart, useLocale } from "@/components/cart/CartProvider";
import type { Product } from "@/lib/types";

export function StoreHeader() {
  const { itemsCount } = useCart();
  const { locale, toggleLocale, t } = useLocale();
  const isRtl = locale === "ar";
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [searchBusy, setSearchBusy] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [petitOpen, setPetitOpen] = useState(false);
  const [grosOpen, setGrosOpen] = useState(true);
  const closeTimeoutRef = useRef<number | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);
  const drawerSearchWrapRef = useRef<HTMLDivElement | null>(null);
  const searchDebounceRef = useRef<number | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);

  const storeName = useMemo(() => getStoreName(), []);

  const searchHref = q.trim().length ? `/?q=${encodeURIComponent(q.trim())}` : "/";

  const grosLinks = useMemo(
    () =>
      [
        { labelKey: "sub_vacuums", query: "Aspirateurs" },
        { labelKey: "sub_aircons", query: "Climatiseurs" },
        { labelKey: "sub_ovens", query: "Fours" },
        { labelKey: "sub_washers", query: "Lave-linge" },
        { labelKey: "sub_dishwashers", query: "Lave vaisselle" },
        { labelKey: "sub_microwaves", query: "Micro onde" },
        { labelKey: "sub_fridges", query: "Réfrigérateur" },
      ] as const,
    [],
  );

  function categoryLabel(category: string | null) {
    const key =
      category === "Kitchen"
        ? "cat_kitchen_title"
        : category === "Washing"
          ? "cat_washing_title"
          : category === "TV"
            ? "cat_tv_title"
            : category === "Air"
              ? "cat_air_title"
              : category === "Stoves"
                ? "cat_stoves_title"
                : category === "Small Appliances"
                  ? "cat_small_title"
                  : null;
    if (!category) return "";
    return key ? t(key) : category;
  }

  function productTitle(p: Product) {
    return locale === "fr" ? p.title_fr ?? p.title : p.title_ar ?? p.title;
  }

  function scheduleSearch(nextQ: string) {
    setQ(nextQ);
    if (searchDebounceRef.current != null) window.clearTimeout(searchDebounceRef.current);
    if (searchAbortRef.current) searchAbortRef.current.abort();

    const query = nextQ.trim();
    if (!query) {
      setResults([]);
      setResultsOpen(false);
      setSearchBusy(false);
      return;
    }

    setResultsOpen(true);
    searchDebounceRef.current = window.setTimeout(() => {
      const controller = new AbortController();
      searchAbortRef.current = controller;
      setSearchBusy(true);
      fetch(`/api/products?q=${encodeURIComponent(query)}&limit=8`, { signal: controller.signal })
        .then(r => r.json())
        .then((data: unknown) => {
          const raw = data as Partial<{ products: Product[] }>;
          const next = Array.isArray(raw.products) ? raw.products.slice(0, 8) : [];
          setResults(next);
        })
        .catch(e => {
          if (e instanceof DOMException && e.name === "AbortError") return;
          setResults([]);
        })
        .finally(() => setSearchBusy(false));
    }, 160);
  }

  function openDrawer() {
    if (closeTimeoutRef.current != null) window.clearTimeout(closeTimeoutRef.current);
    setDrawerVisible(true);
    requestAnimationFrame(() => setDrawerOpen(true));
  }

  function closeDrawer() {
    setDrawerOpen(false);
    if (closeTimeoutRef.current != null) window.clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = window.setTimeout(() => setDrawerVisible(false), 300);
  }

  function closeResults() {
    setResultsOpen(false);
  }

  useEffect(() => {
    if (!drawerVisible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerVisible]);

  useEffect(() => {
    if (!drawerVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerVisible]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const el = searchWrapRef.current;
      const drawerEl = drawerSearchWrapRef.current;
      if (el && el.contains(e.target as Node)) return;
      if (drawerEl && drawerEl.contains(e.target as Node)) return;
      closeResults();
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current != null) window.clearTimeout(closeTimeoutRef.current);
      if (searchDebounceRef.current != null) window.clearTimeout(searchDebounceRef.current);
      if (searchAbortRef.current) searchAbortRef.current.abort();
    };
  }, []);

  return (
    <header className="sticky top-0 z-[2000] bg-[#F3F4F6]/95 backdrop-blur-sm border-b border-black/5 shadow-sm dark:bg-surface-dark/95 dark:border-[#3e362a]">
      {drawerVisible ? (
        <div className="fixed inset-0 z-[2100] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            onClick={closeDrawer}
            aria-label={t("header_close_menu")}
          />
          <aside
            className={`absolute left-0 top-0 h-full w-[80vw] max-w-sm bg-[#F3F4F6] shadow-[6px_0_24px_rgba(0,0,0,0.18)] transition-transform duration-300 ease-in-out ${drawerOpen ? "translate-x-0" : "-translate-x-full"
              }`}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between px-5 pt-5">
              <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight" onClick={closeDrawer}>
                <span className="grid size-9 place-items-center rounded-full bg-[#F4A940] text-white font-black text-xl leading-none">
                  e
                </span>
                <span className="text-[#111827]">{storeName}</span>
              </Link>
              <button
                type="button"
                onClick={closeDrawer}
                className="grid size-10 place-items-center rounded-full text-[#111827] hover:bg-black/5"
                aria-label={t("header_close_menu")}
              >
                <X className="size-5" />
              </button>
            </div>

            <div ref={drawerSearchWrapRef} className="px-5 pt-4">
              <div className="relative">
                <input
                  value={q}
                  onChange={e => scheduleSearch(e.target.value)}
                  onFocus={() => (q.trim() ? setResultsOpen(true) : null)}
                  placeholder={t("search_placeholder")}
                  className="h-11 w-full rounded-xl border border-black/10 bg-white pl-4 pr-11 text-sm text-[#111827] outline-none focus:ring-2 focus:ring-[#F4A940]"
                />
                <Search className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#6B7280]" />
              </div>
              {resultsOpen && q.trim() ? (
                <div className="mt-3 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
                  {searchBusy ? (
                    <div className="px-4 py-3 text-sm text-[#6B7280]">{t("search_loading")}</div>
                  ) : results.length ? (
                    <div className="divide-y divide-black/5">
                      {results.map(p => (
                        <Link
                          key={p.id}
                          href={`/product/${p.id}`}
                          onClick={() => {
                            closeResults();
                            closeDrawer();
                          }}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-[#F3F4F6] transition-colors"
                        >
                          <div className="grid size-10 place-items-center rounded-xl bg-[#F3F4F6] text-xs font-black text-[#111827]">
                            EM
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-[#111827]">{productTitle(p)}</div>
                            <div className="truncate text-xs text-[#6B7280]">{categoryLabel(p.category)}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-3 text-sm text-[#6B7280]">{t("search_no_results")}</div>
                  )}
                </div>
              ) : null}
            </div>

            <nav className="px-4 pt-5 pb-6 overflow-y-auto h-[calc(100%-116px)]">
              <div className="space-y-1">
                <Link
                  href="/"
                  onClick={closeDrawer}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-[#F4A940] bg-white shadow-sm"
                >
                  {isRtl ? (
                    <>
                      <Home className="size-5 text-[#F4A940]" />
                      <span className="text-right">{t("nav_home")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("nav_home")}</span>
                      <Home className="size-5 text-[#F4A940]" />
                    </>
                  )}
                </Link>

                <Link
                  href="/"
                  onClick={closeDrawer}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#111827] hover:bg-white/80 transition-colors ${isRtl ? "flex-row-reverse text-right" : ""}`}
                >
                  <LayoutGrid className="size-5 text-[#111827]" />
                  <span>{t("nav_all_products")}</span>
                </Link>

                <Link
                  href="/?q=solde"
                  onClick={closeDrawer}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#111827] hover:bg-white/80 transition-colors ${isRtl ? "flex-row-reverse text-right" : ""}`}
                >
                  <Percent className="size-5 text-[#111827]" />
                  <span>{t("nav_deals")}</span>
                </Link>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setPetitOpen(v => !v)}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-[#111827] hover:bg-white/80 transition-colors"
                  >
                    <span>{t("nav_small")}</span>
                    {petitOpen ? <ChevronUp className="size-5" /> : <ChevronDown className="size-5" />}
                  </button>
                  {petitOpen ? (
                    <div className="mt-1 space-y-1 rounded-xl bg-white/70 p-2">
                      <Link
                        href="/?q=petit%20electro"
                        onClick={closeDrawer}
                        className="block rounded-lg px-3 py-2 text-sm text-[#374151] hover:bg-white"
                      >
                        {t("see_all")}
                      </Link>
                    </div>
                  ) : null}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setGrosOpen(v => !v)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition-colors ${grosOpen ? "bg-white text-[#F4A940] shadow-sm" : "text-[#111827] hover:bg-white/80"
                      }`}
                  >
                    <span>{t("nav_large")}</span>
                    {grosOpen ? <ChevronUp className="size-5" /> : <ChevronDown className="size-5" />}
                  </button>
                  {grosOpen ? (
                    <div className="mt-2 space-y-1 rounded-xl bg-white/70 p-2">
                      {grosLinks.map(({ labelKey, query }) => (
                        <Link
                          key={labelKey}
                          href={`/?q=${encodeURIComponent(query)}`}
                          onClick={closeDrawer}
                          className="block rounded-lg px-3 py-2 text-sm text-[#374151] hover:bg-white"
                        >
                          {t(labelKey)}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </nav>
          </aside>
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-[1440px] items-center gap-3 px-4 lg:px-10 py-4">
        <button
          type="button"
          className="grid size-10 place-items-center rounded-full text-[#111827] hover:bg-black/5 lg:hidden"
          onClick={openDrawer}
          aria-label={t("header_open_menu")}
        >
          <Menu className="size-6" />
        </button>

        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid size-10 place-items-center rounded-full bg-[#F4A940] text-white font-black text-2xl leading-none">
            e
          </span>
          <span className="text-[#111827]">{storeName}</span>
        </Link>

        <div ref={searchWrapRef} className="hidden flex-1 md:block">
          <form action={searchHref} className="relative">
            <Search
              className={`pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-text-muted ${isRtl ? "right-4" : "left-4"
                }`}
            />
            <input
              value={q}
              onChange={e => scheduleSearch(e.target.value)}
              onFocus={() => (q.trim() ? setResultsOpen(true) : null)}
              placeholder={t("search_placeholder")}
              className={`h-11 w-full rounded-xl border border-black/10 bg-white text-sm text-text-main placeholder:text-text-muted outline-none focus:ring-2 focus:ring-[#F4A940] dark:bg-[#3e362a] dark:text-white dark:border-[#3e362a] dark:focus:bg-[#2d261a] ${isRtl ? "pr-11 pl-4" : "pl-11 pr-4"
                }`}
            />

            {resultsOpen && q.trim() ? (
              <div className="absolute left-0 right-0 top-full z-50 mt-3 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.14)] dark:border-[#3e362a] dark:bg-surface-dark">
                {searchBusy ? (
                  <div className="px-4 py-3 text-sm text-text-muted">{t("search_loading")}</div>
                ) : results.length ? (
                  <div className="divide-y divide-black/5 dark:divide-[#3e362a]">
                    {results.map(p => (
                      <Link
                        key={p.id}
                        href={`/product/${p.id}`}
                        onClick={closeResults}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-[#F3F4F6] transition-colors dark:hover:bg-[#3e362a]/40"
                      >
                        <div className="grid size-10 place-items-center rounded-xl bg-[#F3F4F6] text-xs font-black text-[#111827] dark:bg-[#3e362a] dark:text-white">
                          EM
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-text-main dark:text-white">{productTitle(p)}</div>
                          <div className="truncate text-xs text-text-muted">{categoryLabel(p.category)}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-3 text-sm text-text-muted">{t("search_no_results")}</div>
                )}
              </div>
            ) : null}
          </form>
        </div>

        <nav className="ml-auto flex items-center gap-2">
          <Link
            href={searchHref}
            className="grid size-10 place-items-center rounded-full text-text-main hover:bg-[#f4f3f0] dark:text-white dark:hover:bg-[#3e362a] md:hidden"
            aria-label={t("header_search_aria")}
          >
            <Search className="size-5" />
          </Link>

          <Link
            href="/cart"
            className="relative grid size-10 place-items-center rounded-full text-text-main hover:bg-[#f4f3f0] dark:text-white dark:hover:bg-[#3e362a]"
            aria-label={t("header_cart_aria")}
          >
            <ShoppingCart className="size-5" />
            {itemsCount > 0 ? (
              <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-semibold text-white">
                {itemsCount > 99 ? "99+" : itemsCount}
              </span>
            ) : null}
          </Link>

          <Link
            href="/admin"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-text-main hover:bg-[#f4f3f0] dark:text-white dark:hover:bg-[#3e362a] sm:block"
          >
            {t("header_admin")}
          </Link>
          <button
            type="button"
            onClick={toggleLocale}
            className="h-10 px-4 rounded-full text-sm font-bold border border-black/10 bg-white text-[#111827] hover:bg-[#F3F4F6] transition-colors dark:bg-surface-dark dark:text-white dark:border-[#3e362a] dark:hover:bg-[#3e362a]/40"
            aria-label={locale === "fr" ? t("lang_switch_to_ar") : t("lang_switch_to_fr")}
          >
            {locale === "fr" ? "AR" : "FR"}
          </button>
        </nav>
      </div>

      <nav className="hidden lg:flex items-center justify-center gap-8 mx-auto w-full max-w-[1440px] px-4 lg:px-10 pb-4 pt-3 border-t border-black/5 text-sm">
        <Link href="/" className="font-bold text-[#F4A940] hover:opacity-90 transition-opacity">
          {t("nav_home")}
        </Link>
        <Link href="/" className="font-bold text-[#111827] hover:text-[#F4A940] transition-colors">
          {t("nav_all_products")}
        </Link>
        <Link href="/?q=solde" className="font-bold text-[#111827] hover:text-[#F4A940] transition-colors">
          {t("nav_deals")}
        </Link>

        <div className="relative group">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 font-bold text-[#111827] hover:text-[#F4A940] transition-colors"
          >
            {t("nav_small")}
            <ChevronDown className="size-4 opacity-70" />
          </button>
          <div className="pointer-events-none absolute left-1/2 top-full z-40 mt-3 w-64 -translate-x-1/2 translate-y-2 rounded-2xl border border-black/10 bg-white p-3 opacity-0 shadow-lg transition duration-300 ease-in-out group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0">
            <Link href="/?q=petit%20electro" className="block rounded-xl px-3 py-2 text-sm text-[#111827] hover:bg-[#F3F4F6]">
              {t("see_all")}
            </Link>
          </div>
        </div>

        <div className="relative group">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 font-bold text-[#F4A940] hover:opacity-90 transition-opacity"
          >
            {t("nav_large")}
            <ChevronUp className="size-4 opacity-70" />
          </button>
          <div className="pointer-events-none absolute left-1/2 top-full z-40 mt-3 w-[min(780px,calc(100vw-2rem))] -translate-x-1/2 translate-y-2 rounded-2xl border border-black/10 bg-white p-5 opacity-0 shadow-lg transition duration-300 ease-in-out group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {grosLinks.map(({ labelKey, query }) => (
                <Link
                  key={labelKey}
                  href={`/?q=${encodeURIComponent(query)}`}
                  className="rounded-xl border border-transparent bg-[#F3F4F6] px-4 py-3 text-sm text-[#111827] hover:border-black/10 hover:bg-[#F3F4F6] hover:text-[#F4A940] transition-colors"
                >
                  {t(labelKey)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
