"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LogoutButton } from "@/components/access-forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/paths";
import { priceLines, tradeSkus, type ContractPrice, type Promo } from "@/lib/trade-pricing";
import type { Firm, TradeOrder, TradeQuote } from "@/lib/trade-store";
import type { Locale } from "@/lib/types";

type Colleague = { name: string; email: string; role: string; status: string };
type DocRow = { id: string; lineId: string; title: string; kind: string; href: string };
type BillRow = { id: string; number: string; kind: string; gross: number; payStatus: string };

export type CustomerDeskData = {
  locale: Locale;
  section: string;
  repeatId: string;
  user: { name: string; email: string; phone: string; companyRole: string };
  firm: Firm;
  colleagues: Colleague[];
  contracts: ContractPrice[];
  promos: Promo[];
  orders: TradeOrder[];
  quotes: TradeQuote[];
  docs: DocRow[];
  billing: BillRow[];
};

const sections = [
  ["pocetna", "Početna", "Home"],
  ["katalog", "Katalog", "Catalog"],
  ["brza", "Brza porudžbina", "Quick order"],
  ["ponude", "Ponude", "Quotes"],
  ["porudzbine", "Porudžbine", "Orders"],
  ["dokumenta", "Dokumentacija", "Documents"],
  ["firma", "Moja firma", "My company"],
  ["statistika", "Statistika", "Statistics"],
] as const;

function tr(locale: Locale, sr: string, en: string) {
  return locale === "en" ? en : sr;
}

function href(locale: Locale, section: string) {
  const root = locale === "en" ? "/en/portal" : "/portal";
  return section === "pocetna" ? `${root}/` : `${root}/${section}/`;
}

