import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  catalog,
  computeUnitPriceCents,
  galleryKeysForColor,
  productPath,
} from "@/lib/products";
import { accessories, accessoryPath } from "@/lib/accessories";
import type { Locale } from "@/i18n/routing";
import ProductImage from "@/components/ProductImage";
import AccessoryImage from "@/components/AccessoryImage";
import Reveal from "@/components/Reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "products" });
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://brushiq-nine.vercel.app";

  return {
    title: t("seoTitle"),
    description: t("seoDescription"),
    alternates: { canonical: `${siteUrl}/${locale}/products` },
    openGraph: {
      title: t("seoTitle"),
      description: t("seoDescription"),
      url: `${siteUrl}/${locale}/products`,
      type: "website",
    },
  };
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "products" });
  const ta = await getTranslations({ locale, namespace: "accessories" });
  const typedLocale = locale as Locale;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://brushiq-nine.vercel.app";

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: [
      ...catalog.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/${locale}${productPath(typedLocale, entry)}`,
        name: t(`items.${entry.baseSlug}.name`),
      })),
      ...accessories.map((entry, index) => ({
        "@type": "ListItem",
        position: catalog.length + index + 1,
        url: `${siteUrl}/${locale}${accessoryPath(typedLocale, entry)}`,
        name: ta(`items.${entry.translationKey}.name`),
      })),
    ],
  };

  return (
    <div className="container-page py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />

      <Reveal className="text-center">
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          {t("heading")}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          {t("subheading")}
        </p>
      </Reveal>

      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {catalog.map((entry, index) => {
          const priceCents = computeUnitPriceCents({ color: entry.color });
          return (
            <Reveal key={entry.baseSlug} delayMs={index * 60}>
              <a
                href={`/${locale}${productPath(typedLocale, entry)}`}
                className="group block overflow-hidden rounded-xl2 border border-slate-100 bg-white shadow-sm transition hover:shadow-soft"
              >
                <ProductImage
                  imageKey={galleryKeysForColor(entry.color)[0]}
                  color={entry.color}
                  alt={t(`items.${entry.baseSlug}.name`)}
                  className="aspect-square w-full transition group-hover:scale-[1.02]"
                />
                <div className="p-5">
                  <h2 className="font-bold text-slate-900">
                    {t(`items.${entry.baseSlug}.name`)}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {t(`items.${entry.baseSlug}.tagline`)}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                      {t("startingFrom")}
                    </span>
                    <span className="font-bold text-brand-blue">
                      {new Intl.NumberFormat(locale, {
                        style: "currency",
                        currency: "USD",
                      }).format(priceCents / 100)}
                    </span>
                  </div>
                  <span className="nav-link mt-4 inline-block text-sm font-semibold text-brand-blue">
                    {t("viewDetails")} →
                  </span>
                </div>
              </a>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-20">
        <h2 className="text-2xl font-extrabold text-slate-900">
          {ta("sectionHeading")}
        </h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          {ta("sectionSubheading")}
        </p>
      </Reveal>

      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {accessories.map((entry, index) => (
          <Reveal key={entry.id} delayMs={index * 60}>
            <a
              href={`/${locale}${accessoryPath(typedLocale, entry)}`}
              className="group block overflow-hidden rounded-xl2 border border-slate-100 bg-white shadow-sm transition hover:shadow-soft"
            >
              <AccessoryImage
                imageKey={entry.imageKey}
                alt={ta(`items.${entry.translationKey}.name`)}
                className="aspect-square w-full transition group-hover:scale-[1.02]"
              />
              <div className="p-5">
                <h2 className="font-bold text-slate-900">
                  {ta(`items.${entry.translationKey}.name`)}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {ta(`items.${entry.translationKey}.tagline`)}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-slate-400">
                    {t("startingFrom")}
                  </span>
                  <span className="font-bold text-brand-blue">
                    {new Intl.NumberFormat(locale, {
                      style: "currency",
                      currency: "USD",
                    }).format(entry.priceCents / 100)}
                  </span>
                </div>
                <span className="nav-link mt-4 inline-block text-sm font-semibold text-brand-blue">
                  {t("viewDetails")} →
                </span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
