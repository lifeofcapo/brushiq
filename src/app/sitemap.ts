import type { MetadataRoute } from "next";
import { locales } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { catalog, productPath } from "@/lib/products";
import { accessories, accessoryPath } from "@/lib/accessories";

const staticRoutes = [
  "",
  "/products",
  "/about",
  "/partner-with-us",
  "/privacy-policy",
  "/terms-of-use",
  "/terms-of-sale-international",
  "/copyright",
  "/cookie-policy",
  "/return-policy",
  "/return-policy-international",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://getbrushiq.com";

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.flatMap((route) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "" ? "weekly" : "monthly",
      priority: route === "" ? 1 : 0.5,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, `${siteUrl}/${l}${route}`]),
        ),
      },
    })),
  );

  const productEntries: MetadataRoute.Sitemap = catalog.flatMap((entry) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${productPath(locale as Locale, entry)}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [
            l,
            `${siteUrl}/${l}${productPath(l as Locale, entry)}`,
          ]),
        ),
      },
    })),
  );

  const accessoryEntries: MetadataRoute.Sitemap = accessories.flatMap((entry) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${accessoryPath(locale as Locale, entry)}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [
            l,
            `${siteUrl}/${l}${accessoryPath(l as Locale, entry)}`,
          ]),
        ),
      },
    })),
  );

  return [...staticEntries, ...productEntries, ...accessoryEntries];
}
