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

function passwordStrength(password: string): 0 | 1 | 2 | 3 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score++;
  if (password.length >= 12 && /[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 3) as 0 | 1 | 2 | 3;
}

export default function SignupForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [focused, setFocused] = useState<"email" | "password" | null>(null);

  const strength = passwordStrength(password);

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
      <div
        className="login-page-shell relative isolate flex items-center justify-center bg-white px-6"
        style={{ minHeight: "calc(100dvh - 4rem)" }}
      >
        <div className="login-fade-in card mx-auto max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue/10">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M3.5 6.5h17v11h-17z"
                stroke="#2250CE"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="m4 7 8 6 8-6"
                stroke="#2250CE"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="mt-5 text-xl font-bold text-slate-900">
            {t("checkEmailHeading")}
          </h1>
          <p className="mt-3 text-sm text-slate-600">{t("checkEmailBody")}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="login-page-shell relative isolate flex flex-col items-stretch bg-white lg:flex-row"
      style={{ minHeight: "calc(100dvh - 4rem)" }}
    >
      {/* ---------- Left: form ---------- */}
      <div className="relative z-10 flex w-full flex-1 flex-col justify-center bg-white px-6 py-16 sm:px-12 lg:w-[46%] lg:flex-none lg:px-16 xl:px-20">
        <div className="mx-auto w-full max-w-sm">
          <div className="login-fade-in">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-blue/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/favicon.svg"
                  alt=""
                  className="h-5 w-5"
                  aria-hidden
                />
              </span>
              <span className="font-extrabold tracking-tight text-slate-900">
                BrushIQ
              </span>
            </div>

            <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-slate-900">
              {t("signupHeading")}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {t("signupSubheading")}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="login-fade-in mt-9 space-y-5"
            style={{ animationDelay: "90ms" }}
          >
            <div
              className={`login-field ${focused === "email" ? "is-focused" : ""} ${
                errors.email ? "is-error" : ""
              }`}
            >
              <label className="login-field-label" htmlFor="email">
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
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
                className="login-field-input"
                placeholder="you@example.com"
              />
            </div>
            {errors.email && (
              <p className="-mt-3 text-xs font-medium text-red-500">
                {errors.email}
              </p>
            )}

            <div>
              <div
                className={`login-field ${focused === "password" ? "is-focused" : ""} ${
                  errors.password ? "is-error" : ""
                }`}
              >
                <label className="login-field-label" htmlFor="password">
                  {t("password")}
                </label>
                <div className="flex items-center">
                  <input
                    id="password"
                    name="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused(null)}
                    className="login-field-input"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    tabIndex={-1}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="shrink-0 pr-1 text-slate-400 transition hover:text-brand-blue"
                  >
                    {showPassword ? (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden
                      >
                        <path
                          d="M3 3l18 18M10.6 10.7a2.5 2.5 0 0 0 3.4 3.4M9.3 5.5A10.6 10.6 0 0 1 12 5c5 0 8.8 3.3 10 7-.5 1.4-1.3 2.7-2.4 3.8M6.1 6.9C4.1 8.2 2.6 10 2 12c1.2 3.7 5 7 10 7 1.2 0 2.3-.2 3.4-.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden
                      >
                        <path
                          d="M2 12c1.2-3.7 5-7 10-7s8.8 3.3 10 7c-1.2 3.7-5 7-10 7s-8.8-3.3-10-7Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.6"
                          stroke="currentColor"
                          strokeWidth="1.6"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {password && (
                <div className="mt-2 flex gap-1.5" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                        strength > i
                          ? strength === 1
                            ? "bg-red-400"
                            : strength === 2
                              ? "bg-amber-400"
                              : "bg-emerald-500"
                          : "bg-slate-100"
                      }`}
                    />
                  ))}
                </div>
              )}

              {errors.password ? (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                  {errors.password}
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-400">
                  {t("passwordHint")}
                </p>
              )}
            </div>

            {formError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary login-submit-btn w-full"
            >
              <span className={loading ? "opacity-0" : "opacity-100"}>
                {loading ? t("creatingAccount") : t("createAccount")}
              </span>
              {loading && (
                <span className="login-spinner" aria-hidden>
                  <span />
                  <span />
                  <span />
                </span>
              )}
            </button>
          </form>

          <p
            className="login-fade-in mt-5 text-center text-sm text-slate-500"
            style={{ animationDelay: "150ms" }}
          >
            {t("haveAccount")}{" "}
            <Link
              href="/login"
              className="nav-link font-semibold text-brand-blue"
            >
              {t("logIn")}
            </Link>
          </p>
        </div>
      </div>

      {/* ---------- Right: visual panel ---------- */}
      <div className="login-visual-panel relative hidden flex-1 overflow-hidden lg:block">
        <div className="login-visual-bg absolute inset-0" />

        {/* floating blobs */}
        <div className="login-blob login-blob-a" />
        <div className="login-blob login-blob-b" />
        <div className="login-blob login-blob-c" />

        {/* floating bubble particles */}
        <div className="pointer-events-none absolute inset-0">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="login-bubble"
              style={{
                left: `${(i * 37) % 100}%`,
                width: `${6 + (i % 5) * 3}px`,
                height: `${6 + (i % 5) * 3}px`,
                animationDelay: `${(i % 7) * 1.1}s`,
                animationDuration: `${9 + (i % 5) * 2}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-16 text-center">
          <div className="login-float">
            <div className="login-fade-in relative mx-auto flex h-56 w-56 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
              <div className="flex h-40 w-40 items-center justify-center rounded-full bg-white/90 shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/favicon.svg"
                  alt=""
                  className="h-16 w-16"
                  aria-hidden
                />
              </div>
            </div>
          </div>

          <h2 className="login-fade-in mt-10 max-w-sm text-2xl font-extrabold leading-snug text-white">
            {t("signupVisualHeading")}
          </h2>
          <p
            className="login-fade-in mt-3 max-w-xs text-sm text-white/80"
            style={{ animationDelay: "120ms" }}
          >
            {t("signupVisualBody")}
          </p>

          <div
            className="login-fade-in mt-9 flex items-center gap-6 text-white/90"
            style={{ animationDelay: "200ms" }}
          >
            <div className="text-center">
              <p className="text-xl font-extrabold">4.8★</p>
              <p className="text-xs text-white/60">
                {t("loginVisualStatRating")}
              </p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-xl font-extrabold">30d</p>
              <p className="text-xs text-white/60">
                {t("loginVisualStatBattery")}
              </p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-xl font-extrabold">40k+</p>
              <p className="text-xs text-white/60">
                {t("loginVisualStatCustomers")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
