import type { MetadataRoute } from "next";
import { areaSlugs } from "@/content/areas";
import { serviceSlugs } from "@/content/services";
import { site } from "@/content/site";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...site.nav.map((item) => item.href), "/areas"];
  return [
    ...pages.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.8,
    })),
    ...serviceSlugs.map((slug) => ({
      url: absoluteUrl(`/services/${slug}`),
      changeFrequency: "monthly" as const,
      priority: slug === "sump-cleaning" || slug === "tank-cleaning" ? 0.9 : 0.7,
    })),
    ...areaSlugs.map((slug) => ({
      url: absoluteUrl(`/areas/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
