"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { useCart, useLocale } from "@/components/cart/CartProvider";
import { t } from "@/lib/i18n";

export function QuantityAddToCart(props: { id: number; title: string; image: string | null; unitPrice: number }) {
  const [qty, setQty] = useState(1);
  const router = useRouter();
  const { addItem } = useCart();
  const { locale } = useLocale();
  return (
    <div className="flex flex-col gap-3">
      <div className="w-32 flex items-center border border-[#f4f3f0] rounded-lg">
        <button
          className="w-10 h-full flex items-center justify-center text-text-muted hover:bg-[#f4f3f0] dark:hover:bg-[#3e362a] rounded-l-lg"
          onClick={() => setQty(Math.max(1, qty - 1))}
          type="button"
        >
          -
        </button>
        <span className="w-full text-center font-medium text-text-main dark:text-white">{qty}</span>
        <button
          className="w-10 h-full flex items-center justify-center text-text-muted hover:bg-[#f4f3f0] dark:hover:bg-[#3e362a] rounded-r-lg"
          onClick={() => setQty(qty + 1)}
          type="button"
        >
          +
        </button>
      </div>
      <AddToCartButton
        product={{ id: props.id, title: props.title, image: props.image, unitPrice: props.unitPrice }}
        quantity={qty}
        className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-dark"
      />
      <button
        type="button"
        onClick={() => {
          addItem(
            { productId: props.id, title: props.title, image: props.image, unitPrice: props.unitPrice },
            qty,
          );
          router.push("/checkout");
        }}
        className="w-full inline-flex h-11 items-center justify-center rounded-xl bg-text-main px-5 text-sm font-bold text-white hover:opacity-90 dark:bg-white dark:text-text-main"
      >
        {t(locale, "buy_now")}
      </button>
    </div>
  );
}
