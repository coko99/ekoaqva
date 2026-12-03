import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { company as house } from "@/lib/catalog";
import { clean } from "@/lib/text";
import { listUsers, newId, saveUser, updateUserStatus, type CompanyRole, type StaffRole, type UserRecord } from "@/lib/store";
import { skuByCode } from "@/lib/trade-pricing";
import {
  audit,
  canOrder,
  firmById,
  firmForUser,
  issueInvite,
  listDocuments,
  renewInvite,
  listFirms,
  listQuotes,
  listTradeOrders,
  notify,
  priceForFirm,
  saveDocuments,
  saveFirms,
  type BillingDoc,
  type BillingPay,
  saveQuotes,
  saveSiteNotice,
  saveTradeOrders,
  type Firm,
  type TradeOrder,
  type TradeQuote,
} from "@/lib/trade-store";

function deny(message: string, status = 403) {
  return NextResponse.json({ error: message }, { status });
}

function actor(user: UserRecord) {
  return `${user.name} <${user.email}>`;
}

function placeOrder(input: {
  firm: Firm;
  user: UserRecord;
  rows: { sku: string; qty: number }[];
  delivery: "courier" | "pickup";
  locationId: string;
  contactName: string;
  contactPhone: string;
  customerRef: string;
  note: string;
  channel: TradeOrder["channel"];
  quoteId: string;
}) {
  const priced = priceForFirm(input.firm, input.rows);
  if (priced.lines.length === 0 || priced.lines.some((line) => line.orderMode !== "buy")) {
    return { error: "U korpi je artikal koji ide na ponudu, ili je količina prazna." };
  }
  const order: TradeOrder = {
    id: newId("POR"),
    companyId: input.firm.id,
    userId: input.user.id,
    channel: input.channel,
    quoteId: input.quoteId,
    createdAt: new Date().toISOString(),
    items: priced.lines,
    net: priced.net,
    vat: priced.vat,
    gross: priced.gross,
    delivery: input.delivery,
    locationId: input.locationId,
    contactName: input.contactName,
    contactPhone: input.contactPhone,
    customerRef: input.customerRef,
    note: input.note,
    orderStatus: "confirmed",
    paymentStatus: "unpaid",
    fulfillment: "new",
    tracking: "",
    internalNote: "",
  };
  const orders = listTradeOrders();
  orders.push(order);
  saveTradeOrders(orders);
  const text = [
    `Porudžbina ${order.id}`,
    input.firm.name,
    ...order.items.map((item) => `${item.qty} × ${item.name} po ${item.unitNet} RSD neto (${item.discountLabel})`),
    `Bez PDV-a ${order.net} RSD, PDV ${order.vat} RSD, ukupno ${order.gross} RSD`,
  ].join("\n");
  notify(input.user.email, `Porudžbina ${order.id}`, text, "trade-order-buyer");
  notify(house.email, `Nova B2B porudžbina ${order.id}`, text, "trade-order-seller");
  audit(actor(input.user), "porudzbina", order.id, input.channel);
  return { order };
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return deny("Prijavite se.", 401);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return deny("Neispravan zahtev.", 400);
  const action = clean(body.action, 40);
  const staff = user.role === "admin";
  const firm = staff ? firmById(clean(body.companyId, 40)) : firmForUser(user);
  if (!staff && (!firm || firm.status !== "active")) return deny("Firma nije odobrena.");

  if (action === "order" || action === "repeat") {
    if (!firm || staff && !firm) return deny("Izaberite firmu.");
    if (!staff && !canOrder(user.companyRole)) return deny("Ova uloga ne šalje porudžbine.");
    const target = firm as Firm;
    const rows = action === "repeat"
      ? (listTradeOrders().filter((order) => order.companyId === target.id).at(-1)?.items.map((item) => ({ sku: item.sku, qty: item.qty })) ?? [])
      : Array.isArray(body.items)
        ? body.items.map((item) => ({
            sku: clean((item as { sku?: unknown }).sku, 40),
            qty: Number((item as { qty?: unknown }).qty),
          }))
        : [];
    const result = placeOrder({
      firm: target,
      user,
      rows,
      delivery: body.delivery === "pickup" ? "pickup" : "courier",
      locationId: clean(body.locationId, 40) || target.locations[0]?.id || "",
      contactName: clean(body.contactName, 80) || user.name,
      contactPhone: clean(body.contactPhone, 30) || user.phone,
      customerRef: clean(body.customerRef, 40),
      note: clean(body.note, 800),
      channel: "portal",
      quoteId: "",
    });
    if ("error" in result && result.error) return deny(result.error, 400);
    return NextResponse.json({ id: result.order?.id, gross: result.order?.gross });
  }

  if (action === "quote-request") {
    if (!firm) return deny("Firma nije pronađena.");
    if (!staff && !canOrder(user.companyRole)) return deny("Ova uloga ne šalje upite.");
    const rows = Array.isArray(body.items) ? body.items : [];
    const items = rows
      .map((item) => {
        const sku = clean((item as { sku?: unknown }).sku, 40);
        const known = skuByCode(sku);
        return known ? { sku, name: known.name, qty: Number((item as { qty?: unknown }).qty) || known.minQty, unitNet: 0 } : null;
      })
      .filter((item): item is { sku: string; name: string; qty: number; unitNet: number } => Boolean(item && item.qty > 0));
    if (items.length === 0) return deny("Dodajte bar jedan artikal.", 400);
    const quote: TradeQuote = {
      id: newId("PON"),
      companyId: firm.id,
      userId: user.id,
      status: "new",
      createdAt: new Date().toISOString(),
      sentAt: "",
      validUntil: "",
      decidedAt: "",
      locationId: clean(body.locationId, 40) || firm.locations[0]?.id || "",
      note: clean(body.note, 800),
      deliveryTerms: "",
      items,
      orderId: "",
    };
    const quotes = listQuotes();
    quotes.push(quote);
    saveQuotes(quotes);
    notify(house.email, `Novi upit ${quote.id}`, `${firm.name}\n${quote.note}\n${items.map((item) => `${item.qty} × ${item.name}`).join("\n")}`, "trade-quote-new");
    audit(actor(user), "upit", quote.id, firm.name);
    return NextResponse.json({ id: quote.id });
  }

  if (action === "quote-decide") {
    if (!firm) return deny("Firma nije pronađena.");
    const quotes = listQuotes();
    const quote = quotes.find((item) => item.id === clean(body.quoteId, 40) && item.companyId === firm.id);
    if (!quote || quote.status !== "sent") return deny("Ponuda nije spremna za odluku.", 400);
    const decision = clean(body.decision, 20);
    if (decision === "change") {
      quote.status = "change";
      quote.note = `${quote.note}\nIzmena: ${clean(body.note, 400)}`.trim();
      quote.decidedAt = new Date().toISOString();
      saveQuotes(quotes);
      notify(house.email, `Izmena ponude ${quote.id}`, quote.note, "trade-quote-change");
      audit(actor(user), "ponuda-izmena", quote.id, clean(body.note, 200));
      return NextResponse.json({ ok: true });
    }
    if (decision !== "accept") return deny("Nepoznata odluka.", 400);
    if (!canOrder(user.companyRole) && !staff) return deny("Ova uloga ne prihvata ponudu.");
    if (quote.validUntil && quote.validUntil < new Date().toISOString().slice(0, 10)) {
      quote.status = "expired";
      saveQuotes(quotes);
      return deny("Ponuda je istekla.", 400);
    }
    if (quote.items.some((item) => item.unitNet <= 0)) return deny("Ponuda još nema cene.", 400);
    const frozen: TradeOrder = {
      id: newId("POR"),
      companyId: firm.id,
      userId: user.id,
      channel: "quote",
      quoteId: quote.id,
      createdAt: new Date().toISOString(),
      items: quote.items.map((item) => {
        const lineNet = item.unitNet * item.qty;
        const vat = Math.round(lineNet * 0.2);
        const known = skuByCode(item.sku);
        return {
          sku: item.sku,
          name: item.name,
          qty: item.qty,
          unit: known?.unit || "kom",
          listNet: item.unitNet,
          unitNet: item.unitNet,
          discountPercent: 0,
          discountLabel: "Uslovi prihvaćene ponude",
          source: "ugovor" as const,
          lineNet,
          vat,
          lineGross: lineNet + vat,
          availability: known?.availability || "",
          orderMode: known?.orderMode || "quote",
          image: known?.image || "",
        };
      }),
      net: 0,
      vat: 0,
      gross: 0,
      delivery: "courier",
      locationId: quote.locationId,
      contactName: user.name,
      contactPhone: user.phone,
      customerRef: quote.id,
      note: `Prihvaćena ponuda ${quote.id}`,
      orderStatus: "confirmed",
      paymentStatus: "unpaid",
      fulfillment: "new",
      tracking: "",
      internalNote: "",
    };
    frozen.net = frozen.items.reduce((sum, item) => sum + item.lineNet, 0);
    frozen.vat = frozen.items.reduce((sum, item) => sum + item.vat, 0);
    frozen.gross = frozen.net + frozen.vat;
    const orders = listTradeOrders();
    orders.push(frozen);
    saveTradeOrders(orders);
    quote.status = "accepted";
    quote.orderId = frozen.id;
    quote.decidedAt = new Date().toISOString();
    saveQuotes(quotes);
    notify(house.email, `Prihvaćena ponuda ${quote.id}`, `Porudžbina ${frozen.id}`, "trade-quote-accepted");
    notify(user.email, `Ponuda ${quote.id} je prihvaćena`, `Nastala je porudžbina ${frozen.id}`, "trade-quote-accepted-buyer");
    audit(actor(user), "ponuda-prihvacena", quote.id, frozen.id);
    return NextResponse.json({ id: frozen.id });
  }

  if (action === "invite") {
    if (!firm || (user.companyRole && user.companyRole !== "administrator")) return deny("Samo administrator firme poziva kolege.");
    const companyRole = clean(body.companyRole, 20) as CompanyRole;
    if (!["administrator", "nabavka", "finansije", "odobravalac"].includes(companyRole)) return deny("Nepoznata uloga.", 400);
    const result = issueInvite({
      email: clean(body.email, 120),
      name: clean(body.name, 80),
      phone: clean(body.phone, 30),
      company: firm,
      companyRole,
      actor: actor(user),
    });
    if ("error" in result && result.error) return deny(result.error, 400);
    return NextResponse.json({ ok: true });
  }

  if (!staff) return deny("Samo Eko Aqua.");

  if (action === "staff-quote") {
    const quotes = listQuotes();
    const quote = quotes.find((item) => item.id === clean(body.quoteId, 40));
    const owner = quote ? firmById(quote.companyId) : null;
    if (!quote || !owner) return deny("Ponuda nije pronađena.", 404);
    const step = clean(body.step, 20);
    if (step === "take") {
      quote.status = "preparing";
      saveQuotes(quotes);
      audit(actor(user), "ponuda-preuzeta", quote.id, "");
      return NextResponse.json({ ok: true });
    }
    const items = Array.isArray(body.items) ? body.items : quote.items;
    quote.items = items.map((item) => {
      const sku = clean((item as { sku?: unknown }).sku, 40);
      const known = skuByCode(sku);
      return {
        sku,
        name: known?.name || clean((item as { name?: unknown }).name, 120),
        qty: Number((item as { qty?: unknown }).qty) || 1,
        unitNet: Math.max(0, Math.round(Number((item as { unitNet?: unknown }).unitNet) || 0)),
      };
    });
    quote.deliveryTerms = clean(body.deliveryTerms, 200);
    quote.note = clean(body.note, 800) || quote.note;
    quote.validUntil = clean(body.validUntil, 10);
    quote.status = "sent";
    quote.sentAt = new Date().toISOString();
    saveQuotes(quotes);
    const buyer = listUsers().find((item) => item.id === quote.userId);
    notify(buyer?.email || house.email, `Ponuda ${quote.id}`, `${owner.name}\nVaži do ${quote.validUntil}\n${quote.items.map((item) => `${item.qty} × ${item.name} po ${item.unitNet}`).join("\n")}`, "trade-quote-sent");
    audit(actor(user), "ponuda-poslata", quote.id, quote.validUntil);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-order") {
    const orders = listTradeOrders();
    const order = orders.find((item) => item.id === clean(body.orderId, 40));
    if (!order) return deny("Porudžbina nije pronađena.", 404);
    const before = `${order.orderStatus}/${order.paymentStatus}/${order.fulfillment}`;
    if (body.orderStatus) order.orderStatus = clean(body.orderStatus, 20) as TradeOrder["orderStatus"];
    if (body.paymentStatus) order.paymentStatus = clean(body.paymentStatus, 20) as TradeOrder["paymentStatus"];
    if (body.fulfillment) order.fulfillment = clean(body.fulfillment, 20) as TradeOrder["fulfillment"];
    order.tracking = clean(body.tracking, 80) || order.tracking;
    order.internalNote = clean(body.internalNote, 400) || order.internalNote;
    saveTradeOrders(orders);
    const buyer = listUsers().find((item) => item.id === order.userId);
    if (buyer) notify(buyer.email, `Status porudžbine ${order.id}`, `Porudžbina: ${order.orderStatus}. Plaćanje: ${order.paymentStatus}. Isporuka: ${order.fulfillment}. ${order.tracking}`, "trade-order-status");
    audit(actor(user), "status-porudzbine", order.id, `${before} → ${order.orderStatus}/${order.paymentStatus}/${order.fulfillment}`);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-company") {
    const firms = listFirms();
    const target = firms.find((item) => item.id === clean(body.companyId, 40));
    if (!target) return deny("Firma nije pronađena.", 404);
    const previous = target.status;
    if (body.status) {
      const next = clean(body.status, 20) as Firm["status"];
      if (!["active", "pending", "suspended"].includes(next)) return deny("Nepoznat status.", 400);
      const reason = clean(body.reason, 200);
      if (next !== previous && reason.length < 3) return deny("Upišite razlog promene statusa.", 400);
      target.status = next;
      target.statusReason = reason;
      target.statusAt = new Date().toISOString();
      target.statusBy = user.email;
    }
    if (body.group) target.group = clean(body.group, 20) as Firm["group"];
    if (body.salesRep !== undefined) target.salesRep = clean(body.salesRep, 80);
    if (body.notes !== undefined) target.notes = clean(body.notes, 800);
    if (body.name) target.name = clean(body.name, 120);
    if (body.pib) target.pib = clean(body.pib, 20);
    if (body.contactName !== undefined) target.contactName = clean(body.contactName, 80);
    if (body.contactEmail !== undefined) target.contactEmail = clean(body.contactEmail, 120);
    if (body.contactPhone !== undefined) target.contactPhone = clean(body.contactPhone, 30);
    saveFirms(firms);
    if (target.status === "active" && previous !== "active") {
      for (const account of listUsers()) {
        if (account.companyId === target.id && account.status === "pending") updateUserStatus(account.id, "active");
      }
    }
    audit(actor(user), "firma", target.id, `${previous} → ${target.status}. ${target.statusReason || ""}`.trim(), target.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-contract") {
    const { saveExtraContracts, listContracts } = await import("@/lib/trade-store");
    const row = {
      id: newId("UG"),
      companyId: clean(body.companyId, 40),
      sku: clean(body.sku, 40),
      unitNet: Math.round(Number(body.unitNet) || 0),
      validFrom: clean(body.validFrom, 10),
      validTo: clean(body.validTo, 10),
    };
    const extras = listContracts().filter((item) => item.id.startsWith("UG"));
    saveExtraContracts([...extras.filter((item) => !(item.companyId === row.companyId && item.sku === row.sku)), row]);
    audit(actor(user), "ugovorena-cena", row.companyId, `${row.sku} ${row.unitNet}`);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-promo") {
    const { listPromos, saveExtraPromos } = await import("@/lib/trade-store");
    const promo = {
      id: newId("AKC"),
      kind: "time" as const,
      label: clean(body.label, 80) || "Akcija",
      sku: clean(body.sku, 40),
      percent: Math.min(40, Math.max(1, Math.round(Number(body.percent) || 0))),
      validFrom: clean(body.validFrom, 10),
      validTo: clean(body.validTo, 10),
      companyIds: clean(body.companyId, 40) ? [clean(body.companyId, 40)] : undefined,
    };
    const extras = listPromos().filter((item) => item.id.startsWith("AKC"));
    saveExtraPromos([...extras, promo]);
    audit(actor(user), "akcija", promo.id, `${promo.sku} ${promo.percent}%`);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-manual") {
    const target = firmById(clean(body.companyId, 40));
    if (!target || target.status !== "active") return deny("Firma nije aktivna.", 400);
    const rows = Array.isArray(body.items)
      ? body.items.map((item) => ({ sku: clean((item as { sku?: unknown }).sku, 40), qty: Number((item as { qty?: unknown }).qty) }))
      : [];
    const result = placeOrder({
      firm: target,
      user,
      rows,
      delivery: body.delivery === "pickup" ? "pickup" : "courier",
      locationId: clean(body.locationId, 40) || target.locations[0]?.id || "",
      contactName: clean(body.contactName, 80) || target.name,
      contactPhone: clean(body.contactPhone, 30),
      customerRef: clean(body.customerRef, 40),
      note: clean(body.note, 400) || "Ručni unos, telefon ili mejl.",
      channel: "manual",
      quoteId: "",
    });
    if ("error" in result && result.error) return deny(result.error, 400);
    if (result.order) result.order.channel = "manual";
    const orders = listTradeOrders();
    const saved = orders.find((item) => item.id === result.order?.id);
    if (saved) {
      saved.channel = "manual";
      saveTradeOrders(orders);
    }
    audit(actor(user), "rucna-porudzbina", result.order?.id || "", target.name);
    return NextResponse.json({ id: result.order?.id });
  }

  if (action === "staff-create-firm") {
    const name = clean(body.name, 120);
    const pib = clean(body.pib, 20);
    if (name.length < 2 || pib.length < 8) return deny("Proverite naziv i PIB.", 400);
    if (listFirms().some((item) => item.pib === pib)) return deny("Firma sa tim PIB-om već postoji.", 409);
    const firm: Firm = {
      id: newId("FIR"),
      name,
      pib,
      group: (clean(body.group, 20) || "standard") as Firm["group"],
      status: "active",
      salesRep: clean(body.salesRep, 80),
      notes: clean(body.notes, 800),
      locations: clean(body.address, 120)
        ? [{ id: newId("LOK"), label: clean(body.locationLabel, 80) || "Sedište", address: clean(body.address, 120), city: clean(body.city, 60), postal: clean(body.postal, 10) }]
        : [],
      favorites: [],
      createdAt: new Date().toISOString(),
      contactName: clean(body.contactName, 80),
      contactEmail: clean(body.contactEmail, 120),
      contactPhone: clean(body.contactPhone, 30),
      statusReason: "Ručno otvorena kartica",
      statusAt: new Date().toISOString(),
      statusBy: user.email,
    };
    const firms = listFirms();
    firms.push(firm);
    saveFirms(firms);
    audit(actor(user), "firma-kreirana", firm.id, firm.name, firm.id);
    if (clean(body.userEmail, 120)) {
      const invited = issueInvite({
        email: clean(body.userEmail, 120),
        name: clean(body.userName, 80) || firm.contactName || firm.name,
        phone: clean(body.userPhone, 30),
        company: firm,
        companyRole: (clean(body.companyRole, 20) || "administrator") as CompanyRole,
        actor: actor(user),
      });
      if ("error" in invited && invited.error) return NextResponse.json({ id: firm.id, warning: invited.error });
    }
    return NextResponse.json({ id: firm.id });
  }

  if (action === "staff-invite") {
    const staffRole = clean(body.staffRole, 20) as StaffRole;
    const companyRole = clean(body.companyRole, 20) as CompanyRole;
    const company = firmById(clean(body.companyId, 40));
    if (staffRole) {
      if (!["glavni", "prodaja", "finansije", "sadrzaj"].includes(staffRole)) return deny("Nepoznata uloga zaposlenog.", 400);
      const invited = issueInvite({ email: clean(body.email, 120), name: clean(body.name, 80), phone: clean(body.phone, 30), staffRole, actor: actor(user) });
      if ("error" in invited && invited.error) return deny(invited.error, 400);
      return NextResponse.json({ ok: true });
    }
    if (!company) return deny("Izaberite firmu.", 400);
    if (!["administrator", "nabavka", "finansije", "odobravalac"].includes(companyRole)) return deny("Nepoznata uloga.", 400);
    const invited = issueInvite({
      email: clean(body.email, 120),
      name: clean(body.name, 80),
      phone: clean(body.phone, 30),
      company,
      companyRole,
      actor: actor(user),
    });
    if ("error" in invited && invited.error) return deny(invited.error, 400);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-user") {
    const account = listUsers().find((item) => item.id === clean(body.userId, 40));
    if (!account) return deny("Korisnik nije pronađen.", 404);
    if (account.id === user.id) return deny("Ne možete da menjate sopstveni nalog ovde.", 400);
    const step = clean(body.step, 20);
    if (step === "resend" || step === "reset") {
      const sent = renewInvite(account.id, actor(user));
      if ("error" in sent && sent.error) return deny(sent.error, 400);
      return NextResponse.json({ ok: true });
    }
    const reason = clean(body.reason, 200);
    if (body.status) {
      const next = clean(body.status, 20) as UserRecord["status"];
      if (!["active", "suspended", "pending"].includes(next)) return deny("Nepoznat status.", 400);
      if (next !== account.status && reason.length < 3) return deny("Upišite razlog promene statusa.", 400);
      account.status = next;
      account.statusReason = reason;
      account.statusAt = new Date().toISOString();
      account.statusBy = user.email;
    }
    if (account.role === "b2b" && body.companyRole) account.companyRole = clean(body.companyRole, 20) as CompanyRole;
    if (account.role === "admin" && body.staffRole) account.staffRole = clean(body.staffRole, 20) as StaffRole;
    saveUser(account);
    audit(actor(user), "korisnik", account.email, `${account.status}. ${account.statusReason || ""}`.trim(), account.companyId || "");
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-location") {
    const firms = listFirms();
    const target = firms.find((item) => item.id === clean(body.companyId, 40));
    if (!target) return deny("Firma nije pronađena.", 404);
    target.locations.push({
      id: newId("LOK"),
      label: clean(body.label, 80) || "Lokacija",
      address: clean(body.address, 120),
      city: clean(body.city, 60),
      postal: clean(body.postal, 10),
    });
    saveFirms(firms);
    audit(actor(user), "lokacija", target.id, target.locations.at(-1)?.label || "", target.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-document") {
    const docs = listDocuments();
    const step = clean(body.step, 20);
    if (step === "create") {
      const owner = firmById(clean(body.companyId, 40));
      if (!owner) return deny("Firma nije pronađena.", 404);
      const net = Math.max(0, Math.round(Number(body.net) || 0));
      const vat = Math.round(net * 0.2);
      const doc: BillingDoc = {
        id: newId(clean(body.kind, 20) === "predracun" ? "PR" : clean(body.kind, 20) === "otpremnica" ? "OT" : "FA"),
        companyId: owner.id,
        orderId: clean(body.orderId, 40),
        kind: (clean(body.kind, 20) || "faktura") as BillingDoc["kind"],
        number: "",
        createdAt: new Date().toISOString(),
        status: "draft",
        payStatus: "unpaid",
        net,
        vat,
        gross: net + vat,
        paid: 0,
        showToCustomer: false,
        reviewer: "",
        reviewedAt: "",
        returnReason: "",
        note: clean(body.note, 400),
      };
      doc.number = doc.id;
      docs.push(doc);
      saveDocuments(docs);
      audit(actor(user), "dokument", doc.id, doc.kind, owner.id);
      return NextResponse.json({ id: doc.id });
    }
    const doc = docs.find((item) => item.id === clean(body.documentId, 40));
    if (!doc) return deny("Dokument nije pronađen.", 404);
    if (step === "submit") doc.status = "review";
    if (step === "approve") {
      doc.status = "approved";
      doc.reviewer = user.name;
      doc.reviewedAt = new Date().toISOString();
      doc.returnReason = "";
      doc.showToCustomer = body.showToCustomer !== false;
    }
    if (step === "return") {
      const reason = clean(body.reason, 200);
      if (reason.length < 3) return deny("Upišite razlog vraćanja.", 400);
      doc.status = "returned";
      doc.reviewer = user.name;
      doc.reviewedAt = new Date().toISOString();
      doc.returnReason = reason;
      doc.showToCustomer = false;
    }
    if (body.payStatus) doc.payStatus = clean(body.payStatus, 20) as BillingPay;
    if (body.paid !== undefined) doc.paid = Math.max(0, Math.round(Number(body.paid) || 0));
    if (doc.payStatus === "paid") doc.paid = doc.gross;
    if (doc.payStatus === "unpaid") doc.paid = 0;
    if (doc.payStatus === "partial" && (doc.paid <= 0 || doc.paid >= doc.gross)) doc.paid = Math.max(1, Math.round(doc.gross / 2));
    saveDocuments(docs);
    audit(actor(user), "dokument", doc.id, `${doc.status}, plaćanje ${doc.payStatus}. ${doc.returnReason}`, doc.companyId);
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-notice") {
    saveSiteNotice({ text: clean(body.text, 240), updatedAt: new Date().toISOString(), updatedBy: user.email });
    audit(actor(user), "sadrzaj", "naslovna", clean(body.text, 80));
    return NextResponse.json({ ok: true });
  }

  if (action === "staff-new-quote") {
    const owner = firmById(clean(body.companyId, 40));
    if (!owner) return deny("Firma nije pronađena.", 404);
    const known = skuByCode(clean(body.sku, 40));
    if (!known) return deny("Artikal nije pronađen.", 400);
    const quotes = listQuotes();
    const quote: TradeQuote = {
      id: newId("PON"),
      companyId: owner.id,
      userId: user.id,
      status: "preparing",
      createdAt: new Date().toISOString(),
      sentAt: "",
      validUntil: "",
      decidedAt: "",
      locationId: owner.locations[0]?.id || "",
      note: clean(body.note, 800),
      deliveryTerms: "",
      items: [{ sku: known.sku, name: known.name, qty: Math.max(1, Math.round(Number(body.qty) || 1)), unitNet: Math.max(0, Math.round(Number(body.unitNet) || 0)) }],
      orderId: "",
    };
    quotes.push(quote);
    saveQuotes(quotes);
    audit(actor(user), "ponuda-nacrt", quote.id, owner.name, owner.id);
    return NextResponse.json({ id: quote.id });
  }

  return deny("Nepoznata radnja.", 400);
}

