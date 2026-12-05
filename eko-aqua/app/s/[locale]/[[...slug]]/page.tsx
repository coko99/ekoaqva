import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeScreen } from "@/components/home-screen";
import { LineScreen, ProductsScreen } from "@/components/line-screen";
import { ArticleScreen, ShopScreen } from "@/components/shop-screen";
import { CartScreen, CheckoutForm } from "@/components/forms";
import { AdminGate, LoginScreen } from "@/components/portal-screen";
import { InviteScreen } from "@/components/invite-screen";
import { CustomerPortal, SalesPortal } from "@/components/trade-screen";
import {
  AboutScreen,
  CompaniesScreen,
  AccountScreen,
  CareersScreen,
  ContactScreen,
  DeliveryScreen,
  DocsScreen,
  NewsArticle,
  NewsScreen,
  PageIntro,
  PrivacyScreen,
  QuoteScreen,
  RecommendationsScreen,
  ReferencesScreen,
  TermsScreen,
} from "@/components/info-screens";
import { company, itemBySku, lineById, newsBySlug } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import {
  absolute,
  isLocale,
  itemPath,
  linePath,
  newsPath,
  pagePath,
  siteUrl,
} from "@/lib/paths";
import { findOrder } from "@/lib/store";
import { formatMoney } from "@/lib/paths";
import type { Locale } from "@/lib/types";

