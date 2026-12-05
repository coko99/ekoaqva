import { documents, lines, news, shopItems } from "./catalog";
import type { Locale } from "./types";

export function isLocale(value: string): value is Locale {
  return value === "sr" || value === "en";
}

export function t<T extends { sr: string; en: string }>(copy: T, locale: Locale) {
  return copy[locale];
}

export function formatMoney(amount: number) {
  return `${amount.toLocaleString("sr-RS")} RSD`;
}

type Pair = { source: string; destination: string };

const pairs: Pair[] = [];

function add(source: string, destination: string) {
  const clean = source === "/" ? "/" : source.replace(/\/$/, "");
  pairs.push({ source: clean, destination });
}

add("/", "/s/sr");
add("/en", "/s/en");
add("/proizvodi", "/s/sr/proizvodi");
add("/en/products", "/s/en/proizvodi");
add("/dokumentacija", "/s/sr/dokumentacija");
add("/en/documents", "/s/en/dokumentacija");
add("/reference", "/s/sr/reference");
add("/en/references", "/s/en/reference");
add("/preporuke-dezinfekciono_sredstvo", "/s/sr/preporuke");
add("/en/recommendations", "/s/en/preporuke");
add("/o-nama", "/s/sr/o-nama");
add("/en/about", "/s/en/o-nama");
add("/kontakt", "/s/sr/kontakt");
add("/en/contact", "/s/en/kontakt");
add("/posao", "/s/sr/posao");
add("/en/careers", "/s/en/posao");
add("/vesti", "/s/sr/vesti");
add("/en/news", "/s/en/vesti");
add("/prodavnica", "/s/sr/prodavnica");
add("/en/shop", "/s/en/prodavnica");
add("/korpa", "/s/sr/korpa");
add("/placanje", "/s/sr/placanje");
add("/ponuda", "/s/sr/ponuda");
add("/en/quote", "/s/en/ponuda");
add("/za-firme", "/s/sr/za-firme");
add("/en/for-companies", "/s/en/za-firme");
add("/admin/login", "/s/sr/admin/login");
add("/en/admin/login", "/s/en/admin/login");
add("/transport-i-dostava", "/s/sr/dostava");
add("/en/delivery", "/s/en/dostava");
add("/uslovi-koriscenja", "/s/sr/uslovi");
add("/en/terms", "/s/en/uslovi");
add("/privatnost", "/s/sr/privatnost");
add("/en/privacy", "/s/en/privatnost");
add("/moj-nalog", "/s/sr/nalog");
add("/en/account", "/s/en/nalog");
add("/prijava", "/s/sr/prijava");
add("/en/sign-in", "/s/en/prijava");
add("/portal", "/s/sr/portal");
add("/en/portal", "/s/en/portal");
add("/admin", "/s/sr/admin");
add("/en/admin", "/s/en/admin");
for (const section of ["katalog", "brza", "ponude", "porudzbine", "dokumenta", "firma", "statistika"]) {
  add(`/portal/${section}`, `/s/sr/portal/${section}`);
  add(`/en/portal/${section}`, `/s/en/portal/${section}`);
}
for (const section of ["red", "kupci", "cenovnici", "ponude", "porudzbine", "statistika", "pregled", "klijenti", "korisnici", "fakture", "katalog", "sadrzaj", "aqua"]) {
  add(`/admin/${section}`, `/s/sr/admin/${section}`);
  add(`/en/admin/${section}`, `/s/en/admin/${section}`);
}
add("/admin/klijent/:id", "/s/sr/admin/klijent/:id");
add("/en/admin/client/:id", "/s/en/admin/klijent/:id");
add("/poziv", "/s/sr/poziv");
add("/en/invite", "/s/en/poziv");

for (const line of lines) {
  const sr = line.id === "difuzor" ? "dezinfekcioni-difuzor" : line.id;
  const en =
    line.id === "difuzor" ? "disinfection-diffuser" : line.id;
  add(`/${sr}`, `/s/sr/linija/${line.id}`);
  add(`/en/${en}`, `/s/en/linija/${line.id}`);
  for (const section of line.sections) {
    add(`/${sr}/${section.sr}`, `/s/sr/linija/${line.id}/${section.id}`);
    add(`/en/${en}/${section.en}`, `/s/en/linija/${line.id}/${section.id}`);
  }
}

for (const item of shopItems) {
  add(
    `/prodavnica/${item.category}/${item.slug}`,
    `/s/sr/artikal/${item.sku}`,
  );
  add(
    `/en/shop/${item.enCategory}/${item.slug}`,
    `/s/en/artikal/${item.sku}`,
  );
}

