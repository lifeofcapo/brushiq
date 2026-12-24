import { getTranslations } from "next-intl/server";
import Reveal from "./Reveal";

export default async function HeroSection() {
  const t = await getTranslations("hero");

  return (
    <section className="container-page pt-10 lg:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {t("headingLine1")}
            <br />
            <span className="italic text-brand-blue">{t("headingLine2")}</span>
          </h1>
          <p className="mt-5 max-w-md text-base text-slate-600">
            {t("subheading")}
          </p>

          <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
            <span className="font-semibold text-slate-900">
              {t("ratingValue")}
            </span>
            <span className="text-amber-400" aria-hidden>
              ★★★★★
            </span>
            <span className="text-slate-300">|</span>
            <span>{t("trustedBy")}</span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {(["shipping", "warranty", "returns"] as const).map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600"
              >
                ✓ {t(`badges.${id}`)}
              </span>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <div className="aspect-[1536/864] w-full overflow-hidden rounded-xl2 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/IMG_2207.webp"
              alt={t("imageAlt")}
              className="h-full w-full object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
