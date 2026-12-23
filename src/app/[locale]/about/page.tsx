import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { socialLinks } from "@/lib/consts";

const VALUE_IDS = ["science", "simplicity", "sustainability"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://getbrushiq.com";

  const languages: Record<string, string> = {};
  locales.forEach((l) => {
    languages[l] = `${siteUrl}/${l}/about`;
  });

  return {
    title: t("seoTitle"),
    description: t("seoDescription"),
    alternates: {
      canonical: `${siteUrl}/${locale}/about`,
      languages,
    },
    openGraph: {
      title: t("seoTitle"),
      description: t("seoDescription"),
      url: `${siteUrl}/${locale}/about`,
      type: "website",
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://getbrushiq.com";

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "BrushIQ",
    url: siteUrl,
    description: t("seoDescription"),
    sameAs: socialLinks.map((s) => s.href),
  };

  return (
    <div className="container-page max-w-3xl py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />

      <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
        {t("eyebrow")}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
        {t("heading")}
      </h1>
      <p className="mt-6 text-lg text-slate-600">{t("intro")}</p>

      <div className="mt-10 space-y-8">
        <section>
          <h2 className="text-lg font-bold text-slate-900">
            {t("story.heading")}
          </h2>
          <p className="mt-2 text-slate-600">{t("story.body")}</p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">
            {t("mission.heading")}
          </h2>
          <p className="mt-2 text-slate-600">{t("mission.body")}</p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-slate-900">
            {t("values.heading")}
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-3">
            {VALUE_IDS.map((id) => (
              <div key={id} className="card">
                <h3 className="font-semibold text-slate-900">
                  {t(`values.items.${id}.heading`)}
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {t(`values.items.${id}.body`)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-12 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Link href="/products" className="btn-primary">
          {t("shopCta")}
        </Link>
        <a
          href="mailto:contact@brushiq.store"
          className="text-sm font-semibold text-brand-blue hover:underline"
        >
          {t("contactCta")}
        </a>
      </div>
    </div>
  );
}