async function act(payload: Record<string, unknown>) {
  const response = await fetch("/api/trade/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; id?: string };
  if (!response.ok) throw new Error(data.error || "Zahtev nije prošao.");
  return data;
}

export function TradeDesk({ data }: { data: CustomerDeskData }) {
  const { locale, firm } = data;
  const ordering = data.user.companyRole === "administrator" || data.user.companyRole === "nabavka" || data.user.companyRole === "";
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function run(payload: Record<string, unknown>) {
    setPending(true);
    setMessage("");
    try {
      const result = await act(payload);
      setMessage(result.id ? `${tr(locale, "Sačuvano", "Saved")}: ${result.id}` : tr(locale, "Sačuvano.", "Saved."));
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Greška");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-water">{firm.name}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{tr(locale, "Portal za firme", "Company portal")}</h1>
        </div>
        <LogoutButton locale={locale} />
      </div>
      <nav className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {sections.map(([id, sr, en]) => (
          <Link
            key={id}
            href={href(locale, id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${data.section === id ? "bg-white text-deep" : "glass"}`}
          >
            {tr(locale, sr, en)}
          </Link>
        ))}
      </nav>
      {message ? <p className="mt-4 text-sm font-medium">{message}</p> : null}
      <div className="mt-6">
        {data.section === "katalog" ? (
          <Catalog data={data} ordering={ordering} pending={pending} run={run} />
        ) : data.section === "brza" ? (
          <QuickOrder data={data} ordering={ordering} pending={pending} run={run} />
        ) : data.section === "ponude" ? (
          <Quotes data={data} ordering={ordering} pending={pending} run={run} />
        ) : data.section === "porudzbine" ? (
          <Orders data={data} />
        ) : data.section === "dokumenta" ? (
          <Docs data={data} />
        ) : data.section === "firma" ? (
          <Company data={data} pending={pending} run={run} />
        ) : data.section === "statistika" ? (
          <Stats data={data} />
        ) : (
          <Home data={data} />
        )}
      </div>
    </div>
  );
}

function Home({ data }: { data: CustomerDeskData }) {
  const { locale, firm } = data;
  const openQuotes = data.quotes.filter((quote) => !["accepted", "rejected", "expired"].includes(quote.status));
  const live = data.orders.filter((order) => !["delivered", "cancelled"].includes(order.fulfillment) && order.orderStatus !== "cancelled");
  const last = [...data.orders].reverse().find((order) => order.orderStatus !== "cancelled");
  const promos = data.promos.filter((promo) => !promo.groups || promo.groups.includes(firm.group));
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <Link className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-deep" href={last ? `${href(locale, "brza")}?ponovi=${last.id}` : href(locale, "brza")}>
          {tr(locale, "Ponovi porudžbinu", "Repeat order")}
        </Link>
        <Link className="glass rounded-full px-4 py-2 text-sm font-semibold" href={href(locale, "ponude")}>
          {tr(locale, "Zatraži ponudu", "Request a quote")}
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Panel title={tr(locale, "Aktivne ponude", "Open quotes")}>
          {openQuotes.length === 0 ? <Empty locale={locale} /> : openQuotes.map((quote) => <p key={quote.id}>{quote.id} · {quote.status}</p>)}
        </Panel>
        <Panel title={tr(locale, "Porudžbine u toku", "Orders in progress")}>
          {live.length === 0 ? <Empty locale={locale} /> : live.map((order) => <p key={order.id}>{order.id} · {order.fulfillment}</p>)}
        </Panel>
        <Panel title={tr(locale, "Poslednja kupovina", "Last purchase")}>
          {last ? <p>{last.id} · {last.createdAt.slice(0, 10)} · {formatMoney(last.net)} {tr(locale, "bez PDV-a", "ex VAT")}</p> : <Empty locale={locale} />}
        </Panel>
      </div>
      <Panel title={tr(locale, "Dostupne akcije", "Current promotions")}>
        {promos.map((promo) => (
          <p key={promo.id}>{promo.label} · {promo.validFrom} – {promo.validTo}</p>
        ))}
      </Panel>
    </div>
  );
}

function Catalog({ data, ordering, pending, run }: ActionProps) {
  const { locale, firm } = data;
  const [query, setQuery] = useState("");
  const [line, setLine] = useState("sve");
  const [qty, setQty] = useState<Record<string, number>>({});
  const lines = [...new Set(tradeSkus.map((item) => item.lineId))];
  const shown = tradeSkus.filter((item) => {
    const text = `${item.name} ${item.sku}`.toLowerCase();
    return (line === "sve" || item.lineId === line) && text.includes(query.toLowerCase());
  });
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 md:grid-cols-[1fr_12rem]">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr(locale, "Naziv ili šifra", "Name or code")} />
        <select className="h-11 rounded-lg border border-white/15 bg-transparent px-3" value={line} onChange={(event) => setLine(event.target.value)}>
          <option value="sve">{tr(locale, "Sve namene", "All uses")}</option>
          {lines.map((id) => <option key={id} value={id}>{id}</option>)}
        </select>
      </div>
      {shown.map((item) => {
        const amount = Math.max(item.minQty, qty[item.sku] || item.minQty);
        const priced = item.orderMode === "buy" ? priceLines({ id: firm.id, group: firm.group }, [{ sku: item.sku, qty: amount }], data.contracts, data.promos).lines[0] : null;
        return (
          <article key={item.sku} className="glass grid gap-3 rounded-3xl p-4 md:grid-cols-[5rem_1fr_auto] md:items-center">
            <img src={item.image} alt="" className="size-16 rounded-2xl object-cover" />
            <div>
              <h2 className="font-semibold">{item.name}</h2>
              <p className="text-sm text-ink/75">{item.sku} · {item.unit} · {tr(locale, "pakovanje", "pack")} {item.packSize} · {tr(locale, "min.", "min.")} {item.minQty}</p>
              <p className="text-sm">{item.availability}</p>
              <p className="mt-1 font-medium">
                {priced ? `${formatMoney(priced.unitNet)} ${tr(locale, "neto", "net")} · ${priced.discountLabel}` : tr(locale, "Cena na ponudu", "Price on quote")}
              </p>
            </div>
            {item.orderMode === "buy" && ordering ? (
              <div className="flex items-center gap-2">
                <Input className="h-10 w-20" type="number" min={item.minQty} value={amount} onChange={(event) => setQty({ ...qty, [item.sku]: Number(event.target.value) })} />
                <Button disabled={pending} onClick={() => run({ action: "order", items: [{ sku: item.sku, qty: amount }], locationId: firm.locations[0]?.id, delivery: "courier" })}>
                  {tr(locale, "Poruči", "Order")}
                </Button>
              </div>
            ) : (
              <Button variant="outline" disabled={!ordering || pending} onClick={() => run({ action: "quote-request", items: [{ sku: item.sku, qty: amount }], locationId: firm.locations[0]?.id, note: item.name })}>
                {tr(locale, "Zatraži ponudu", "Request a quote")}
              </Button>
            )}
          </article>
        );
      })}
    </div>
  );
}

function QuickOrder({ data, ordering, pending, run }: ActionProps) {
  const { locale, firm } = data;
  const source = data.orders.find((order) => order.id === data.repeatId) || [...data.orders].reverse().find((order) => order.orderStatus !== "cancelled");
  const [rows, setRows] = useState<{ sku: string; qty: number; on: boolean }[]>(
    source ? source.items.map((item) => ({ sku: item.sku, qty: item.qty, on: true })) : firm.favorites.map((sku) => ({ sku, qty: 1, on: true })),
  );
  const [code, setCode] = useState("");
  const [delivery, setDelivery] = useState<"courier" | "pickup">("courier");
  const [locationId, setLocationId] = useState(firm.locations[0]?.id || "");
  const [customerRef, setCustomerRef] = useState("");
  const selected = rows.filter((row) => row.on);
  const priced = useMemo(
    () => priceLines({ id: firm.id, group: firm.group }, selected, data.contracts, data.promos),
    [firm.id, firm.group, selected, data.contracts, data.promos],
  );
  return (
    <div className="grid gap-4">
      {data.repeatId && source ? (
        <p className="text-sm text-ink/80">
          {tr(locale, "Ponavljanje", "Repeating")} {source.id}. {tr(locale, "Cene i dostupnost su današnje, ne one iz stare porudžbine.", "Prices and availability are current, not the old order.")}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {firm.favorites.map((sku) => (
          <button key={sku} type="button" className="glass rounded-full px-3 py-1 text-sm" onClick={() => setRows((current) => current.some((row) => row.sku === sku) ? current : [...current, { sku, qty: 1, on: true }])}>
            {sku}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const sku = code.trim();
          const known = tradeSkus.find((item) => item.sku === sku);
          if (!known || known.orderMode !== "buy") return;
          setRows((current) => current.some((row) => row.sku === sku) ? current : [...current, { sku, qty: 1, on: true }]);
          setCode("");
        }}
      >
        <Input value={code} onChange={(event) => setCode(event.target.value)} placeholder={tr(locale, "Šifra artikla", "Item code")} />
        <Button type="submit" variant="outline">{tr(locale, "Dodaj", "Add")}</Button>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead>
            <tr className="text-ink/70">
              <th className="py-2"></th>
              <th>{tr(locale, "Artikal", "Item")}</th>
              <th>{tr(locale, "Količina", "Qty")}</th>
              <th>{tr(locale, "Jedinična", "Unit")}</th>
              <th>{tr(locale, "Popust", "Discount")}</th>
              <th>{tr(locale, "Bez PDV-a", "Ex VAT")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const line = priceLines({ id: firm.id, group: firm.group }, [{ sku: row.sku, qty: row.qty }], data.contracts, data.promos).lines[0];
              const old = source?.items.find((item) => item.sku === row.sku);
              return (
                <tr key={`${row.sku}-${index}`} className="border-t border-white/10">
                  <td><input aria-label={line?.name || row.sku} type="checkbox" checked={row.on} onChange={(event) => setRows(rows.map((item, itemIndex) => itemIndex === index ? { ...item, on: event.target.checked } : item))} /></td>
                  <td className="py-2">{line?.name || row.sku}<br /><span className="text-ink/60">{line?.availability}</span></td>
                  <td><Input className="h-9 w-20" type="number" min={1} value={row.qty} onChange={(event) => setRows(rows.map((item, itemIndex) => itemIndex === index ? { ...item, qty: Number(event.target.value) } : item))} /></td>
                  <td>{line ? formatMoney(line.unitNet) : "—"}{old && old.unitNet !== line?.unitNet ? <span className="block text-ink/60">{tr(locale, "bilo", "was")} {formatMoney(old.unitNet)}</span> : null}</td>
                  <td>{line?.discountLabel}</td>
                  <td>{line ? formatMoney(line.lineNet) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Totals locale={locale} net={priced.net} vat={priced.vat} gross={priced.gross} delivery={delivery} />
      <div className="grid gap-3 md:grid-cols-3">
        <select className="h-11 rounded-lg border border-white/15 bg-transparent px-3" value={locationId} onChange={(event) => setLocationId(event.target.value)}>
          {firm.locations.map((place) => <option key={place.id} value={place.id}>{place.label}</option>)}
        </select>
        <select className="h-11 rounded-lg border border-white/15 bg-transparent px-3" value={delivery} onChange={(event) => setDelivery(event.target.value as "courier" | "pickup")}>
          <option value="courier">{tr(locale, "Kurir, po tarifi", "Courier, carrier tariff")}</option>
          <option value="pickup">{tr(locale, "Preuzimanje u Kruševcu, 0 RSD", "Pickup in Kruševac, 0 RSD")}</option>
        </select>
        <Input value={customerRef} onChange={(event) => setCustomerRef(event.target.value)} placeholder={tr(locale, "Vaša narudžbenica", "Your PO number")} />
      </div>
      {ordering ? (
        <Button disabled={pending || selected.length === 0} onClick={() => run({ action: "order", items: selected, delivery, locationId, customerRef, contactName: data.user.name, contactPhone: data.user.phone })}>
          {tr(locale, "Potvrdi porudžbinu", "Confirm order")}
        </Button>
      ) : <p className="text-sm">{tr(locale, "Vaša uloga vidi cene i dokumenta, a porudžbinu šalje nabavka.", "Your role can see prices and documents. Procurement places orders.")}</p>}
    </div>
  );
}

function Quotes({ data, ordering, pending, run }: ActionProps) {
  const { locale, firm } = data;
  const [sku, setSku] = useState("aquaenzym");
  const [qty, setQty] = useState(4);
  const [note, setNote] = useState("");
  const [locationId, setLocationId] = useState(firm.locations[0]?.id || "");
  return (
    <div className="grid gap-4">
      {ordering ? (
        <form
          className="glass grid gap-3 rounded-3xl p-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            void run({ action: "quote-request", items: [{ sku, qty }], locationId, note });
          }}
        >
          <select className="h-11 rounded-lg border border-white/15 bg-transparent px-3" value={sku} onChange={(event) => setSku(event.target.value)}>
            {tradeSkus.map((item) => <option key={item.sku} value={item.sku}>{item.name}</option>)}
          </select>
          <Input type="number" min={1} value={qty} onChange={(event) => setQty(Number(event.target.value))} />
          <select className="h-11 rounded-lg border border-white/15 bg-transparent px-3" value={locationId} onChange={(event) => setLocationId(event.target.value)}>
            {firm.locations.map((place) => <option key={place.id} value={place.id}>{place.label}</option>)}
          </select>
          <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder={tr(locale, "Napomena, lokacija, način rada", "Note")} />
          <Button type="submit" disabled={pending}>{tr(locale, "Pošalji upit", "Send inquiry")}</Button>
        </form>
      ) : null}
      {data.quotes.map((quote) => {
        const net = quote.items.reduce((sum, item) => sum + item.unitNet * item.qty, 0);
        const vat = Math.round(net * 0.2);
        return (
          <article key={quote.id} className="glass rounded-3xl p-4">
            <h2 className="font-semibold">{quote.id} · {quote.status}</h2>
            <p className="text-sm text-ink/75">{quote.note}</p>
            <ul className="mt-2 text-sm">
              {quote.items.map((item) => <li key={item.sku}>{item.qty} × {item.name}{item.unitNet ? ` · ${formatMoney(item.unitNet)}` : ""}</li>)}
            </ul>
            {quote.validUntil ? <p className="mt-2 text-sm">{tr(locale, "Važi do", "Valid until")} {quote.validUntil}</p> : null}
            {net > 0 ? <p className="text-sm">{tr(locale, "Bez PDV-a", "Ex VAT")} {formatMoney(net)} · PDV {formatMoney(vat)} · {formatMoney(net + vat)}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              {quote.status === "sent" || quote.status === "accepted" ? <a className="rounded-full border border-white/20 px-3 py-1.5 text-sm" href={`/api/trade/pdf/?id=${quote.id}`}>{tr(locale, "Preuzmi PDF", "Download PDF")}</a> : null}
              {quote.status === "sent" && ordering ? (
                <>
                  <Button disabled={pending} onClick={() => run({ action: "quote-decide", quoteId: quote.id, decision: "accept" })}>{tr(locale, "Prihvati", "Accept")}</Button>
                  <Button variant="outline" disabled={pending} onClick={() => run({ action: "quote-decide", quoteId: quote.id, decision: "change", note: "Molimo izmenu količine ili uslova." })}>{tr(locale, "Traži izmenu", "Request a change")}</Button>
                </>
              ) : null}
              {quote.orderId ? <Link className="self-center text-sm text-water" href={href(locale, "porudzbine")}>{quote.orderId}</Link> : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Orders({ data }: { data: CustomerDeskData }) {
  const { locale, firm } = data;
  return (
    <div className="grid gap-4">
      {data.orders.length === 0 ? <Empty locale={locale} /> : null}
      {[...data.orders].reverse().map((order) => {
        const place = firm.locations.find((item) => item.id === order.locationId);
        return (
          <article key={order.id} className="glass rounded-3xl p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-semibold">{order.id}</h2>
              <p className="text-sm">{order.createdAt.slice(0, 10)} · {order.channel}</p>
            </div>
            <p className="text-sm text-ink/75">{tr(locale, "Porudžbina", "Order")} {order.orderStatus} · {tr(locale, "plaćanje", "payment")} {order.paymentStatus} · {tr(locale, "isporuka", "delivery")} {order.fulfillment}</p>
            <p className="text-sm">{place ? `${place.label}, ${place.address}` : ""} · {order.contactName} {order.contactPhone}</p>
            {order.customerRef ? <p className="text-sm">{tr(locale, "Referenca", "Reference")}: {order.customerRef}</p> : null}
            {order.tracking ? <p className="text-sm">{tr(locale, "Praćenje", "Tracking")}: {order.tracking}</p> : null}
            <ul className="mt-2 text-sm">
              {order.items.map((item) => <li key={item.sku}>{item.qty} × {item.name} · {formatMoney(item.unitNet)} · {item.discountLabel}</li>)}
            </ul>
            <p className="mt-2 text-sm">{tr(locale, "Bez PDV-a", "Ex VAT")} {formatMoney(order.net)} · PDV {formatMoney(order.vat)} · {formatMoney(order.gross)}</p>
            <Link className="mt-3 inline-block text-sm font-semibold text-water" href={`${href(locale, "brza")}?ponovi=${order.id}`}>{tr(locale, "Ponovi ovu ili deo", "Repeat all or part")}</Link>
          </article>
        );
      })}
    </div>
  );
}

function Docs({ data }: { data: CustomerDeskData }) {
  const { locale } = data;
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("sve");
  const kinds = [...new Set(data.docs.map((doc) => doc.kind))];
  const shown = data.docs.filter((doc) => (kind === "sve" || doc.kind === kind) && `${doc.title} ${doc.lineId}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 md:grid-cols-[1fr_14rem]">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr(locale, "Proizvod ili dokument", "Product or document")} />
        <select className="h-11 rounded-lg border border-white/15 bg-transparent px-3" value={kind} onChange={(event) => setKind(event.target.value)}>
          <option value="sve">{tr(locale, "Sve vrste", "All types")}</option>
          {kinds.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <div className="grid gap-2">
        {shown.map((doc) => (
          <a key={doc.id} className="glass rounded-2xl px-4 py-3 text-sm" href={doc.href}>{doc.title} · {doc.kind}</a>
        ))}
      </div>
      <Panel title={tr(locale, "Dokumenta uz porudžbinu", "Documents on an order")}>
        {data.billing.length === 0 ? <p className="text-sm text-ink/75">{tr(locale, "Odobrena faktura, predračun ili otpremnica pojaviće se ovde.", "An approved invoice, proforma or delivery note appears here.")}</p> : data.billing.map((doc) => (
          <a key={doc.id} href={`/api/trade/pdf/?id=${doc.id}`}>{doc.number} · {doc.kind} · {formatMoney(doc.gross)} · {doc.payStatus}</a>
        ))}
      </Panel>
    </div>
  );
}

function Company({ data, pending, run }: { data: CustomerDeskData; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  const { locale, firm } = data;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("nabavka");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel title={firm.name}>
        <p>PIB {firm.pib}</p>
        <p>{tr(locale, "Grupa", "Group")}: {firm.group}</p>
        <p>{tr(locale, "Komercijalista", "Sales")}: {firm.salesRep || "—"}</p>
        {firm.locations.map((place) => <p key={place.id}>{place.label}: {place.address}, {place.postal} {place.city}</p>)}
      </Panel>
      <Panel title={tr(locale, "Korisnici", "Users")}>
        {data.colleagues.map((person) => <p key={person.email}>{person.name} · {person.role} · {person.status}</p>)}
        {data.user.companyRole === "administrator" ? (
          <form
            className="mt-4 grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void run({ action: "invite", name, email, phone, companyRole: role });
            }}
          >
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder={tr(locale, "Ime kolege", "Colleague")} required />
            <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
            <Input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={tr(locale, "Telefon", "Phone")} />
            <select className="h-11 rounded-lg border border-white/15 bg-transparent px-3" value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="administrator">Administrator</option>
              <option value="nabavka">{tr(locale, "Nabavka", "Procurement")}</option>
              <option value="finansije">{tr(locale, "Finansije", "Finance")}</option>
              <option value="odobravalac">{tr(locale, "Odobravalac", "Approver")}</option>
            </select>
            <Button type="submit" disabled={pending}>{tr(locale, "Pošalji pozivnicu", "Send an invitation")}</Button>
            <p className="text-xs text-ink/60">{tr(locale, "Kolega dobija link i sam postavlja lozinku.", "Your colleague gets a link and sets their own password.")}</p>
          </form>
        ) : null}
      </Panel>
    </div>
  );
}

function Stats({ data }: { data: CustomerDeskData }) {
  const { locale, firm } = data;
  const orders = data.orders.filter((order) => order.orderStatus !== "cancelled");
  const byMonth = new Map<string, number>();
  const bySku = new Map<string, { qty: number; net: number; name: string }>();
  const byPlace = new Map<string, number>();
  for (const order of orders) {
    const month = order.createdAt.slice(0, 7);
    byMonth.set(month, (byMonth.get(month) || 0) + order.net);
    const place = firm.locations.find((item) => item.id === order.locationId)?.label || "—";
    byPlace.set(place, (byPlace.get(place) || 0) + order.net);
    for (const item of order.items) {
      const current = bySku.get(item.sku) || { qty: 0, net: 0, name: item.name };
      current.qty += item.qty;
      current.net += item.lineNet;
      bySku.set(item.sku, current);
    }
  }
  return (
    <div className="grid gap-4">
      <a className="w-fit rounded-full bg-white px-4 py-2 text-sm font-semibold text-deep" href="/api/trade/export/">{tr(locale, "Izvoz CSV", "Export CSV")}</a>
      <div className="grid gap-4 md:grid-cols-3">
        <Panel title={tr(locale, "Po mesecu", "By month")}>{[...byMonth.entries()].map(([month, net]) => <p key={month}>{month}: {formatMoney(net)}</p>)}</Panel>
        <Panel title={tr(locale, "Po proizvodu", "By product")}>{[...bySku.entries()].map(([sku, row]) => <p key={sku}>{row.name}: {row.qty} · {formatMoney(row.net)}</p>)}</Panel>
        <Panel title={tr(locale, "Po lokaciji", "By location")}>{[...byPlace.entries()].map(([place, net]) => <p key={place}>{place}: {formatMoney(net)}</p>)}</Panel>
      </div>
    </div>
  );
}

function Totals({ locale, net, vat, gross, delivery }: { locale: Locale; net: number; vat: number; gross: number; delivery: "courier" | "pickup" }) {
  return (
    <div className="glass rounded-3xl p-4 text-sm">
      <p>{tr(locale, "Bez PDV-a", "Ex VAT")}: {formatMoney(net)}</p>
      <p>PDV 20%: {formatMoney(vat)}</p>
      <p>{tr(locale, "Dostava", "Delivery")}: {delivery === "pickup" ? "0 RSD" : tr(locale, "po tarifi kurira, nije u zbiru", "carrier tariff, not in the total")}</p>
      <p className="mt-1 text-base font-semibold">{tr(locale, "Ukupno", "Total")}: {formatMoney(gross)}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass rounded-3xl p-4">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-2 grid gap-1 text-sm">{children}</div>
    </section>
  );
}

function Empty({ locale }: { locale: Locale }) {
  return <p className="text-sm text-ink/70">{tr(locale, "Nema stavki.", "Nothing here.")}</p>;
}

type ActionProps = {
  data: CustomerDeskData;
  ordering: boolean;
  pending: boolean;
  run: (payload: Record<string, unknown>) => Promise<void>;
};
