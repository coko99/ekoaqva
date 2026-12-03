"use client";

import Link from "next/link";
import { Menu, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCart } from "@/components/cart-provider";
import { SiteSearch } from "@/components/site-search";
import { company } from "@/lib/catalog";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

type NavItem = { href: string; label: string };
type Viewer = { name: string; role: "admin" | "b2b" };

export function SiteHeader({
  locale,
  items,
  shopHref,
  cartHref,
  langHref,
  langLabel,
  pathname,
  viewer,
  portalHref,
  loginHref,
  labels,
}: {
  locale: Locale;
  items: NavItem[];
  shopHref: string;
  cartHref: string | null;
  langHref: string;
  langLabel: string;
  pathname: string;
  viewer: Viewer | null;
  portalHref: string;
  loginHref: string;
  labels: {
    shop: string;
    cart: string;
    menu: string;
    close: string;
    portal: string;
    login: string;
  };
}) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const businessHref = viewer?.role === "b2b" ? portalHref : loginHref;
  const businessLabel = viewer?.role === "b2b" ? labels.portal : labels.login;

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-[#07131f]/55 backdrop-blur-2xl">
      <div className="hidden border-b border-white/10 text-sm text-water md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
          <p>
            {company.street}, {company.city}
          </p>
          <p>
            <a className="hover:underline" href={`mailto:${company.email}`}>
              {company.email}
            </a>
            <span className="px-2 text-water">·</span>
            <a className="hover:underline" href={`tel:${company.phones[0].tel}`}>
              {company.phones[0].display}
            </a>
          </p>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href={locale === "en" ? "/en/" : "/"} className="shrink-0 rounded-xl bg-white px-2 py-1 shadow-[0_0_24px_rgba(138,223,255,0.25)]">
          <img
            src="/media/EA-logo.png"
            alt="Eko Aqua System"
            className="h-10 w-auto"
          />
        </Link>
        <nav className="ml-3 hidden items-center gap-1 lg:flex" aria-label="Glavni">
          {items.map((item) => {
            const active = item.href === "/" || item.href === "/en/" ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-medium transition",
                  active ? "bg-white/14 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]" : "text-ink/85 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <span className="ml-5 flex items-center gap-5">
            <Link href={businessHref} className="neon-b2b rounded-full px-3 py-2 text-sm font-medium">
              {businessLabel}
            </Link>
            <Link href={shopHref} className="neon-shop rounded-full px-3 py-2 text-sm font-medium">
              {labels.shop}
            </Link>
          </span>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <SiteSearch locale={locale} />
          <Link
            href={langHref}
            hrefLang={locale === "sr" ? "en" : "sr"}
            className="rounded-md px-2 py-2 text-sm font-semibold text-water"
          >
            {langLabel}
          </Link>
          {cartHref ? (
            <Link
              href={cartHref}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-ink"
              aria-label={labels.cart}
            >
              <ShoppingBag className="size-4" />
              {count > 0 ? (
                <span className="absolute -top-1 -right-1 inline-flex min-w-5 justify-center rounded-full bg-leaf px-1 text-[11px] font-semibold text-white">
                  {count}
                </span>
              ) : null}
            </Link>
          ) : null}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  className="lg:hidden"
                  aria-label={labels.menu}
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="flex h-full w-[min(100%,22rem)] flex-col border-white/15 bg-[#0b1c2b]/95 text-ink">
              <SheetHeader className="pb-1">
                <SheetTitle>{labels.menu}</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col px-3" aria-label={labels.menu}>
                {items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center rounded-xl px-3 text-base font-medium"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="mt-6 flex flex-col gap-5">
                  <Link
                    href={businessHref}
                    onClick={() => setOpen(false)}
                    className="neon-b2b flex min-h-11 items-center rounded-full px-3 text-base font-medium"
                  >
                    {businessLabel}
                  </Link>
                  <Link
                    href={shopHref}
                    onClick={() => setOpen(false)}
                    className="neon-shop flex min-h-11 items-center rounded-full px-3 text-base font-medium"
                  >
                    {labels.shop}
                  </Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({
  locale,
  columns,
}: {
  locale: Locale;
  columns: { title: string; links: NavItem[] }[];
}) {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#07131f]/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <span className="inline-block rounded-xl bg-white px-2 py-1">
            <img src="/media/EA-logo.png" alt="" className="h-10 w-auto" />
          </span>
          <p className="mt-4 text-sm leading-6 text-ink/80">
            {locale === "en"
              ? "Research and production of disinfection and wastewater products since 2010, with AQUASYSTEM s.r.o., Bratislava."
              : "Istraživanje i proizvodnja sredstava za dezinfekciju i prečišćavanje otpadnih voda, od 2010, sa AQUASYSTEM s.r.o. iz Bratislave."}
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold text-ink">{column.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link className="text-ink/80 hover:text-water" href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-ink/70">
          © {new Date().getFullYear()} {company.legalName} · {company.street},{" "}
          {company.city}
        </p>
      </div>
    </footer>
  );
}
