import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutSuccessPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "checkoutSuccess" });

  return (
    <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-blue text-white">
        ✓
      </div>
      <h1 className="text-2xl font-bold text-slate-900">{t("heading")}</h1>
      <p className="max-w-md text-slate-600">{t("description")}</p>
      <Link href="/" className="btn-primary">
        {t("backToShop")}
      </Link>
    </div>
  );
}
