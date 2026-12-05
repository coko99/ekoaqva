"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OfficeAccount, OfficeData, OfficeOrder } from "@/lib/office-types";
import { billingLabel, channelLabel, payLabel } from "@/lib/office-types";
import { formatMoney } from "@/lib/paths";
import { groups, priceLines, tradeSkus } from "@/lib/trade-pricing";
import type { BillingDoc, Firm, TradeQuote } from "@/lib/trade-store";

const tabs = [
  ["pregled", "Pregled"],
  ["porudzbine", "Porudžbine"],
  ["statistika", "Statistika"],
  ["ponude", "Ponude i upiti"],
  ["fakture", "Fakture i dokumenti"],
  ["cene", "Cene i akcije"],
  ["korisnici", "Korisnici i adrese"],
  ["aktivnosti", "Aktivnosti i beleške"],
] as const;

type Panel =
  | { kind: "order"; id: string }
  | { kind: "quote"; id: string }
  | { kind: "doc"; id: string }
  | { kind: "new-order" }
  | { kind: "new-quote" }
  | { kind: "new-user" }
  | { kind: "new-doc" }
  | { kind: "status" }
  | null;

export function ClientCard({ data, firm }: { data: OfficeData; firm: Firm }) {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("pregled");
  const [days, setDays] = useState(365);
  const [panel, setPanel] = useState<Panel>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [asOf, setAsOf] = useState(0);
  useEffect(() => {
    const timer = window.setTimeout(() => setAsOf(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, [days]);
  const people = data.accounts.filter((account) => account.companyId === firm.id || account.email === firm.contactEmail);
  const orders = data.orders.filter((order) => order.companyId === firm.id || order.pib === firm.pib);
  const quotes = data.quotes.filter((quote) => quote.companyId === firm.id);
  const docs = data.documents.filter((doc) => doc.companyId === firm.id);
  const inquiries = data.inquiries.filter((item) => item.companyId === firm.id || item.company === firm.name);
  const from = asOf - days * 86400000;
  const ranged = orders.filter((order) => asOf === 0 || days > 9000 || Date.parse(order.createdAt) >= from);
  const confirmed = ranged.filter((order) => order.orderStatus !== "cancelled");
  const net = confirmed.reduce((sum, order) => sum + order.net, 0);
  const last = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const openQuotes = quotes.filter((quote) => !["accepted", "rejected", "expired"].includes(quote.status));
  const waiting = docs.filter((doc) => doc.status === "review" || doc.status === "draft" || doc.status === "returned");
  const openInvoices = docs.filter((doc) => doc.kind !== "otpremnica" && doc.payStatus !== "paid" && doc.status === "approved");
  const paidInvoices = docs.filter((doc) => doc.payStatus === "paid");

  async function run(payload: Record<string, unknown>) {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/trade/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(body.error || "Zahtev nije prošao.");
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Greška");
      setPending(false);
    }
  }

  const answer = [
    last ? `Poslednje naručeno: ${last.id}, ${last.createdAt.slice(0, 10)}, ${formatMoney(last.net)} bez PDV-a` : "Nema porudžbine",
    waiting[0] ? `${billingLabel[waiting[0].status]}: ${waiting[0].number}` : "Nema dokumenta na čekanju",
    openQuotes[0] ? `Otvoren upit: ${openQuotes[0].id}` : "Nema otvorenog upita",
  ].join(" · ");

  return (
    <div className="grid gap-4">
      <Link className="text-sm text-water" href="/admin/klijenti/">Svi klijenti</Link>
      <header className="glass rounded-3xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-wide text-water">{firm.status === "active" ? "Aktivna" : firm.status === "suspended" ? "Suspendovana" : "Na odobrenju"}</p>
            <h2 className="text-3xl font-semibold">{firm.name}</h2>
            <p className="mt-2 text-sm text-ink/80">PIB {firm.pib} · {firm.contactName || people[0]?.name || "Bez kontakta"} · {firm.contactPhone || people[0]?.phone || ""}</p>
            <p className="text-sm text-ink/80">{firm.contactEmail || people[0]?.email || ""} · {firm.salesRep || "Komercijalista nije dodeljen"} · {groups[firm.group].name}</p>
            {firm.statusReason ? <p className="mt-2 text-sm">Poslednja promena: {firm.statusAt?.slice(0, 10) || ""} · {firm.statusBy || ""} · {firm.statusReason}</p> : null}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => setPanel({ kind: "new-order" })}>Nova porudžbina</Button>
          <Button variant="outline" onClick={() => setPanel({ kind: "new-quote" })}>Nova ponuda</Button>
          <Button variant="outline" onClick={() => setPanel({ kind: "new-user" })}>Dodaj korisnika</Button>
          <Button variant="outline" onClick={() => setPanel({ kind: "new-doc" })}>Dodaj dokument</Button>
          <Button variant="outline" onClick={() => setPanel({ kind: "status" })}>{firm.status === "active" ? "Suspenduj" : "Aktiviraj"}</Button>
        </div>
        <p className="mt-4 rounded-2xl bg-white/5 px-3 py-2 text-sm">{answer}</p>
      </header>
      {message ? <p className="text-sm">{message}</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        <select className="h-10 rounded-lg border border-white/15 bg-transparent px-3 text-sm" value={days} onChange={(event) => setDays(Number(event.target.value))}>
          <option value={30}>30 dana</option>
          <option value={90}>90 dana</option>
          <option value={365}>12 meseci</option>
          <option value={9999}>Sve</option>
        </select>
        <a className="rounded-full border border-white/20 px-3 py-1.5 text-sm" href={`/api/trade/export/?companyId=${firm.id}`}>Izvoz ovog klijenta</a>
      </div>
      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Metric label="Potvrđeno bez PDV-a" value={formatMoney(net)} />
        <Metric label="Porudžbine" value={String(confirmed.length)} />
        <Metric label="Prosek" value={formatMoney(confirmed.length ? Math.round(net / confirmed.length) : 0)} />
        <Metric label="Poslednja kupovina" value={last ? last.createdAt.slice(0, 10) : "—"} />
        <Metric label="Otvoreni upiti" value={String(openQuotes.length + inquiries.length)} />
        <Metric label="Fakture" value={`${formatMoney(paidInvoices.reduce((sum, doc) => sum + doc.paid, 0))} / ${formatMoney(openInvoices.reduce((sum, doc) => sum + (doc.gross - doc.paid), 0))}`} />
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${tab === id ? "bg-white text-deep" : "glass"}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className={panel ? "lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-4" : ""}>
        <div className="grid gap-3">
          {tab === "pregled" ? (
            <>
              <Card title="Poslednje porudžbine">
                {orders.slice().reverse().slice(0, 4).map((order) => (
                  <button key={order.id} type="button" className="text-left" onClick={() => setPanel({ kind: "order", id: order.id })}>{order.id} · {order.createdAt.slice(0, 10)} · {channelLabel[order.channel]} · {formatMoney(order.net)}</button>
                ))}
                {orders.length === 0 ? <p>Nema porudžbina.</p> : null}
              </Card>
              <Card title="Otvoreni upiti">
                {openQuotes.map((quote) => (
                  <button key={quote.id} type="button" className="text-left" onClick={() => setPanel({ kind: "quote", id: quote.id })}>{quote.id} · {quote.status} · {quote.note}</button>
                ))}
                {inquiries.map((item) => <p key={item.id}>{item.id} · {item.product} · {item.message}</p>)}
                {openQuotes.length + inquiries.length === 0 ? <p>Nema otvorenog upita.</p> : null}
              </Card>
              <Card title="Dokumenta na čekanju">
                {waiting.map((doc) => (
                  <button key={doc.id} type="button" className="text-left" onClick={() => setPanel({ kind: "doc", id: doc.id })}>{doc.number} · {billingLabel[doc.status]} · {formatMoney(doc.gross)}</button>
                ))}
                {waiting.length === 0 ? <p>Nema dokumenta koje čeka odobrenje.</p> : null}
              </Card>
            </>
          ) : null}
          {tab === "porudzbine" ? <OrderList orders={orders} onOpen={(id) => setPanel({ kind: "order", id })} repeat={(order) => setPanel({ kind: "new-order" })} /> : null}
          {tab === "statistika" ? <FirmStats orders={confirmed} firm={firm} /> : null}
          {tab === "ponude" ? (
            <Card title="Ponude i upiti">
              {quotes.map((quote) => (
                <button key={quote.id} type="button" className="text-left" onClick={() => setPanel({ kind: "quote", id: quote.id })}>
                  {quote.id} · {quote.status} · {quote.validUntil || "bez roka"} {quote.orderId ? `· porudžbina ${quote.orderId}` : ""}
                </button>
              ))}
              {inquiries.map((item) => <p key={item.id}>Upit sa sajta {item.id}: {item.product}, {item.quantity}. {item.message}</p>)}
            </Card>
          ) : null}
          {tab === "fakture" ? (
            <Card title="Fakture, predračuni i otpremnice">
              {docs.map((doc) => (
                <button key={doc.id} type="button" className="text-left" onClick={() => setPanel({ kind: "doc", id: doc.id })}>
                  {doc.number} · {doc.kind} · {billingLabel[doc.status]} · {payLabel[doc.payStatus]} {doc.orderId ? `· ${doc.orderId}` : ""}
                </button>
              ))}
            </Card>
          ) : null}
          {tab === "cene" ? <Prices firm={firm} data={data} /> : null}
          {tab === "korisnici" ? <People firm={firm} people={people} onInvite={() => setPanel({ kind: "new-user" })} pending={pending} run={run} /> : null}
          {tab === "aktivnosti" ? <Activity data={data} firm={firm} orders={orders} quotes={quotes} /> : null}
        </div>
        {panel ? <Side firm={firm} data={data} panel={panel} pending={pending} run={run} close={() => setPanel(null)} /> : null}
      </div>
    </div>
  );
}

function Side({ firm, data, panel, pending, run, close }: { firm: Firm; data: OfficeData; panel: Exclude<Panel, null>; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void>; close: () => void }) {
  const order = panel.kind === "order" ? data.orders.find((item) => item.id === panel.id) : null;
  const quote = panel.kind === "quote" ? data.quotes.find((item) => item.id === panel.id) : null;
  const doc = panel.kind === "doc" ? data.documents.find((item) => item.id === panel.id) : null;
  return (
    <aside className="glass mt-4 h-fit rounded-3xl p-4 lg:mt-0">
      <div className="flex items-center justify-between"><h3 className="font-semibold">Detalj</h3><button type="button" className="text-sm text-water" onClick={close}>Zatvori</button></div>
      {order ? <OrderDetail order={order} /> : null}
      {quote ? <QuoteDetail quote={quote} pending={pending} run={run} /> : null}
      {doc ? <DocDetail doc={doc} pending={pending} run={run} /> : null}
      {panel.kind === "new-order" ? <NewOrder firm={firm} pending={pending} run={run} /> : null}
      {panel.kind === "new-quote" ? <NewQuote firm={firm} pending={pending} run={run} /> : null}
      {panel.kind === "new-user" ? <NewUser firm={firm} pending={pending} run={run} /> : null}
      {panel.kind === "new-doc" ? <NewDoc firm={firm} orders={data.orders.filter((item) => item.companyId === firm.id)} pending={pending} run={run} /> : null}
      {panel.kind === "status" ? <StatusForm firm={firm} pending={pending} run={run} /> : null}
    </aside>
  );
}

function OrderDetail({ order }: { order: OfficeOrder }) {
  return (
    <div className="mt-3 grid gap-1 text-sm">
      <p className="font-semibold">{order.id}</p>
      <p>{channelLabel[order.channel]} · {order.createdAt.slice(0, 16).replace("T", " ")}</p>
      <p>Porudžbina {order.orderStatus} · plaćanje {order.paymentStatus} · isporuka {order.fulfillment}</p>
      <p>{order.contact}</p>
      {order.customerRef ? <p>Referenca {order.customerRef}</p> : null}
      {order.items.map((item) => <p key={item.sku}>{item.qty} × {item.name} · {formatMoney(item.lineNet)}</p>)}
      <p>Bez PDV-a {formatMoney(order.net)} · PDV {formatMoney(order.vat)} · {formatMoney(order.gross)}</p>
      {order.note ? <p>{order.note}</p> : null}
    </div>
  );
}

function QuoteDetail({ quote, pending, run }: { quote: TradeQuote; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  const [unitNet, setUnitNet] = useState(quote.items[0]?.unitNet || 0);
  const [validUntil, setValidUntil] = useState(quote.validUntil || shift(14));
  return (
    <form className="mt-3 grid gap-2 text-sm" onSubmit={(event) => { event.preventDefault(); void run({ action: "staff-quote", quoteId: quote.id, items: quote.items.map((item, index) => index === 0 ? { ...item, unitNet } : item), validUntil, note: quote.note, deliveryTerms: quote.deliveryTerms || "Kurir" }); }}>
      <p className="font-semibold">{quote.id} · {quote.status}</p>
      <p>{quote.note}</p>
      {quote.items.map((item) => <p key={item.sku}>{item.qty} × {item.name}</p>)}
      {quote.orderId ? <p>Nastala porudžbina {quote.orderId}</p> : null}
      {quote.status === "new" || quote.status === "preparing" || quote.status === "change" ? (
        <>
          <Input type="number" min={1} value={unitNet} onChange={(event) => setUnitNet(Number(event.target.value))} aria-label="Neto cena" />
          <Input type="date" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} aria-label="Važi do" />
          <Button type="submit" disabled={pending}>Pošalji ponudu</Button>
        </>
      ) : null}
    </form>
  );
}

function DocDetail({ doc, pending, run }: { doc: BillingDoc; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  return (
    <div className="mt-3 grid gap-2 text-sm">
      <p className="font-semibold">{doc.number}</p>
      <p>{doc.kind} · {billingLabel[doc.status]} · {payLabel[doc.payStatus]}</p>
      <p>Bez PDV-a {formatMoney(doc.net)} · {formatMoney(doc.gross)}</p>
      {doc.orderId ? <p>Porudžbina {doc.orderId}</p> : null}
      {doc.reviewer ? <p>Pregledao {doc.reviewer}, {doc.reviewedAt.slice(0, 16).replace("T", " ")}</p> : null}
      {doc.returnReason ? <p>Razlog vraćanja: {doc.returnReason}</p> : null}
      <p>{doc.note}</p>
      <p>{doc.showToCustomer ? "Vidljivo kupcu" : "Nije vidljivo kupcu"}</p>
      <a href={`/api/trade/pdf/?id=${doc.id}`}>Preuzmi PDF</a>
      {doc.status === "draft" || doc.status === "returned" ? <Button disabled={pending} onClick={() => run({ action: "staff-document", step: "submit", documentId: doc.id })}>Pošalji na odobrenje</Button> : null}
      {doc.status === "review" ? (
        <>
          <Button disabled={pending} onClick={() => run({ action: "staff-document", step: "approve", documentId: doc.id, showToCustomer: true })}>Odobri i pokaži kupcu</Button>
          <Button variant="outline" disabled={pending} onClick={() => run({ action: "staff-document", step: "return", documentId: doc.id, reason: "Proveriti količinu i kupca pre slanja." })}>Vrati na doradu</Button>
        </>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {(["unpaid", "partial", "paid"] as const).map((pay) => (
          <Button key={pay} variant="outline" disabled={pending} onClick={() => run({ action: "staff-document", step: "pay", documentId: doc.id, payStatus: pay })}>{payLabel[pay]}</Button>
        ))}
      </div>
    </div>
  );
}

function NewOrder({ firm, pending, run }: { firm: Firm; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  return (
    <form className="mt-3 grid gap-2" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void run({ action: "staff-manual", companyId: firm.id, items: [{ sku: String(form.get("sku")), qty: Number(form.get("qty")) }], note: String(form.get("note")), customerRef: String(form.get("ref")) });
    }}>
      <p className="text-sm">Ručna porudžbina za {firm.name}. Cena se zaključava po cenovniku te firme.</p>
      <select name="sku" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Artikal">{tradeSkus.filter((item) => item.orderMode === "buy").map((item) => <option key={item.sku} value={item.sku}>{item.name}</option>)}</select>
      <Input name="qty" type="number" min={1} defaultValue={1} aria-label="Količina" />
      <Input name="ref" placeholder="Referenca kupca" />
      <Input name="note" placeholder="Beleška" />
      <Button type="submit" disabled={pending}>Sačuvaj porudžbinu</Button>
    </form>
  );
}

function NewQuote({ firm, pending, run }: { firm: Firm; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  return (
    <form className="mt-3 grid gap-2" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void run({ action: "staff-new-quote", companyId: firm.id, sku: String(form.get("sku")), qty: Number(form.get("qty")), unitNet: Number(form.get("unitNet")), note: String(form.get("note")) });
    }}>
      <select name="sku" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Artikal">{tradeSkus.map((item) => <option key={item.sku} value={item.sku}>{item.name}</option>)}</select>
      <Input name="qty" type="number" min={1} defaultValue={1} aria-label="Količina" />
      <Input name="unitNet" type="number" min={0} placeholder="Neto, 0 ako još nije određeno" aria-label="Neto cena" />
      <Input name="note" placeholder="Napomena" />
      <Button type="submit" disabled={pending}>Otvori ponudu</Button>
    </form>
  );
}

function NewUser({ firm, pending, run }: { firm: Firm; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  return (
    <form className="mt-3 grid gap-2" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void run({ action: "staff-invite", companyId: firm.id, name: String(form.get("name")), email: String(form.get("email")), phone: String(form.get("phone")), companyRole: String(form.get("companyRole")) });
    }}>
      <p className="text-sm">Korisnik dobija pozivnicu i sam postavlja lozinku.</p>
      <Input name="name" placeholder="Ime" required />
      <Input name="email" type="email" placeholder="Email" required />
      <Input name="phone" placeholder="Telefon" />
      <select name="companyRole" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Uloga">
        <option value="administrator">Administrator firme</option>
        <option value="nabavka">Nabavka</option>
        <option value="finansije">Finansije</option>
        <option value="odobravalac">Odobravalac</option>
      </select>
      <Button type="submit" disabled={pending}>Pošalji pozivnicu</Button>
    </form>
  );
}

function NewDoc({ firm, orders, pending, run }: { firm: Firm; orders: OfficeOrder[]; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  return (
    <form className="mt-3 grid gap-2" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void run({ action: "staff-document", step: "create", companyId: firm.id, kind: String(form.get("kind")), orderId: String(form.get("orderId")), net: Number(form.get("net")), note: String(form.get("note")) });
    }}>
      <select name="kind" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Vrsta"><option value="faktura">Faktura</option><option value="predracun">Predračun</option><option value="otpremnica">Otpremnica</option></select>
      <select name="orderId" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Porudžbina"><option value="">Bez porudžbine</option>{orders.map((order) => <option key={order.id} value={order.id}>{order.id}</option>)}</select>
      <Input name="net" type="number" min={0} placeholder="Iznos bez PDV-a" required />
      <Input name="note" placeholder="Napomena" />
      <Button type="submit" disabled={pending}>Sačuvaj nacrt</Button>
    </form>
  );
}

function StatusForm({ firm, pending, run }: { firm: Firm; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  const next = firm.status === "active" ? "suspended" : "active";
  return (
    <form className="mt-3 grid gap-2" onSubmit={(event) => {
      event.preventDefault();
      const reason = String(new FormData(event.currentTarget).get("reason") || "");
      void run({ action: "staff-company", companyId: firm.id, status: next, reason });
    }}>
      <p className="text-sm">{next === "suspended" ? "Suspenzija prekida pristup korisnicima i nove porudžbine. Postojeće porudžbine i dokumenti ostaju ovde." : "Aktiviranje vraća pristup korisnicima koji već imaju lozinku."}</p>
      <Input name="reason" placeholder="Razlog" required minLength={3} />
      <Button type="submit" disabled={pending}>{next === "suspended" ? "Suspenduj firmu" : "Aktiviraj firmu"}</Button>
    </form>
  );
}

function OrderList({ orders, onOpen }: { orders: OfficeOrder[]; onOpen: (id: string) => void; repeat: (order: OfficeOrder) => void }) {
  return (
    <Card title="Sve porudžbine firme">
      {orders.slice().reverse().map((order) => (
        <button key={order.id} type="button" className="text-left" onClick={() => onOpen(order.id)}>
          {order.id} · {channelLabel[order.channel]} · {order.items.map((item) => `${item.qty}× ${item.name}`).join(", ")} · {formatMoney(order.net)} · {order.orderStatus}/{order.paymentStatus}/{order.fulfillment}
        </button>
      ))}
    </Card>
  );
}

function FirmStats({ orders, firm }: { orders: OfficeOrder[]; firm: Firm }) {
  const byMonth = new Map<string, number>();
  const bySku = new Map<string, { name: string; qty: number; net: number }>();
  const byPlace = new Map<string, number>();
  for (const order of orders) {
    byMonth.set(order.createdAt.slice(0, 7), (byMonth.get(order.createdAt.slice(0, 7)) || 0) + order.net);
    const place = firm.locations.find((item) => order.note.includes(item.label))?.label || firm.locations[0]?.label || "—";
    byPlace.set(place, (byPlace.get(place) || 0) + order.net);
    for (const item of order.items) {
      const row = bySku.get(item.sku) || { name: item.name, qty: 0, net: 0 };
      row.qty += item.qty;
      row.net += item.lineNet;
      bySku.set(item.sku, row);
    }
  }
  const dates = orders.map((order) => Date.parse(order.createdAt)).sort((a, b) => a - b);
  let gap = 0;
  if (dates.length > 1) {
    for (let index = 1; index < dates.length; index += 1) gap += (dates[index] - dates[index - 1]) / 86400000;
    gap = Math.round(gap / (dates.length - 1));
  }
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Card title="Po mesecu">{[...byMonth.entries()].map(([month, value]) => <p key={month}>{month}: {formatMoney(value)}</p>)}</Card>
      <Card title="Najčešće naručivano">{[...bySku.values()].sort((a, b) => b.qty - a.qty).map((row) => <p key={row.name}>{row.name}: {row.qty} · {formatMoney(row.net)}</p>)}</Card>
      <Card title="Po lokaciji">{[...byPlace.entries()].map(([place, value]) => <p key={place}>{place}: {formatMoney(value)}</p>)}</Card>
      <Card title="Razmak nabavke"><p>{gap ? `Prosek ${gap} dana između porudžbina.` : "Treba bar dve porudžbine."}</p></Card>
    </div>
  );
}

function Prices({ firm, data }: { firm: Firm; data: OfficeData }) {
  const [sku, setSku] = useState("dezanol-02");
  const [qty, setQty] = useState(1);
  const line = useMemo(() => priceLines({ id: firm.id, group: firm.group }, [{ sku, qty }], data.contracts, data.promos).lines[0], [firm.id, firm.group, sku, qty, data.contracts, data.promos]);
  const own = data.contracts.filter((row) => row.companyId === firm.id);
  const promos = data.promos.filter((promo) => !promo.groups || promo.groups.includes(firm.group) || promo.companyIds?.includes(firm.id));
  return (
    <Card title="Cenovnik ove firme">
      <p>Grupa {groups[firm.group].name}. Prvo važi ugovorena cena, zatim grupa, pa osnovni cenovnik.</p>
      {own.map((row) => <p key={row.id}>{row.sku}: {formatMoney(row.unitNet)} do {row.validTo}</p>)}
      {promos.map((promo) => <p key={promo.id}>{promo.label} · {promo.validFrom} – {promo.validTo}</p>)}
      <div className="mt-2 flex flex-wrap gap-2">
        <select className="h-10 rounded-lg border border-white/15 bg-transparent px-2" value={sku} onChange={(event) => setSku(event.target.value)} aria-label="Artikal">{tradeSkus.map((item) => <option key={item.sku} value={item.sku}>{item.name}</option>)}</select>
        <Input className="w-24" type="number" min={1} value={qty} onChange={(event) => setQty(Number(event.target.value))} aria-label="Količina" />
      </div>
      <p>{line ? `${formatMoney(line.unitNet)} neto · ${line.discountLabel} · ${line.source}` : "Cena ide na ponudu."}</p>
    </Card>
  );
}

function People({ firm, people, onInvite, pending, run }: { firm: Firm; people: OfficeAccount[]; onInvite: () => void; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  return (
    <div className="grid gap-3">
      <Card title="Korisnici">
        {people.map((person) => (
          <div key={person.id} className="flex flex-wrap items-center justify-between gap-2">
            <span>{person.name} · {person.email} · {person.companyRole || "korisnik"} · {person.status}</span>
            <span className="flex gap-2">
              <Button variant="outline" disabled={pending} onClick={() => run({ action: "staff-user", userId: person.id, step: "resend" })}>Pozivnica</Button>
              <Button variant="outline" disabled={pending} onClick={() => run({ action: "staff-user", userId: person.id, status: person.status === "suspended" ? "active" : "suspended", reason: person.status === "suspended" ? "Ponovo odobren pristup." : "Privremeno ukinut pristup ovom nalogu." })}>{person.status === "suspended" ? "Aktiviraj" : "Suspenduj"}</Button>
            </span>
          </div>
        ))}
        <Button variant="outline" onClick={onInvite}>Dodaj korisnika</Button>
      </Card>
      <Card title="Adrese isporuke">
        {firm.locations.map((place) => <p key={place.id}>{place.label}: {place.address}, {place.postal} {place.city}</p>)}
      </Card>
    </div>
  );
}

function Activity({ data, firm, orders, quotes }: { data: OfficeData; firm: Firm; orders: OfficeOrder[]; quotes: TradeQuote[] }) {
  const rows = [
    ...data.audit.filter((row) => row.companyId === firm.id || row.target === firm.id || orders.some((order) => order.id === row.target) || quotes.some((quote) => quote.id === row.target)).map((row) => ({ at: row.at, text: `${row.action}: ${row.target}. ${row.detail}` })),
    ...orders.map((order) => ({ at: order.createdAt, text: `Porudžbina ${order.id}, ${channelLabel[order.channel]}` })),
    ...quotes.map((quote) => ({ at: quote.createdAt, text: `Upit ${quote.id}, sada ${quote.status}` })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 20);
  return (
    <Card title="Hronologija, vidi je samo Eko Aqua">
      {firm.notes ? <p>Beleška: {firm.notes}</p> : null}
      {rows.map((row) => <p key={`${row.at}-${row.text}`}>{row.at.slice(0, 16).replace("T", " ")} · {row.text}</p>)}
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="glass rounded-2xl p-3"><p className="text-xs text-ink/70">{label}</p><p className="text-lg font-semibold">{value}</p></div>;
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="glass rounded-3xl p-4"><h3 className="font-semibold">{title}</h3><div className="mt-2 grid gap-2 text-sm">{children}</div></section>;
}

function shift(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
