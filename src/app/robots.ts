import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://getbrushiq.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/*/cart", "/*/checkout"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
