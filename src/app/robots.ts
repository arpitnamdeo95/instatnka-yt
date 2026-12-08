import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com").replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/blog", "/blog/", "/word-rain", "/about", "/contact", "/verify/"],
        disallow: ["/admin", "/dashboard", "/account", "/api/", "/partner", "/design-system"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