for (const item of news) {
  add(`/vesti/${item.slug}`, `/s/sr/vesti/${item.slug}`);
  add(`/en/news/${item.slug}`, `/s/en/vesti/${item.slug}`);
}

add("/potvrda/:id", "/s/sr/potvrda/:id");

export const rewrites = pairs.map((pair) => ({
  source: pair.source,
  destination: pair.destination,
}));

const internalToPublicMap = new Map(
  pairs
    .filter((pair) => !pair.source.includes(":"))
    .map((pair) => [pair.destination, pair.source]),
);

export function internalToPublic(pathname: string) {
  const clean =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  if (clean.startsWith("/s/sr/potvrda/")) {
    return `/potvrda/${clean.slice("/s/sr/potvrda/".length)}`;
  }
  if (clean.startsWith("/s/sr/admin/klijent/")) {
    return `/admin/klijent/${clean.slice("/s/sr/admin/klijent/".length)}/`;
  }
  if (clean.startsWith("/s/en/admin/klijent/")) {
    return `/en/admin/client/${clean.slice("/s/en/admin/klijent/".length)}/`;
  }
  return internalToPublicMap.get(clean) ?? null;
}

export function withSlash(path: string) {
  if (path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function linePath(locale: Locale, lineId: string, sectionId?: string) {
  const line = lines.find((item) => item.id === lineId);
  if (!line) return locale === "en" ? "/en/" : "/";
  const sr = line.id === "difuzor" ? "dezinfekcioni-difuzor" : line.id;
  const en = line.id === "difuzor" ? "disinfection-diffuser" : line.id;
  const section = sectionId
    ? line.sections.find((item) => item.id === sectionId)
    : undefined;
  if (locale === "en") {
    return withSlash(section ? `/en/${en}/${section.en}` : `/en/${en}`);
  }
  return withSlash(section ? `/${sr}/${section.sr}` : `/${sr}`);
}

export function itemPath(locale: Locale, sku: string) {
  const item = shopItems.find((entry) => entry.sku === sku);
  if (!item) return shopPath(locale);
  if (locale === "en") {
    return withSlash(`/en/shop/${item.enCategory}/${item.slug}`);
  }
  return withSlash(`/prodavnica/${item.category}/${item.slug}`);
}

export function shopPath(locale: Locale, category?: string) {
  const base = locale === "en" ? "/en/shop/" : "/prodavnica/";
  if (!category) return base;
  return `${base}?kategorija=${encodeURIComponent(category)}`;
}

export function newsPath(locale: Locale, slug?: string) {
  if (!slug) return locale === "en" ? "/en/news/" : "/vesti/";
  return locale === "en" ? `/en/news/${slug}/` : `/vesti/${slug}/`;
}

export const pages = {
  home: { sr: "/", en: "/en/" },
  products: { sr: "/proizvodi/", en: "/en/products/" },
  docs: { sr: "/dokumentacija/", en: "/en/documents/" },
  references: { sr: "/reference/", en: "/en/references/" },
  recommendations: {
    sr: "/preporuke-dezinfekciono_sredstvo/",
    en: "/en/recommendations/",
  },
  about: { sr: "/o-nama/", en: "/en/about/" },
  contact: { sr: "/kontakt/", en: "/en/contact/" },
  careers: { sr: "/posao/", en: "/en/careers/" },
  news: { sr: "/vesti/", en: "/en/news/" },
  shop: { sr: "/prodavnica/", en: "/en/shop/" },
  cart: { sr: "/korpa/", en: "/en/quote/" },
  checkout: { sr: "/placanje/", en: "/en/quote/" },
  quote: { sr: "/ponuda/", en: "/en/quote/" },
  companies: { sr: "/za-firme/", en: "/en/for-companies/" },
  adminLogin: { sr: "/admin/login/", en: "/en/admin/login/" },
  delivery: { sr: "/transport-i-dostava/", en: "/en/delivery/" },
  terms: { sr: "/uslovi-koriscenja/", en: "/en/terms/" },
  privacy: { sr: "/privatnost/", en: "/en/privacy/" },
  account: { sr: "/moj-nalog/", en: "/en/account/" },
  login: { sr: "/prijava/", en: "/en/sign-in/" },
  portal: { sr: "/portal/", en: "/en/portal/" },
  admin: { sr: "/admin/", en: "/en/admin/" },
} as const;

export type PageKey = keyof typeof pages;

export function pagePath(locale: Locale, key: PageKey) {
  return pages[key][locale];
}

export function otherLocalePath(locale: Locale, pathname: string) {
  const clean =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname || "/";
  const current = locale === "en" ? "en" : "sr";
  const next = current === "sr" ? "en" : "sr";
  const hit = pairs.find((pair) => pair.source === clean);
  if (!hit) return pages.home[next];
  const sibling = pairs.find(
    (pair) =>
      pair.destination === hit.destination.replace(`/s/${current}`, `/s/${next}`),
  );
  return sibling ? withSlash(sibling.source) : pages.home[next];
}

export function docHref(locale: Locale, href: string) {
  if (href === "/aquaenzym/aquaenzym-sertifikati/") {
    return linePath(locale, "aquaenzym", "sertifikati");
  }
  const bactiEn = documents.find((doc) => doc.id === "bacti-en");
  const bactiSr = documents.find((doc) => doc.id === "bacti-uputstvo");
  if (locale === "en" && href === bactiSr?.href && bactiEn) return bactiEn.href;
  return href;
}

export const legacyRedirects: { source: string; destination: string }[] = [
  { source: "/en/home", destination: "/en/" },
  { source: "/en/dezanol-3", destination: "/en/dezanol/" },
  { source: "/en/dezanol-3/dezanol-usage", destination: "/en/dezanol/usage/" },
  {
    source: "/en/dezanol-3/dezanol-disinfection-procedure",
    destination: "/en/dezanol/procedure/",
  },
  {
    source: "/en/dezanol-3/dezanol-certificates",
    destination: "/en/dezanol/certificates/",
  },
  { source: "/en/anticalc-2", destination: "/en/anticalc/" },
  {
    source: "/en/anticalc-2/anticalc-how-it-works",
    destination: "/en/anticalc/how-it-works/",
  },
  { source: "/en/anticalc-2/anticalc-usage", destination: "/en/anticalc/usage/" },
  {
    source: "/en/anticalc-2/anticalc-installation",
    destination: "/en/anticalc/installation/",
  },
  {
    source: "/en/anticalc-2/anticalc-certificates",
    destination: "/en/anticalc/certificates/",
  },
  { source: "/en/aquaenzym-2", destination: "/en/aquaenzym/" },
  {
    source: "/en/aquaenzym-2/aquaenzym-the-working-principle",
    destination: "/en/aquaenzym/principle/",
  },
  {
    source: "/en/aquaenzym-2/aquaenzym-usage",
    destination: "/en/aquaenzym/usage/",
  },
  {
    source: "/en/aquaenzym-2/aquaenzym-safety-measures",
    destination: "/en/aquaenzym/safety/",
  },
  {
    source: "/en/aquaenzym-2/aquaenzym-certificates",
    destination: "/en/aquaenzym/certificates/",
  },
  { source: "/en/bacti-2", destination: "/en/bacti/" },
  { source: "/en/shop-2", destination: "/en/shop/" },
  { source: "/en/about-us", destination: "/en/about/" },
  { source: "/en/recommendations", destination: "/en/recommendations/" },
  { source: "/en/cart", destination: "/en/quote/" },
  { source: "/en/checkout", destination: "/en/quote/" },
  { source: "/en/my-account", destination: "/en/account/" },
  { source: "/en/terms-and-conditions", destination: "/en/terms/" },
  { source: "/en/transport-and-delivery", destination: "/en/delivery/" },
  { source: "/aquaenzym-2", destination: "/aquaenzym/" },
  {
    source: "/bacti-je-novi-clan-porodice",
    destination: "/vesti/bacti-je-novi-clan-porodice/",
  },
  {
    source:
      "/dezanol-plus-bezbedna-i-efikasna-dezinfekcija-za-sve-vrste-zivotinja-i-njihove-prostore",
    destination: "/vesti/dezanol-veterina/",
  },
  {
    source: "/en/bacti-is-a-new-member-of-the-family",
    destination: "/en/news/bacti-je-novi-clan-porodice/",
  },
  {
    source:
      "/en/dezanol-plus-safe-and-effective-disinfection-for-all-animal-species-and-their-environments",
    destination: "/en/news/dezanol-veterina/",
  },
  {
    source: "/en/electrolyzed-water-cures-even-anthrax",
    destination: "/en/news/",
  },
  {
    source: "/aktivna-voda-leci-cak-i-antraks",
    destination: "/vesti/",
  },
];

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3471").replace(
    /\/$/,
    "",
  );
}

export function absolute(path: string) {
  return `${siteUrl()}${withSlash(path)}`;
}
