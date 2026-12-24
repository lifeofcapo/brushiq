import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import LegalPageLayout from "@/components/LegalPageLayout";

const SECTION_IDS = ["s1", "s2", "s3"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "consumerHealthDataPrivacy",
  });
  return { title: t("title"), description: t("intro") };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: "consumerHealthDataPrivacy",
  });

  return (
    <LegalPageLayout
      title={t("title")}
      lastUpdated={t("lastUpdated")}
      intro={t("intro")}
      sections={SECTION_IDS.map((id) => ({
        heading: t(`sections.${id}.heading`),
        body: t(`sections.${id}.body`),
      }))}
    />
  );
}
