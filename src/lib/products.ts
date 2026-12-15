import { ColorOptionId, ProductSelection } from "@/types";
import type { Locale } from "@/i18n/routing";
import { locales } from "@/i18n/routing";

export const BASE_PRICE_CENTS = 4900;

export const colorOptions: { id: ColorOptionId; hex: string }[] = [
  { id: "white", hex: "#F5F7FB" },
  { id: "pink", hex: "#F4A6C1" },
  { id: "sky", hex: "#8ABDFF" },
  { id: "green", hex: "#3E757A" },
];

// Every color costs the same — the only choice left is color.
export function computeUnitPriceCents(_selection: ProductSelection): number {
  return BASE_PRICE_CENTS;
}

export function selectionToId(selection: ProductSelection): string {
  return selection.color;
}

export const defaultSelection: ProductSelection = { color: "white" };

/**
 * "Collection" catalog, similar to Shopify's product listing pages — one
 * entry per color, each with its own SEO-friendly, per-locale URL slug.
 *
 * `baseSlug` is the canonical (English) identifier used internally — for
 * translation message keys (products.items.{baseSlug}.*) and as the React
 * `key` when listing products. It is NOT necessarily what appears in the URL
 * for every locale; `slugs` holds the actual per-locale URL segment.
 */
export interface CatalogEntry {
  baseSlug: string;
  color: ColorOptionId;
  /** File name prefix (without extension/suffix) under /public/images/products/ */
  imageKey: string;
  /** The URL slug for each locale, e.g. slugs.es === "blanco-perla" */
  slugs: Record<Locale, string>;
}

export const catalog: CatalogEntry[] = [
  {
    baseSlug: "signature-pink",
    color: "pink",
    imageKey: "brushiq-pink",
    slugs: {
      en: "signature-pink",
      es: "rosa-signature",
      fr: "rose-signature",
      de: "signature-pink",
      it: "rosa-signature",
      pt: "rosa-signature",
      pl: "sygnaturowy-roz",
    },
  },
  {
    baseSlug: "pearl-white",
    color: "white",
    imageKey: "brushiq-white",
    slugs: {
      en: "pearl-white",
      es: "blanco-perla",
      fr: "blanc-perle",
      de: "perlweiss",
      it: "bianco-perla",
      pt: "branco-perola",
      pl: "perlowa-biel",
    },
  },
  {
    baseSlug: "deep-teal",
    color: "green",
    imageKey: "brushiq-green",
    slugs: {
      en: "deep-teal",
      es: "verde-azulado",
      fr: "vert-canard",
      de: "dunkles-petrol",
      it: "verde-petrolio",
      pt: "verde-petroleo",
      pl: "ciemna-zielen",
    },
  },
  {
    baseSlug: "sky-blue",
    color: "sky",
    imageKey: "brushiq-sky",
    slugs: {
      en: "sky-blue",
      es: "azul-cielo",
      fr: "bleu-ciel",
      de: "himmelblau",
      it: "blu-cielo",
      pt: "azul-celeste",
      pl: "blekit-nieba",
    },
  },
];

/** Find a catalog entry by its localized URL slug, for a given locale. */
export function getCatalogEntryBySlug(
  locale: Locale,
  slug: string,
): CatalogEntry | undefined {
  return catalog.find((entry) => entry.slugs[locale] === slug);
}

/** Find a catalog entry by its canonical (English) baseSlug — used for
 *  translation lookups (products.items.{baseSlug}.*) regardless of locale. */
export function getCatalogEntryByBaseSlug(
  baseSlug: string,
): CatalogEntry | undefined {
  return catalog.find((entry) => entry.baseSlug === baseSlug);
}

/** The localized URL path for a product, e.g. "/products/blanco-perla" for es. */
export function productPath(locale: Locale, entry: CatalogEntry): string {
  return `/products/${entry.slugs[locale]}`;
}

export function imageKeyForColor(color: ColorOptionId): string {
  return `brushiq-${color}`;
}

/**
 * Each color has one main photo and up to four secondary photos, used by
 * ProductGallery. File naming convention under /public/images/products/:
 *   {imageKey}-1.webp (main), {imageKey}-2.webp, ... {imageKey}-5.webp
 * Missing files fall back to a colored placeholder automatically.
 */
export function galleryKeysForColor(color: ColorOptionId): string[] {
  const base = imageKeyForColor(color);
  return [`${base}-1`, `${base}-2`, `${base}-3`, `${base}-4`, `${base}-5`];
}

export { locales };
