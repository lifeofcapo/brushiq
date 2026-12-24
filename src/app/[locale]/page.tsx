import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/HeroSection";
import ProductConfigurator from "@/components/ProductConfigurator";
import LifestyleBanner from "@/components/LifestyleBanner";
import ReviewsSection from "@/components/ReviewsSection";
import FAQSection from "@/components/FAQSection";
import { BASE_PRICE_CENTS } from "@/lib/products";

const FAQ_IDS = [
  "q1",
  "q2",
  "q3",
  "q4",
  "q5",
  "q6",
  "q7",
  "q8",
  "q9",
  "q10",
  "q11",
  "q12",
  "q13",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "product" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "faq" });

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_IDS.map((id) => ({
      "@type": "Question",
      name: t(`items.${id}.question`),
      acceptedAnswer: {
        "@type": "Answer",
        text: t(`items.${id}.answer`),
      },
    })),
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "BrushIQ Smart Electric Toothbrush",
    description:
      "Smart electric toothbrush, available in four colors, with free worldwide shipping.",
    brand: { "@type": "Brand", name: "BrushIQ" },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (BASE_PRICE_CENTS / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://getbrushiq.com"}/${locale}`,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "412",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <HeroSection />
      <ProductConfigurator locale={locale} />
      <LifestyleBanner />
      <ReviewsSection />
      <FAQSection />
    </>
  );
}
