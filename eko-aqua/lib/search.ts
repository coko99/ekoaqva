import { documents, lines, shopItems } from "@/lib/catalog";
import { allFaq } from "@/lib/faq";
import { docHref, itemPath, linePath, pagePath, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";

export type SearchHit = {
  id: string;
  kind: "product" | "doc" | "faq";
  title: string;
  hint: string;
  href: string;
};

const aliases: Record<string, string> = {
  anticalc: "kamenac kamenca tvrda voda talog",
  bacti: "septicka septicke septickih jama odvod biolosko",
  dezanol: "dezinfekcija hlor povrsina",
  aquaenzym: "otpadna otpadne enzim kanalizacija",
  difuzor: "doziranje rasprsivanje difuzor",
  clavis: "magnezijum clavis",
  "dezanol-10": "dezanol 10 l 10l balon",
};

function fold(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function score(query: string, title: string, extra: string) {
  const q = fold(query).trim();
  if (q.length < 2) return 0;
  const hayTitle = fold(title);
  const hay = `${hayTitle} ${fold(extra)}`;
  if (hayTitle === q) return 100;
  if (hayTitle.startsWith(q)) return 90;
  if (hay.includes(q)) return 70;
  const parts = q.split(/\s+/).filter(Boolean);
  if (parts.length > 1 && parts.every((part) => hay.includes(part))) return 60;
  return 0;
}

export function searchSite(locale: Locale, query: string): SearchHit[] {
  const hits: { hit: SearchHit; rank: number }[] = [];

  for (const line of lines) {
    const rank = score(query, line.name, `${t(line.summary, locale)} ${t(line.lead, locale)} ${aliases[line.id] ?? ""}`);
    if (!rank) continue;
    hits.push({
      rank,
      hit: {
        id: `line-${line.id}`,
        kind: "product",
        title: line.name,
        hint: t(line.summary, locale),
        href: linePath(locale, line.id),
      },
    });
  }

  for (const item of shopItems) {
    const name = t(item.name, locale);
    const rank = score(query, name, `${item.sku} ${aliases[item.sku] ?? ""} ${aliases[item.lineId] ?? ""}`);
    if (!rank) continue;
    const buyable = locale === "sr" && item.buyable && item.price;
    hits.push({
      rank: rank + (buyable ? 5 : 0),
      hit: {
        id: `item-${item.sku}`,
        kind: "product",
        title: name,
        hint: buyable ? `${item.price} RSD` : locale === "sr" ? "Na upit" : "On enquiry",
        href: buyable ? itemPath(locale, item.sku) : `${pagePath(locale, "quote")}?proizvod=${encodeURIComponent(name)}`,
      },
    });
  }

  for (const doc of documents) {
    const title = t(doc.title, locale);
    const rank = score(query, title, `${t(doc.kind, locale)} ${aliases[doc.lineId] ?? ""}`);
    if (!rank) continue;
    hits.push({
      rank: rank - 5,
      hit: {
        id: `doc-${doc.id}`,
        kind: "doc",
        title,
        hint: t(doc.kind, locale),
        href: docHref(locale, doc.href),
      },
    });
  }

  for (const entry of allFaq(locale)) {
    const rank = score(query, entry.question, entry.answer);
    if (!rank) continue;
    hits.push({
      rank: rank - 2,
      hit: {
        id: `faq-${entry.id}`,
        kind: "faq",
        title: entry.question,
        hint: locale === "sr" ? "Pitanje" : "Question",
        href: entry.href,
      },
    });
  }

  hits.sort((a, b) => b.rank - a.rank || a.hit.title.localeCompare(b.hit.title));
  const seen = new Set<string>();
  const unique: SearchHit[] = [];
  for (const row of hits) {
    if (seen.has(row.hit.href + row.hit.title)) continue;
    seen.add(row.hit.href + row.hit.title);
    unique.push(row.hit);
    if (unique.length === 6) break;
  }
  return unique;
}

export function assistAnswer(locale: Locale, query: string) {
  const top = searchSite(locale, query)[0];
  if (!top) return null;
  if (top.kind === "faq") {
    const entry = allFaq(locale).find((item) => item.question === top.title);
    if (!entry) return null;
    return { title: entry.question, text: entry.answer, href: entry.href };
  }
  if (!top.hint || top.hint === "Pitanje" || top.hint === "Question") return null;
  return { title: top.title, text: top.hint, href: top.href };
}
