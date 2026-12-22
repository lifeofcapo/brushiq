"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useCartStore } from "@/lib/cart-store";
import type { AccessoryEntry } from "@/lib/accessories";
import AccessoryImage from "./AccessoryImage";
import Reveal from "./Reveal";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default function AccessoryConfigurator({
  locale,
  entry,
}: {
  locale: string;
  entry: AccessoryEntry;
}) {
  const t = useTranslations("accessories");
  const router = useRouter();
  const addAccessory = useCartStore((s) => s.addAccessory);
  const [added, setAdded] = useState(false);

  const name = t(`items.${entry.translationKey}.name`);

  function handleAddToCart() {
    addAccessory(entry.id, 1);
    setAdded(true);
  }

  // Used by the mobile sticky bar: add the item, then take the shopper
  // straight to the cart (checkout itself only ever starts from /cart).
  function handleStickyAddToCart() {
    addAccessory(entry.id, 1);
    router.push("/cart");
  }

  return (
    <section className="container-page py-10 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal>
            <AccessoryImage
              imageKey={entry.imageKey}
              alt={name}
              className="aspect-square w-full"
            />
          </Reveal>
        </div>
        <div>
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
              {t("eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {name}
            </h1>
            <p className="mt-3 text-base font-medium text-slate-500">
              {t(`items.${entry.translationKey}.tagline`)}
            </p>
            <p className="mt-4 text-base text-slate-600">
              {t(`items.${entry.translationKey}.description`)}
            </p>

            <div className="mt-8 text-3xl font-bold text-brand-blue">
              {formatPrice(entry.priceCents, locale)}
            </div>
          </Reveal>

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
        </div>
      </div>

      {/* Mobile-only sticky Add to Cart bar — same pattern as the toothbrush
          page, hidden on desktop (md and up). */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-100 bg-white/95 px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur md:hidden"
        role="region"
        aria-label={t("addToCart")}
      >
        <div className="flex items-center gap-3">
          <span className="shrink-0 text-base font-bold text-brand-blue">
            {formatPrice(entry.priceCents, locale)}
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
