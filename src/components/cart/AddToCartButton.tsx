"use client";

import { ShoppingCart } from "lucide-react";

import { useCart, useLocale } from "@/components/cart/CartProvider";
import { t } from "@/lib/i18n";

export function AddToCartButton(props: {
  product: { id: number; title: string; image: string | null; unitPrice: number };
  quantity?: number;
  className?: string;
}) {
  const { addItem } = useCart();
  const { locale } = useLocale();

  return (
    <button
      type="button"
      onClick={() =>
        addItem(
          {
            productId: props.product.id,
            title: props.product.title,
            image: props.product.image,
            unitPrice: props.product.unitPrice,
          },
          props.quantity ?? 1,
        )
      }
      className={
        props.className ??
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white hover:bg-primary-dark"
      }
    >
      <ShoppingCart className="size-4" />
      <span>{t(locale, "add_to_cart")}</span>
    </button>
  );
}
