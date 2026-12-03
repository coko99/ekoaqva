"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/components/cart-provider";
import { HelpLink } from "@/components/help-widget";
import { track } from "@/components/track";
import { itemBySku } from "@/lib/catalog";
import { ui } from "@/lib/i18n";
import { formatMoney, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

export function QuoteForm({
  locale,
  product,
}: {
  locale: Locale;
  product: string;
}) {
  const copy = ui(locale);
  const startedAt = useRef(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{ id: string; email: string; product: string } | null>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  if (receipt) {
    return (
      <div className="glass rounded-3xl p-6" role="status">
        <h2 className="text-xl font-semibold">{copy.quoteOk}</h2>
        <p className="mt-2 text-sm leading-6">{copy.inquiryNo}: {receipt.id}</p>
        {receipt.product ? <p className="text-sm leading-6">{copy.area}: {receipt.product}</p> : null}
        <p className="text-sm leading-6">{copy.inquiryCopy} {receipt.email}.</p>
        <p className="mt-2 text-sm leading-6">{copy.quoteOkText}</p>
      </div>
    );
  }

  return (
    <form
      id="upit"
      className="grid gap-4 glass rounded-3xl p-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const data = new FormData(event.currentTarget);
        const response = await fetch("/api/inquiries/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            company: data.get("company"),
            name: data.get("name"),
            email: data.get("email"),
            phone: data.get("phone"),
            product: data.get("product"),
            quantity: data.get("quantity"),
            message: data.get("message"),
            website: data.get("website"),
            startedAt: startedAt.current,
          }),
        });
        const body = (await response.json().catch(() => null)) as { id?: string; email?: string; product?: string; error?: string } | null;
        setPending(false);
        if (!response.ok || !body?.id) {
          setError(body?.error || copy.errorGeneric);
          return;
        }
        track("generate_lead", { item_id: String(data.get("product") || "general") });
        setReceipt({
          id: body.id,
          email: body.email || String(data.get("email") || ""),
          product: body.product || String(data.get("product") || ""),
        });
      }}
    >
      <Field label={copy.company}>
        <Input name="company" required className="h-11" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={copy.name}>
          <Input name="name" required autoComplete="name" className="h-11" />
        </Field>
        <Field label={copy.email}>
          <Input name="email" type="email" required autoComplete="email" className="h-11" />
        </Field>
      </div>
      <Field label={copy.phone}>
        <Input name="phone" type="tel" autoComplete="tel" className="h-11" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={copy.area}>
          <Input name="product" defaultValue={product} className="h-11" />
        </Field>
        <Field label={copy.amount}>
          <Input name="quantity" className="h-11" />
        </Field>
      </div>
      <Field label={copy.message}>
        <Textarea name="message" required minLength={10} rows={5} />
      </Field>
      <div className="hidden" aria-hidden>
        <label>
          {copy.honeypot}
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
      <Button type="submit" disabled={pending} className="h-12">
        {pending ? copy.sending : copy.sendQuote}
      </Button>
    </form>
  );
}

