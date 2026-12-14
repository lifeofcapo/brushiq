"use client";

import { useEffect } from "react";
import { scrollToId } from "@/lib/smoothScroll";

export default function AnchorScrollHandler() {
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      const timer = setTimeout(() => scrollToId(id), 80);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      const hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;

      const path = href.slice(0, hashIndex);
      const id = href.slice(hashIndex + 1);
      if (!id) return;

      if (path && path !== window.location.pathname) return;

      if (scrollToId(id)) {
        e.preventDefault();
        window.history.pushState(null, "", `#${id}`);
      }
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
