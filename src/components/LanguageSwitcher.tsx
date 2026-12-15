"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, localeNames } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { useParams } from "next/navigation";
import { catalog, getCatalogEntryBySlug, productPath } from "@/lib/products";

export default function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nextLocale = e.target.value as Locale;

    // If we're on a product detail page, resolve which product this slug
    // belongs to and jump to that product's slug in the new locale instead
    // of blindly reusing the current path (which would 404).
    const match = pathname.match(/^\/products\/(.+)$/);
    if (match) {
      const currentSlug = match[1];
      const entry =
        getCatalogEntryBySlug(locale, currentSlug) ??
        catalog.find((c) => c.slugs[locale] === currentSlug);

      if (entry) {
        router.push(productPath(nextLocale, entry), { locale: nextLocale });
        return;
      }
    }

    router.replace(
      // @ts-expect-error -- pathname typed as pathname union, params not always needed
      { pathname, params },
      { locale: nextLocale },
    );
  }

  return (
    <select
      aria-label="Language"
      value={locale}
      onChange={onChange}
      className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
    >
      {locales.map((l) => (
        <option key={l} value={l}>
          {localeNames[l]}
        </option>
      ))}
    </select>
  );
}
