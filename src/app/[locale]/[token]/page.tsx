import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { supabase } from "@/lib/supabase";
import type { CartItem, Order } from "@/types";
import { colorOptions } from "@/lib/products";
import { accessories } from "@/lib/accessories";

export const metadata = { robots: { index: false, follow: false } };

const STATUS_STEPS = ["pending", "paid"] as const;

export default async function TrackOrderPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;

  // Order numbers always look like BQ-XXXXXXXX. Anything else definitely
  // isn't an order, so bail out to the normal 404 page without querying.
  if (!/^BQ-[A-Z0-9]{6,12}$/i.test(token)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "track" });
  const tp = await getTranslations({ locale, namespace: "product" });
  const ta = await getTranslations({ locale, namespace: "accessories" });

  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("order_number", token.toUpperCase())
    .maybeSingle<Order>();

  if (error) {
    console.error("Order lookup failed:", error);
    throw new Error("Unable to retrieve order");
  }

  if (!order) {
    notFound();
  }

  // Estimated delivery is 10 days out from when the order was placed, not
  // from "now" — otherwise the countdown would silently reset and keep
  // pushing the date forward every time someone reloads the tracking page.
  const estimatedDelivery = new Date(order.created_at);
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 10);

  const items: CartItem[] = Array.isArray(order.items) ? order.items : [];
  const currentStepIndex =
    order.status === "paid" ? 1 : order.status === "cancelled" ? -1 : 0;

  return (
    <div className="container-page max-w-2xl py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
        {t("eyebrow")}
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        {t("heading")} <span className="font-mono">{order.order_number}</span>
      </h1>

      {order.status === "cancelled" ? (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {t("cancelled")}
        </p>
      ) : (
        <div className="mt-6 flex items-center gap-3">
          {STATUS_STEPS.map((step, index) => (
            <div key={step} className="flex flex-1 items-center gap-3">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  index <= currentStepIndex
                    ? "bg-brand-blue text-white"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {index + 1}
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-semibold ${
                    index <= currentStepIndex
                      ? "text-slate-900"
                      : "text-slate-400"
                  }`}
                >
                  {t(`status.${step}`)}
                </p>
              </div>
              {index < STATUS_STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 ${
                    index < currentStepIndex ? "bg-brand-blue" : "bg-slate-100"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {order.status !== "cancelled" && (
        <div className="card mt-8 bg-brand-sky/10">
          <h2 className="text-lg font-bold text-slate-900">
            {t("estimatedDelivery.heading")}
          </h2>
          <p className="mt-2 text-2xl font-extrabold text-brand-blue">
            {new Intl.DateTimeFormat(locale, {
              weekday: "long",
              month: "long",
              day: "numeric",
            }).format(estimatedDelivery)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {t("estimatedDelivery.disclaimer")}
          </p>
        </div>
      )}

      <div className="card mt-8">
        <h2 className="text-lg font-bold text-slate-900">
          {t("itemsHeading")}
        </h2>
        <ul className="mt-4 space-y-3 text-sm">
          {items.map((item, index) => {
            const isBrush = item.kind === "brush";
            const color = isBrush ? item.selection?.color : undefined;
            const hex = isBrush
              ? colorOptions.find((c) => c.id === color)?.hex
              : "#EAF1FF";
            const accessory = !isBrush
              ? accessories.find((a) => a.id === item.accessoryId)
              : undefined;
            const label = isBrush
              ? `BrushIQ · ${tp(`colors.${color}`)}`
              : accessory
                ? ta(`items.${accessory.translationKey}.name`)
                : item.accessoryId;

            return (
              <li key={index} className="flex items-center gap-3">
                <span
                  className="h-6 w-6 shrink-0 rounded-full"
                  style={{
                    background: hex,
                    border: color === "white" ? "1px solid #E2E8F0" : "none",
                  }}
                  aria-hidden
                />
                <span className="text-slate-700">
                  {label} × {item.quantity}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-base font-bold text-slate-900">
          <span>{t("total")}</span>
          <span>
            {new Intl.NumberFormat(locale, {
              style: "currency",
              currency: order.currency.toUpperCase(),
            }).format(order.amount_total / 100)}
          </span>
        </div>
      </div>

      {(order.shipping || order.email || order.phone) && (
        <div className="card mt-6">
          <h2 className="text-lg font-bold text-slate-900">
            {t("shippingHeading")}
          </h2>
          <dl className="mt-3 space-y-1 text-sm text-slate-600">
            {order.shipping?.name && (
              <p className="font-medium text-slate-900">
                {order.shipping.name}
              </p>
            )}
            {order.shipping?.line1 && <p>{order.shipping.line1}</p>}
            {order.shipping?.line2 && <p>{order.shipping.line2}</p>}
            {(order.shipping?.city || order.shipping?.postal_code) && (
              <p>
                {order.shipping?.city} {order.shipping?.postal_code}
              </p>
            )}
            {order.shipping?.country && <p>{order.shipping.country}</p>}
            {order.email && <p className="mt-2">{order.email}</p>}
            {order.phone && <p>{order.phone}</p>}
          </dl>
        </div>
      )}

      {order.order_note && (
        <div className="card mt-6">
          <h2 className="text-lg font-bold text-slate-900">
            {t("noteHeading")}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{order.order_note}</p>
        </div>
      )}
    </div>
  );
}
