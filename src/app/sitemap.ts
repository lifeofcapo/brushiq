import type { MetadataRoute } from "next";
import { locales } from "@/i18n/routing";
import { catalog } from "@/lib/products";

const routes = [
  "",
  "/products",
  ...catalog.map((entry) => `/products/${entry.slug}`),
  "/privacy-policy",
  "/terms-of-use",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://brushiq-nine.vercel.app";

  return routes.flatMap((route) =>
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
}
