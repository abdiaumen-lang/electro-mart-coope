"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";

import type { Product } from "@/lib/types";
import { formatDzd } from "@/lib/format";
import { useCart, useLocale } from "@/components/cart/CartProvider";
import { t } from "@/lib/i18n";

export function ProductCard({ product }: { product: Product }) {
  const price = product.discount_price ?? product.price;
  const hasDiscount = product.discount_price != null && product.discount_price < product.price;
  const discountPct = hasDiscount ? Math.max(1, Math.round(100 * (1 - price / product.price))) : null;
  const ratingCount = 20 + (product.id % 150);
  const { addItem } = useCart();
  const { locale } = useLocale();
  const title = locale === "fr" ? product.title_fr ?? product.title : product.title_ar ?? product.title;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-50 dark:bg-zinc-900">
        <Link href={`/product/${product.id}`} className="absolute inset-0">
          {product.image ? (
            <Image
              src={product.image}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, 25vw"
              className="object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-sm text-zinc-500">{t(locale, "no_image")}</div>
          )}
        </Link>
        {hasDiscount ? (
          <div className="absolute left-3 top-3 rounded-full bg-orange-600 px-3 py-1 text-xs font-semibold text-white">
            -{discountPct}%
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <Link href={`/product/${product.id}`} className="line-clamp-2 text-sm font-semibold text-zinc-900 hover:text-orange-700 dark:text-zinc-50">
            {title}
          </Link>
          <button
            type="button"
            onClick={() =>
              addItem(
                {
                  productId: product.id,
                  title,
                  image: product.image,
                  unitPrice: price,
                },
                1,
              )
            }
            className="grid size-10 place-items-center rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            aria-label={t(locale, "add_to_cart")}
          >
            <ShoppingCart className="size-4" />
          </button>
        </div>
        <div className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
          {[0, 1, 2, 3].map(i => (
            <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
          ))}
          <Star className="size-3.5 text-zinc-300 dark:text-zinc-700" />
          <span className="ml-2">{ratingCount}</span>
        </div>
        <div className="mt-auto flex items-baseline gap-2">
          <span className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{formatDzd(price)}</span>
          {hasDiscount ? (
            <span className="text-xs text-zinc-500 line-through">{formatDzd(product.price)}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
