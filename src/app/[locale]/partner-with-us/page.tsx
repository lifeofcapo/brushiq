import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

const BENEFIT_IDS = ["b1", "b2", "b3"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "partnerWithUs" });
  return { title: t("title"), description: t("intro") };
}

export default async function PartnerWithUsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "partnerWithUs" });

  return (
    <div className="container-page max-w-3xl py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
        {t("eyebrow")}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
        {t("title")}
      </h1>
      <p className="mt-4 text-lg text-slate-600">{t("intro")}</p>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {BENEFIT_IDS.map((id) => (
          <div key={id} className="card">
            <h2 className="font-semibold text-slate-900">
              {t(`benefits.${id}.heading`)}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {t(`benefits.${id}.body`)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 card">
        <h2 className="text-lg font-bold text-slate-900">{t("ctaHeading")}</h2>
        <p className="mt-2 text-sm text-slate-600">{t("ctaBody")}</p>
        <a
          href="mailto:partners@brushiq.store"
          className="btn-primary mt-5 inline-block"
        >
          {t("ctaButton")}
        </a>
      </div>
    </div>
  );
}
