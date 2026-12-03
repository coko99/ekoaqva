import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { CartProvider } from "@/components/cart-provider";
import { CartToast } from "@/components/cart-toast";
import { DropLoader } from "@/components/drop-loader";
import { HelpProvider } from "@/components/help-widget";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { currentUser } from "@/lib/auth";
import { ui } from "@/lib/i18n";
import { isLocale, otherLocalePath, pagePath } from "@/lib/paths";
import type { Locale } from "@/lib/types";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const copy = ui(locale);
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || pagePath(locale, "home");
  const user = await currentUser();
  const items = [
    { href: pagePath(locale, "home"), label: copy.nav.home },
    { href: pagePath(locale, "products"), label: copy.nav.products },
    { href: pagePath(locale, "companies"), label: copy.nav.companies },
    { href: pagePath(locale, "about"), label: copy.nav.about },
    { href: pagePath(locale, "contact"), label: copy.nav.contact },
  ];

  return (
    <CartProvider>
      <HelpProvider locale={locale}>
      <a
        href="#sadrzaj"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-[#07131f]"
      >
        {copy.skip}
      </a>
      <div className="flex min-h-full flex-col">
        <SiteHeader
          locale={locale}
          items={items}
          pathname={pathname}
          shopHref={pagePath(locale, "shop")}
          cartHref={locale === "sr" ? pagePath(locale, "cart") : null}
          langHref={otherLocalePath(locale, pathname)}
          langLabel={locale === "sr" ? "EN" : "SR"}
          viewer={user?.role === "b2b" ? { name: user.name, role: user.role } : null}
          portalHref={pagePath(locale, "portal")}
          loginHref={pagePath(locale, "login")}
          labels={{
            shop: copy.shop,
            cart: copy.cart,
            menu: copy.menu,
            close: copy.close,
            portal: copy.portal,
            login: copy.b2bLogin,
          }}
        />
        <main id="sadrzaj" className="flex-1">
          {children}
        </main>
        <SiteFooter
          locale={locale}
          columns={[
            {
              title: copy.footerShop,
              links: [
                { href: pagePath(locale, "shop"), label: copy.shop },
                ...(locale === "sr"
                  ? [{ href: pagePath(locale, "cart"), label: copy.cart }]
                  : []),
                { href: pagePath(locale, "companies"), label: copy.nav.companies },
                { href: pagePath(locale, "quote"), label: copy.quote },
                { href: pagePath(locale, "delivery"), label: copy.delivery },
                { href: pagePath(locale, "account"), label: copy.account },
                { href: pagePath(locale, "login"), label: copy.b2bLogin },
              ],
            },
            {
              title: copy.footerCompany,
              links: [
                { href: pagePath(locale, "about"), label: copy.nav.about },
                { href: pagePath(locale, "docs"), label: copy.nav.docs },
                { href: pagePath(locale, "references"), label: copy.nav.references },
                { href: pagePath(locale, "recommendations"), label: copy.recommendations },
                { href: pagePath(locale, "news"), label: copy.news },
                { href: pagePath(locale, "careers"), label: copy.careers },
                { href: pagePath(locale, "contact"), label: copy.nav.contact },
              ],
            },
            {
              title: copy.terms,
              links: [
                { href: pagePath(locale, "terms"), label: copy.terms },
                { href: pagePath(locale, "privacy"), label: copy.privacy },
                { href: pagePath(locale, "delivery"), label: copy.delivery },
              ],
            },
          ]}
        />
        <CartToast locale={locale} />
        <DropLoader />
      </div>
      </HelpProvider>
    </CartProvider>
  );
}
