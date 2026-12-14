"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Reveal from "./Reveal";

export default function LifestyleBanner() {
  const t = useTranslations("lifestyle");
  const [broken, setBroken] = useState(false);

  return (
    <section className="container-page py-16 lg:py-24">
      <div className="relative grid overflow-hidden rounded-xl2 bg-slate-900 lg:grid-cols-[1fr_1.1fr]">
        <Reveal className="relative z-10 flex flex-col justify-center gap-6 px-8 py-14 sm:px-12 lg:py-0">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-sky">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-sky" />
            {t("eyebrow")}
          </span>

          <h2 className="h-display text-3xl font-extrabold leading-[1.05] text-white sm:text-4xl lg:text-5xl">
            {t("heading")}
          </h2>

          <p className="max-w-md text-base leading-relaxed text-slate-300">
            {t("body")}
          </p>

          <div className="mt-4 flex gap-8 border-t border-white/10 pt-6">
            <div>
              <p className="text-2xl font-extrabold text-white">98%</p>
              <p className="mt-1 text-xs text-slate-400">{t("stat1")}</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">30d</p>
              <p className="mt-1 text-xs text-slate-400">{t("stat2")}</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-white">40k</p>
              <p className="mt-1 text-xs text-slate-400">{t("stat3")}</p>
            </div>
          </div>
        </Reveal>

        <Reveal
          delayMs={100}
          className="relative order-first aspect-[4/5] overflow-hidden lg:order-none lg:aspect-auto"
        >
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-slate-900/80 lg:via-transparent lg:to-transparent" />
          {!broken ? (
            <img
              src="/images/model.jpg"
              alt={t("photoAlt")}
              className="h-full w-full object-cover object-top"
              onError={() => setBroken(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-sky/20 to-brand-blue/10 text-sm text-brand-blue/60">
              {t("photoPlaceholder")}
            </div>
          )}

          <div className="absolute bottom-6 right-6 z-10 hidden items-center gap-3 rounded-2xl bg-white/95 px-5 py-4 shadow-soft backdrop-blur sm:flex">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
              ✓
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">
                {t("badgeTitle")}
              </p>
              <p className="text-xs text-slate-500">{t("badgeSubtitle")}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
