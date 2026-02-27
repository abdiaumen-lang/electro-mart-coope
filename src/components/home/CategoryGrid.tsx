import Link from "next/link";
import Image from "next/image";

import { t } from "@/lib/i18n";

const items = [
  {
    key: "Kitchen",
    titleKey: "cat_kitchen_title",
    subtitleKey: "cat_kitchen_subtitle",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuC1eyjmjBNUR7OtEf2l3L9gBaS66NIAptyTt4UptXhN46-Fy8SrkwReD_roYNjDFk95wNXgpqjaVck5hZF4k_cR5HlIWCHpRTlavxK9rMAVaON0NAqjdd32wh4ycK2DGWzNuXHiw1LS5nnEe9nQQFvv_zCg5aQzo2D8vz-Fw6NNpqO4ZVh4T670C0we9HY_gaFslAgjBAuDQoicCpS7ivekoFht_Movc0R_PMeqqI2Pq3SQNEWiG7TbtzVorPOlsEGeUtd1Rh1sr28",
  },
  {
    key: "Washing",
    titleKey: "cat_washing_title",
    subtitleKey: "cat_washing_subtitle",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBCR6DEY1xxwvQgZX86JJfFn1lLOdI8nopIC20Rs_XMF1nCeyeeIdMzV7ReTgKeI4lCV9ERLAsricVlBIY4mfY7KPHQpJtDcpA97FlbOQyzUTo96DLUnGTvbi9YcPp6EAgVcWRVg79RQXmohUBSqLdXsWudryeJYzJd-BjPs_NZbcevFexG8W4mbIv3dB6g39BTYiqAgaVMeY84xDx5J20Zcrd5Kte-xZcwquaXUltbo0ELbYCB4DkXB9iyh-UDMkw4ywlQ4x8mqQs",
  },
  {
    key: "TV",
    titleKey: "cat_tv_title",
    subtitleKey: "cat_tv_subtitle",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuB9xB7oHUTKt2g6ceJDU8W4eHNVVc-w8vy0c8kOKt97jb8Y97V_a7gik4tKbS39w_lId8HqeZ6Rl-ReyBpYHIucZGkGXxet_lXn2j0Ac1gURQwjEzzk1umyHFKevKy4gL5NGPpyZhSeX0o4tkIZH_N_84bpqAb9avhoMAv_vdOGtryIfzl8gfTjo0Tg79bZzakCCE1MFaLKYn00S7Jrd81Q45v0XULJMxCqkjVVi5BW3Bg3VnSJ9H6JP0RHrwZXO8P08L27cTqIO70",
  },
  {
    key: "Air",
    titleKey: "cat_air_title",
    subtitleKey: "cat_air_subtitle",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD7SsEE1e1dmVF9QNgWRO-Hx3augVU1e6XexdHLe68asCnihkV0f7i07ewiQpxkVIfHDpcKT1nbpo6aF4v4aheaLPTNAkrgolsBwc1ro1c18aumOzedgn61mwyrYbbpEdIdE5EM4E9Bu13qTsfOCRKdtuEt57-__h52RMuR-72mMH0dz0vyEUVJjugZ9UrKPBtELAZ-isNEidmB7tJ5tghBYXbbq2WZx4QuW09TKTpvtq2lQWbmLTM4k7JGzGd8w5sQ5HQyXJVwvow",
  },
  {
    key: "Stoves",
    titleKey: "cat_stoves_title",
    subtitleKey: "cat_stoves_subtitle",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCp1M4lDXYO_MWFKOHIGVc5pxko9Ol-7ujIr7xhWzmtVuVLhW7XHEyn6Rq-6gZ5z6R1KaLbkdj81HWjt3Pn133Nf0s1tS-Wdy3DY--55JFqzCVI6RbH2LpRjhuabKxlVGZkfjktAFZFL2MJtdj5ptW1nYwoYNeTOEhp1y2XkyksUo1g9TpyrZFsUOme3zOXpjeEOyxcKoG2IS_9ilPHF6OarB_cgPZ6BOeTIZZZaMuJEtj5rPeGdRPQKl51ofeOA5IxPWkKHs6R5O4",
  },
  {
    key: "Small Appliances",
    titleKey: "cat_small_title",
    subtitleKey: "cat_small_subtitle",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDTm9tdFwGtWUiy4PI0kek5KdUm2GqommwkSmXptnJTfkbEYoioMGdQCCzXmwBdHyD5UemFaRcW-BBcTR8R0TvU3WeWwKqnKaXBiYjMKRnxqSEjWdimpO04PLXojwIKNSkyzQGcR4HtHCcrcWxMftvVq-EDe2N9zPJrobELJ7tEotOO92l8_4H0-HMTiX8aK_6hTM2tXjo0kcqMweo1k5LXtO3qYfgXLFdxn7y3ilHy1YxMYFeZ8pyXNyJj4iqJAPpV5PJTC6E7mRk",
  },
];

export function CategoryGrid({ locale = "ar" }: { locale?: "ar" | "fr" }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {items.map(item => (
        <Link
          key={item.key}
          href={`/?category=${encodeURIComponent(item.key)}`}
          className="group flex flex-col gap-3 p-4 rounded-xl bg-surface-light dark:bg-surface-dark border border-[#f4f3f0] dark:border-[#3e362a] hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
        >
          <div className="aspect-square rounded-lg bg-[#f4f3f0] dark:bg-[#3e362a] overflow-hidden relative">
            <Image
              src={item.image}
              alt={t(locale, item.titleKey)}
              fill
              sizes="(max-width: 768px) 50vw, 200px"
              className="object-cover group-hover:scale-110 transition-transform duration-500"
            />
          </div>
          <div className="text-center">
            <h3 className="text-text-main dark:text-white font-bold text-sm group-hover:text-primary transition-colors">
              {t(locale, item.titleKey)}
            </h3>
            <p className="text-text-muted dark:text-gray-400 text-xs mt-1">{t(locale, item.subtitleKey)}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
