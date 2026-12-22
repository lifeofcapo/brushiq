import type { Locale } from "@/i18n/routing";
import { locales } from "@/i18n/routing";

export type AccessoryId =
  | "tongue-care-set"
  | "hydroxyapatite-toothpaste"
  | "cool-peppermint-mouthwash"
  | "pure-mint-mouth-spray";

export interface AccessoryEntry {
  id: AccessoryId;
  /** Key used for messages.accessories.items.{id}.* translations. */
  translationKey: string;
  /** File name (without extension) of the single photo under /public/images/accessories/{imageKey}.webp */
  imageKey: string;
  priceCents: number;
  /** The URL slug for each locale, e.g. slugs.en === "tongue-care-set" */
  slugs: Record<Locale, string>;
}

function sameSlugForEveryLocale(slug: string): Record<Locale, string> {
  return Object.fromEntries(locales.map((l) => [l, slug])) as Record<
    Locale,
    string
  >;
}

export const accessories: AccessoryEntry[] = [
  {
    id: "tongue-care-set",
    translationKey: "tongueCareSet",
    imageKey: "tongue-care-set",
    priceCents: 995,
    slugs: sameSlugForEveryLocale("tongue-care-set"),
  },
  {
    id: "hydroxyapatite-toothpaste",
    translationKey: "hydroxyapatiteToothpaste",
    imageKey: "hydroxyapatite-toothpaste",
    priceCents: 1295,
    slugs: sameSlugForEveryLocale("hydroxyapatite-toothpaste"),
  },
  {
    id: "cool-peppermint-mouthwash",
    translationKey: "coolPeppermintMouthwash",
    imageKey: "cool-peppermint-mouthwash",
    priceCents: 1395,
    slugs: sameSlugForEveryLocale("cool-peppermint-mouthwash"),
  },
  {
    id: "pure-mint-mouth-spray",
    translationKey: "pureMintMouthSpray",
    imageKey: "pure-mint-mouth-spray",
    priceCents: 795,
    slugs: sameSlugForEveryLocale("pure-mint-mouth-spray"),
  },
];

export function getAccessoryById(id: string): AccessoryEntry | undefined {
  return accessories.find((a) => a.id === id);
}

export function computeAccessoryPriceCents(id: string): number {
  return getAccessoryById(id)?.priceCents ?? 0;
}

export function getAccessoryBySlug(
  locale: Locale,
  slug: string,
): AccessoryEntry | undefined {
  return accessories.find((entry) => entry.slugs[locale] === slug);
}

export function accessoryPath(locale: Locale, entry: AccessoryEntry): string {
  return `/products/${entry.slugs[locale]}`;
}
