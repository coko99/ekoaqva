import { lines, shopItems } from "@/lib/catalog";
import { itemPath, linePath, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";

export function pageProduct(pathname: string, locale: Locale) {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  for (const item of shopItems) {
    if (path === itemPath("sr", item.sku) || path === itemPath("en", item.sku)) {
      return { name: t(item.name, locale), lineId: item.lineId };
    }
  }
  for (const line of lines) {
    const sr = linePath("sr", line.id);
    const en = linePath("en", line.id);
    if (path === sr || path.startsWith(sr) || path === en || path.startsWith(en)) {
      return { name: line.name, lineId: line.id };
    }
  }
  return null;
}

export function helpGreeting(locale: Locale, product: { name: string; lineId: string } | null) {
  if (!product) return "";
  if (product.lineId === "anticalc") {
    return locale === "sr"
      ? "Zdravo, zanima me Anticalc. Možete li mi pomoći oko izbora modela?"
      : "Hello, I am looking at Anticalc. Can you help me choose a model?";
  }
  return locale === "sr"
    ? `Zdravo, zanima me ${product.name}. Možete li mi pomoći?`
    : `Hello, I am looking at ${product.name}. Can you help?`;
}

export function quietHelp(pathname: string) {
  return pathname.startsWith("/korpa") || pathname.startsWith("/placanje");
}
