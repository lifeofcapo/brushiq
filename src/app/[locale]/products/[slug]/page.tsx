import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  catalog,
  computeUnitPriceCents,
  getCatalogEntryBySlug,
} from "@/lib/products";
import type { Locale } from "@/i18n/routing";
import { locales } from "@/i18n/routing";
import ProductConfigurator from "@/components/ProductConfigurator";
import ReviewsSection from "@/components/ReviewsSection";
import FAQSection from "@/components/FAQSection";

export function generateStaticParams() {
  // One param set per (locale, localized slug) combination.
  return locales.flatMap((locale) =>
    catalog.map((entry) => ({ locale, slug: entry.slugs[locale] })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const entry = getCatalogEntryBySlug(locale as Locale, slug);
  if (!entry) return {};

  const t = await getTranslations({ locale, namespace: "products" });
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://brushiq-nine.vercel.app";
  const name = t(`items.${entry.baseSlug}.name`);
  const description = t(`items.${entry.baseSlug}.description`);

  const languages: Record<string, string> = {};
  locales.forEach((l) => {
    languages[l] = `${siteUrl}/${l}/products/${entry.slugs[l]}`;
  });

  return {
    title: name,
    description,
    alternates: {
      canonical: `${siteUrl}/${locale}/products/${slug}`,
      languages,
    },
    openGraph: {
      title: name,
      description,
      url: `${siteUrl}/${locale}/products/${slug}`,
      type: "website",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const entry = getCatalogEntryBySlug(locale as Locale, slug);
  if (!entry) notFound();

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "products" });
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://brushiq-nine.vercel.app";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: t(`items.${entry.baseSlug}.name`),
    description: t(`items.${entry.baseSlug}.description`),
    brand: { "@type": "Brand", name: "BrushIQ" },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (computeUnitPriceCents({ color: entry.color }) / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/${locale}/products/${slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="container-page pt-8">
        <a
          href={`/${locale}/products`}
          className="text-sm text-slate-400 hover:text-brand-blue"
        >
          ← {t("backToProducts")}
        </a>
      </div>

      <ProductConfigurator
        locale={locale}
        initialSelection={{ color: entry.color }}
        lockColor
      />
    </>
  );
}
