import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  catalog,
  computeUnitPriceCents,
  getCatalogEntryBySlug,
} from "@/lib/products";
import { accessories, getAccessoryBySlug } from "@/lib/accessories";
import type { Locale } from "@/i18n/routing";
import { locales } from "@/i18n/routing";
import ProductConfigurator from "@/components/ProductConfigurator";
import AccessoryConfigurator from "@/components/AccessoryConfigurator";

export function generateStaticParams() {
  const brushParams = locales.flatMap((locale) =>
    catalog.map((entry) => ({ locale, slug: entry.slugs[locale] })),
  );
  const accessoryParams = locales.flatMap((locale) =>
    accessories.map((entry) => ({ locale, slug: entry.slugs[locale] })),
  );
  return [...brushParams, ...accessoryParams];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://getbrushiq.com";

  const brushEntry = getCatalogEntryBySlug(locale as Locale, slug);
  if (brushEntry) {
    const t = await getTranslations({ locale, namespace: "products" });
    const name = t(`items.${brushEntry.baseSlug}.name`);
    const description = t(`items.${brushEntry.baseSlug}.description`);

    const languages: Record<string, string> = {};
    locales.forEach((l) => {
      languages[l] = `${siteUrl}/${l}/products/${brushEntry.slugs[l]}`;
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

  const accessoryEntry = getAccessoryBySlug(locale as Locale, slug);
  if (accessoryEntry) {
    const t = await getTranslations({ locale, namespace: "accessories" });
    const name = t(`items.${accessoryEntry.translationKey}.name`);
    const description = t(`items.${accessoryEntry.translationKey}.description`);

    const languages: Record<string, string> = {};
    locales.forEach((l) => {
      languages[l] = `${siteUrl}/${l}/products/${accessoryEntry.slugs[l]}`;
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

  return {};
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://getbrushiq.com";

  const brushEntry = getCatalogEntryBySlug(locale as Locale, slug);
  const accessoryEntry = brushEntry
    ? undefined
    : getAccessoryBySlug(locale as Locale, slug);

  if (!brushEntry && !accessoryEntry) notFound();

  setRequestLocale(locale);

  if (brushEntry) {
    const t = await getTranslations({ locale, namespace: "products" });

    const productJsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: t(`items.${brushEntry.baseSlug}.name`),
      description: t(`items.${brushEntry.baseSlug}.description`),
      brand: { "@type": "Brand", name: "BrushIQ" },
      offers: {
        "@type": "Offer",
        priceCurrency: "USD",
        price: (
          computeUnitPriceCents({ color: brushEntry.color }) / 100
        ).toFixed(2),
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
          initialSelection={{ color: brushEntry.color }}
          lockColor
        />
      </>
    );
  }

  // accessoryEntry is guaranteed here (brushEntry is falsy and notFound()
  // already ran if neither matched).
  const entry = accessoryEntry!;
  const t = await getTranslations({ locale, namespace: "accessories" });
  const tp = await getTranslations({ locale, namespace: "products" });

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: t(`items.${entry.translationKey}.name`),
    description: t(`items.${entry.translationKey}.description`),
    brand: { "@type": "Brand", name: "BrushIQ" },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (entry.priceCents / 100).toFixed(2),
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
          ← {tp("backToProducts")}
        </a>
      </div>

      <AccessoryConfigurator locale={locale} entry={entry} />
    </>
  );
}
