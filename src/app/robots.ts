import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/practice", "/c/", "/verify/"],
        disallow: ["/admin", "/dashboard", "/account", "/api/", "/mock-tests/", "/results/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
