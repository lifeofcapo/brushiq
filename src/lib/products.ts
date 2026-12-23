import { ColorOptionId, ProductSelection } from "@/types";
import type { Locale } from "@/i18n/routing";
import { locales } from "@/i18n/routing";

// Launch offer: the toothbrush's real, charged price (every color costs
// the same) ...
export const BASE_PRICE_CENTS = 4995;
// ... shown next to this "compare at" price, struck through, as the launch
// discount. Update/remove both together when the promotion ends.
export const ORIGINAL_PRICE_CENTS = 7136;
export const LAUNCH_OFFER_SAVINGS_CENTS =
  ORIGINAL_PRICE_CENTS - BASE_PRICE_CENTS;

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
      en: "signature-pink-automatic-electric-toothbrush-smartbrush",
      es: "rosa-signature-cepillo-de-dientes-electrico-automatico-smartbrush",
      fr: "rose-signature-brosse-a-dents-electrique-automatique-smartbrush",
      de: "signature-pink-automatische-elektrische-zahnbuerste-smartbrush",
      it: "rosa-signature-spazzolino-elettrico-automatico-smartbrush",
      pt: "rosa-signature-escova-de-dentes-eletrica-automatica-smartbrush",
      pl: "sygnaturowy-roz-automatyczna-elektryczna-szczoteczka-smartbrush",
    },
  },
  {
    baseSlug: "pearl-white",
    color: "white",
    imageKey: "brushiq-white",
    slugs: {
      en: "pearl-white-automatic-electric-toothbrush-smartbrush",
      es: "blanco-perla-cepillo-de-dientes-electrico-automatico-smartbrush",
      fr: "blanc-perle-brosse-a-dents-electrique-automatique-smartbrush",
      de: "perlweiss-automatische-elektrische-zahnbuerste-smartbrush",
      it: "bianco-perla-spazzolino-elettrico-automatico-smartbrush",
      pt: "branco-perola-escova-de-dentes-eletrica-automatica-smartbrush",
      pl: "perlowa-biel-automatyczna-elektryczna-szczoteczka-smartbrush",
    },
  },
  {
    baseSlug: "deep-teal",
    color: "green",
    imageKey: "brushiq-green",
    slugs: {
      en: "deep-teal-automatic-electric-toothbrush-smartbrush",
      es: "verde-azulado-cepillo-de-dientes-electrico-automatico-smartbrush",
      fr: "vert-canard-brosse-a-dents-electrique-automatique-smartbrush",
      de: "dunkles-petrol-automatische-elektrische-zahnbuerste-smartbrush",
      it: "verde-petrolio-spazzolino-elettrico-automatico-smartbrush",
      pt: "verde-petroleo-escova-de-dentes-eletrica-automatica-smartbrush",
      pl: "ciemna-zielen-automatyczna-elektryczna-szczoteczka-smartbrush",
    },
  },
  {
    baseSlug: "sky-blue",
    color: "sky",
    imageKey: "brushiq-sky",
    slugs: {
      en: "sky-blue-automatic-electric-toothbrush-smartbrush",
      es: "azul-cielo-cepillo-de-dientes-electrico-automatico-smartbrush",
      fr: "bleu-ciel-brosse-a-dents-electrique-automatique-smartbrush",
      de: "himmelblau-automatische-elektrische-zahnbuerste-smartbrush",
      it: "blu-cielo-spazzolino-elettrico-automatico-smartbrush",
      pt: "azul-celeste-escova-de-dentes-eletrica-automatica-smartbrush",
      pl: "blekit-nieba-automatyczna-elektryczna-szczoteczka-smartbrush",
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
