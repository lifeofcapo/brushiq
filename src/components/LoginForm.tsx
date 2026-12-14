"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { supabase } from "@/lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function offerToSaveCredential(email: string, password: string) {
  try {
    if ("PasswordCredential" in window && navigator.credentials) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const PasswordCredentialCtor = (window as any).PasswordCredential;
      const credential = new PasswordCredentialCtor({ id: email, password, name: email });
      await navigator.credentials.store(credential);
    }
  } catch {
    // Non-fatal — see SignupForm.tsx for details.
  }
}

export default function LoginForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!EMAIL_RE.test(email.trim())) nextErrors.email = t("invalidEmail");
    if (!password) nextErrors.password = t("required");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);

    if (error) {
      setFormError(t("invalidCredentials"));
      return;
    }

    await offerToSaveCredential(email.trim(), password);
    router.push("/account");
  }

  return (
    <div className="container-page max-w-md py-14">
      <h1 className="text-2xl font-extrabold text-slate-900">{t("loginHeading")}</h1>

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
          {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700" htmlFor="password">
            {t("password")}
          </label>
          <input
            id="password"
            name="current-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`mt-1 w-full rounded-lg border px-3 py-2 ${
              errors.password ? "border-red-400" : "border-slate-200"
            }`}
          />
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
        </div>

        {formError && <p className="text-sm text-red-500">{formError}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? t("loggingIn") : t("logIn")}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        {t("noAccount")}{" "}
        <Link href="/signup" className="nav-link font-semibold text-brand-blue">
          {t("signUp")}
        </Link>
      </p>
    </div>
  );
}
