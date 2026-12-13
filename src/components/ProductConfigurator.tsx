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
  modeOptions,
  packOptions,
} from "@/lib/products";
import { useCartStore } from "@/lib/cart-store";
import type { ProductSelection } from "@/types";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(
    cents / 100
  );
}

export default function ProductConfigurator({ locale }: { locale: string }) {
  const t = useTranslations("product");
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [selection, setSelection] = useState<ProductSelection>(defaultSelection);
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
    <section id="product" className="container-page grid gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
      <div className="flex items-center justify-center">
        <div
          className="relative flex aspect-square w-full max-w-md items-center justify-center rounded-xl2 bg-gradient-to-br from-brand-sky/20 to-brand-blue/10"
        >
          <div
            className="h-2/3 w-1/4 rounded-full shadow-soft transition-colors"
            style={{
              background: colorOptions.find((c) => c.id === selection.color)?.hex,
              border: selection.color === "white" ? "1px solid #E2E8F0" : "none",
            }}
            aria-hidden
          />
        </div>
      </div>

      <div>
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

        <div className="mt-8 space-y-6">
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
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={handleBuyNow} className="btn-primary">
            {t("buyNow")}
          </button>
          <button type="button" onClick={handleAddToCart} className="btn-secondary">
            {added ? t("added") : t("addToCart")}
          </button>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 text-sm text-slate-600">
          <li className="flex items-center gap-2">✓ {t("perks.shipping")}</li>
          <li className="flex items-center gap-2">✓ {t("perks.warranty")}</li>
          <li className="flex items-center gap-2">✓ {t("perks.returns")}</li>
          <li className="flex items-center gap-2">✓ {t("perks.battery")}</li>
        </ul>
      </div>
    </section>
  );
}
