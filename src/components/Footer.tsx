import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { socialLinks } from "@/lib/consts";
import SocialIcon from "./SocialIcon";

export default function Footer() {
  const t = useTranslations("footer");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-slate-100 bg-slate-50">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-extrabold text-brand-blue">
            <span
              className="inline-block h-6 w-6 rounded-full bg-brand-blue"
              aria-hidden
            />
            BrushIQ
          </div>
          <p className="mt-3 max-w-xs text-sm text-slate-500">{t("tagline")}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {t("companyHeading")}
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li>
              <Link href="/about" className="hover:text-brand-blue">
                {t("about")}
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-brand-blue">
                {t("privacyPolicy")}
              </Link>
            </li>
            <li>
              <Link href="/terms-of-use" className="hover:text-brand-blue">
                {t("termsOfUse")}
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-brand-blue">
                {t("cart")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {t("contactHeading")}
          </h3>
          <p className="mt-3 text-sm text-slate-500">
            <a
              href="mailto:support@brushiq.store"
              className="hover:text-brand-blue"
            >
              support@brushiq.store
            </a>
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {t("followHeading")}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {socialLinks.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-brand-blue hover:text-brand-blue"
                >
                  <SocialIcon name={social.name} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        © {year} BrushIQ. {t("rightsReserved")}
      </div>
    </footer>
  );
}
