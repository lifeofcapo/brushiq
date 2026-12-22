"use client";

import { useState } from "react";

export default function AccessoryImage({
  imageKey,
  alt,
  className = "",
}: {
  imageKey: string;
  alt: string;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl2 bg-gradient-to-br from-brand-sky/20 to-brand-blue/10 ${className}`}
    >
      {!broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/accessories/${imageKey}.webp`}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        // Fallback shown until a real product photo is placed at the path
        // above — swap in the real photo under /public/images/accessories/.
        <div
          className="flex h-1/3 w-1/3 items-center justify-center rounded-full bg-brand-blue/15 text-center text-xs font-semibold text-brand-blue shadow-soft"
          aria-hidden
        >
          {alt.slice(0, 2).toUpperCase()}
        </div>
      )}
    </div>
  );
}