export function CheckoutForm({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const cart = useCart();
  const router = useRouter();
  const startedAt = useRef(0);
  const [delivery, setDelivery] = useState<"courier" | "pickup">("courier");
  const [payment, setPayment] = useState<"cod" | "proforma">("cod");
  const [country, setCountry] = useState("RS");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const rows = cart.items
    .map((line) => {
      const item = itemBySku(line.sku);
      if (!item?.price || !item.buyable) return null;
      return { ...line, item };
    })
    .filter((row) => row !== null);
  const goods = rows.reduce((sum, row) => sum + row.item.price! * row.qty, 0);

  if (rows.length === 0) {
    return <p>{copy.emptyCart}</p>;
  }

  return (
    <form
      className="grid gap-8 lg:grid-cols-[1fr_18rem]"
      onSubmit={async (event) => {
        event.preventDefault();
        if (country !== "RS") {
          setError(copy.outside);
          return;
        }
        setPending(true);
        setError("");
        const data = new FormData(event.currentTarget);
        track("begin_checkout", { value: goods, items: rows.length });
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            items: rows.map((row) => ({ sku: row.sku, qty: row.qty })),
            delivery,
            payment,
            country,
            name: data.get("name"),
            email: data.get("email"),
            phone: data.get("phone"),
            company: data.get("company"),
            pib: data.get("pib"),
            address: data.get("address"),
            city: data.get("city"),
            postal: data.get("postal"),
            note: data.get("note"),
            website: data.get("website"),
            startedAt: startedAt.current,
          }),
        });
        const body = (await response.json().catch(() => null)) as
          | { id?: string; token?: string; goodsTotal?: number; error?: string }
          | null;
        setPending(false);
        if (!response.ok || !body?.id || !body.token) {
          setError(body?.error || copy.errorGeneric);
          return;
        }
        track("purchase", {
          transaction_id: body.id,
          value: body.goodsTotal ?? goods,
          items: rows.map((row) => row.sku).join(","),
        });
        cart.clear();
        router.push(`/potvrda/${body.id}/?token=${body.token}`);
      }}
    >
      <div className="space-y-4 rounded-2xl border border-border p-5">
        <p className="text-sm">
          <HelpLink />
        </p>
        <fieldset>
          <legend className="text-sm font-semibold">{copy.ship}</legend>
          <label className="mt-2 flex gap-2 text-sm">
            <input type="radio" name="delivery" checked={delivery === "courier"} onChange={() => setDelivery("courier")} />
            {copy.courier}
          </label>
          <label className="mt-2 flex gap-2 text-sm">
            <input type="radio" name="delivery" checked={delivery === "pickup"} onChange={() => setDelivery("pickup")} />
            {copy.pickup}
          </label>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-semibold">{copy.payment}</legend>
          <label className="mt-2 flex gap-2 text-sm">
            <input type="radio" name="payment" checked={payment === "cod"} onChange={() => setPayment("cod")} />
            {copy.cod}
          </label>
          <label className="mt-2 flex gap-2 text-sm">
            <input type="radio" name="payment" checked={payment === "proforma"} onChange={() => setPayment("proforma")} />
            {copy.proforma}
          </label>
        </fieldset>
        <Field label={copy.country}>
          <select
            name="country"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            className="h-11 w-full rounded-lg border border-input px-3 text-sm"
          >
            <option value="RS">{copy.serbia}</option>
            <option value="OTHER">{copy.otherCountry}</option>
          </select>
        </Field>
        {country !== "RS" ? <p className="text-sm text-destructive">{copy.outside}</p> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={copy.name}>
            <Input name="name" required autoComplete="name" className="h-11" />
          </Field>
          <Field label={copy.phone}>
            <Input name="phone" required type="tel" autoComplete="tel" className="h-11" />
          </Field>
        </div>
        <Field label={copy.email}>
          <Input name="email" required type="email" autoComplete="email" className="h-11" />
        </Field>
        {payment === "proforma" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={copy.company}>
              <Input name="company" required className="h-11" />
            </Field>
            <Field label={copy.pib}>
              <Input name="pib" required className="h-11" />
            </Field>
          </div>
        ) : (
          <Field label={copy.company}>
            <Input name="company" className="h-11" />
          </Field>
        )}
        {delivery === "courier" ? (
          <>
            <Field label={copy.address}>
              <Input name="address" required autoComplete="street-address" className="h-11" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={copy.city}>
                <Input name="city" required autoComplete="address-level2" className="h-11" />
              </Field>
              <Field label={copy.postal}>
                <Input name="postal" required autoComplete="postal-code" className="h-11" />
              </Field>
            </div>
          </>
        ) : null}
        <Field label={copy.note}>
          <Textarea name="note" rows={3} placeholder={copy.modelNote} />
        </Field>
        <div className="hidden" aria-hidden>
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
        {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
        <Button type="submit" disabled={pending || country !== "RS"} className="h-12">
          {pending ? copy.sending : copy.placeOrder}
        </Button>
        <p className="text-xs text-ink/60">{copy.vat}</p>
      </div>
      <aside className="glass h-fit rounded-3xl p-5">
        <h2 className="font-semibold">{copy.cart}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {rows.map((row) => (
            <li key={row.sku} className="flex justify-between gap-3">
              <span>
                {t(row.item.name, locale)} × {row.qty}
              </span>
              <span>{formatMoney(row.item.price! * row.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between text-sm">
          <span>{copy.subtotal}</span>
          <span className="font-semibold">{formatMoney(goods)}</span>
        </p>
        <p className="mt-2 text-sm text-ink/70">
          {copy.deliveryCost}: {delivery === "pickup" ? copy.pickupCost : copy.courierCost}
        </p>
      </aside>
    </form>
  );
}

export function AccountLookup({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState("");

  return (
    <form
      className="max-w-lg space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        setResult("");
        const data = new FormData(event.currentTarget);
        const response = await fetch("/api/orders/lookup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: data.get("id"),
            email: data.get("email"),
          }),
        });
        const body = (await response.json().catch(() => null)) as { summary?: string; error?: string } | null;
        if (!response.ok || !body?.summary) {
          setError(body?.error || copy.notFoundOrder);
          return;
        }
        setResult(body.summary);
      }}
    >
      <Field label={copy.orderId}>
        <Input name="id" required className="h-11" />
      </Field>
      <Field label={copy.email}>
        <Input name="email" type="email" required className="h-11" />
      </Field>
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
      {result ? <p className="rounded-xl bg-mist p-4 text-sm leading-6" role="status">{result}</p> : null}
      <Button type="submit" className="h-11">{copy.findOrder}</Button>
    </form>
  );
}

