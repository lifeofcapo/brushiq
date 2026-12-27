"use client";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Reveal from "./Reveal";
const REVIEW_IDS = Array.from({ length: 23 }, (_, i) => `r${i + 1}` as const);
// Deterministic "time ago" labels and starting like/dislike counts, keyed off
// the review id — not Math.random() — so the server-rendered HTML and the
// client's first render always agree (avoids a hydration mismatch) while
// still looking organically varied from review to review. `daysAgo` is the
// number actually used for the Most recent / Oldest sort; `label` is only
// the rounded, human-friendly text shown on the card.
const AGO_OPTIONS = [
  { label: "2 weeks ago", daysAgo: 14 },
  { label: "4 weeks ago", daysAgo: 28 },
  { label: "1 month ago", daysAgo: 32 },
] as const;
function pseudoRandom(seed: string, mod: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % mod;
}
function Stars({ count, size = 15 }: { count: number; size?: number }) {
  return (
    <div className="flex gap-0.5 text-amber-400" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 20 20"
          fill={i < count ? "currentColor" : "#E2E8F0"}
        >
          <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.8L10 14.9l-5.21 2.74 1-5.8-4.21-4.1 5.82-.85L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}
function RatingSummary({ ratings }: { ratings: number[] }) {
  const t = useTranslations("productReviews");
  const total = ratings.length;
  const average = total > 0 ? ratings.reduce((a, b) => a + b, 0) / total : 0;
  const counts = [5, 4, 3, 2, 1].map(
    (star) => ratings.filter((r) => r === star).length,
  );
  const maxCount = Math.max(...counts, 1);
  const recommendPct =
    total > 0
      ? Math.round((ratings.filter((r) => r >= 4).length / total) * 100)
      : 0;
  return (
    <Reveal className="rounded-xl2 border border-slate-100 bg-slate-50 p-6 sm:p-8">
      <div className="grid gap-8 sm:grid-cols-2 sm:items-center">
        <div>
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-extrabold text-slate-900">
              {average.toFixed(1)}
            </span>
            <Stars count={Math.round(average)} size={20} />
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {t("basedOn", { count: total })}
          </p>
          <div className="mt-6">
            <span className="text-4xl font-extrabold text-slate-900">
              {recommendPct}%
            </span>
            <span className="ml-2 text-sm text-slate-500">
              {t("wouldRecommend")}
            </span>
          </div>
        </div>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((star, i) => (
            <div key={star} className="flex items-center gap-3 text-sm">
              <span className="flex w-10 shrink-0 items-center gap-1 font-medium text-slate-700">
                {star}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="text-slate-900"
                  aria-hidden
                >
                  <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.8L10 14.9l-5.21 2.74 1-5.8-4.21-4.1 5.82-.85L10 1.5z" />
                </svg>
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-slate-900 transition-all duration-700"
                  style={{ width: `${(counts[i] / maxCount) * 100}%` }}
                />
              </div>
              <span className="w-7 shrink-0 text-right text-slate-400">
                {counts[i]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
function ReviewCard({
  id,
  index,
}: {
  id: (typeof REVIEW_IDS)[number];
  index: number;
}) {
  const t = useTranslations("productReviews");
  const text = t(`items.${id}.text`);
  const author = t(`items.${id}.author`);
  const rating = Number(t.raw(`items.${id}.rating`));
  const agoLabel = AGO_OPTIONS[pseudoRandom(id, AGO_OPTIONS.length)].label;
  const initial = author.trim().charAt(0).toUpperCase() || "B";
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const [likes] = useState(() => 1 + pseudoRandom(id + "-likes", 14));
  const [dislikes] = useState(() => pseudoRandom(id + "-dislikes", 3));
  const likeCount = likes + (vote === "up" ? 1 : 0);
  const dislikeCount = dislikes + (vote === "down" ? 1 : 0);
  function toggle(next: "up" | "down") {
    setVote((prev) => (prev === next ? null : next));
  }
  return (
    <Reveal delayMs={(index % 6) * 60} className="review-card">
      <div className="flex flex-col rounded-xl2 border border-slate-100 bg-white p-6 shadow-sm transition hover:shadow-soft">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-sky/30 to-brand-blue/20 text-base font-bold text-brand-blue">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900">{author}</p>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
                className="shrink-0 text-brand-blue"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="currentColor"
                  opacity="0.12"
                />
                <path
                  d="m7.5 12.5 3 3 6-6.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{t("verifiedBadge")}</span>
            </div>
          </div>
          <span className="shrink-0 text-xs text-slate-400">{agoLabel}</span>
        </div>
        <div className="mt-4">
          <Stars count={rating} />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{text}</p>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-400">{t("helpfulPrompt")}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggle("up")}
              aria-pressed={vote === "up"}
              aria-label="Helpful"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                vote === "up"
                  ? "bg-brand-blue/10 text-brand-blue"
                  : "text-slate-400 hover:bg-slate-50 hover:text-brand-blue"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill={vote === "up" ? "currentColor" : "none"}
                aria-hidden
              >
                <path
                  d="M7 10v10H4V10h3Zm3 10h7.5a2 2 0 0 0 1.9-1.4l2-6A2 2 0 0 0 19.5 10H14l.8-4.2a1.6 1.6 0 0 0-2.8-1.3L7 10v10h3Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              {likeCount}
            </button>
            <button
              type="button"
              onClick={() => toggle("down")}
              aria-pressed={vote === "down"}
              aria-label="Not helpful"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                vote === "down"
                  ? "bg-red-50 text-red-500"
                  : "text-slate-400 hover:bg-slate-50 hover:text-red-500"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill={vote === "down" ? "currentColor" : "none"}
                aria-hidden
                className="rotate-180"
              >
                <path
                  d="M7 10v10H4V10h3Zm3 10h7.5a2 2 0 0 0 1.9-1.4l2-6A2 2 0 0 0 19.5 10H14l.8-4.2a1.6 1.6 0 0 0-2.8-1.3L7 10v10h3Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
              {dislikeCount}
            </button>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
type SortOrder = "recent" | "oldest";
export default function ReviewsList() {
  const t = useTranslations("productReviews");
  const [sort, setSort] = useState<SortOrder>("recent");
  // t.raw() needs no React hook, so it's safe to read every rating up front
  // to build the summary histogram and to sort the list deterministically.
  const ratings = REVIEW_IDS.map((id) => Number(t.raw(`items.${id}.rating`)));
  const sortedIds = useMemo(() => {
    const withDaysAgo = REVIEW_IDS.map((id) => ({
      id,
      daysAgo: AGO_OPTIONS[pseudoRandom(id, AGO_OPTIONS.length)].daysAgo,
    }));
    withDaysAgo.sort((a, b) =>
      sort === "recent" ? a.daysAgo - b.daysAgo : b.daysAgo - a.daysAgo,
    );
    return withDaysAgo.map((r) => r.id);
  }, [sort]);
  return (
    <section className="mt-16 border-t border-slate-100 pt-12">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            {t("heading")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{t("subheading")}</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <label htmlFor="review-sort" className="text-slate-500">
            {t("sortLabel")}
          </label>
          <select
            id="review-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOrder)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
          >
            <option value="recent">{t("sortMostRecent")}</option>
            <option value="oldest">{t("sortOldest")}</option>
          </select>
        </div>
      </Reveal>
      <div className="mt-6">
        <RatingSummary ratings={ratings} />
      </div>
      <div className="mt-8 flex flex-col gap-5">
        {sortedIds.map((id, index) => (
          <ReviewCard key={id} id={id} index={index} />
        ))}
      </div>
    </section>
  );
}
