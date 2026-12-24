"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

export default function NewsletterSignup() {
  const t = useTranslations("newsletter");
  const [value, setValue] = useState("");
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // No email/SMS service is wired up yet — this intentionally doesn't send
  // anything anywhere. It just confirms the submission back to the person,
  // via an in-page popup rather than a disruptive browser alert().
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setShowConfirmation(true);
    setValue("");
    setSmsOptIn(false);
  }

  return (
    <div className="bg-slate-900 py-12 text-white">
      <div className="container-page">
        <h2 className="text-xl font-bold sm:text-2xl">{t("heading")}</h2>

        <form
          onSubmit={handleSubmit}
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:max-w-xl"
        >
          <input
            type="text"
            inputMode="email"
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className="w-full rounded-full border border-white/20 bg-white px-5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue sm:flex-1"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-brand-blue px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-blue/90"
          >
            {t("submit")}
          </button>
        </form>

        <label className="mt-3 flex max-w-xl items-start gap-2 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={smsOptIn}
            onChange={(e) => setSmsOptIn(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-500 bg-transparent"
          />
          <span>{t("smsDisclaimer")}</span>
        </label>
      </div>

      {showConfirmation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("confirmationTitle")}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4"
          onClick={() => setShowConfirmation(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl2 bg-white p-6 text-center text-slate-900 shadow-soft"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
              ✓
            </div>
            <h3 className="mt-4 text-lg font-bold">{t("confirmationTitle")}</h3>
            <p className="mt-2 text-sm text-slate-500">
              {t("confirmationBody")}
            </p>
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="btn-primary mt-5 w-full"
            >
              {t("confirmationClose")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
