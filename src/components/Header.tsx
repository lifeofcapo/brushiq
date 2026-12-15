"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCartStore } from "@/lib/cart-store";
import { useEffect, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const totalQuantity = useCartStore((s) => s.totalQuantity());
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  // Close the menu whenever the viewport grows back to desktop width.
  useEffect(() => {
    function onResize() {
      if (window.innerWidth >= 768) setMenuOpen(false);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-extrabold text-brand-blue"
        >
          <span
            className="inline-block h-8 w-8 rounded-full bg-brand-blue"
            aria-hidden
          />
          <span className="text-lg tracking-tight">BrushIQ</span>
        </Link>

        <nav className="hidden items-center gap-8 text-base font-medium text-slate-700 md:flex">
          <Link href="/products" className="nav-link hover:text-brand-blue">
            {t("products")}
          </Link>
          <Link href="/" className="nav-link hover:text-brand-blue">
            {t("product")}
          </Link>
          <a
            href={`/${locale}#reviews`}
            className="nav-link hover:text-brand-blue"
          >
            {t("reviews")}
          </a>
          <a href={`/${locale}#faq`} className="nav-link hover:text-brand-blue">
            {t("faq")}
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            href="/account"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:border-brand-blue hover:text-brand-blue sm:inline-flex"
            aria-label={t("account")}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <circle
                cx="12"
                cy="8"
                r="3.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M4.5 20c1.4-3.4 4.4-5.2 7.5-5.2s6.1 1.8 7.5 5.2"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </Link>
          <Link
            href="/cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:border-brand-blue hover:text-brand-blue"
            aria-label={t("cart")}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M3 3h2l.4 2M7 13h10l3-7H6.4M7 13L5.4 5M7 13l-1.4 6.5A1 1 0 0 0 6.57 21H18M9.5 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {mounted && totalQuantity > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-blue px-1 text-[11px] font-bold text-white">
                {totalQuantity}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={t("menu")}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:border-brand-blue hover:text-brand-blue md:hidden"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M4 7h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M4 12h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M4 17h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <nav className="border-t border-slate-100 bg-white md:hidden">
          <div className="container-page flex flex-col gap-1 py-4 text-base font-medium text-slate-700">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 hover:bg-slate-50 hover:text-brand-blue"
            >
              {t("product")}
            </Link>
            <a
              href={`/${locale}#reviews`}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 hover:bg-slate-50 hover:text-brand-blue"
            >
              {t("reviews")}
            </a>
            <a
              href={`/${locale}#faq`}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 hover:bg-slate-50 hover:text-brand-blue"
            >
              {t("faq")}
            </a>
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-3 hover:bg-slate-50 hover:text-brand-blue"
            >
              {t("cart")}
              {mounted && totalQuantity > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-blue px-1 text-[11px] font-bold text-white">
                  {totalQuantity}
                </span>
              )}
            </Link>
            <Link
              href="/account"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 hover:bg-slate-50 hover:text-brand-blue"
            >
              {t("account")}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
