"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import clsx from "clsx";
import {
  colorOptions,
  defaultSelection,
  computeUnitPriceCents,
} from "@/lib/products";
import { useCartStore } from "@/lib/cart-store";
import type { ProductSelection } from "@/types";
import ProductGallery from "./ProductGallery";
import Reveal from "./Reveal";
import PaymentIcons from "./PaymentIcons";
import ReviewsList from "./ReviewsList";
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
  showReviews = false,
}: {
  locale: string;
  initialSelection?: ProductSelection;
  lockColor?: boolean;
  showReviews?: boolean;
}) {
  const t = useTranslations("product");
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [selection, setSelection] =
    useState<ProductSelection>(initialSelection);
  const [added, setAdded] = useState(false);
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
            <p className="mt-3 text-2xl font-bold text-brand-blue">
              {formatPrice(computeUnitPriceCents(selection), locale)}
            </p>
            {showReviews && (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span
                    className="flex items-center gap-0.5 text-amber-400"
                    aria-hidden
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg
                        key={i}
                        width="16"
                        height="16"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.8L10 14.9l-5.21 2.74 1-5.8-4.21-4.1 5.82-.85L10 1.5z" />
                      </svg>
                    ))}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {t("ratingBadgeValue")}
                    <span className="font-medium text-slate-400">
                      {t("ratingBadgeOutOf")}
                    </span>
                  </span>
                </div>
                <span className="text-slate-300" aria-hidden>
                  |
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                    className="text-brand-blue"
                  >
                    <path
                      d="M12 2 3.5 5.5v6c0 5 3.6 8.5 8.5 10.5 4.9-2 8.5-5.5 8.5-10.5v-6L12 2Z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    <path
                      d="m8.5 12 2.4 2.4L16 9"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {t("trustedBy")}
                </span>
              </div>
            )}
            <p className="mt-4 text-base text-slate-600">{t("description")}</p>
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
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-blue to-sky-500 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-blue/25 transition-all duration-200 hover:shadow-xl hover:shadow-brand-blue/35 hover:brightness-110 active:scale-[0.98]"
            >
              {added ? t("added") : t("addToCart")}
            </button>
          </Reveal>
          <Reveal delayMs={180}>
            <ul className="mt-8 grid grid-cols-2 gap-3 text-sm">
              <li className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-slate-900"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="m8.5 12.5 2.3 2.3L16 9.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="font-medium text-slate-700">
                  {t("perks.warranty")}
                </span>
              </li>
              <li className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-slate-900"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M4 13v-1a8 8 0 0 1 16 0v1"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <rect
                    x="3"
                    y="13"
                    width="4"
                    height="6"
                    rx="1.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <rect
                    x="17"
                    y="13"
                    width="4"
                    height="6"
                    rx="1.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M20 19v1a2 2 0 0 1-2 2h-3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-medium text-slate-700">
                  {t("perks.battery")}
                </span>
              </li>
              <li className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-3">
                <svg
                  className="h-5 w-5 flex-shrink-0 text-slate-900"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M3 7h11v8H3z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 10h4l3 3v2h-7z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="7"
                    cy="18"
                    r="1.6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx="17.5"
                    cy="18"
                    r="1.6"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                </svg>
                <span className="font-medium text-slate-700">
                  {t("perks.shipping")}
                </span>
              </li>
              <li className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-3">
                <img
                  src="https://feno.co/cdn/shop/t/132/assets/icon-money-back.png?v=52340026424874816571788888662"
                  alt=""
                  className="h-5 w-5 flex-shrink-0 object-contain"
                />
                <span className="font-medium text-slate-700">
                  {t("perks.returns")}
                </span>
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
            <div className="mt-6 border-t border-slate-100 pt-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {t("payWithHeading")}
              </p>
              <PaymentIcons className="mt-3" />
            </div>
          </Reveal>
        </div>
      </div>
      {showReviews && <ReviewsList />}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-100 bg-white/95 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur md:hidden"
        role="region"
        aria-label={t("addToCart")}
      >
        <div className="flex items-center gap-3">
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {t("eyebrow")}
            </span>
            <span className="text-lg font-bold text-brand-blue">
              {formatPrice(computeUnitPriceCents(selection), locale)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleStickyAddToCart}
            className="flex-1 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-brand-blue to-sky-500 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-blue/25 transition-all duration-200 active:scale-[0.98]"
          >
            {t("addToCart")}
          </button>
        </div>
      </div>
      <div className="h-20 md:hidden" aria-hidden />
    </section>
  );
}
