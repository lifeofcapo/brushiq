"use client";
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
export function smoothScrollTo(targetY: number, duration = 700) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();
  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startY + distance * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const HEADER_OFFSET = 70;
export function scrollToId(id: string, headerOffset = HEADER_OFFSET): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const targetY =
    el.getBoundingClientRect().top + window.scrollY - headerOffset;
  smoothScrollTo(targetY);
  return true;
}
