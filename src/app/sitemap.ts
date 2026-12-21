import type { MetadataRoute } from "next";
import { tools } from "@/tools/registry";
import { absoluteUrl, buildLanguageAlternates } from "@/lib/seo";

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/changelog", changeFrequency: "weekly", priority: 0.4 },
  { path: "/category/encoders", changeFrequency: "weekly", priority: 0.7 },
  { path: "/category/generators", changeFrequency: "weekly", priority: 0.7 },
  { path: "/category/formatters", changeFrequency: "weekly", priority: 0.7 },
  { path: "/category/text", changeFrequency: "weekly", priority: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.flatMap((route) => {
    const languages = buildLanguageAlternates(route.path);
    return [
      {
        url: languages.en,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: { languages },
      },
      {
        url: languages.es,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: { languages },
      },
    ];
  });

  const toolEntries: MetadataRoute.Sitemap = tools.flatMap((tool) => {
    const path = `/${tool.slug}`;
    const languages = buildLanguageAlternates(path);
    return [
      {
        url: languages.en,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: { languages },
      },
      {
        url: languages.es,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: { languages },
      },
    ];
  });

  return [...staticEntries, ...toolEntries];
}
