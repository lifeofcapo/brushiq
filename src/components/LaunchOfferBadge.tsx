import { useTranslations } from "next-intl";
import {
  BASE_PRICE_CENTS,
  ORIGINAL_PRICE_CENTS,
  LAUNCH_OFFER_SAVINGS_CENTS,
} from "@/lib/products";

function formatPrice(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default function LaunchOfferBadge({
  locale,
  size = "default",
}: {
  locale: string;
  size?: "default" | "compact";
}) {
  const t = useTranslations("product");
  const compact = size === "compact";

  return (
    <div>
      <span
        className={`inline-block rounded-full bg-brand-blue/10 font-bold uppercase tracking-wide text-brand-blue ${
          compact ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"
        }`}
      >
        {t("launchOffer.badge")}
      </span>
      <div
        className={`mt-2 flex items-baseline gap-2 font-bold text-brand-blue ${
          compact ? "text-xl" : "text-3xl"
        }`}
      >
        <span>{formatPrice(BASE_PRICE_CENTS, locale)}</span>
        <span className="text-base font-semibold text-slate-400 line-through">
          {formatPrice(ORIGINAL_PRICE_CENTS, locale)}
        </span>
      </div>
      <p
        className={`text-emerald-600 font-semibold ${compact ? "text-xs" : "text-sm"}`}
      >
        {t("launchOffer.youSave", {
          amount: formatPrice(LAUNCH_OFFER_SAVINGS_CENTS, locale),
        })}
      </p>
    </div>
  );
}
