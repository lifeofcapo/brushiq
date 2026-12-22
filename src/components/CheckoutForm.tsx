"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCartStore } from "@/lib/cart-store";
import { supabase } from "@/lib/supabase";
import { accessories } from "@/lib/accessories";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default function CheckoutForm() {
  const t = useTranslations("checkout");
  const tp = useTranslations("product");
  const ta = useTranslations("accessories");
  const locale = useLocale();
  const items = useCartStore((s) => s.items);
  const totalCents = useCartStore((s) => s.totalCents());
  const [mounted, setMounted] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    supabase.auth.getUser().then(({ data }) => {
      setAccountEmail(data.user?.email ?? null);
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          orderNote,
          email: accountEmail,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "checkout_failed");
      }
      window.location.href = data.url;
    } catch {
      setFormError(t("errorGeneric"));
      setLoading(false);
    }
  }

  if (!mounted) {
    return <div className="container-page py-16" />;
  }

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          {t("emptyCartTitle")}
        </h1>
        <Link href="/" className="btn-primary">
          {t("backToShop")}
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        {t("heading")}
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-4 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">
            {t("shippingHeading")}
          </h2>
          <p className="text-sm text-slate-500">{t("stripeCollectsNotice")}</p>

          {accountEmail && (
            <p className="rounded-lg bg-brand-sky/10 px-4 py-3 text-sm text-slate-700">
              {t("signedInAs")}{" "}
              <span className="font-semibold">{accountEmail}</span>
            </p>
          )}

          <div>
            <label
              className="text-sm font-medium text-slate-700"
              htmlFor="orderNote"
            >
              {t("orderNoteLabel")}
            </label>
            <textarea
              id="orderNote"
              rows={3}
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              placeholder={t("orderNotePlaceholder")}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>

          {formError && <p className="text-sm text-red-500">{formError}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? t("redirecting") : t("payNow")}
          </button>
          <p className="text-center text-xs text-slate-400">
            {t("stripeNotice")}
          </p>
        </form>

        <div className="card h-fit">
          <h2 className="text-lg font-bold text-slate-900">
            {t("orderSummary")}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {items.map((item) => {
              const isBrush = item.kind === "brush";
              const accessory = !isBrush
                ? accessories.find((a) => a.id === item.accessoryId)
                : undefined;
              const label = isBrush
                ? `BrushIQ · ${tp(`colors.${item.selection?.color}`)}`
                : accessory
                  ? ta(`items.${accessory.translationKey}.name`)
                  : item.accessoryId;

              return (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {label} × {item.quantity}
                  </span>
                  <span>
                    {formatPrice(item.unitPriceCents * item.quantity, locale)}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-base font-bold text-slate-900">
            <span>{t("total")}</span>
            <span>{formatPrice(totalCents, locale)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
