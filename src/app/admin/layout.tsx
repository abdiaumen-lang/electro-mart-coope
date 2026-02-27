import Link from "next/link";
import { cookies } from "next/headers";
import { MapPin, Package, Settings, ShoppingCart } from "lucide-react";

import { coerceLocale, t } from "@/lib/i18n";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const c = await cookies();
  const locale = coerceLocale(c.get("locale")?.value);
  return (
    <div className="bg-background-light text-text-main min-h-dvh flex flex-col overflow-hidden dark:bg-background-dark dark:text-white">
      <div className="flex min-h-dvh w-full overflow-hidden">
        <aside className="hidden lg:flex w-72 flex-col border-r border-stone-200 bg-surface-light h-full dark:border-[#3e362a] dark:bg-surface-dark">
          <div className="flex items-center gap-3 px-6 py-6 border-b border-stone-100 dark:border-[#3e362a]">
            <div className="bg-primary text-white flex items-center justify-center rounded-full size-10 shrink-0 font-black text-xl leading-none">
              e
            </div>
            <div className="flex flex-col">
              <h1 className="text-text-main text-lg font-bold leading-tight tracking-tight dark:text-white">Electro Mart</h1>
              <p className="text-text-muted text-xs font-normal">Admin Panel</p>
            </div>
          </div>

          <nav className="flex flex-col gap-2 p-4 flex-1 overflow-y-auto">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:bg-stone-50 hover:text-primary transition-colors dark:hover:bg-[#3e362a]/40"
            >
              <ShoppingCart className="size-5" />
              <span className="text-sm font-medium">{t(locale, "admin_orders")}</span>
            </Link>
            <Link
              href="/admin/products"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:bg-stone-50 hover:text-primary transition-colors dark:hover:bg-[#3e362a]/40"
            >
              <Package className="size-5" />
              <span className="text-sm font-medium">{t(locale, "admin_products")}</span>
            </Link>
            <Link
              href="/admin/locations"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:bg-stone-50 hover:text-primary transition-colors dark:hover:bg-[#3e362a]/40"
            >
              <MapPin className="size-5" />
              <span className="text-sm font-medium">Locations</span>
            </Link>
            <div className="mt-auto pt-4 border-t border-stone-100 dark:border-[#3e362a]">
              <Link
                href="/admin/login"
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:bg-stone-50 hover:text-primary transition-colors dark:hover:bg-[#3e362a]/40"
              >
                <Settings className="size-5" />
                <span className="text-sm font-medium">{t(locale, "admin_login")}</span>
              </Link>
            </div>
          </nav>

          <div className="p-4 border-t border-stone-100 dark:border-[#3e362a]">
            <div className="flex items-center gap-3 px-3 py-2">
              <div className="size-8 rounded-full bg-stone-200 dark:bg-[#3e362a] flex items-center justify-center text-xs font-bold text-text-main dark:text-white">
                AU
              </div>
              <div className="flex flex-col">
                <p className="text-sm font-medium text-text-main dark:text-white">Admin User</p>
                <p className="text-xs text-text-muted">admin@electromart.dz</p>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col h-full overflow-hidden bg-background-light relative dark:bg-background-dark">
          <header className="lg:hidden flex items-center justify-between p-4 bg-surface-light border-b border-stone-200 dark:bg-surface-dark dark:border-[#3e362a]">
            <div className="flex items-center gap-2">
              <div className="bg-primary text-white flex items-center justify-center rounded-full size-8 shrink-0 font-black text-lg leading-none">
                e
              </div>
              <span className="font-bold text-text-main dark:text-white">Electro Mart</span>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg h-9 px-3 border border-stone-200 bg-surface-light text-text-main hover:bg-stone-50 text-sm font-bold transition-colors dark:border-[#3e362a] dark:hover:bg-[#3e362a]/40 dark:bg-surface-dark dark:text-white"
            >
              {t(locale, "back_to_store")}
            </Link>
          </header>

          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="max-w-7xl mx-auto flex flex-col gap-6">{children}</div>
          </main>

          <footer className="mt-auto border-t border-stone-200 bg-surface-light py-6 px-6 dark:border-[#3e362a] dark:bg-surface-dark">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2 text-text-muted text-xs">
                <span>© {new Date().getFullYear()} Electro Mart Admin Panel.</span>
              </div>
              <div className="flex gap-6 text-xs">
                <Link className="text-text-muted hover:text-primary" href="/">
                  Store
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
