import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  catalog,
  computeUnitPriceCents,
  getCatalogEntry,
} from "@/lib/products";
import ProductConfigurator from "@/components/ProductConfigurator";
import ReviewsSection from "@/components/ReviewsSection";
import FAQSection from "@/components/FAQSection";

export function generateStaticParams() {
  return catalog.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const entry = getCatalogEntry(slug);
  if (!entry) return {};

  const t = await getTranslations({ locale, namespace: "products" });
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://brushiq-nine.vercel.app";
  const name = t(`items.${slug}.name`);
  const description = t(`items.${slug}.description`);

  return {
    title: name,
    description,
    alternates: { canonical: `${siteUrl}/${locale}/products/${slug}` },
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
  const entry = getCatalogEntry(slug);
  if (!entry) notFound();

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "products" });
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://brushiq-nine.vercel.app";

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: t(`items.${slug}.name`),
    description: t(`items.${slug}.description`),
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
        <Link
          href="/products"
          className="text-sm text-slate-400 hover:text-brand-blue"
        >
          ← {t("backToProducts")}
        </Link>
      </div>

      <ProductConfigurator
        locale={locale}
        initialSelection={{ color: entry.color }}
      />
      <ReviewsSection />
      <FAQSection />
    </>
  );
}
