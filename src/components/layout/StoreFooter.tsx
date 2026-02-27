import Link from "next/link";
import { t } from "@/lib/i18n";

export function StoreFooter({ locale }: { locale?: "ar" | "fr" }) {
  const l = locale ?? "ar";
  return (
    <footer id="support" className="border-t border-[#f4f3f0] bg-surface-light dark:border-[#3e362a] dark:bg-surface-dark">
      <div className="mx-auto w-full max-w-[1440px] px-4 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="grid size-8 place-items-center rounded-full bg-[#FFF8E1] text-primary font-black text-lg leading-none">
                e
              </div>
              <h2 className="text-text-main dark:text-white text-lg font-bold">{t(l, "footer_about_title")}</h2>
            </div>
            <p className="text-text-muted text-sm">
              {t(l, "footer_about_text")}
            </p>
          </div>
          <div>
            <h4 className="font-bold text-text-main dark:text-white mb-4">{t(l, "footer_customer_service")}</h4>
            <ul className="flex flex-col gap-2 text-sm text-text-muted">
              <li><Link href="/#support" className="hover:text-primary">{t(l, "footer_help_center")}</Link></li>
              <li><Link href="/#support" className="hover:text-primary">{t(l, "footer_returns")}</Link></li>
              <li><Link href="/#support" className="hover:text-primary">{t(l, "footer_shipping_info")}</Link></li>
              <li><Link href="/#support" className="hover:text-primary">{t(l, "footer_track_order")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-text-main dark:text-white mb-4">{t(l, "footer_categories")}</h4>
            <ul className="flex flex-col gap-2 text-sm text-text-muted">
              <li><Link href="/?category=Kitchen" className="hover:text-primary">{t(l, "footer_cat_fridges")}</Link></li>
              <li><Link href="/?category=Washing" className="hover:text-primary">{t(l, "footer_cat_washers")}</Link></li>
              <li><Link href="/?category=Air" className="hover:text-primary">{t(l, "footer_cat_aircon")}</Link></li>
              <li><Link href="/?category=TV" className="hover:text-primary">{t(l, "footer_cat_tvs")}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-text-main dark:text-white mb-4">{t(l, "footer_contact")}</h4>
            <ul className="flex flex-col gap-2 text-sm text-text-muted">
              <li>{t(l, "footer_location")}</li>
              <li>
                {t(l, "footer_phone")} 0555 123 456
              </li>
              <li>
                {t(l, "footer_email")} support@electromart.dz
              </li>
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-between flex-col sm:flex-row gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          <p>© {new Date().getFullYear()} ElectroMart</p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-primary">{t(l, "nav_home")}</Link>
            <Link href="/cart" className="hover:text-primary">{t(l, "header_cart_aria")}</Link>
            <Link href="/admin" className="hover:text-primary">{t(l, "header_admin")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
