import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutCancelPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "checkoutCancel" });

  return (
    <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-slate-900">{t("heading")}</h1>
      <p className="max-w-md text-slate-600">{t("description")}</p>
      <Link href="/checkout" className="btn-primary">
        {t("tryAgain")}
      </Link>
      <Link href="/cart" className="text-sm text-slate-500 hover:text-brand-blue">
        {t("backToCart")}
      </Link>
    </div>
  );
}
