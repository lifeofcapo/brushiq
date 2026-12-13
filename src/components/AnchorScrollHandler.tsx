"use client";

import { useEffect } from "react";

function scrollToHash(hash: string) {
  const id = hash.replace("#", "");
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function AnchorScrollHandler() {
  useEffect(() => {
    // Handle a hash that's already in the URL when this page first mounts
    // (e.g. navigating here from another page via "/#faq").
    if (window.location.hash) {
      // Give the layout a tick to finish its entrance animations/layout
      // before measuring scroll position.
      const timer = setTimeout(() => scrollToHash(window.location.hash), 80);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!anchor) return;

      const url = new URL(anchor.href, window.location.origin);
      const samePage = url.pathname === window.location.pathname;
      if (!samePage || !url.hash) return;

      const el = document.getElementById(url.hash.slice(1));
      if (!el) return;

      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", url.hash);
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
