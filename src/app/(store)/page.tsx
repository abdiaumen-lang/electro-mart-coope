import Link from "next/link";
import Image from "next/image";
import { cookies } from "next/headers";

import { listProducts } from "@/lib/db";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { coerceLocale, t } from "@/lib/i18n";

export const runtime = "nodejs";

export default async function Home(props: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = (await props.searchParams) ?? {};
  const q = typeof searchParams.q === "string" ? searchParams.q : undefined;
  const category = typeof searchParams.category === "string" ? searchParams.category : undefined;

  const products = listProducts({ q, category });
  const c = await cookies();
  const locale = coerceLocale(c.get("locale")?.value);

  return (
    <div className="flex flex-col gap-10">
      <section className="@container">
        <div className="relative w-full rounded-2xl overflow-hidden min-h-[400px] lg:min-h-[500px] flex items-center bg-zinc-900 shadow-xl border border-zinc-200 dark:border-zinc-800">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuALn0tk_zRkyJyRqxhqGhzB5zHlb9J-Ogbs3W7OPRq-H6ap3nXsOyoKJlUKQcRmJMMN-Abh7tSoY8CZTu-wYJYiyTygfgGClnTrGxJRV_2yjYX--6SNmaiziog5AlixHN-xPTZMBnNstn3M9-_bwhFdqtEhhqRSW46QoR6THcsM5Cdt3anSM2tdIezDPPtvBGhWIYCR4iYAWN6NwCyalB0FK37i9YC9gNGW1DoG_a3EBYr1uuGKalzVO1itr-RTFWH-E-O09P9ERqc"
              alt={t(locale, "hero_image_alt")}
              fill
              sizes="100vw"
              className="object-cover opacity-60"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
          </div>

          <div className="relative z-10 p-8 lg:p-16 max-w-2xl flex flex-col gap-6 items-start text-white">
            <span className="inline-block px-3 py-1 rounded-full bg-primary text-white border border-primary text-xs font-bold uppercase tracking-wider shadow-lg shadow-primary/30">
              {t(locale, "hero_badge")}
            </span>
            <h1 className="text-white text-4xl lg:text-6xl font-black leading-tight tracking-tight drop-shadow-lg">
              {t(locale, "hero_title").replace("ElectroMart", "")}
              <span className="text-primary"> ElectroMart</span>
            </h1>
            <p className="text-zinc-200 text-lg lg:text-xl font-medium max-w-lg leading-relaxed drop-shadow-md">
              {t(locale, "hero_subtitle")}
            </p>
            <div className="flex flex-wrap gap-4 mt-2">
              <Link
                href="/#featured"
                className="h-12 px-8 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-full transition-all transform hover:scale-105 shadow-lg shadow-primary/25 flex items-center gap-2"
              >
                {t(locale, "hero_shop_now")}
              </Link>
              <Link
                href="/#categories"
                className="h-12 px-8 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 text-base font-bold rounded-full transition-all flex items-center gap-2"
              >
                {t(locale, "hero_view_catalog")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="categories">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-text-main dark:text-white text-2xl lg:text-3xl font-bold tracking-tight">
            {t(locale, "categories_title")}
          </h2>
          <Link href="/" className="text-primary text-sm font-bold hover:underline flex items-center gap-1">
            {t(locale, "see_all")}
          </Link>
        </div>
        <CategoryGrid locale={locale} />
      </section>

      <section id="featured">
        <div className="flex items-end justify-between mb-8 gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <h2 className="text-text-main dark:text-white text-2xl lg:text-3xl font-bold tracking-tight">
              {t(locale, "featured_title")}
            </h2>
            <p className="text-text-muted dark:text-zinc-400 mt-2">{t(locale, "featured_subtitle")}</p>
          </div>
          <div className="hidden sm:flex gap-2">
            <button
              type="button"
              className="p-2 rounded-full border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition-colors"
              aria-label={t(locale, "carousel_prev_aria")}
            >
              ‹
            </button>
            <button
              type="button"
              className="p-2 rounded-full border border-zinc-200 dark:border-zinc-700 bg-primary text-white hover:bg-primary-dark transition-colors shadow-md shadow-primary/20"
              aria-label={t(locale, "carousel_next_aria")}
            >
              ›
            </button>
          </div>
        </div>
        <FeaturedProducts products={products} />
      </section>

      <section className="mt-8">
        <div className="rounded-2xl overflow-hidden bg-zinc-900 relative isolate px-6 py-24 shadow-2xl sm:px-24 xl:py-32">
          <Image
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBnZOLoPiAUos2FHu3XSEBdvWxJcs9AWKzmMyXGwUin9aGsltOPayH3ChTRe2L0TD-zUnSInCudicEjxJ5vSibvE8gO3KXhvevwTsHrIqnf01oeAy8eirgEOslrToZzOpcjjqOvyHzb3DbcUYdcJiaUKlBv7PH7wrFi5qXpvy73b44afbe2ZYymf8yMfwdE3_EOBNqLBOuH6g8G1QAHY6EeLhcPw5Gr1ychY9y0wzSdFUkyAY9Oub6pSWt0Czpf-2kMttEBNM3PIU8"
            alt={t(locale, "newsletter_image_alt")}
            fill
            sizes="100vw"
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-20"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-transparent" />
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{t(locale, "newsletter_title")}</h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-zinc-300">{t(locale, "newsletter_subtitle")}</p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <div className="relative w-full max-w-md">
                <input
                  className="w-full h-12 rounded-lg pl-4 pr-32 bg-white/10 border border-white/20 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder={t(locale, "newsletter_placeholder")}
                  type="email"
                />
                <button
                  type="button"
                  className="absolute right-1 top-1 bottom-1 px-6 bg-primary hover:bg-primary-dark text-white font-bold rounded-md text-sm transition-colors"
                >
                  {t(locale, "newsletter_button")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
