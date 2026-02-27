import { t } from "@/lib/i18n";

export function AnnouncementBar({ locale }: { locale?: "ar" | "fr" }) {
  const text = t(locale ?? "ar", "announcement_text");
  return (
    <div className="w-full bg-primary text-white text-xs font-bold py-2 text-center tracking-wide overflow-hidden whitespace-nowrap">
      <div className="inline-block animate-marquee px-4">
        {text}
      </div>
    </div>
  );
}
