import Link from "next/link";
export default function NotFound() {
  return (
    <html lang="en">
      <body className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-sky/10 via-white to-brand-blue/5" />
        <div className="login-blob login-blob-a" />
        <div className="login-blob login-blob-b" />
        <div className="login-blob login-blob-c" />
        <div className="container-page relative z-10 flex flex-col items-center px-6 text-center">
          <p className="login-float text-sm font-semibold uppercase tracking-[0.3em] text-brand-blue/70">
            Error 404
          </p>
          <h1 className="mt-4 bg-gradient-to-br from-brand-blue to-brand-sky bg-clip-text text-[clamp(4rem,14vw,9rem)] font-extrabold leading-none text-transparent">
            404
          </h1>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            The page got lost among the bristles
          </h2>
          <p className="mt-4 max-w-md text-base text-slate-500">
            It looks like the page you were looking for has been moved, renamed,
            or never existed.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/en" className="btn-primary">
              Back to main page
            </Link>
            <Link href="/en" className="btn-secondary">
              Contact Support
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
