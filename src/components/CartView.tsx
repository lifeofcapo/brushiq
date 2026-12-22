"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useCartStore } from "@/lib/cart-store";
import { galleryKeysForColor } from "@/lib/products";
import { accessories } from "@/lib/accessories";
import ProductImage from "./ProductImage";
import AccessoryImage from "./AccessoryImage";
import type { ColorOptionId } from "@/types";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default function CartView() {
  const t = useTranslations("cart");
  const tp = useTranslations("product");
  const ta = useTranslations("accessories");
  const locale = useLocale();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const addAccessory = useCartStore((s) => s.addAccessory);
  const totalCents = useCartStore((s) => s.totalCents());
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="container-page py-16" />;
  }

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{t("emptyTitle")}</h1>
        <p className="text-slate-600">{t("emptyDescription")}</p>
        <Link href="/" className="btn-primary">
          {t("continueShopping")}
        </Link>
      </div>
    );
  }

  // "Compliments": quick-add cross-sell tiles for accessories that aren't
  // already in the cart. Other toothbrush colors are intentionally never
  // suggested here — only the standalone add-on products.
  const cartAccessoryIds = new Set(
    items.filter((i) => i.kind === "accessory").map((i) => i.accessoryId),
  );
  const complimentAccessories = accessories.filter(
    (a) => !cartAccessoryIds.has(a.id),
  );
  const hasCompliments = complimentAccessories.length > 0;

  return (
    <div className="container-page py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        {t("heading")}
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <ul className="space-y-4">
            {items.map((item) => {
              const isBrush = item.kind === "brush";
              const color = isBrush ? item.selection?.color : undefined;
              const accessory = !isBrush
                ? accessories.find((a) => a.id === item.accessoryId)
                : undefined;
              const name = isBrush
                ? "BrushIQ"
                : accessory
                  ? ta(`items.${accessory.translationKey}.name`)
                  : item.accessoryId;
              const subtitle = isBrush && color ? tp(`colors.${color}`) : null;

              return (
                <li key={item.id} className="card flex items-center gap-4">
                  {isBrush ? (
                    <ProductImage
                      imageKey={galleryKeysForColor(color as ColorOptionId)[0]}
                      color={color as ColorOptionId}
                      alt={name ?? ""}
                      className="h-16 w-16 shrink-0 rounded-xl2"
                    />
                  ) : (
                    <AccessoryImage
                      imageKey={accessory?.imageKey ?? "placeholder"}
                      alt={name ?? ""}
                      className="h-16 w-16 shrink-0 rounded-xl2"
                    />
                  )}
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{name}</p>
                    {subtitle && (
                      <p className="text-sm text-slate-500">{subtitle}</p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <label
                        className="text-sm text-slate-500"
                        htmlFor={`qty-${item.id}`}
                      >
                        {t("quantity")}
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        type="number"
                        min={1}
                        max={10}
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(
                            item.id,
                            Math.max(1, Number(e.target.value) || 1),
                          )
                        }
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-sm"
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      {formatPrice(item.unitPriceCents * item.quantity, locale)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="mt-2 text-sm text-slate-400 hover:text-red-500"
                    >
                      {t("remove")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {hasCompliments && (
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("compliments.heading")}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {t("compliments.subheading")}
              </p>

              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {complimentAccessories.map((accessory) => (
                  <li
                    key={accessory.id}
                    className="card flex items-center gap-3 !p-3"
                  >
                    <AccessoryImage
                      imageKey={accessory.imageKey}
                      alt={ta(`items.${accessory.translationKey}.name`)}
                      className="h-11 w-11 shrink-0 rounded-xl2"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {ta(`items.${accessory.translationKey}.name`)}
                      </p>
                      <p className="text-sm text-slate-500">
                        {formatPrice(accessory.priceCents, locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addAccessory(accessory.id, 1)}
                      aria-label={t("compliments.add")}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue text-lg font-bold text-white transition hover:bg-brand-blue/90"
                    >
                      +
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="card h-fit">
          <h2 className="text-lg font-bold text-slate-900">{t("summary")}</h2>
          <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
            <span>{t("subtotal")}</span>
            <span>{formatPrice(totalCents, locale)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
            <span>{t("shipping")}</span>
            <span>{t("free")}</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-base font-bold text-slate-900">
            <span>{t("total")}</span>
            <span>{formatPrice(totalCents, locale)}</span>
          </div>
          <button
            type="button"
            onClick={() => router.push("/checkout")}
            className="btn-primary mt-6 w-full"
          >
            {t("checkout")}
          </button>
          <Link
            href="/"
            className="mt-3 block text-center text-sm text-slate-500 hover:text-brand-blue"
          >
            {t("continueShopping")}
          </Link>
        </div>
      </div>
    </div>
  );
}
