import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { cookies } from "next/headers";
import { coerceLocale } from "@/lib/i18n";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const c = await cookies();
  const locale = coerceLocale(c.get("locale")?.value);
  return (
    <div className="min-h-dvh bg-background-light text-text-main dark:bg-background-dark dark:text-zinc-50">
      <AnnouncementBar locale={locale} />
      <StoreHeader />
      <main className="mx-auto w-full max-w-[1440px] px-4 lg:px-10 py-6 lg:py-8">{children}</main>
      <StoreFooter locale={locale} />
    </div>
  );
}
