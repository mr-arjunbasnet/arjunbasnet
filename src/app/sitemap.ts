import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/content/site";
import { SERVICES } from "@/content/services/index";
import { FREE_TOOLS, TOOLS_ROUTE } from "@/content/tools/index";
import { getAllPostMeta } from "@/content/blog/index";
import { SECTORS } from "@/content/training/sectors/index";
import { COURSES, courseRoute } from "@/content/courses/index";

/**
 * Generated from the content layer rather than hand-maintained.
 *
 * Adding a service adds its sitemap entry automatically, and `lastModified`
 * comes from the content's own `updatedAt` rather than the build clock — so a
 * rebuild no longer claims every page changed today.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Google stops trusting lastmod once it is wrong, so a page with no known
  // date gets none, and list pages take the date of their newest entry.
  const newest = (dates: string[]) => new Date(dates.sort().at(-1)!);
  const servicesUpdated = newest(SERVICES.map((s) => s.updatedAt));
  const blogUpdated = newest(getAllPostMeta().map((p) => p.updatedAt ?? p.publishedAt));

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: servicesUpdated, changeFrequency: "weekly", priority: 1.0 },
    { url: absoluteUrl("/services"), lastModified: servicesUpdated, changeFrequency: "weekly", priority: 0.95 },
    // Pillar page for the AI training entity. High priority: it is the target
    // the AI-cluster posts link up to.
    { url: absoluteUrl("/ai-trainer-nepal"), changeFrequency: "monthly", priority: 0.95 },
    // AI Training and AI Courses hubs (docs/reference/ai-training-courses-guide.md).
    { url: absoluteUrl("/ai-training-nepal"), changeFrequency: "monthly", priority: 0.95 },
    { url: absoluteUrl("/ai-courses-nepal"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/products"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/product/clipstack"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl(TOOLS_ROUTE), changeFrequency: "monthly", priority: 0.85 },
    ...FREE_TOOLS.map((t) => ({ url: absoluteUrl(t.route), lastModified: new Date(t.checkedOn), changeFrequency: "monthly" as const, priority: 0.85 })),
    { url: absoluteUrl("/work"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/research"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/blog"), lastModified: blogUpdated, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/faq"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.7 },
    // Previously missing from the sitemap despite being a real indexable page.
    { url: absoluteUrl("/product/melos"), changeFrequency: "monthly", priority: 0.6 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = SERVICES.map((service) => ({
    url: absoluteUrl(`/services/${service.slug}`),
    lastModified: new Date(service.updatedAt),
    changeFrequency: "monthly" as const,
    priority: service.featured ? 0.9 : 0.8,
  }));


  const postRoutes: MetadataRoute.Sitemap = getAllPostMeta().map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const learningRoutes: MetadataRoute.Sitemap = [
    ...SECTORS.map((s) => ({ url: absoluteUrl(s.route), lastModified: new Date(s.updatedAt), changeFrequency: "monthly" as const, priority: 0.85 })),
    ...COURSES.map((c) => ({ url: absoluteUrl(courseRoute(c.slug)), lastModified: new Date(c.updatedAt), changeFrequency: "monthly" as const, priority: 0.85 })),
  ];

  return [...staticRoutes, ...serviceRoutes, ...learningRoutes, ...postRoutes];
}
