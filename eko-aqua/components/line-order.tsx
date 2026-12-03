"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { track } from "@/components/track";
import { ui } from "@/lib/i18n";
import { formatMoney, pagePath } from "@/lib/paths";
import { cn } from "cn";
import type { Locale } from "@/lib/types";

export type OrderPack = {
  sku: string;
  name: string;
  price: number | null;
  buyable: boolean;
};

export function LineOrder({
  locale,
  lineName,
  packs,
}: {
  locale: Locale;
  lineName: string;
  packs: OrderPack[];
}) {
  const copy = ui(locale);
  const cart = useCart();
  const quoteHref = `${pagePath(locale, "quote")}?proizvod=${encodeURIComponent(lineName)}`;
  const buyable = locale === "sr" ? packs.filter((pack) => pack.buyable && pack.price) : [];

  function order(pack: OrderPack) {
    cart.add(pack.sku, 1);
    track("add_to_cart", { item_id: pack.sku, value: pack.price ?? 0, quantity: 1 });
  }

  return (
    <div id="poruci" className="mt-6 scroll-mt-28 space-y-3">
      {packs.length > 1 ? (
        <div id="pakovanja">
          <ul className="space-y-3 sm:hidden">
            {packs.map((pack) => {
              const canOrder = locale === "sr" && pack.buyable && pack.price;
              return (
                <li key={pack.sku} className="rounded-2xl border border-white/15 px-3 py-3">
                  <p className="text-sm font-medium">{pack.name}</p>
                  <p className="mt-1 text-sm font-semibold text-water">{canOrder ? formatMoney(pack.price ?? 0) : copy.onRequest}</p>
                  <p className="text-xs text-ink/70">{canOrder ? copy.inShop : copy.onEnquiry}</p>
                  {canOrder ? (
                    <button type="button" className={cn(buttonVariants(), "mt-3 h-11 w-full")} onClick={() => order(pack)}>
                      {copy.orderNow}
                    </button>
                  ) : (
                    <Link href={quoteHref} className={cn(buttonVariants({ variant: "outline" }), "mt-3 h-11 w-full")}>
                      {copy.askQuote}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="hidden overflow-x-auto rounded-2xl border border-white/15 sm:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5">
              <tr>
                <th className="px-3 py-2 font-medium">{copy.packs}</th>
                <th className="px-3 py-2 font-medium">{copy.fromPrice}</th>
                <th className="px-3 py-2 font-medium">{copy.availability}</th>
                <th className="px-3 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {packs.map((pack) => {
                const canOrder = locale === "sr" && pack.buyable && pack.price;
                return (
                  <tr key={pack.sku} className="border-t border-white/10">
                    <th className="px-3 py-3 font-medium">{pack.name}</th>
                    <td className="px-3 py-3 text-water">{canOrder ? formatMoney(pack.price ?? 0) : copy.onRequest}</td>
                    <td className="px-3 py-3">{canOrder ? copy.inShop : copy.onEnquiry}</td>
                    <td className="px-3 py-3 text-right">
                      {canOrder ? (
                        <button type="button" className={cn(buttonVariants(), "h-10 px-3")} onClick={() => order(pack)}>
                          {copy.orderNow}
                        </button>
                      ) : (
                        <Link href={quoteHref} className="font-semibold text-water">
                          {copy.askQuote}
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      ) : (
        buyable.map((pack) => (
          <div key={pack.sku} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 px-3 py-3">
            <div>
              <p className="text-sm font-medium">{pack.name}</p>
              <p className="text-sm font-semibold text-water">{formatMoney(pack.price ?? 0)}</p>
            </div>
            <button type="button" className={cn(buttonVariants(), "h-11 px-4")} onClick={() => order(pack)}>
              {copy.orderNow}
            </button>
          </div>
        ))
      )}
      <Link
        href={quoteHref}
        className={cn(buttonVariants({ variant: buyable.length ? "outline" : "default", size: "lg" }), "h-12 w-full px-5")}
      >
        {copy.orderCompany}
      </Link>
      <div className="glass-strong fixed inset-x-0 bottom-0 z-30 border-t p-3 lg:hidden">
        {buyable.length === 1 ? (
          <button type="button" className={cn(buttonVariants(), "h-12 w-full")} onClick={() => order(buyable[0])}>
            {copy.add}
          </button>
        ) : buyable.length > 1 ? (
          <a href="#pakovanja" className={cn(buttonVariants(), "h-12 w-full")}>
            {copy.add}
          </a>
        ) : (
          <Link href={quoteHref} className={cn(buttonVariants(), "h-12 w-full")}>
            {copy.askQuote}
          </Link>
        )}
      </div>
    </div>
  );
}
