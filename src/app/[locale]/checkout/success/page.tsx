import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ClearCartOnMount from "@/components/ClearCartOnMount";

export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ order?: string }>;
}) {
  const { locale } = await params;
  const { order } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "checkoutSuccess" });

  return (
    <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <ClearCartOnMount />
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-blue text-white">
        ✓
      </div>
      <h1 className="text-2xl font-bold text-slate-900">{t("heading")}</h1>
      <p className="max-w-md text-slate-600">{t("description")}</p>

      {order && (
        <div className="card mt-2 flex flex-col items-center gap-2">
          <p className="text-sm text-slate-500">{t("orderNumberLabel")}</p>
          <p className="text-2xl font-mono font-bold tracking-wide text-brand-blue">
            {order}
          </p>
          <Link
            href={`/${order}`}
            className="nav-link text-sm font-semibold text-brand-blue"
          >
            {t("trackOrder")} →
          </Link>
        </div>
      )}

      <Link href="/" className="btn-primary mt-4">
        {t("backToShop")}
      </Link>
    </div>
  );
}
