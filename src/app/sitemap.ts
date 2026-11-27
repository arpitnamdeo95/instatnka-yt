import type { MetadataRoute } from "next";
import { DEMO_CLASSES } from "@/lib/demo-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://instantka.com";

  const staticRoutes = ["", "/pricing", "/practice", "/login", "/terms", "/refund", "/privacy"].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1.0 : 0.8,
    })
  );

  const contentRoutes = DEMO_CLASSES.map((item) => ({
    url: `${baseUrl}/c/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...contentRoutes];
}
