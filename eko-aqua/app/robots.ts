import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/paths";

export default function robots(): MetadataRoute.Robots {
  const indexable = process.env.SITE_INDEXABLE === "true";
  if (!indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/s/",
        "/api/",
        "/ulaz",
        "/admin",
        "/en/admin",
        "/prijava",
        "/en/sign-in",
        "/portal",
        "/en/portal",
        "/moj-nalog",
        "/en/account",
        "/korpa",
        "/placanje",
        "/poziv",
        "/potvrda",
      ],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
