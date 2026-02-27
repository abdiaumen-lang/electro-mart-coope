import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/lib/types";
import { formatDzd } from "@/lib/format";

export function FeaturedProducts({ products }: { products: Product[] }) {
  const featured = products.slice(0, 4);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {featured.map(p => {
        const price = p.discount_price ?? p.price;
        const hasDiscount = p.discount_price != null && p.discount_price < p.price;
        return (
          <div
            key={p.id}
            className="group bg-surface-light dark:bg-surface-dark rounded-2xl border border-[#f4f3f0] dark:border-[#3e362a] overflow-hidden flex flex-col hover:shadow-xl hover:shadow-black/10 transition-all duration-300"
          >
            <div className="relative aspect-[4/3] bg-[#f4f3f0] dark:bg-[#2d261a] overflow-hidden p-4">
              {hasDiscount ? (
                <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider z-10">
                  -{Math.max(0, Math.round(((p.price - price) / p.price) * 100))}%
                </span>
              ) : null}
              {p.image ? (
                <Image
                  src={p.image}
                  alt={p.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 25vw"
                  className="object-contain mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-500"
                />
              ) : null}
              <button className="absolute top-3 right-3 p-2 rounded-full bg-white dark:bg-surface-dark shadow-sm opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-red-500">
                <Heart className="size-4" />
              </button>
            </div>
            <div className="p-5 flex flex-col flex-1 gap-2">
              <div className="flex items-center gap-1 text-yellow-400 text-sm">
                <span>★</span>
                <span>★</span>
                <span>★</span>
                <span>★</span>
                <span>☆</span>
              </div>
              <Link href={`/product/${p.id}`} className="line-clamp-2 text-sm font-semibold text-text-main dark:text-white hover:text-primary transition-colors">
                {p.title}
              </Link>
              <div className="mt-auto flex items-baseline gap-2">
                <span className="text-base font-bold text-text-main dark:text-white">{formatDzd(price)}</span>
                {hasDiscount ? <span className="text-xs text-text-muted line-through">{formatDzd(p.price)}</span> : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
