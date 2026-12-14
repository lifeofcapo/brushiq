"use client";

import { useEffect, useState } from "react";
import { colorOptions, galleryKeysForColor } from "@/lib/products";
import type { ColorOptionId } from "@/types";

function GalleryImage({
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

  // Reset the broken state whenever we're asked to show a different file
  // (otherwise switching color/thumbnail could get stuck on "broken").
  useEffect(() => setBroken(false), [imageKey]);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-sky/20 to-brand-blue/10 ${className}`}
    >
      {!broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/products/${imageKey}.jpg`}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        // Placeholder until the real photo is placed at
        // /public/images/products/{imageKey}.jpg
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

export default function ProductGallery({
  color,
  alt,
  className = "",
}: {
  color: ColorOptionId;
  alt: string;
  className?: string;
}) {
  const keys = galleryKeysForColor(color);
  const [active, setActive] = useState(0);

  // Switching color should jump back to the main photo.
  useEffect(() => setActive(0), [color]);

  return (
    <div className={`flex h-full flex-col gap-3 ${className}`}>
      <GalleryImage
        imageKey={keys[active]}
        color={color}
        alt={alt}
        className="aspect-square w-full flex-1 rounded-xl2"
      />
      <div className="grid grid-cols-3 gap-3">
        {keys.map((key, index) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`${alt} ${index + 1}`}
            aria-current={active === index}
            className={`overflow-hidden rounded-lg border-2 transition ${
              active === index ? "border-brand-blue" : "border-transparent hover:border-slate-200"
            }`}
          >
            <GalleryImage imageKey={key} color={color} alt={`${alt} ${index + 1}`} className="aspect-square w-full" />
          </button>
        ))}
      </div>
    </div>
  );
}
