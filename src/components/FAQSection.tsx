"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import clsx from "clsx";

const FAQ_IDS = ["q1", "q2", "q3", "q4", "q5"] as const;

export default function FAQSection() {
  const t = useTranslations("faq");
  const [open, setOpen] = useState<string | null>("q1");

  return (
    <section id="faq" className="py-20">
      <div className="container-page max-w-3xl">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t("heading")}</h2>
          <p className="mt-2 text-slate-600">{t("subheading")}</p>
        </div>

        <div className="mt-10 divide-y divide-slate-100 rounded-xl2 border border-slate-100">
          {FAQ_IDS.map((id) => {
            const isOpen = open === id;
            return (
              <div key={id}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-semibold text-slate-900">{t(`items.${id}.question`)}</span>
                  <span
                    className={clsx(
                      "shrink-0 text-xl text-brand-blue transition-transform",
                      isOpen && "rotate-45"
                    )}
                    aria-hidden
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600">{t(`items.${id}.answer`)}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
