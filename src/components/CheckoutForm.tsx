"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCartStore } from "@/lib/cart-store";
import type { ShippingDetails } from "@/types";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(
    cents / 100
  );
}

const emptyDetails: ShippingDetails = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
};

export default function CheckoutForm() {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const items = useCartStore((s) => s.items);
  const totalCents = useCartStore((s) => s.totalCents());
  const [mounted, setMounted] = useState(false);
  const [details, setDetails] = useState<ShippingDetails>(emptyDetails);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  function update<K extends keyof ShippingDetails>(key: K, value: ShippingDetails[K]) {
    setDetails((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, shipping: details, locale }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "checkout_failed");
      }
      window.location.href = data.url;
    } catch {
      setError(t("errorGeneric"));
      setLoading(false);
    }
  }

  if (!mounted) {
    return <div className="container-page py-16" />;
  }

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{t("emptyCartTitle")}</h1>
        <Link href="/" className="btn-primary">
          {t("backToShop")}
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t("heading")}</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="card space-y-4 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">{t("shippingHeading")}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="firstName">
                {t("firstName")}
              </label>
              <input
                id="firstName"
                required
                value={details.firstName}
                onChange={(e) => update("firstName", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="lastName">
                {t("lastName")}
              </label>
              <input
                id="lastName"
                required
                value={details.lastName}
                onChange={(e) => update("lastName", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="email">
              {t("email")}
            </label>
            <input
              id="email"
              type="email"
              required
              value={details.email}
              onChange={(e) => update("email", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="phone">
              {t("phone")}
            </label>
            <input
              id="phone"
              type="tel"
              required
              value={details.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="address">
              {t("address")}
            </label>
            <input
              id="address"
              required
              value={details.address}
              onChange={(e) => update("address", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="city">
                {t("city")}
              </label>
              <input
                id="city"
                required
                value={details.city}
                onChange={(e) => update("city", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="postalCode">
                {t("postalCode")}
              </label>
              <input
                id="postalCode"
                required
                value={details.postalCode}
                onChange={(e) => update("postalCode", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="country">
                {t("country")}
              </label>
              <input
                id="country"
                required
                value={details.country}
                onChange={(e) => update("country", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? t("redirecting") : t("payNow")}
          </button>
          <p className="text-center text-xs text-slate-400">{t("stripeNotice")}</p>
        </form>

        <div className="card h-fit">
          <h2 className="text-lg font-bold text-slate-900">{t("orderSummary")}</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>
                  BrushIQ × {item.quantity}
                </span>
                <span>{formatPrice(item.unitPriceCents * item.quantity, locale)}</span>
              </li>
            ))}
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