export function CartScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  const cart = useCart();
  const rows = cart.items
    .map((line) => {
      const item = itemBySku(line.sku);
      return item ? { ...line, item } : null;
    })
    .filter((row) => row !== null);
  const goods = rows.reduce((sum, row) => sum + (row.item.price ?? 0) * row.qty, 0);

  if (rows.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-4xl font-semibold">{copy.cart}</h1>
        <p className="mt-3"><HelpLink /></p>
        <p className="mt-4">{copy.emptyCart}</p>
        <a href={locale === "en" ? "/en/shop/" : "/prodavnica/"} className="mt-4 inline-block font-semibold text-water">
          {copy.toShop}
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-semibold">{copy.cart}</h1>
      <p className="mt-3"><HelpLink /></p>
      <ul className="mt-6 divide-y divide-border rounded-2xl border border-border">
        {rows.map((row) => (
          <li key={row.sku} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <img src={row.item.image} alt="" className="h-16 w-16 rounded-lg bg-mist object-contain" />
            <div className="flex-1">
              <p className="font-medium">{t(row.item.name, locale)}</p>
              <p className="text-sm text-ink/70">{row.item.price ? formatMoney(row.item.price) : copy.onRequest}</p>
            </div>
            <label className="text-sm">
              {copy.qty}
              <Input
                type="number"
                min={1}
                max={99}
                value={row.qty}
                onChange={(event) => cart.setQty(row.sku, Number(event.target.value) || 0)}
                className="mt-1 h-10 w-20"
              />
            </label>
            <button type="button" className="text-sm text-water" onClick={() => cart.remove(row.sku)}>
              {copy.remove}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex justify-between font-semibold">
        <span>{copy.total}</span>
        <span>{formatMoney(goods)}</span>
      </p>
      <p className="mt-1 text-sm text-ink/70">{copy.courierCost}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href="/placanje/" className="inline-flex h-12 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground">
          {copy.checkout}
        </a>
        <a href="/prodavnica/" className="inline-flex h-12 items-center text-sm font-semibold text-water">
          {copy.continue}
        </a>
      </div>
    </div>
  );
}
