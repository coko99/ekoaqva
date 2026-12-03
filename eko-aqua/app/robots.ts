import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/paths";

export default function robots(): MetadataRoute.Robots {
  const indexable = process.env.SITE_INDEXABLE === "true";
  if (!indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/s/", "/api/", "/admin", "/en/admin"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
