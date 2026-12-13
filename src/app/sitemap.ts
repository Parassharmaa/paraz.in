import type { MetadataRoute } from "next";
import { posts } from "#site/content";
import { RESUME_DATA } from "@/data/resume-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = RESUME_DATA.personalWebsiteUrl;
  const published = posts
    .filter((p) => p.published)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  return [
    {
      url: base,
      lastModified: published[0] ? new Date(published[0].date) : undefined,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${base}/posts`,
      lastModified: published[0] ? new Date(published[0].date) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...published.map((p) => ({
      url: `${base}/posts/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
