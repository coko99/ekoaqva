import type { MetadataRoute } from "next";
import { lines, news, shopItems } from "@/lib/catalog";
import { absolute, itemPath, linePath, newsPath, pagePath, pages } from "@/lib/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const keys = Object.keys(pages) as (keyof typeof pages)[];
  for (const key of keys) {
    if (key === "cart" || key === "checkout" || key === "admin" || key === "adminLogin" || key === "login" || key === "portal" || key === "account") continue;
    entries.push({
      url: absolute(pagePath("sr", key)),
      alternates: { languages: { sr: absolute(pagePath("sr", key)), en: absolute(pagePath("en", key)) } },
    });
    entries.push({
      url: absolute(pagePath("en", key)),
      alternates: { languages: { sr: absolute(pagePath("sr", key)), en: absolute(pagePath("en", key)) } },
    });
  }
  for (const line of lines) {
    const sections = [undefined, ...line.sections.map((section) => section.id)];
    for (const section of sections) {
      entries.push({
        url: absolute(linePath("sr", line.id, section)),
        alternates: {
          languages: {
            sr: absolute(linePath("sr", line.id, section)),
            en: absolute(linePath("en", line.id, section)),
          },
        },
      });
    }
  }
  for (const item of shopItems) {
    entries.push({
      url: absolute(itemPath("sr", item.sku)),
      alternates: {
        languages: {
          sr: absolute(itemPath("sr", item.sku)),
          en: absolute(itemPath("en", item.sku)),
        },
      },
    });
  }
  for (const item of news) {
    entries.push({
      url: absolute(newsPath("sr", item.slug)),
      alternates: {
        languages: {
          sr: absolute(newsPath("sr", item.slug)),
          en: absolute(newsPath("en", item.slug)),
        },
      },
    });
  }
  return entries;
}
