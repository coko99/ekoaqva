"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/cart-provider";
import { itemBySku } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { pagePath, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";

export function CartToast({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const { notice, dismissNotice } = useCart();

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(dismissNotice, 5000);
    return () => window.clearTimeout(timer);
  }, [notice, dismissNotice]);

  if (!notice || locale !== "sr") return null;
  const item = itemBySku(notice.sku);
  const name = item ? t(item.name, locale) : notice.sku;

  return (
    <div
      role="status"
      className="cart-toast glass-strong fixed bottom-6 left-4 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-2xl p-4 max-lg:bottom-24"
    >
      <p className="text-sm font-semibold">{name}</p>
      <p className="mt-1 text-sm text-ink/80">{copy.added}</p>
      <Link href={pagePath(locale, "cart")} className="mt-3 inline-flex h-10 items-center rounded-lg bg-leaf px-3 text-sm font-semibold text-[#04210f]">
        {copy.seeCart}
      </Link>
    </div>
  );
}
