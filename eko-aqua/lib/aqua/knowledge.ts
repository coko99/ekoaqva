import { company, documents, lines, shopItems } from "@/lib/catalog";
import { allFaq } from "@/lib/faq";
import { itemPath, linePath, pagePath, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";
import { clip, fold } from "@/lib/aqua/text";

export type AquaKind = "product" | "pack" | "doc" | "faq" | "company" | "contact" | "custom";

export type AquaCard = {
  title: string;
  hint: string;
  href: string;
  image: string;
  sku?: string;
  price?: number | null;
  buyable?: boolean;
};

export type AquaEntry = {
  id: string;
  kind: AquaKind;
  lineId: string;
  intents: string[];
  title: string;
  text: string;
  href: string;
  keywords: string;
  cards: AquaCard[];
  links: { href: string; label: string }[];
};

const LINE_WORDS: Record<string, string> = {
  dezanol: "dezinfekcija hlor povrsina bakterije virus miris domacinstvo",
  anticalc: "kamenac kamenca tvrda voda talog bojler cevi slavina magnet",
  aquaenzym: "otpadna voda enzim kanalizacija mulj",
  bacti: "septicka septicke jama odvod bioloski smrad",
  difuzor: "difuzor rasprsivanje doziranje magla",
  clavis: "magnezijum sprej clavis",
};

function cardsFor(locale: Locale, lineId: string): AquaCard[] {
  return shopItems
    .filter((item) => item.lineId === lineId)
    .map((item) => ({
      title: t(item.name, locale),
      hint: t(item.summary, locale),
      href: item.buyable && item.price && locale === "sr" ? itemPath(locale, item.sku) : `${pagePath(locale, "quote")}?proizvod=${encodeURIComponent(t(item.name, locale))}`,
      image: item.image,
      sku: item.sku,
      price: item.price,
      buyable: item.buyable && Boolean(item.price) && locale === "sr",
    }));
}

export function siteEntries(locale: Locale): AquaEntry[] {
  const entries: AquaEntry[] = [];
  const shop = pagePath(locale, "shop");
  const docs = pagePath(locale, "docs");
  const contact = pagePath(locale, "contact");
  const companies = pagePath(locale, "companies");

  for (const line of lines) {
    const href = linePath(locale, line.id);
    const cards = cardsFor(locale, line.id);
    const words = LINE_WORDS[line.id] ?? "";
    entries.push({
      id: `line-${line.id}`,
      kind: "product",
      lineId: line.id,
      intents: ["product", "usage"],
      title: line.name,
      text: clip(`${t(line.summary, locale)} ${t(line.lead, locale)} ${line.points.map((point) => t(point, locale)).join(". ")}.`),
      href,
      keywords: `${line.name} ${line.purpose} ${words}`,
      cards,
      links: [{ href, label: line.name }],
    });
    for (const section of line.sections) {
      const body = section.body.map((part) => t(part, locale)).join(" ");
      entries.push({
        id: `section-${line.id}-${section.id}`,
        kind: section.id.includes("sertifikat") ? "doc" : "product",
        lineId: line.id,
        intents: section.id.includes("sertifikat") ? ["docs"] : ["usage", "product"],
        title: `${line.name} — ${t(section.title, locale)}`,
        text: clip(body),
        href: linePath(locale, line.id, section.id),
        keywords: `${line.name} ${t(section.title, locale)} ${words} ${section.id}`,
        cards,
        links: [{ href: linePath(locale, line.id, section.id), label: t(section.title, locale) }],
      });
    }
  }

  for (const item of shopItems) {
    const name = t(item.name, locale);
    const href = item.buyable && item.price && locale === "sr" ? itemPath(locale, item.sku) : `${pagePath(locale, "quote")}?proizvod=${encodeURIComponent(name)}`;
    const price = item.price ? `${item.price.toLocaleString("sr-RS")} RSD` : locale === "sr" ? "cena nije u javnoj prodavnici" : "price is not in the public shop";
    entries.push({
      id: `pack-${item.sku}`,
      kind: "pack",
      lineId: item.lineId,
      intents: ["price", "pack", "order"],
      title: name,
      text: clip(`${name}. ${t(item.summary, locale)} ${locale === "sr" ? "Cena sa PDV-om" : "Price with VAT"}: ${price}.`),
      href,
      keywords: `${name} ${item.sku} ${LINE_WORDS[item.lineId] ?? ""} pakovanje`,
      cards: [
        {
          title: name,
          hint: t(item.summary, locale),
          href,
          image: item.image,
          sku: item.sku,
          price: item.price,
          buyable: item.buyable && Boolean(item.price) && locale === "sr",
        },
      ],
      links: [{ href: shop, label: locale === "sr" ? "Prodavnica" : "Shop" }],
    });
  }

  for (const doc of documents) {
    const line = lines.find((item) => item.id === doc.lineId);
    entries.push({
      id: `doc-${doc.id}`,
      kind: "doc",
      lineId: doc.lineId,
      intents: ["docs"],
      title: t(doc.title, locale),
      text: clip(`${t(doc.title, locale)}. ${t(doc.kind, locale)}. ${t(doc.issuer, locale)}. ${t(doc.version, locale)}.`),
      href: `${docs}?proizvod=${doc.lineId}`,
      keywords: `${t(doc.title, locale)} ${t(doc.kind, locale)} ${line?.name ?? ""}`,
      cards: [],
      links: [
        { href: doc.href, label: t(doc.title, locale) },
        { href: `${docs}?proizvod=${doc.lineId}`, label: locale === "sr" ? "Dokumentacija" : "Documentation" },
      ],
    });
  }

  for (const faq of allFaq(locale)) {
    entries.push({
      id: `faq-${faq.id}`,
      kind: "faq",
      lineId: faq.place === "dezanol" || faq.place === "anticalc" ? faq.place : "",
      intents: faq.id.includes("b2b") ? ["b2b"] : faq.id.includes("dostava") || faq.id.includes("preuzimanje") ? ["delivery"] : faq.id.includes("sertifikat") || faq.id.includes("dokument") ? ["docs"] : ["order", "product"],
      title: faq.question,
      text: faq.answer,
      href: faq.href,
      keywords: `${faq.question} ${faq.answer}`,
      cards: [],
      links: [{ href: faq.href, label: faq.question }],
    });
  }

  const phones = company.phones.map((phone) => phone.display).join(", ");
  entries.push({
    id: "company",
    kind: "company",
    lineId: "",
    intents: ["company", "contact"],
    title: company.legalName,
    text: locale === "sr"
      ? `${company.legalName}, ${company.street}, ${company.city}. Radi od ${company.founded}. godine. Email ${company.email}. Telefoni ${phones}.`
      : `${company.legalName}, ${company.street}, ${company.city}, ${company.countryEn}. Working since ${company.founded}. Email ${company.email}. Phones ${phones}.`,
    href: pagePath(locale, "about"),
    keywords: "firma kompanija o nama krusevac gazimestanska about company",
    cards: [],
    links: [{ href: pagePath(locale, "about"), label: locale === "sr" ? "O nama" : "About" }],
  });
  entries.push({
    id: "contact",
    kind: "contact",
    lineId: "",
    intents: ["contact"],
    title: locale === "sr" ? "Kontakt" : "Contact",
    text: locale === "sr"
      ? `Pišite na ${company.email} ili pozovite ${phones}. Adresa je ${company.street}, ${company.city}.`
      : `Write to ${company.email} or call ${phones}. The address is ${company.street}, ${company.city}.`,
    href: contact,
    keywords: "kontakt telefon email adresa pozovite contact phone",
    cards: [],
    links: [{ href: contact, label: locale === "sr" ? "Kontakt" : "Contact" }],
  });
  entries.push({
    id: "b2b",
    kind: "company",
    lineId: "",
    intents: ["b2b"],
    title: locale === "sr" ? "Saradnja sa firmama" : "Company cooperation",
    text: locale === "sr"
      ? "Firma može da pošalje upit bez naloga. B2B nalog, posle odobrenja, otvara cene i porudžbine te firme. Javni asistent ne vidi tuđe porudžbine ni cenovnike."
      : "A company can send an enquiry without an account. An approved B2B account opens that company's prices and orders. The public assistant does not see other companies' orders or price lists.",
    href: companies,
    keywords: "b2b firma firme ponuda veleprodaja portal saradnja company quote",
    cards: [],
    links: [{ href: companies, label: locale === "sr" ? "Za firme" : "For companies" }],
  });

  return entries.map((entry) => ({ ...entry, keywords: fold(`${entry.keywords} ${entry.title}`) }));
}
