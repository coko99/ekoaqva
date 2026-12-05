"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { DocLinks } from "@/components/doc-links";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/components/cart-provider";
import { track } from "@/components/track";
import { lineById, shopCategories, shopItems } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { formatMoney, itemPath, linePath, pagePath, t } from "@/lib/paths";
import { sceneForItem } from "@/lib/use-photos";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

export function ShopScreen({
  locale,
  initialQuery,
  initialCategory,
}: {
  locale: Locale;
  initialQuery: string;
  initialCategory: string;
}) {
  const copy = ui(locale);
  const cart = useCart();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const deferredQuery = useDeferredValue(query);
  const deferredCategory = useDeferredValue(category);
  const filtering = deferredQuery !== query || deferredCategory !== category;

  const items = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return shopItems.filter((item) => {
      const cat = locale === "en" ? item.enCategory : item.category;
      if (deferredCategory && cat !== deferredCategory && item.lineId !== deferredCategory) return false;
      if (!q) return true;
      return (
        t(item.name, locale).toLowerCase().includes(q) ||
        item.sku.includes(q) ||
        (lineById(item.lineId)?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [deferredCategory, deferredQuery, locale]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-4xl font-semibold">{copy.shop}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/75">{copy.priceNote}</p>
      {locale === "en" ? (
        <p className="mt-2 max-w-2xl text-sm text-water">{copy.enShopNote}</p>
      ) : null}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1 text-sm font-medium">
          {copy.searchShop}
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mt-1 h-11"
          />
        </label>
        <label className="sm:w-64 text-sm font-medium">
          {copy.category}
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-input px-3 text-sm"
          >
            <option value="">{copy.allProducts}</option>
            {shopCategories.map((cat) => (
              <option key={cat.lineId} value={locale === "en" ? cat.enId : cat.id}>
                {lineById(cat.lineId)?.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {filtering ? (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3" aria-hidden>
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index} className="overflow-hidden glass rounded-3xl">
              <div className="aspect-square w-full bg-white/10" />
              <div className="space-y-2 p-3 sm:p-4">
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-full rounded bg-white/10" />
                <div className="h-3 w-2/3 rounded bg-white/10" />
                <div className="h-10 w-full rounded-lg bg-white/10" />
              </div>
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <p className="mt-8 text-ink/70">{copy.noItems}</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {items.map((item) => {
            const href =
              locale === "sr"
                ? itemPath("sr", item.sku)
                : `${pagePath("en", "quote")}?proizvod=${encodeURIComponent(t(item.name, "en"))}`;
            return (
              <li key={item.sku} className="flex flex-col overflow-hidden glass rounded-3xl">
                <Link href={href} className="block bg-foam">
                  <img src={item.image} alt={t(item.name, locale)} className="aspect-square w-full object-contain" />
                </Link>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <h2 className="text-sm font-semibold sm:text-base">
                    <Link href={href}>{t(item.name, locale)}</Link>
                  </h2>
                  <p className="mt-1 flex-1 text-xs leading-5 text-ink/70 sm:text-sm">{t(item.summary, locale)}</p>
                  <p className="mt-3 text-sm font-semibold text-water sm:text-base">
                    {locale === "sr" && item.price ? formatMoney(item.price) : copy.onRequest}
                  </p>
                  {locale === "sr" && item.buyable && item.price ? (
                    <button
                      type="button"
                      className={cn(buttonVariants(), "mt-3 h-10 px-2 text-xs sm:h-11 sm:text-sm")}
                      onClick={() => {
                        cart.add(item.sku, 1);
                        track("add_to_cart", {
                          item_id: item.sku,
                          value: item.price ?? 0,
                          quantity: 1,
                        });
                      }}
                    >
                      {copy.add}
                    </button>
                  ) : (
                    <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "mt-3 h-10 px-2 text-xs sm:h-11 sm:text-sm")}>
                      {locale === "en" ? copy.requestQuote : copy.viewItem}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function ArticleScreen({
  locale,
  sku,
}: {
  locale: Locale;
  sku: string;
}) {
  const item = shopItems.find((entry) => entry.sku === sku);
  if (!item) return null;
  return <ArticleBody locale={locale} sku={item.sku} />;
}

function ArticleBody({ locale, sku }: { locale: Locale; sku: string }) {
  const item = shopItems.find((entry) => entry.sku === sku)!;
  const copy = ui(locale);
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const line = lineById(item.lineId);
  const scene = sceneForItem(item.sku);
  const quote = `${pagePath(locale, "quote")}?proizvod=${encodeURIComponent(t(item.name, locale))}`;
  useEffect(() => {
    track("view_item", { item_id: item.sku, value: item.price ?? 0 });
  }, [item.sku, item.price]);

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 pb-28 lg:pb-10">
      <nav className="text-sm text-ink/60">
        <Link href={pagePath(locale, "shop")}>{copy.shop}</Link>
        <span> / </span>
        <span>{t(item.name, locale)}</span>
      </nav>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="order-2 space-y-3 lg:order-1">
          {scene ? (
            <img src={scene.src} alt={t(scene.alt, locale)} className="aspect-video w-full rounded-3xl object-cover" />
          ) : null}
          {item.gallery.map((image, index) => (
            <img
              key={`${image.src}-${index}`}
              src={image.src}
              alt={t(image.alt, locale)}
              className="aspect-square w-full rounded-3xl bg-foam object-contain"
            />
          ))}
        </div>
        <div className="order-1 lg:order-2">
          <p className="text-sm font-semibold text-water">{line?.name}</p>
          <h1 className="mt-2 text-4xl font-semibold">{t(item.name, locale)}</h1>
          <p className="mt-4 leading-7 text-ink/80">{t(item.summary, locale)}</p>
          {line ? <p className="mt-4 text-sm leading-6">{t(line.lead, locale)}</p> : null}
          <p className="mt-6 text-2xl font-semibold text-water">
            {locale === "sr" && item.price ? formatMoney(item.price) : copy.onRequest}
          </p>
          <p className="mt-1 text-xs text-ink/60">{copy.snapshot}</p>
          {locale === "sr" && item.buyable ? (
            <div className="mt-6 flex items-center gap-3">
              <label className="text-sm font-medium">
                {copy.qty}
                <Input
                  type="number"
                  min={1}
                  max={99}
                  value={qty}
                  onChange={(event) => setQty(Math.max(1, Math.min(99, Number(event.target.value) || 1)))}
                  className="mt-1 h-11 w-24"
                />
              </label>
              <button
                type="button"
                className={cn(buttonVariants(), "mt-6 h-11 px-5")}
                onClick={() => {
                  cart.add(item.sku, qty);
                  track("add_to_cart", {
                    item_id: item.sku,
                    value: (item.price ?? 0) * qty,
                    quantity: qty,
                  });
                }}
              >
                {copy.orderNow}
              </button>
            </div>
          ) : null}
          <Link href={quote} className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-11")}>
            {copy.orderCompany}
          </Link>
          {line ? <DocLinks locale={locale} lineId={line.id} /> : null}
          {line ? (
            <p className="mt-6 text-sm">
              <Link className="font-semibold text-water" href={linePath(locale, line.id)}>
                {line.name}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
      {locale === "sr" && item.buyable ? (
        <div className="glass-strong fixed inset-x-0 bottom-0 z-30 border-t p-3 lg:hidden">
          <button
            type="button"
            className={cn(buttonVariants(), "h-12 w-full")}
            onClick={() => {
              cart.add(item.sku, qty);
              track("add_to_cart", { item_id: item.sku, value: item.price ?? 0, quantity: qty });
            }}
          >
            {copy.add}
          </button>
        </div>
      ) : (
        <div className="glass-strong fixed inset-x-0 bottom-0 z-30 border-t p-3 lg:hidden">
          <Link href={quote} className={cn(buttonVariants(), "h-12 w-full")}>
            {copy.askQuote}
          </Link>
        </div>
      )}
    </article>
  );
}