type Params = { locale: string; slug?: string[] };
type Search = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function meta(locale: Locale, title: string, description: string, path: string, alternate: string): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: absolute(path),
      languages: {
        sr: locale === "sr" ? absolute(path) : absolute(alternate),
        en: locale === "en" ? absolute(path) : absolute(alternate),
        "x-default": absolute(locale === "sr" ? path : alternate),
      },
    },
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale: raw, slug = [] } = await params;
  if (!isLocale(raw)) return {};
  const locale = raw;
  const key = slug.join("/");
  const copy = ui(locale);
  if (!key) {
    return meta(locale, copy.heroTitle, copy.heroText, pagePath(locale, "home"), pagePath(locale === "sr" ? "en" : "sr", "home"));
  }
  if (key.startsWith("linija/")) {
    const line = lineById(slug[1] ?? "");
    if (!line) return {};
    const section = line.sections.find((item) => item.id === slug[2]);
    const title = section ? `${line.name} — ${section.title[locale]}` : line.name;
    const path = linePath(locale, line.id, section?.id);
    const alt = linePath(locale === "sr" ? "en" : "sr", line.id, section?.id);
    return meta(locale, title, line.summary[locale], path, alt);
  }
  if (key.startsWith("artikal/")) {
    const item = itemBySku(slug[1] ?? "");
    if (!item) return {};
    return meta(
      locale,
      item.name[locale],
      item.summary[locale],
      itemPath(locale, item.sku),
      itemPath(locale === "sr" ? "en" : "sr", item.sku),
    );
  }
  if (key.startsWith("vesti/") && slug[1]) {
    const item = newsBySlug(slug[1]);
    if (!item) return {};
    return meta(locale, item.title[locale], item.body[0][locale], newsPath(locale, item.slug), newsPath(locale === "sr" ? "en" : "sr", item.slug));
  }
  if (key === "admin/login") {
    return { title: locale === "en" ? "Administration" : "Administracija", robots: { index: false, follow: false } };
  }
  const pages: Record<string, { title: string; text: string; key: Parameters<typeof pagePath>[1] }> = {
    proizvodi: { title: copy.nav.products, text: copy.heroText, key: "products" },
    dokumentacija: { title: copy.docsTitle, text: copy.docsText, key: "docs" },
    reference: { title: copy.refsTitle, text: copy.refsText, key: "references" },
    preporuke: { title: copy.recommendations, text: copy.refsText, key: "recommendations" },
    "o-nama": { title: copy.nav.about, text: copy.footerAbout, key: "about" },
    kontakt: { title: copy.nav.contact, text: company.email, key: "contact" },
    posao: { title: copy.careers, text: copy.footerAbout, key: "careers" },
    vesti: { title: copy.news, text: copy.heroText, key: "news" },
    prodavnica: { title: copy.shop, text: copy.priceNote, key: "shop" },
    korpa: { title: copy.cart, text: copy.vat, key: "cart" },
    placanje: { title: copy.checkout, text: copy.vat, key: "checkout" },
    ponuda: { title: copy.quoteTitle, text: copy.quoteText, key: "quote" },
    "za-firme": { title: copy.nav.companies, text: copy.businessText, key: "companies" },
    dostava: { title: copy.delivery, text: copy.vat, key: "delivery" },
    uslovi: { title: copy.terms, text: copy.vat, key: "terms" },
    privatnost: { title: copy.privacy, text: copy.quoteText, key: "privacy" },
    nalog: { title: copy.accountTitle, text: copy.accountText, key: "account" },
    prijava: { title: copy.signInTitle, text: copy.signInText, key: "login" },
    portal: { title: copy.portalTitle, text: copy.portalText, key: "portal" },
    admin: { title: copy.adminTitle, text: copy.signInText, key: "admin" },
  };
  const page = pages[key];
  if (!page) return {};
  const other = locale === "sr" ? "en" : "sr";
  const result = meta(locale, page.title, page.text, pagePath(locale, page.key), pagePath(other, page.key));
  if (key === "korpa" || key === "placanje" || key === "prijava" || key === "nalog" || key.startsWith("portal") || key.startsWith("admin") || key.startsWith("potvrda") || key === "poziv") {
    return { ...result, robots: { index: false, follow: false } };
  }
  return result;
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}) {
  const { locale: raw, slug = [] } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const key = slug.join("/");
  const sp = await searchParams;
  const copy = ui(locale);

  if (!key) {
    const origin = siteUrl();
    const data = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": `${origin}/#org`,
          name: company.legalName,
          url: origin,
          email: company.email,
          telephone: company.phones.map((phone) => phone.tel),
          logo: `${origin}/media/EA-logo.png`,
          address: {
            "@type": "PostalAddress",
            streetAddress: company.street,
            addressLocality: company.city,
            addressCountry: "RS",
          },
        },
        {
          "@type": "LocalBusiness",
          "@id": `${origin}/#local`,
          name: company.shortName,
          url: origin,
          email: company.email,
          telephone: company.phones[0].tel,
          image: `${origin}/media/upotreba/dezanol-plus-500ml.webp`,
          parentOrganization: { "@id": `${origin}/#org` },
          address: {
            "@type": "PostalAddress",
            streetAddress: company.street,
            addressLocality: company.city,
            addressCountry: "RS",
          },
        },
        {
          "@type": "WebSite",
          name: company.shortName,
          url: origin,
          inLanguage: ["sr", "en"],
          publisher: { "@id": `${origin}/#org` },
        },
      ],
    };
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
        <HomeScreen locale={locale} />
      </>
    );
  }

  if (key === "proizvodi") return <ProductsScreen locale={locale} />;
  if (key === "dokumentacija") {
    return <DocsScreen locale={locale} query={one(sp.q)} product={one(sp.proizvod)} />;
  }
  if (key === "reference") return <ReferencesScreen locale={locale} />;
  if (key === "preporuke") return <RecommendationsScreen locale={locale} />;
  if (key === "o-nama") return <AboutScreen locale={locale} />;
  if (key === "kontakt") return <ContactScreen locale={locale} />;
  if (key === "posao") return <CareersScreen locale={locale} />;
  if (key === "vesti") return <NewsScreen locale={locale} />;
  if (key.startsWith("vesti/")) {
    if (!newsBySlug(slug[1] ?? "")) notFound();
    return <NewsArticle locale={locale} slug={slug[1]} />;
  }
  if (key === "prodavnica") {
    return (
      <ShopScreen
        locale={locale}
        initialQuery={one(sp.q)}
        initialCategory={one(sp.kategorija)}
      />
    );
  }
  if (key.startsWith("artikal/")) {
    const item = itemBySku(slug[1] ?? "");
    if (!item) notFound();
    const offer = item.buyable && item.price && locale === "sr"
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: item.name.sr,
          image: `${siteUrl()}${item.image}`,
          offers: {
            "@type": "Offer",
            priceCurrency: "RSD",
            price: item.price,
            url: absolute(itemPath("sr", item.sku)),
          },
        }
      : null;
    return (
      <>
        {offer ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(offer) }} /> : null}
        <ArticleScreen locale={locale} sku={item.sku} />
      </>
    );
  }
  if (key.startsWith("linija/")) {
    const line = lineById(slug[1] ?? "");
    if (!line) notFound();
    if (slug[2] && !line.sections.some((section) => section.id === slug[2])) notFound();
    const crumbs = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: copy.breadcrumbHome, item: absolute(pagePath(locale, "home")) },
        { "@type": "ListItem", position: 2, name: copy.nav.products, item: absolute(pagePath(locale, "products")) },
        { "@type": "ListItem", position: 3, name: line.name, item: absolute(linePath(locale, line.id)) },
      ],
    };
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
        <LineScreen locale={locale} lineId={line.id} sectionId={slug[2]} />
      </>
    );
  }
  if (key === "korpa") {
    if (locale === "en") {
      return <QuoteScreen locale={locale} product="" />;
    }
    return <CartScreen locale={locale} />;
  }
  if (key === "placanje") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <PageIntro title={copy.checkout} text={copy.vat} />
        <div className="mt-6">
          <CheckoutForm locale={locale} />
        </div>
      </div>
    );
  }
  if (key.startsWith("potvrda/")) {
    const order = findOrder(slug[1] ?? "");
    if (!order || order.token !== one(sp.token)) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-12">
          <h1 className="text-3xl font-semibold">{copy.orderOk}</h1>
          <p className="mt-3">{locale === "en" ? "Open the link from the confirmation." : "Otvorite link iz potvrde."}</p>
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-semibold">{copy.orderOk}</h1>
        <p className="mt-3 text-sm leading-6">{copy.orderMail}</p>
        <p className="mt-4 font-semibold">{order.id}</p>
        <ul className="mt-3 space-y-1 text-sm">
          {order.items.map((item) => (
            <li key={item.sku}>
              {item.qty} × {item.name} — {formatMoney(item.price * item.qty)}
            </li>
          ))}
        </ul>
        <p className="mt-3 font-semibold">{formatMoney(order.goodsTotal)}</p>
      </div>
    );
  }
  if (key === "ponuda") return <QuoteScreen locale={locale} product={one(sp.proizvod)} />;
  if (key === "za-firme") return <CompaniesScreen locale={locale} product={one(sp.proizvod)} />;
  if (key === "dostava") return <DeliveryScreen locale={locale} />;
  if (key === "uslovi") return <TermsScreen locale={locale} />;
  if (key === "privatnost") return <PrivacyScreen locale={locale} />;
  if (key === "nalog") return <AccountScreen locale={locale} />;
  if (key === "prijava") return <LoginScreen locale={locale} />;
  if (key === "poziv") return <InviteScreen locale={locale} token={one(sp.token)} />;
  if (key === "portal" || key.startsWith("portal/")) {
    return <CustomerPortal locale={locale} section={slug[1] || "pocetna"} repeatId={one(sp.ponovi)} />;
  }
  if (key === "admin/login") return <AdminGate locale={locale} />;
  if (key.startsWith("admin/klijent/")) {
    return <SalesPortal locale={locale} section="klijent" companyId={slug[2] || ""} />;
  }
  if (key === "admin" || key.startsWith("admin/")) {
    return <SalesPortal locale={locale} section={slug[1] || "pregled"} filter={one(sp.filter)} focus={one(sp.id)} />;
  }

  notFound();
}
