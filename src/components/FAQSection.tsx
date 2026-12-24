"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import clsx from "clsx";
import Reveal from "./Reveal";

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

export default function FAQSection() {
  const t = useTranslations("faq");
  const [open, setOpen] = useState<string | null>("q1");

  return (
    <section id="faq" className="py-20">
      <div className="container-page max-w-3xl">
        <Reveal className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {t("heading")}
          </h2>
          <p className="mt-2 text-slate-600">{t("subheading")}</p>
        </Reveal>

        <Reveal
          delayMs={100}
          className="mt-10 divide-y divide-slate-100 rounded-xl2 border border-slate-100"
        >
          {FAQ_IDS.map((id) => {
            const isOpen = open === id;
            return (
              <div key={id}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : id)}
                  aria-expanded={isOpen}
                  className="relative flex w-full items-center justify-center px-6 py-5 text-center"
                >
                  <span className="font-semibold text-slate-900">
                    {t(`items.${id}.question`)}
                  </span>
                  <span
                    className={clsx(
                      "absolute right-6 shrink-0 text-xl text-brand-blue transition-transform duration-300",
                      isOpen && "rotate-45",
                    )}
                    aria-hidden
                  >
                    +
                  </span>
                </button>
                <div className={clsx("accordion-panel", isOpen && "is-open")}>
                  <div>
                    <p className="px-6 pb-5 text-center text-sm text-slate-600">
                      {t(`items.${id}.answer`)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
