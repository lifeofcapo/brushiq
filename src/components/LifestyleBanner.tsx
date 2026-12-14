"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Reveal from "./Reveal";

export default function LifestyleBanner() {
  const t = useTranslations("lifestyle");
  const [broken, setBroken] = useState(false);

  return (
    <section className="container-page py-10">
      <Reveal className="grid items-center gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl2 bg-gradient-to-br from-brand-sky/20 to-brand-blue/10">
          {!broken ? (
            // Place the real photo at /public/images/model.jpg — this
            // placeholder disappears automatically once that file exists.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/images/model.jpg"
              alt={t("photoAlt")}
              className="h-full w-full object-cover"
              onError={() => setBroken(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-brand-blue/60">
              {t("photoPlaceholder")}
            </div>
          )}
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t("heading")}</h2>
          <p className="mt-4 text-slate-600">{t("body")}</p>
        </div>
      </Reveal>
    </section>
  );
}
