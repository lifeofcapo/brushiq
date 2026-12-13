"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useCartStore } from "@/lib/cart-store";
import { colorOptions } from "@/lib/products";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(
    cents / 100
  );
}

export default function CartView() {
  const t = useTranslations("cart");
  const tp = useTranslations("product");
  const locale = useLocale();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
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

  return (
    <div className="container-page py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t("heading")}</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <ul className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const color = colorOptions.find((c) => c.id === item.selection.color);
            return (
              <li key={item.id} className="card flex items-center gap-4">
                <div
                  className="h-14 w-14 shrink-0 rounded-full"
                  style={{
                    background: color?.hex,
                    border: item.selection.color === "white" ? "1px solid #E2E8F0" : "none",
                  }}
                  aria-hidden
                />
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">BrushIQ</p>
                  <p className="text-sm text-slate-500">
                    {tp(`colors.${item.selection.color}`)} · {tp(`bristles.${item.selection.bristle}`)} ·{" "}
                    {tp(`modes.${item.selection.mode}`)} · {tp(`packs.${item.selection.pack}`)}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <label className="text-sm text-slate-500" htmlFor={`qty-${item.id}`}>
                      {t("quantity")}
                    </label>
                    <input
                      id={`qty-${item.id}`}
                      type="number"
                      min={1}
                      max={10}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQuantity(item.id, Math.max(1, Number(e.target.value) || 1))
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
          <Link href="/" className="mt-3 block text-center text-sm text-slate-500 hover:text-brand-blue">
            {t("continueShopping")}
          </Link>
        </div>
      </div>
    </div>
  );
}
