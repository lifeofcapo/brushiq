"use client";

import { useState } from "react";
import { colorOptions } from "@/lib/products";
import type { ColorOptionId } from "@/types";

export default function ProductImage({
  imageKey,
  color,
  alt,
  className = "",
}: {
  imageKey: string;
  color: ColorOptionId;
  alt: string;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const hex = colorOptions.find((c) => c.id === color)?.hex ?? "#2250CE";

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl2 bg-gradient-to-br from-brand-sky/20 to-brand-blue/10 ${className}`}
    >
      {!broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/products/${imageKey}.webp`}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        // Fallback shown until a real product photo is placed at the path
        // above — swap in real photos under /public/images/products/.
        <div
          className="h-2/3 w-1/4 rounded-full shadow-soft"
          style={{
            background: hex,
            border: color === "white" ? "1px solid #E2E8F0" : "none",
          }}
          aria-hidden
        />
      )}
    </div>
  );
}
