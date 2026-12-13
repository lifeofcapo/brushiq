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
  orderNote: "",
};

type FieldErrors = Partial<Record<keyof ShippingDetails, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Loose international phone check: optional leading +, 7-15 digits, spaces/
// dashes/parentheses allowed. Good enough for client-side validation; Stripe
// still owns the actual payment/identity checks.
const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/;

function validate(
  details: ShippingDetails,
  t: ReturnType<typeof useTranslations>
): FieldErrors {
  const errors: FieldErrors = {};
  const required: (keyof ShippingDetails)[] = [
    "firstName",
    "lastName",
    "email",
    "phone",
    "address",
    "city",
    "postalCode",
    "country",
  ];

  for (const field of required) {
    if (!details[field] || !details[field]!.trim()) {
      errors[field] = t("validation.required");
    }
  }

  if (!errors.email && !EMAIL_RE.test(details.email.trim())) {
    errors.email = t("validation.invalidEmail");
  }

  if (!errors.phone && !PHONE_RE.test(details.phone.trim())) {
    errors.phone = t("validation.invalidPhone");
  }

  return errors;
}

export default function CheckoutForm() {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const items = useCartStore((s) => s.items);
  const totalCents = useCartStore((s) => s.totalCents());
  const [mounted, setMounted] = useState(false);
  const [details, setDetails] = useState<ShippingDetails>(emptyDetails);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  function update<K extends keyof ShippingDetails>(key: K, value: ShippingDetails[K]) {
    setDetails((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const fieldErrors = validate(details, t);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      return;
    }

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
        <h1 className="text-2xl font-bold text-slate-900">{t("emptyCartTitle")}</h1>
        <Link href="/" className="btn-primary">
          {t("backToShop")}
        </Link>
      </div>
    );
  }

  function fieldClass(key: keyof ShippingDetails) {
    return `mt-1 w-full rounded-lg border px-3 py-2 ${
      errors[key] ? "border-red-400 focus:border-red-500" : "border-slate-200"
    }`;
  }

  return (
    <div className="container-page py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t("heading")}</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <form onSubmit={handleSubmit} noValidate className="card space-y-4 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">{t("shippingHeading")}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="firstName">
                {t("firstName")}
              </label>
              <input
                id="firstName"
                value={details.firstName}
                onChange={(e) => update("firstName", e.target.value)}
                className={fieldClass("firstName")}
                aria-invalid={Boolean(errors.firstName)}
              />
              {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="lastName">
                {t("lastName")}
              </label>
              <input
                id="lastName"
                value={details.lastName}
                onChange={(e) => update("lastName", e.target.value)}
                className={fieldClass("lastName")}
                aria-invalid={Boolean(errors.lastName)}
              />
              {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName}</p>}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="email">
              {t("email")}
            </label>
            <input
              id="email"
              type="email"
              value={details.email}
              onChange={(e) => update("email", e.target.value)}
              className={fieldClass("email")}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="phone">
              {t("phone")}
            </label>
            <input
              id="phone"
              type="tel"
              value={details.phone}
              onChange={(e) => update("phone", e.target.value)}
              className={fieldClass("phone")}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="address">
              {t("address")}
            </label>
            <input
              id="address"
              value={details.address}
              onChange={(e) => update("address", e.target.value)}
              className={fieldClass("address")}
              aria-invalid={Boolean(errors.address)}
            />
            {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="city">
                {t("city")}
              </label>
              <input
                id="city"
                value={details.city}
                onChange={(e) => update("city", e.target.value)}
                className={fieldClass("city")}
                aria-invalid={Boolean(errors.city)}
              />
              {errors.city && <p className="mt-1 text-xs text-red-500">{errors.city}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="postalCode">
                {t("postalCode")}
              </label>
              <input
                id="postalCode"
                value={details.postalCode}
                onChange={(e) => update("postalCode", e.target.value)}
                className={fieldClass("postalCode")}
                aria-invalid={Boolean(errors.postalCode)}
              />
              {errors.postalCode && (
                <p className="mt-1 text-xs text-red-500">{errors.postalCode}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="country">
                {t("country")}
              </label>
              <input
                id="country"
                value={details.country}
                onChange={(e) => update("country", e.target.value)}
                className={fieldClass("country")}
                aria-invalid={Boolean(errors.country)}
              />
              {errors.country && <p className="mt-1 text-xs text-red-500">{errors.country}</p>}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="orderNote">
              {t("orderNoteLabel")}
            </label>
            <textarea
              id="orderNote"
              rows={3}
              value={details.orderNote}
              onChange={(e) => update("orderNote", e.target.value)}
              placeholder={t("orderNotePlaceholder")}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </div>

          {formError && <p className="text-sm text-red-500">{formError}</p>}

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
                <span>BrushIQ × {item.quantity}</span>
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
