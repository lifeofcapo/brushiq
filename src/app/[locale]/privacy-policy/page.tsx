import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

const SECTION_IDS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return { title: t("title"), description: t("intro") };
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "privacy" });

  return (
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-3xl font-extrabold text-slate-900">{t("title")}</h1>
      <p className="mt-2 text-sm text-slate-400">{t("lastUpdated")}</p>
      <p className="mt-6 text-slate-600">{t("intro")}</p>

      <div className="mt-8 space-y-8">
        {SECTION_IDS.map((id) => (
          <section key={id}>
            <h2 className="text-lg font-bold text-slate-900">{t(`sections.${id}.heading`)}</h2>
            <p className="mt-2 text-slate-600">{t(`sections.${id}.body`)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
