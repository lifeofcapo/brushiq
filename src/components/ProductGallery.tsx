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

  useEffect(() => setBroken(false), [imageKey]);

  return (
    <div
      className={`relative flex aspect-square shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-brand-sky/20 to-brand-blue/10 ${className}`}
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
  const [keys, setKeys] = useState(() => galleryKeysForColor(color));

  useEffect(() => setKeys(galleryKeysForColor(color)), [color]);

  const [main, ...thumbs] = keys;

  function selectThumb(clickedKey: string) {
    setKeys((prev) => {
      const next = [...prev];
      const clickedIndex = next.indexOf(clickedKey);
      if (clickedIndex <= 0) return prev;
      [next[0], next[clickedIndex]] = [next[clickedIndex], next[0]];
      return next;
    });
  }

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <GalleryImage
        imageKey={main}
        color={color}
        alt={alt}
        className="w-full rounded-xl2"
      />
      <div className="flex gap-2">
        {thumbs.map((key, index) => (
          <button
            key={key}
            type="button"
            onClick={() => selectThumb(key)}
            aria-label={`${alt} ${index + 2}`}
            className="w-[14%] shrink-0 overflow-hidden rounded-lg border-2 border-transparent transition hover:border-slate-200"
          >
            <GalleryImage
              imageKey={key}
              color={color}
              alt={`${alt} ${index + 2}`}
              className="w-full"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
