"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { supabase } from "@/lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Basic password policy: at least 8 characters, one letter and one number.
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

// Tells the browser "please offer to save this password" explicitly, on
// top of the native autocomplete attributes on the form fields below. Chrome
// and Edge support the Credential Management API; browsers that don't will
// simply skip this and fall back to their own form-submit heuristics.
async function offerToSaveCredential(email: string, password: string) {
  try {
    if ("PasswordCredential" in window && navigator.credentials) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const PasswordCredentialCtor = (window as any).PasswordCredential;
      const credential = new PasswordCredentialCtor({
        id: email,
        password,
        name: email,
      });
      await navigator.credentials.store(credential);
    }
  } catch {
    // Non-fatal — some browsers (notably Firefox) don't implement this API
    // and rely entirely on detecting the real form submission instead.
  }
}

export default function SignupForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!EMAIL_RE.test(email.trim())) nextErrors.email = t("invalidEmail");
    if (!PASSWORD_RE.test(password)) nextErrors.password = t("invalidPassword");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/${locale}/account`,
      },
    });
    setLoading(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    await offerToSaveCredential(email.trim(), password);

    if (data.session) {
      router.push("/account");
    } else {
      // Email confirmation is required by the Supabase project's auth
      // settings — the user needs to click the link in their inbox first.
      setCheckEmail(true);
    }
  }

  if (checkEmail) {
    return (
      <div className="card mx-auto mt-10 max-w-md text-center">
        <h1 className="text-xl font-bold text-slate-900">
          {t("checkEmailHeading")}
        </h1>
        <p className="mt-3 text-sm text-slate-600">{t("checkEmailBody")}</p>
      </div>
    );
  }

  return (
    <div className="container-page max-w-md py-14">
      <h1 className="text-2xl font-extrabold text-slate-900">
        {t("signupHeading")}
      </h1>
      <p className="mt-2 text-sm text-slate-500">{t("signupSubheading")}</p>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700" htmlFor="email">
            {t("email")}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`mt-1 w-full rounded-lg border px-3 py-2 ${
              errors.email ? "border-red-400" : "border-slate-200"
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            className="text-sm font-medium text-slate-700"
            htmlFor="password"
          >
            {t("password")}
          </label>
          <input
            id="password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`mt-1 w-full rounded-lg border px-3 py-2 ${
              errors.password ? "border-red-400" : "border-slate-200"
            }`}
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-500">{errors.password}</p>
          ) : (
            <p className="mt-1 text-xs text-slate-400">{t("passwordHint")}</p>
          )}
        </div>

        {formError && <p className="text-sm text-red-500">{formError}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? t("creatingAccount") : t("createAccount")}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        {t("haveAccount")}{" "}
        <Link href="/login" className="nav-link font-semibold text-brand-blue">
          {t("logIn")}
        </Link>
      </p>
    </div>
  );
}
