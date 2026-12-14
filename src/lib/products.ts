import { ColorOptionId, ProductSelection } from "@/types";

export const BASE_PRICE_CENTS = 4900;

export const colorOptions: { id: ColorOptionId; hex: string }[] = [
  { id: "white", hex: "#F5F7FB" },
  { id: "blue", hex: "#2250CE" },
  { id: "black", hex: "#1A1A1E" },
  { id: "sky", hex: "#8ABDFF" },
];

// Every color costs the same — the only choice left is color.
export function computeUnitPriceCents(_selection: ProductSelection): number {
  return BASE_PRICE_CENTS;
}

export function selectionToId(selection: ProductSelection): string {
  return selection.color;
}

export const defaultSelection: ProductSelection = { color: "blue" };

/**
 * "Collection" catalog, similar to Shopify's product listing pages — one
 * entry per color, each with its own SEO-friendly URL (/products/[slug]).
 */
export interface CatalogEntry {
  slug: string;
  color: ColorOptionId;
  /** File name prefix (without extension/suffix) under /public/images/products/ */
  imageKey: string;
}

export const catalog: CatalogEntry[] = [
  { slug: "signature-blue", color: "blue", imageKey: "brushiq-blue" },
  { slug: "pearl-white", color: "white", imageKey: "brushiq-white" },
  { slug: "midnight-black", color: "black", imageKey: "brushiq-black" },
  { slug: "sky-blue", color: "sky", imageKey: "brushiq-sky" },
];

export function getCatalogEntry(slug: string): CatalogEntry | undefined {
  return catalog.find((entry) => entry.slug === slug);
}

export function imageKeyForColor(color: ColorOptionId): string {
  return `brushiq-${color}`;
}

/**
 * Each color has one main photo and up to two secondary photos, used by
 * ProductGallery. File naming convention under /public/images/products/:
 *   {imageKey}-1.jpg (main), {imageKey}-2.jpg, {imageKey}-3.jpg
 * Missing files fall back to a colored placeholder automatically.
 */
export function galleryKeysForColor(color: ColorOptionId): string[] {
  const base = imageKeyForColor(color);
  return [`${base}-1`, `${base}-2`, `${base}-3`];
}
