"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import Reveal from "./Reveal";

const REVIEW_IDS = [
  "r1",
  "r2",
  "r3",
  "r4",
  "r5",
  "r6",
  "r7",
  "r8",
  "r9",
  "r10",
  "r11",
  "r12",
] as const;
const RATINGS: Record<(typeof REVIEW_IDS)[number], number> = {
  r1: 5,
  r2: 5,
  r3: 4,
  r4: 5,
  r5: 5,
  r6: 4,
  r7: 5,
  r8: 5,
  r9: 4,
  r10: 5,
  r11: 5,
  r12: 4,
};

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5 text-brand-blue" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="16"
          height="16"
          viewBox="0 0 20 20"
          fill={i < count ? "currentColor" : "#E2E8F0"}
        >
          <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.8L10 14.9l-5.21 2.74 1-5.8-4.21-4.1 5.82-.85L10 1.5z" />
        </svg>
      ))}
    </div>
  );
}

/**
 * Big photo on top (customer selfie / product-in-use shot). Until a real
 * file is placed at /public/images/reviews/{id}.webp this area shows a
 * colored placeholder with the reviewer's initial instead of collapsing to
 * nothing, so the card layout always reserves the space for it.
 */
function ReviewPhoto({ id, name }: { id: string; name: string }) {
  const [broken, setBroken] = useState(false);
  const initial = name.trim().charAt(0).toUpperCase() || "B";

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-brand-sky/25 to-brand-blue/15">
      {!broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/reviews/${id}.webp`}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        // Swap in a real photo at /public/images/reviews/{id}.webp — this
        // placeholder disappears automatically once that file exists.
        <div className="flex h-full w-full items-center justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/70 text-2xl font-bold text-brand-blue">
            {initial}
          </span>
        </div>
      )}
    </div>
  );
}

function ReviewCard({ id }: { id: (typeof REVIEW_IDS)[number] }) {
  const t = useTranslations("reviews");
  const author = t(`items.${id}.author`);

  return (
    <div className="flex w-[280px] shrink-0 flex-col overflow-hidden rounded-xl2 border border-slate-100 bg-white shadow-sm sm:w-[320px]">
      <ReviewPhoto id={id} name={author} />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <Stars count={RATINGS[id]} />
        <p className="text-sm text-slate-600">
          &ldquo;{t(`items.${id}.text`)}&rdquo;
        </p>
        <p className="mt-auto pt-2 text-sm font-semibold text-slate-900">
          {author}
        </p>
      </div>
    </div>
  );
}

export default function ReviewsSection() {
  const t = useTranslations("reviews");
  // Rendered twice back-to-back so the marquee can loop seamlessly at -50%.
  const loopedIds = [...REVIEW_IDS, ...REVIEW_IDS];

  return (
    <section id="reviews" className="overflow-hidden bg-slate-50 py-20">
      <div className="container-page">
        <Reveal className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {t("heading")}
          </h2>
          <p className="mt-2 text-slate-600">{t("subheading")}</p>
        </Reveal>
      </div>

      <Reveal delayMs={100}>
        <div className="marquee-wrapper relative mt-10 w-full [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
          <div className="marquee-track flex w-max gap-6 px-4">
            {loopedIds.map((id, index) => (
              <ReviewCard key={`${id}-${index}`} id={id} />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
