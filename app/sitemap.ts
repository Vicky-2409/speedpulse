import type { MetadataRoute } from "next";
import { legalPages } from "@/lib/legal";
import { seoPages } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: now, changeFrequency: "weekly", priority: 1 },
  ];

  const contentPages: MetadataRoute.Sitemap = [...seoPages, ...legalPages].map((page) => ({
    url: `${siteUrl}/${page.slug}`,
    lastModified: now,
    changeFrequency: page.slug === "privacy-policy" ? "monthly" : "weekly",
    priority: page.slug === "privacy-policy" || page.slug === "contact" ? 0.6 : 0.8,
  }));

  return [...staticPages, ...contentPages];
}
