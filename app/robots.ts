import type { MetadataRoute } from "next";
import { siteURL } from "@/content/atlas";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteURL && new URL("/sitemap.xml", siteURL).href,
  };
}
