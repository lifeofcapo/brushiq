"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import clsx from "clsx";
import {
  bristleOptions,
  colorOptions,
  computeUnitPriceCents,
  defaultSelection,
  imageKeyForColor,
  modeOptions,
  packOptions,
} from "@/lib/products";
import { useCartStore } from "@/lib/cart-store";
import type { ProductSelection } from "@/types";
import ProductImage from "./ProductImage";
import Reveal from "./Reveal";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(
    cents / 100
  );
}

const SPEC_IDS = ["s1", "s2", "s3", "s4"] as const;

export default function ProductConfigurator({
  locale,
  initialSelection = defaultSelection,
}: {
  locale: string;
  initialSelection?: ProductSelection;
}) {
  const t = useTranslations("product");
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [selection, setSelection] = useState<ProductSelection>(initialSelection);
  const [added, setAdded] = useState(false);

  const unitPriceCents = useMemo(() => computeUnitPriceCents(selection), [selection]);

  function update<K extends keyof ProductSelection>(key: K, value: ProductSelection[K]) {
    setSelection((prev) => ({ ...prev, [key]: value }));
    setAdded(false);
  }

  function handleAddToCart() {
    addItem(selection, 1);
    setAdded(true);
  }

  function handleBuyNow() {
    addItem(selection, 1);
    router.push("/checkout");
  }

  return (
    <section id="product" className="container-page py-10 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        {/* Left: product photo. Stays pinned in view (position: sticky) for
            as long as the right column — which is taller, thanks to the
            detailed description and specs below — keeps scrolling. Once the
            right column runs out of content, the section ends and the page
            naturally continues to the next one. */}
        <div className="lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)] lg:self-start">
          <Reveal className="h-full">
            <ProductImage
              imageKey={imageKeyForColor(selection.color)}
              color={selection.color}
              alt={t("title")}
              className="aspect-square h-full w-full lg:aspect-auto"
            />
          </Reveal>
        </div>

        {/* Right: configurator + copy. Taller than the viewport on purpose. */}
        <div>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
              {t("eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {t("title")}
            </h1>
            <p className="mt-4 text-base text-slate-600">{t("description")}</p>

            <div className="mt-8 text-3xl font-bold text-brand-blue">
              {formatPrice(unitPriceCents, locale)}
            </div>
          </Reveal>

          <Reveal delayMs={80} className="mt-8 space-y-6">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">{t("colorLabel")}</legend>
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
                      selection.color === option.id ? "border-brand-blue" : "border-transparent"
                    )}
                  >
                    <span
                      className="block h-full w-full rounded-full"
                      style={{
                        background: option.hex,
                        border: option.id === "white" ? "1px solid #E2E8F0" : "none",
                      }}
                    />
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">{t("bristleLabel")}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {bristleOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => update("bristle", option.id)}
                    aria-pressed={selection.bristle === option.id}
                    className={clsx(
                      "rounded-full border px-4 py-2 text-sm font-medium transition",
                      selection.bristle === option.id
                        ? "border-brand-blue bg-brand-blue text-white"
                        : "border-slate-200 text-slate-700 hover:border-brand-blue"
                    )}
                  >
                    {t(`bristles.${option.id}`)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">{t("modeLabel")}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {modeOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => update("mode", option.id)}
                    aria-pressed={selection.mode === option.id}
                    className={clsx(
                      "rounded-full border px-4 py-2 text-sm font-medium transition",
                      selection.mode === option.id
                        ? "border-brand-blue bg-brand-blue text-white"
                        : "border-slate-200 text-slate-700 hover:border-brand-blue"
                    )}
                  >
                    {t(`modes.${option.id}`)}
                    {option.priceDeltaCents > 0 && (
                      <span className="ml-1 opacity-70">
                        +{formatPrice(option.priceDeltaCents, locale)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">{t("packLabel")}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {packOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => update("pack", option.id)}
                    aria-pressed={selection.pack === option.id}
                    className={clsx(
                      "rounded-full border px-4 py-2 text-sm font-medium transition",
                      selection.pack === option.id
                        ? "border-brand-blue bg-brand-blue text-white"
                        : "border-slate-200 text-slate-700 hover:border-brand-blue"
                    )}
                  >
                    {t(`packs.${option.id}`)}
                    {option.priceDeltaCents > 0 && (
                      <span className="ml-1 opacity-70">
                        +{formatPrice(option.priceDeltaCents, locale)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </fieldset>
          </Reveal>

          <Reveal delayMs={140} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={handleBuyNow} className="btn-primary">
              {t("buyNow")}
            </button>
            <button type="button" onClick={handleAddToCart} className="btn-secondary">
              {added ? t("added") : t("addToCart")}
            </button>
          </Reveal>

          <Reveal delayMs={180}>
            <ul className="mt-8 grid grid-cols-2 gap-3 text-sm text-slate-600">
              <li className="flex items-center gap-2">✓ {t("perks.shipping")}</li>
              <li className="flex items-center gap-2">✓ {t("perks.warranty")}</li>
              <li className="flex items-center gap-2">✓ {t("perks.returns")}</li>
              <li className="flex items-center gap-2">✓ {t("perks.battery")}</li>
            </ul>
          </Reveal>

          {/* Detailed description + specs — exists mainly to give this column
              more height than the sticky photo beside it. */}
          <Reveal delayMs={0} className="mt-14 border-t border-slate-100 pt-10">
            <h2 className="text-xl font-bold text-slate-900">{t("detailedHeading")}</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">
              <p>{t("detailedParagraphs.p1")}</p>
              <p>{t("detailedParagraphs.p2")}</p>
            </div>
          </Reveal>

          <Reveal className="mt-10 border-t border-slate-100 pt-10">
            <h2 className="text-xl font-bold text-slate-900">{t("specsHeading")}</h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              {SPEC_IDS.map((id) => (
                <div key={id} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-slate-500">{t(`specs.${id}.label`)}</dt>
                  <dd className="font-medium text-slate-900">{t(`specs.${id}.value`)}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
