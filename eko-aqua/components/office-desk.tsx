"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LogoutButton } from "@/components/access-forms";
import { AquaDesk } from "@/components/aqua-desk";
import { ClientCard } from "@/components/client-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OfficeData, OfficeOrder } from "@/lib/office-types";
import { billingLabel, channelLabel, payLabel } from "@/lib/office-types";
import { formatMoney } from "@/lib/paths";
import { groups, priceLines, tradeSkus } from "@/lib/trade-pricing";
import type { Locale } from "@/lib/types";

const menu = [
  ["pregled", "Pregled"],
  ["porudzbine", "Porudžbine"],
  ["klijenti", "Klijenti"],
  ["korisnici", "Korisnici"],
  ["ponude", "Ponude i upiti"],
  ["fakture", "Fakture"],
  ["katalog", "Katalog i akcije"],
  ["statistika", "Statistika"],
  ["sadrzaj", "Sadržaj sajta"],
  ["aqua", "AQUA"],
] as const;

function href(section: string) {
  return section === "pregled" ? "/admin/" : `/admin/${section}/`;
}

async function act(payload: Record<string, unknown>) {
  const response = await fetch("/api/trade/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new Error(data.error || "Zahtev nije prošao.");
}

export function OfficeDesk({ data }: { data: OfficeData }) {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const firm = data.firms.find((item) => item.id === data.companyId);
  const section = data.section === "klijent" && firm ? "klijent" : normalize(data.section);
  const hits = useMemo(() => search(data, query), [data, query]);

  async function run(payload: Record<string, unknown>) {
    setPending(true);
    setMessage("");
    try {
      await act(payload);
      window.location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Greška");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-water">Eko Aqua</p>
          <h1 className="text-3xl font-semibold">Administracija</h1>
        </div>
        <LogoutButton locale={data.locale as Locale} />
      </div>
      <label className="mt-4 block">
        <span className="sr-only">Pretraga</span>
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Firma, PIB, mejl, broj porudžbine, ponude ili fakture" />
      </label>
      {query.trim().length > 1 ? (
        <div className="glass mt-2 grid gap-1 rounded-2xl p-3 text-sm">
          {hits.length === 0 ? <p>Nema poklapanja.</p> : hits.map((hit) => <Link key={hit.href + hit.label} className="text-water" href={hit.href}>{hit.label}</Link>)}
        </div>
      ) : null}
      <nav className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {menu.map(([id, label]) => (
          <Link key={id} href={href(id)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${section === id ? "bg-white text-deep" : "glass"}`}>{label}</Link>
        ))}
      </nav>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      <div className="mt-4">
        {section === "klijent" && firm ? <ClientCard data={data} firm={firm} /> : null}
        {section === "pregled" ? <Overview data={data} /> : null}
        {section === "porudzbine" ? <Orders data={data} pending={pending} run={run} /> : null}
        {section === "klijenti" ? <Clients data={data} pending={pending} run={run} /> : null}
        {section === "korisnici" ? <Users data={data} pending={pending} run={run} /> : null}
        {section === "ponude" ? <Quotes data={data} pending={pending} run={run} /> : null}
        {section === "fakture" ? <Invoices data={data} pending={pending} run={run} /> : null}
        {section === "katalog" ? <Catalog data={data} pending={pending} run={run} /> : null}
        {section === "statistika" ? <Stats data={data} /> : null}
        {section === "sadrzaj" ? <Content data={data} pending={pending} run={run} /> : null}
        {section === "aqua" ? <AquaDesk /> : null}
      </div>
    </div>
  );
}

function normalize(section: string) {
  if (section === "red" || section === "pregled" || section === "") return "pregled";
  if (section === "kupci") return "klijenti";
  if (section === "cenovnici") return "katalog";
  return section;
}

function search(data: OfficeData, query: string) {
  const text = query.trim().toLowerCase();
  if (text.length < 2) return [];
  const hits: { href: string; label: string }[] = [];
  for (const firm of data.firms) {
    if (`${firm.name} ${firm.pib}`.toLowerCase().includes(text)) hits.push({ href: `/admin/klijent/${firm.id}/`, label: `${firm.name} · PIB ${firm.pib}` });
  }
  for (const account of data.accounts) {
    if (account.email.toLowerCase().includes(text) || account.name.toLowerCase().includes(text)) {
      hits.push({ href: account.companyId ? `/admin/klijent/${account.companyId}/` : "/admin/korisnici/", label: `${account.name} · ${account.email}` });
    }
  }
  for (const order of data.orders) {
    if (order.id.toLowerCase().includes(text)) hits.push({ href: order.companyId ? `/admin/klijent/${order.companyId}/` : "/admin/porudzbine/", label: `Porudžbina ${order.id}` });
  }
  for (const quote of data.quotes) {
    if (quote.id.toLowerCase().includes(text)) hits.push({ href: `/admin/klijent/${quote.companyId}/`, label: `Ponuda ${quote.id}` });
  }
  for (const doc of data.documents) {
    if (`${doc.id} ${doc.number}`.toLowerCase().includes(text)) hits.push({ href: `/admin/klijent/${doc.companyId}/`, label: `${doc.kind} ${doc.number}` });
  }
  return hits.slice(0, 12);
}

function Overview({ data }: { data: OfficeData }) {
  const fresh = data.orders.filter((order) => order.fulfillment === "new" && order.orderStatus !== "cancelled");
  const processing = data.orders.filter((order) => order.fulfillment === "processing" && order.orderStatus !== "cancelled");
  const signups = data.firms.filter((firm) => firm.status === "pending");
  const open = data.quotes.filter((quote) => quote.status === "new" || quote.status === "change");
  const soon = data.quotes.filter((quote) => quote.status === "sent" && quote.validUntil && quote.validUntil <= shift(7));
  const review = data.documents.filter((doc) => doc.status === "review");
  const tiles = [
    [String(fresh.length), "Nove porudžbine", "/admin/porudzbine/?filter=nova"],
    [String(processing.length), "Porudžbine za obradu", "/admin/porudzbine/?filter=obrada"],
    [String(signups.length), "Nove B2B registracije", "/admin/klijenti/?filter=pending"],
    [String(open.length + data.inquiries.length), "Otvoreni upiti", "/admin/ponude/?filter=otvoreno"],
    [String(soon.length), "Ponude pred istekom", "/admin/ponude/?filter=istice"],
    [String(review.length), "Dokumenta na odobrenju", "/admin/fakture/?filter=review"],
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tiles.map(([value, label, link]) => (
        <Link key={label} href={link} className="glass rounded-3xl p-4">
          <strong className="block text-3xl">{value}</strong>
          <span className="text-sm text-ink/75">{label}</span>
        </Link>
      ))}
    </div>
  );
}

function Orders({ data, pending, run }: ActionProps) {
  const [client, setClient] = useState(data.filter === "klijent" ? data.companyId : "");
  const [channel, setChannel] = useState("sve");
  const [orderStatus, setOrderStatus] = useState("");
  const [pay, setPay] = useState("");
  const [ship, setShip] = useState(data.filter === "nova" ? "new" : data.filter === "obrada" ? "processing" : "");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const shown = data.orders.filter((order) => {
    if (client && order.companyId !== client && order.pib !== data.firms.find((firm) => firm.id === client)?.pib) return false;
    if (channel !== "sve" && order.channel !== channel) return false;
    if (orderStatus && order.orderStatus !== orderStatus) return false;
    if (pay && order.paymentStatus !== pay) return false;
    if (ship && order.fulfillment !== ship) return false;
    if (from && order.createdAt.slice(0, 10) < from) return false;
    if (to && order.createdAt.slice(0, 10) > to) return false;
    if (data.focus && order.id !== data.focus) return false;
    return true;
  });
  return (
    <div className="grid gap-3">
      <div className="grid gap-2 md:grid-cols-3 xl:grid-cols-6">
        <select className="h-10 rounded-lg border border-white/15 bg-transparent px-2" value={client} onChange={(event) => setClient(event.target.value)} aria-label="Klijent"><option value="">Svi klijenti</option>{data.firms.map((firm) => <option key={firm.id} value={firm.id}>{firm.name}</option>)}</select>
        <select className="h-10 rounded-lg border border-white/15 bg-transparent px-2" value={channel} onChange={(event) => setChannel(event.target.value)} aria-label="Kanal"><option value="sve">Svi kanali</option><option value="sajt">Javni sajt</option><option value="portal">Portal</option><option value="ponuda">Iz ponude</option><option value="rucno">Ručno</option></select>
        <select className="h-10 rounded-lg border border-white/15 bg-transparent px-2" value={orderStatus} onChange={(event) => setOrderStatus(event.target.value)} aria-label="Status porudžbine"><option value="">Status porudžbine</option><option value="confirmed">confirmed</option><option value="processing">processing</option><option value="done">done</option><option value="cancelled">cancelled</option></select>
        <select className="h-10 rounded-lg border border-white/15 bg-transparent px-2" value={pay} onChange={(event) => setPay(event.target.value)} aria-label="Plaćanje"><option value="">Plaćanje</option><option value="unpaid">unpaid</option><option value="invoiced">invoiced</option><option value="paid">paid</option></select>
        <select className="h-10 rounded-lg border border-white/15 bg-transparent px-2" value={ship} onChange={(event) => setShip(event.target.value)} aria-label="Isporuka"><option value="">Isporuka</option><option value="new">new</option><option value="processing">processing</option><option value="shipped">shipped</option><option value="delivered">delivered</option></select>
        <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} aria-label="Od" />
      </div>
      <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} aria-label="Do" className="max-w-xs" />
      {shown.map((order) => <OrderRow key={order.id} order={order} pending={pending} run={run} />)}
      {shown.length === 0 ? <p className="text-sm">Nema porudžbina za ovaj filter.</p> : null}
    </div>
  );
}

function OrderRow({ order, pending, run }: { order: OfficeOrder; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> }) {
  if (order.channel === "sajt") {
    return (
      <article className="glass rounded-3xl p-4 text-sm">
        <p className="font-semibold">{order.id} · {channelLabel[order.channel]} · {order.companyName}</p>
        <p>{order.createdAt.slice(0, 10)} · {formatMoney(order.gross)} sa PDV-om · {order.paymentStatus} · {order.fulfillment}</p>
        <p>{order.items.map((item) => `${item.qty}× ${item.name}`).join(", ")}</p>
      </article>
    );
  }
  return (
    <form className="glass grid gap-2 rounded-3xl p-4 text-sm" onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      void run({ action: "staff-order", orderId: order.id, orderStatus: String(form.get("orderStatus")), paymentStatus: String(form.get("paymentStatus")), fulfillment: String(form.get("fulfillment")), tracking: String(form.get("tracking")), internalNote: String(form.get("internalNote")) });
    }}>
      <p className="font-semibold">{order.id} · {channelLabel[order.channel]} · {order.companyName} · {formatMoney(order.net)} bez PDV-a</p>
      <p>{order.items.map((item) => `${item.qty}× ${item.name}`).join(", ")}</p>
      <div className="grid gap-2 md:grid-cols-3">
        <select name="orderStatus" defaultValue={order.orderStatus} className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Status"><option>confirmed</option><option>processing</option><option>done</option><option>cancelled</option></select>
        <select name="paymentStatus" defaultValue={order.paymentStatus} className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Plaćanje"><option>unpaid</option><option>invoiced</option><option>paid</option></select>
        <select name="fulfillment" defaultValue={order.fulfillment} className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Isporuka"><option>new</option><option>processing</option><option>shipped</option><option>delivered</option><option>cancelled</option></select>
      </div>
      <Input name="tracking" placeholder="Broj pošiljke" />
      <Input name="internalNote" placeholder="Interna beleška" />
      <Button type="submit" disabled={pending}>Sačuvaj</Button>
    </form>
  );
}

function Clients({ data, pending, run }: ActionProps) {
  const shown = data.firms.filter((firm) => !data.filter || firm.status === data.filter);
  return (
    <div className="grid gap-4">
      <form className="glass grid gap-2 rounded-3xl p-4 md:grid-cols-3" onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        void run(Object.fromEntries(form.entries()));
      }}>
        <h2 className="md:col-span-3 font-semibold">Nova firma</h2>
        <input type="hidden" name="action" value="staff-create-firm" />
        <Input name="name" placeholder="Naziv" required />
        <Input name="pib" placeholder="PIB" required />
        <select name="group" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Cenovnik">{Object.entries(groups).map(([id, group]) => <option key={id} value={id}>{group.name}</option>)}</select>
        <Input name="salesRep" placeholder="Komercijalista" />
        <Input name="contactName" placeholder="Glavni kontakt" />
        <Input name="userEmail" type="email" placeholder="Email prvog korisnika" />
        <select name="companyRole" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Uloga prvog korisnika"><option value="administrator">Administrator</option><option value="nabavka">Nabavka</option><option value="finansije">Finansije</option></select>
        <Button type="submit" disabled={pending}>Otvori firmu i pošalji pozivnicu</Button>
      </form>
      {shown.map((firm) => (
        <article key={firm.id} className="glass flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
          <div>
            <Link className="text-lg font-semibold text-water" href={`/admin/klijent/${firm.id}/`}>{firm.name}</Link>
            <p className="text-sm">PIB {firm.pib} · {groups[firm.group].name} · {firm.status}</p>
          </div>
          {firm.status === "pending" ? (
            <span className="flex gap-2">
              <Button disabled={pending} onClick={() => run({ action: "staff-company", companyId: firm.id, status: "active", reason: "Odobrena registracija." })}>Odobri</Button>
              <Button variant="outline" disabled={pending} onClick={() => run({ action: "staff-company", companyId: firm.id, status: "suspended", reason: "Zahtev za registraciju je odbijen." })}>Odbij</Button>
            </span>
          ) : null}
        </article>
      ))}
    </div>
  );
}

function Users({ data, pending, run }: ActionProps) {
  const staff = data.accounts.filter((account) => account.role === "admin");
  const clients = data.accounts.filter((account) => account.role === "b2b");
  return (
    <div className="grid gap-4">
      <form className="glass grid gap-2 rounded-3xl p-4 md:grid-cols-4" onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        void run({ action: "staff-invite", name: String(form.get("name")), email: String(form.get("email")), staffRole: String(form.get("staffRole")) });
      }}>
        <h2 className="md:col-span-4 font-semibold">Zaposleni Eko Aqua</h2>
        <Input name="name" placeholder="Ime" required />
        <Input name="email" type="email" placeholder="Email" required />
        <select name="staffRole" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Uloga"><option value="prodaja">Prodaja</option><option value="finansije">Finansije</option><option value="sadrzaj">Sadržaj</option><option value="glavni">Glavni admin</option></select>
        <Button type="submit" disabled={pending}>Pozovi zaposlenog</Button>
      </form>
      <Card title="Zaposleni">{staff.map((account) => <p key={account.id}>{account.name} · {account.email} · {account.staffRole || "glavni"} · {account.status}</p>)}</Card>
      <Card title="Korisnici firmi">
        {clients.map((account) => (
          <div key={account.id} className="flex flex-wrap justify-between gap-2">
            <span>{account.name} · {account.email} · {account.companyRole || "—"} · {account.status}{account.statusReason ? ` · ${account.statusReason}` : ""}</span>
            <Button variant="outline" disabled={pending} onClick={() => run({ action: "staff-user", userId: account.id, step: "reset" })}>Reset lozinke</Button>
          </div>
        ))}
      </Card>
    </div>
  );
}

function Quotes({ data, pending, run }: ActionProps) {
  const day = new Date().toISOString().slice(0, 10);
  const shown = data.quotes.filter((quote) => {
    if (data.filter === "otvoreno") return quote.status === "new" || quote.status === "change" || quote.status === "preparing";
    if (data.filter === "istice") return quote.status === "sent" && Boolean(quote.validUntil) && quote.validUntil <= shift(7);
    if (data.focus) return quote.id === data.focus;
    return true;
  });
  return (
    <div className="grid gap-3">
      {data.inquiries.map((item) => <article key={item.id} className="glass rounded-3xl p-4 text-sm"><p className="font-semibold">Upit sa sajta {item.id}</p><p>{item.company} · {item.name} · {item.product} · {item.quantity}</p><p>{item.message}</p></article>)}
      {shown.map((quote) => {
        const firm = data.firms.find((item) => item.id === quote.companyId);
        return (
          <article key={quote.id} className="glass rounded-3xl p-4 text-sm">
            <p className="font-semibold">{quote.id} · {quote.status} · {firm?.name}</p>
            <p>{quote.note}</p>
            <p>{quote.items.map((item) => `${item.qty} × ${item.name} ${item.unitNet ? formatMoney(item.unitNet) : ""}`).join(", ")}</p>
            {quote.validUntil ? <p>Važi do {quote.validUntil}{quote.validUntil < day ? " · istekla" : ""}</p> : null}
            {quote.orderId ? <p>Porudžbina {quote.orderId}</p> : null}
            {quote.status === "new" ? <Button disabled={pending} onClick={() => run({ action: "staff-quote", quoteId: quote.id, step: "take" })}>Preuzmi upit</Button> : null}
            <Link className="text-water" href={`/admin/klijent/${quote.companyId}/`}>Otvori karticu</Link>
          </article>
        );
      })}
    </div>
  );
}

function Invoices({ data, pending, run }: ActionProps) {
  const shown = data.documents.filter((doc) => !data.filter || doc.status === data.filter);
  return (
    <div className="grid gap-3">
      {shown.map((doc) => (
        <article key={doc.id} className="glass rounded-3xl p-4 text-sm">
          <p className="font-semibold">{doc.number} · {doc.kind} · {data.firms.find((firm) => firm.id === doc.companyId)?.name}</p>
          <p>{billingLabel[doc.status]} · {payLabel[doc.payStatus]} · {formatMoney(doc.gross)}{doc.orderId ? ` · ${doc.orderId}` : ""}</p>
          {doc.reviewer ? <p>Pregledao {doc.reviewer} {doc.reviewedAt.slice(0, 10)}</p> : null}
          {doc.returnReason ? <p>Razlog: {doc.returnReason}</p> : null}
          <div className="mt-2 flex flex-wrap gap-2">
            {doc.status === "review" ? <Button disabled={pending} onClick={() => run({ action: "staff-document", step: "approve", documentId: doc.id })}>Odobri</Button> : null}
            {doc.status === "review" ? <Button variant="outline" disabled={pending} onClick={() => run({ action: "staff-document", step: "return", documentId: doc.id, reason: "Vrati na proveru iznosa." })}>Vrati na doradu</Button> : null}
            <Link className="self-center text-water" href={`/admin/klijent/${doc.companyId}/`}>Karton</Link>
          </div>
        </article>
      ))}
    </div>
  );
}

function Catalog({ data, pending, run }: ActionProps) {
  const [companyId, setCompanyId] = useState(data.firms.find((firm) => firm.status === "active")?.id || "");
  const firm = data.firms.find((item) => item.id === companyId);
  return (
    <div className="grid gap-3">
      <select className="h-10 max-w-md rounded-lg border border-white/15 bg-transparent px-2" value={companyId} onChange={(event) => setCompanyId(event.target.value)} aria-label="Testni kupac">{data.firms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <tbody>
            {tradeSkus.map((item) => {
              const line = firm && item.baseNet != null ? priceLines({ id: firm.id, group: firm.group }, [{ sku: item.sku, qty: 1 }], data.contracts, data.promos).lines[0] : null;
              return <tr key={item.sku} className="border-t border-white/10"><td className="py-2">{item.name}</td><td>{item.orderMode === "quote" ? "Zatraži ponudu" : line ? `${formatMoney(line.unitNet)} · ${line.discountLabel}` : "—"}</td></tr>;
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-ink/70">Akcije: {data.promos.map((promo) => promo.label).join(" · ")}</p>
      <form className="glass grid gap-2 rounded-3xl p-4 md:grid-cols-3" onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        void run({ action: "staff-promo", companyId, sku: String(form.get("sku")), percent: Number(form.get("percent")), label: String(form.get("label")), validFrom: String(form.get("validFrom")), validTo: String(form.get("validTo")) });
      }}>
        <Input name="label" placeholder="Naziv akcije" required />
        <select name="sku" className="h-10 rounded-lg border border-white/15 bg-transparent px-2" aria-label="Artikal">{tradeSkus.filter((item) => item.allowPromo).map((item) => <option key={item.sku} value={item.sku}>{item.sku}</option>)}</select>
        <Input name="percent" type="number" min={1} max={40} placeholder="%" required />
        <Input name="validFrom" type="date" required defaultValue="2026-11-25" />
        <Input name="validTo" type="date" required defaultValue="2026-12-31" />
        <Button type="submit" disabled={pending}>Objavi akciju</Button>
      </form>
    </div>
  );
}

function Stats({ data }: { data: OfficeData }) {
  const confirmed = data.orders.filter((order) => order.orderStatus !== "cancelled");
  const net = confirmed.reduce((sum, order) => sum + order.net, 0);
  const byChannel = (channel: OfficeOrder["channel"]) => confirmed.filter((order) => order.channel === channel);
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Link className="glass rounded-3xl p-4" href="/admin/porudzbine/"><strong className="block text-2xl">{formatMoney(net)}</strong><span className="text-sm">Potvrđeno bez PDV-a, {confirmed.length} porudžbina</span></Link>
      {(["sajt", "portal", "ponuda", "rucno"] as const).map((channel) => (
        <Link key={channel} className="glass rounded-3xl p-4" href="/admin/porudzbine/"><strong className="block text-2xl">{byChannel(channel).length}</strong><span className="text-sm">{channelLabel[channel]}</span></Link>
      ))}
      <Link className="glass rounded-3xl p-4" href="/admin/klijenti/"><strong className="block text-2xl">{data.firms.filter((firm) => firm.status === "active").length}</strong><span className="text-sm">Aktivni klijenti</span></Link>
    </div>
  );
}

function Content({ data, pending, run }: ActionProps) {
  return (
    <div className="grid gap-4">
      <form className="glass grid gap-2 rounded-3xl p-4" onSubmit={(event) => {
        event.preventDefault();
        void run({ action: "staff-notice", text: String(new FormData(event.currentTarget).get("text") || "") });
      }}>
        <h2 className="font-semibold">Obaveštenje na početnoj</h2>
        <Input name="text" defaultValue={data.notice} placeholder="Kratka vest za javni sajt" />
        <Button type="submit" disabled={pending}>Sačuvaj</Button>
      </form>
      <Card title="Stranice">{data.pages.map((page) => <a key={page.href} href={page.href}>{page.title}</a>)}</Card>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="glass rounded-3xl p-4"><h2 className="font-semibold">{title}</h2><div className="mt-2 grid gap-2 text-sm">{children}</div></section>;
}

function shift(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

type ActionProps = { data: OfficeData; pending: boolean; run: (payload: Record<string, unknown>) => Promise<void> };
