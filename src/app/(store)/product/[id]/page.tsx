import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";

import { ProductCard } from "@/components/product/ProductCard";
import { QuantityAddToCart } from "@/components/product/QuantityAddToCart";
import { formatDzd } from "@/lib/format";
import { getProductById, listProducts } from "@/lib/db";
import { coerceLocale, t } from "@/lib/i18n";

export const runtime = "nodejs";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const c = await cookies();
  const locale = coerceLocale(c.get("locale")?.value);
  const { id: idRaw } = await params;
  const id = Number(idRaw);
  if (!Number.isFinite(id)) notFound();

  const product = getProductById(id);
  if (!product) notFound();

  const title = locale === "fr" ? product.title_fr ?? product.title : product.title_ar ?? product.title;
  const description =
    locale === "fr"
      ? product.description_fr ?? product.description
      : product.description_ar ?? product.description;

  const categoryLabelKey =
    product.category === "Kitchen"
      ? "cat_kitchen_title"
      : product.category === "Washing"
        ? "cat_washing_title"
        : product.category === "TV"
          ? "cat_tv_title"
          : product.category === "Air"
            ? "cat_air_title"
            : product.category === "Stoves"
              ? "cat_stoves_title"
              : product.category === "Small Appliances"
                ? "cat_small_title"
                : null;
  const categoryLabel = product.category
    ? categoryLabelKey
      ? t(locale, categoryLabelKey)
      : product.category
    : null;

  const unitPrice = product.discount_price ?? product.price;
  const priceText = formatDzd(unitPrice);
  const priceParts = priceText.split(" ");
  const priceAmount = priceParts[0] ?? priceText;
  const priceCurrency = priceParts.slice(1).join(" ");
  const reviewsCount = 128;
  const reviewsText = `${reviewsCount} ${t(locale, "reviews_suffix")}`;
  const related = product.category
    ? listProducts({ category: product.category, limit: 8 }).filter(p => p.id !== product.id).slice(0, 4)
    : [];

  return (
    <div className="space-y-10">
      <nav className="flex text-sm font-medium text-text-muted">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-primary transition-colors">
              {t(locale, "nav_home")}
            </Link>
          </li>
          {product.category ? (
            <>
              <li className="text-text-muted">/</li>
              <li>
                <Link href={`/?category=${encodeURIComponent(product.category)}`} className="hover:text-primary transition-colors">
                  {categoryLabel}
                </Link>
              </li>
            </>
          ) : null}
          <li className="text-text-muted">/</li>
          <li className="text-text-main dark:text-white font-semibold">{title}</li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#f4f3f0] bg-surface-light dark:border-[#3e362a] dark:bg-surface-dark">
            {product.image ? (
              <Image
                src={product.image}
                alt={title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6"
              />
            ) : (
              <div className="grid h-full place-items-center text-sm text-text-muted">{t(locale, "no_image")}</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="space-y-4">
            {product.category ? (
              <p className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary dark:text-primary">
                {categoryLabel}
              </p>
            ) : null}
            <h1 className="text-2xl font-bold tracking-tight text-text-main dark:text-white sm:text-3xl">
              {title}
            </h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 text-primary">
                <span>★</span>
                <span>★</span>
                <span>★</span>
                <span>★</span>
                <span>☆</span>
              </div>
              <span className="w-1 h-1 bg-[#e6e4df] dark:bg-[#3e362a] rounded-full" />
              <span className="text-sm text-text-muted">{reviewsText}</span>
              <span className="w-1 h-1 bg-[#e6e4df] dark:bg-[#3e362a] rounded-full" />
              <span className="text-sm text-green-600 font-medium">{t(locale, "product_available")}</span>
            </div>
            <p className="leading-7 text-text-muted dark:text-zinc-300">
              {description ?? t(locale, "product_no_description")}
            </p>

            <div className="rounded-2xl border border-[#f4f3f0] bg-surface-light p-5 dark:border-[#3e362a] dark:bg-surface-dark">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-sm text-text-muted">{t(locale, "product_price")}</p>
                  <p className="mt-1 text-3xl font-bold text-text-main dark:text-white">
                    {priceAmount}{" "}
                    {priceCurrency ? <span className="text-xl font-normal text-text-muted">{priceCurrency}</span> : null}
                  </p>
                  <p className="mt-1 text-sm text-text-muted">{t(locale, "product_tax_note")}</p>
                  {product.discount_price != null && product.discount_price < product.price ? (
                    <p className="mt-1 text-sm text-zinc-500 line-through">{formatDzd(product.price)}</p>
                  ) : null}
                </div>
                <div className="w-full max-w-[260px]">
                  <QuantityAddToCart id={product.id} title={title} image={product.image} unitPrice={unitPrice} />
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f4f3f0] p-4 text-sm text-text-main dark:bg-[#3e362a] dark:text-white">
                  <p className="font-medium text-text-main dark:text-white">{t(locale, "product_warranty_title")}</p>
                  <p className="mt-1">{t(locale, "product_warranty_text")}</p>
                </div>
                <div className="rounded-xl bg-[#f4f3f0] p-4 text-sm text-text-main dark:bg-[#3e362a] dark:text-white">
                  <p className="font-medium text-text-main dark:text-white">{t(locale, "product_delivery_title")}</p>
                  <p className="mt-1">{t(locale, "product_delivery_text")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight text-text-main dark:text-white">{t(locale, "related_products")}</h2>
            <Link href={product.category ? `/?category=${encodeURIComponent(product.category)}` : "/"} className="text-sm font-bold text-primary hover:underline">
              {t(locale, "view_more")}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
