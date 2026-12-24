"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function HeroRotatingHeading() {
  const t = useTranslations("hero");

  const headings = [
    t("headingLine2"),
    ...t.raw("headingAlternatives"),
  ] as string[];

  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setVisible(false);

      window.setTimeout(() => {
        setIndex((current) => (current + 1) % headings.length);
        setVisible(true);
      }, 500);
    }, 4000);

    return () => window.clearInterval(interval);
  }, [headings.length]);

  return (
    <span
      className={`block min-h-[1.2em] transition-all duration-500 ease-in-out ${
        visible ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0"
      }`}
    >
      {headings[index]}
    </span>
  );
}
