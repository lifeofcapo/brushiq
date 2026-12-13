import { useTranslations } from "next-intl";

const REVIEW_IDS = ["r1", "r2", "r3", "r4"] as const;
const RATINGS: Record<(typeof REVIEW_IDS)[number], number> = {
  r1: 5,
  r2: 5,
  r3: 4,
  r4: 5,
};

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5 text-brand-blue" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 20 20" fill={i < count ? "currentColor" : "#E2E8F0"}>
          <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.8L10 14.9l-5.21 2.74 1-5.8-4.21-4.1 5.82-.85L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

export default function ReviewsSection() {
  const t = useTranslations("reviews");

  return (
    <section id="reviews" className="bg-slate-50 py-20">
      <div className="container-page">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t("heading")}</h2>
          <p className="mt-2 text-slate-600">{t("subheading")}</p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEW_IDS.map((id) => (
            <div key={id} className="card flex flex-col gap-3">
              <Stars count={RATINGS[id]} />
              <p className="text-sm text-slate-600">&ldquo;{t(`items.${id}.text`)}&rdquo;</p>
              <p className="text-sm font-semibold text-slate-900">{t(`items.${id}.author`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
