"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { track } from "@/components/track";
import { shopItems } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { formatMoney, itemPath, pagePath, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";
import { cn } from "cn";

export function ProductStrip({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const cart = useCart();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  const sets = reduceMotion ? [shopItems] : [shopItems, shopItems];
  const label = locale === "sr" ? "Svi proizvodi" : "All products";

  return (
    <section className="bg-white py-6" aria-label={label}>
      <div className="product-rail">
        <div className="product-rail-track">
          {sets.map((set, setIndex) => (
            <ul key={setIndex} className="flex gap-4 pr-4" aria-hidden={setIndex > 0 || undefined} {...(setIndex > 0 ? { inert: true } : {})}>
              {set.map((item) => {
                const href =
                  locale === "sr"
                    ? itemPath("sr", item.sku)
                    : `${pagePath("en", "quote")}?proizvod=${encodeURIComponent(t(item.name, "en"))}`;
                const canBuy = locale === "sr" && item.buyable && item.price;
                return (
                  <li key={`${setIndex}-${item.sku}`} className="w-56 shrink-0 sm:w-64">
                    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-deep/10 bg-white shadow-sm">
                      <Link href={href} className="block bg-white">
                        <img
                          src={item.image}
                          alt={setIndex === 0 ? t(item.name, locale) : ""}
                          width={600}
                          height={600}
                          loading="lazy"
                          decoding="async"
                          className="aspect-square w-full object-contain p-3"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col px-3 pb-3">
                        <h2 className="line-clamp-2 text-sm font-semibold">
                          <Link href={href}>{t(item.name, locale)}</Link>
                        </h2>
                        <p className="mt-2 text-sm font-semibold text-water">
                          {locale === "sr" && item.price ? formatMoney(item.price) : copy.onRequest}
                        </p>
                        {canBuy ? (
                          <button
                            type="button"
                            className={cn(buttonVariants(), "mt-3 h-10")}
                            onClick={() => {
                              cart.add(item.sku, 1);
                              track("add_to_cart", {
                                item_id: item.sku,
                                value: item.price ?? 0,
                                quantity: 1,
                              });
                            }}
                          >
                            {locale === "sr" ? "Stavi u korpu" : copy.add}
                          </button>
                        ) : (
                          <Link
                            href={href}
                            className={cn(buttonVariants({ variant: "outline" }), "mt-3 h-10")}
                          >
                            {locale === "en" ? copy.requestQuote : copy.viewItem}
                          </Link>
                        )}
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
