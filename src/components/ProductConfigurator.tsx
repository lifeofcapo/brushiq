"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import clsx from "clsx";
import {
  colorOptions,
  computeUnitPriceCents,
  defaultSelection,
} from "@/lib/products";
import { useCartStore } from "@/lib/cart-store";
import type { ProductSelection } from "@/types";
import ProductGallery from "./ProductGallery";
import Reveal from "./Reveal";
import LaunchOfferBadge from "./LaunchOfferBadge";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

const SPEC_IDS = ["s1", "s2", "s3", "s4"] as const;

export default function ProductConfigurator({
  locale,
  initialSelection = defaultSelection,
  lockColor = false,
}: {
  locale: string;
  initialSelection?: ProductSelection;
  lockColor?: boolean;
}) {
  const t = useTranslations("product");
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [selection, setSelection] =
    useState<ProductSelection>(initialSelection);
  const [added, setAdded] = useState(false);

  const unitPriceCents = useMemo(
    () => computeUnitPriceCents(selection),
    [selection],
  );

  function update<K extends keyof ProductSelection>(
    key: K,
    value: ProductSelection[K],
  ) {
    setSelection((prev) => ({ ...prev, [key]: value }));
    setAdded(false);
  }

  function handleAddToCart() {
    addItem(selection, 1);
    setAdded(true);
  }

  function handleStickyAddToCart() {
    addItem(selection, 1);
    router.push("/cart");
  }

  return (
    <section id="product" className="container-page py-10 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <ProductGallery color={selection.color} alt={t("title")} />
          </Reveal>
        </div>
        <div>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
              {t("eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {t("title")}
            </h1>
            <p className="mt-4 text-base text-slate-600">{t("description")}</p>

            <div className="mt-8">
              <LaunchOfferBadge locale={locale} />
            </div>
          </Reveal>

          {!lockColor && (
            <Reveal delayMs={80} className="mt-8">
              <fieldset>
                <legend className="text-sm font-semibold text-slate-900">
                  {t("colorLabel")}
                </legend>
                <div className="mt-3 flex gap-3">
                  {colorOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => update("color", option.id)}
                      aria-pressed={selection.color === option.id}
                      aria-label={t(`colors.${option.id}`)}
                      className={clsx(
                        "h-10 w-10 rounded-full border-2 transition",
                        selection.color === option.id
                          ? "border-brand-blue"
                          : "border-transparent",
                      )}
                    >
                      <span
                        className="block h-full w-full rounded-full"
                        style={{
                          background: option.hex,
                          border:
                            option.id === "white"
                              ? "1px solid #E2E8F0"
                              : "none",
                        }}
                      />
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  {t(`colors.${selection.color}`)}
                </p>
              </fieldset>
            </Reveal>
          )}

          <Reveal
            delayMs={140}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <button
              type="button"
              onClick={handleAddToCart}
              className="btn-primary"
            >
              {added ? t("added") : t("addToCart")}
            </button>
          </Reveal>

          <Reveal delayMs={180}>
            <ul className="mt-8 grid grid-cols-2 gap-3 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                ✓ {t("perks.shipping")}
              </li>
              <li className="flex items-center gap-2">
                ✓ {t("perks.warranty")}
              </li>
              <li className="flex items-center gap-2">
                ✓ {t("perks.returns")}
              </li>
              <li className="flex items-center gap-2">
                ✓ {t("perks.battery")}
              </li>
            </ul>
          </Reveal>

          <Reveal delayMs={0} className="mt-14 border-t border-slate-100 pt-10">
            <h2 className="text-xl font-bold text-slate-900">
              {t("detailedHeading")}
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">
              <p>{t("detailedParagraphs.p1")}</p>
              <p>{t("detailedParagraphs.p2")}</p>
            </div>
          </Reveal>

          <Reveal className="mt-10 border-t border-slate-100 pt-10">
            <h2 className="text-xl font-bold text-slate-900">
              {t("specsHeading")}
            </h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              {SPEC_IDS.map((id) => (
                <div
                  key={id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <dt className="text-slate-500">{t(`specs.${id}.label`)}</dt>
                  <dd className="font-medium text-slate-900">
                    {t(`specs.${id}.value`)}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>

      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-100 bg-white/95 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur md:hidden"
        role="region"
        aria-label={t("addToCart")}
      >
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-base font-bold text-brand-blue">
            {formatPrice(unitPriceCents, locale)}
          </span>
          <button
            type="button"
            onClick={handleStickyAddToCart}
            className="btn-primary flex-1"
          >
            {t("addToCart")}
          </button>
        </div>
      </div>
      <div className="h-20 md:hidden" aria-hidden />
    </section>
  );
}
