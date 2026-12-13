import { BristleOptionId, ColorOptionId, ModeOptionId, PackOptionId, ProductSelection } from "@/types";

export const BASE_PRICE_CENTS = 4900;

export const colorOptions: { id: ColorOptionId; hex: string }[] = [
  { id: "white", hex: "#F5F7FB" },
  { id: "blue", hex: "#2250CE" },
  { id: "black", hex: "#1A1A1E" },
];

export const bristleOptions: { id: BristleOptionId; priceDeltaCents: number }[] = [
  { id: "soft", priceDeltaCents: 0 },
  { id: "medium", priceDeltaCents: 0 },
];

export const modeOptions: { id: ModeOptionId; priceDeltaCents: number }[] = [
  { id: "standard", priceDeltaCents: 0 },
  { id: "pro", priceDeltaCents: 2000 },
];

export const packOptions: { id: PackOptionId; priceDeltaCents: number; multiplier: number }[] = [
  { id: "single", priceDeltaCents: 0, multiplier: 1 },
  { id: "family", priceDeltaCents: 7900, multiplier: 1 },
];

export function computeUnitPriceCents(selection: ProductSelection): number {
  const bristle = bristleOptions.find((o) => o.id === selection.bristle)!;
  const mode = modeOptions.find((o) => o.id === selection.mode)!;
  const pack = packOptions.find((o) => o.id === selection.pack)!;
  return BASE_PRICE_CENTS + bristle.priceDeltaCents + mode.priceDeltaCents + pack.priceDeltaCents;
}

export function selectionToId(selection: ProductSelection): string {
  return `${selection.color}-${selection.bristle}-${selection.mode}-${selection.pack}`;
}

export const defaultSelection: ProductSelection = {
  color: "blue",
  bristle: "soft",
  mode: "standard",
  pack: "single",
};

/**
 * "Collection" catalog, similar to Shopify's product listing pages.
 * Each slug gets its own SEO-friendly URL (/products/[slug]) with its
 * own metadata, while reusing the single configurable BrushIQ product
 * underneath with a different starting selection.
 */
export interface CatalogEntry {
  slug: string;
  initialSelection: ProductSelection;
  /** File name (without extension) under /public/images/products/ */
  imageKey: string;
}

export const catalog: CatalogEntry[] = [
  {
    slug: "signature-blue",
    initialSelection: { color: "blue", bristle: "soft", mode: "standard", pack: "single" },
    imageKey: "brushiq-blue",
  },
  {
    slug: "pearl-white",
    initialSelection: { color: "white", bristle: "soft", mode: "standard", pack: "single" },
    imageKey: "brushiq-white",
  },
  {
    slug: "midnight-black",
    initialSelection: { color: "black", bristle: "medium", mode: "pro", pack: "single" },
    imageKey: "brushiq-black",
  },
  {
    slug: "family-pack",
    initialSelection: { color: "blue", bristle: "soft", mode: "standard", pack: "family" },
    imageKey: "brushiq-family",
  },
];

export function getCatalogEntry(slug: string): CatalogEntry | undefined {
  return catalog.find((entry) => entry.slug === slug);
}

export function imageKeyForColor(color: ColorOptionId): string {
  return `brushiq-${color}`;
}
