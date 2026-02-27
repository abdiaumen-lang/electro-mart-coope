"use client";

import React, { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { useRouter } from "next/navigation";

import { getDir, getLocaleFromBrowser, t, type Locale } from "@/lib/i18n";

export type CartItem = {
  productId: number;
  title: string;
  image: string | null;
  unitPrice: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
};

type CartAction =
  | { type: "hydrate"; items: CartItem[] }
  | { type: "add"; item: Omit<CartItem, "quantity">; quantity?: number }
  | { type: "remove"; productId: number }
  | { type: "setQuantity"; productId: number; quantity: number }
  | { type: "clear" };

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return { items: action.items };
    case "add": {
      const quantity = Math.max(1, Math.floor(action.quantity ?? 1));
      const existing = state.items.find(i => i.productId === action.item.productId);
      if (existing) {
        return {
          items: state.items.map(i =>
            i.productId === action.item.productId ? { ...i, quantity: i.quantity + quantity } : i,
          ),
        };
      }
      return { items: [...state.items, { ...action.item, quantity }] };
    }
    case "remove":
      return { items: state.items.filter(i => i.productId !== action.productId) };
    case "setQuantity": {
      const quantity = Math.max(1, Math.floor(action.quantity));
      return { items: state.items.map(i => (i.productId === action.productId ? { ...i, quantity } : i)) };
    }
    case "clear":
      return { items: [] };
    default:
      return state;
  }
}

type CartContextValue = {
  items: CartItem[];
  itemsCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "electromart_cart_v1";
const LOCALE_STORAGE_KEY = "electromart_locale_v1";

type LocaleContextValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (key: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, dispatch] = useReducer(reducer, { items: [] });
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof document === "undefined") return "ar";
    try {
      const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (raw === "ar" || raw === "fr") return raw;
    } catch {
      return getLocaleFromBrowser();
    }
    return getLocaleFromBrowser();
  });
  const dir = getDir(locale);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      const items = parsed
        .map(v => v as Partial<CartItem>)
        .filter(v => typeof v.productId === "number" && typeof v.title === "string" && typeof v.unitPrice === "number")
        .map(v => ({
          productId: v.productId!,
          title: v.title!,
          image: typeof v.image === "string" || v.image === null ? (v.image ?? null) : null,
          unitPrice: v.unitPrice!,
          quantity: typeof v.quantity === "number" && v.quantity > 0 ? Math.floor(v.quantity) : 1,
        }));

      dispatch({ type: "hydrate", items });
    } catch {
      dispatch({ type: "hydrate", items: [] });
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      return;
    }
  }, [state.items]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {}
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;

    const cookieLocale = getLocaleFromBrowser();
    if (cookieLocale !== locale) {
      void fetch("/api/locale", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ locale }),
      })
        .catch(() => null)
        .finally(() => router.refresh());
    }
  }, [dir, locale, router]);

  const cartValue = useMemo<CartContextValue>(() => {
    const itemsCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = state.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    return {
      items: state.items,
      itemsCount,
      subtotal,
      addItem: (item, quantity) => dispatch({ type: "add", item, quantity }),
      removeItem: productId => dispatch({ type: "remove", productId }),
      setQuantity: (productId, quantity) => dispatch({ type: "setQuantity", productId, quantity }),
      clear: () => dispatch({ type: "clear" }),
    };
  }, [state.items]);

  const localeValue = useMemo<LocaleContextValue>(() => {
    return {
      locale,
      dir,
      setLocale: next => setLocale(next),
      toggleLocale: () => setLocale(v => (v === "fr" ? "ar" : "fr")),
      t: key => t(locale, key),
    };
  }, [dir, locale]);

  return (
    <LocaleContext.Provider value={localeValue}>
      <CartContext.Provider value={cartValue}>{children}</CartContext.Provider>
    </LocaleContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("CartProvider missing");
  return ctx;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("LocaleProvider missing");
  return ctx;
}
