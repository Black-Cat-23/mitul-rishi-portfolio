import type { MetadataRoute } from "next";
import { siteURL, paths } from "@/content/atlas";
export default function sitemap(): MetadataRoute.Sitemap {
  return siteURL
    ? paths.map((path) => ({ url: new URL(path, siteURL).href }))
    : [];
}
