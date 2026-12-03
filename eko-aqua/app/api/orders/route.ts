import { NextResponse } from "next/server";
import { company, itemBySku } from "@/lib/catalog";
import { formatMoney } from "@/lib/paths";
import { newId, rateLimit, saveMail, saveOrder } from "@/lib/store";
import { clean, freshEnough, validEmail } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`order:${ip}`)) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte nekoliko minuta." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  if (clean(body.website, 80)) return NextResponse.json({ error: "Zahtev je odbijen." }, { status: 400 });
  if (!freshEnough(body.startedAt)) {
    return NextResponse.json({ error: "Obrazac je istekao. Osvežite stranicu." }, { status: 400 });
  }

  const locale = body.locale === "en" ? "en" : "sr";
  const sr = locale === "sr";
  const delivery = body.delivery === "pickup" ? "pickup" : body.delivery === "courier" ? "courier" : "";
  const payment = body.payment === "proforma" ? "proforma" : body.payment === "cod" ? "cod" : "";
  if (!delivery || !payment) {
    return NextResponse.json({ error: sr ? "Izaberite dostavu i plaćanje." : "Choose delivery and payment." }, { status: 400 });
  }
  if (body.country !== "RS") {
    return NextResponse.json({
      error: sr
        ? "Isporuku van Srbije ne radimo kroz korpu. Pošaljite upit."
        : "Delivery outside Serbia is not available in the cart. Send an enquiry.",
    }, { status: 400 });
  }

  const customer = {
    name: clean(body.name, 80),
    email: clean(body.email, 120).toLowerCase(),
    phone: clean(body.phone, 30),
    company: clean(body.company, 120),
    pib: clean(body.pib, 20),
    address: clean(body.address, 160),
    city: clean(body.city, 80),
    postal: clean(body.postal, 12),
    note: clean(body.note, 800),
  };
  if (customer.name.length < 2 || !validEmail(customer.email) || customer.phone.length < 6) {
    return NextResponse.json({ error: sr ? "Proverite ime, email i telefon." : "Check the name, email and phone." }, { status: 400 });
  }
  if (delivery === "courier" && (!customer.address || !customer.city || !customer.postal)) {
    return NextResponse.json({ error: sr ? "Za kurira trebaju adresa, grad i poštanski broj." : "Courier delivery needs an address, city and postal code." }, { status: 400 });
  }
  if (payment === "proforma" && (customer.company.length < 2 || customer.pib.length < 8)) {
    return NextResponse.json({ error: sr ? "Za predračun trebaju firma i PIB." : "A proforma needs the company and tax ID." }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
    return NextResponse.json({ error: sr ? "Korpa je prazna." : "The cart is empty." }, { status: 400 });
  }

  const items = [];
  let goodsTotal = 0;
  for (const raw of body.items) {
    if (!raw || typeof raw !== "object") {
      return NextResponse.json({ error: sr ? "Stavka nije ispravna." : "An item is invalid." }, { status: 400 });
    }
    const sku = clean((raw as { sku?: unknown }).sku, 40);
    const qty = Number((raw as { qty?: unknown }).qty);
    const product = itemBySku(sku);
    if (!product || !product.buyable || product.price == null) {
      return NextResponse.json({ error: sr ? "Artikal se ne može naručiti online." : "That item cannot be ordered online." }, { status: 400 });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return NextResponse.json({ error: sr ? "Količina nije ispravna." : "The quantity is invalid." }, { status: 400 });
    }
    goodsTotal += product.price * qty;
    items.push({ sku, name: product.name.sr, qty, price: product.price });
  }

  const order = {
    id: newId("EAS"),
    token: newId("T"),
    createdAt: new Date().toISOString(),
    locale,
    items,
    goodsTotal,
    delivery,
    payment,
    customer,
    channel: "shop",
    userId: "",
    discountPercent: 0,
  } as const;
  saveOrder(order);

  const lines = items
    .map((item) => `${item.qty} × ${item.name} — ${formatMoney(item.price * item.qty)}`)
    .join("\n");
  const deliveryText = delivery === "pickup"
    ? "Lično preuzimanje u Kruševcu, dostava 0 RSD."
    : "Kurir. Dostava nije uračunata i ide po tarifi kurira, pri preuzimanju.";
  const payText = payment === "proforma" ? "Predračun za firmu." : "Pouzeće.";
  const shared = [
    `Porudžbina ${order.id}`,
    lines,
    `Roba: ${formatMoney(goodsTotal)}`,
    deliveryText,
    payText,
    `${customer.name}, ${customer.email}, ${customer.phone}`,
    customer.company ? `Firma: ${customer.company}, PIB: ${customer.pib}` : "",
    customer.address ? `${customer.address}, ${customer.postal} ${customer.city}` : "",
    customer.note ? `Napomena: ${customer.note}` : "",
  ].filter(Boolean).join("\n");

  saveMail({
    id: newId("MAIL"),
    createdAt: order.createdAt,
    to: customer.email,
    subject: `Porudžbina ${order.id} — Eko Aqua System`,
    text: `${customer.name},\n\nprimili smo porudžbinu.\n\n${shared}\n\nEko Aqua System\n${company.phones[0].display}`,
    kind: "order-buyer",
  });
  saveMail({
    id: newId("MAIL"),
    createdAt: order.createdAt,
    to: company.email,
    subject: `Nova porudžbina ${order.id}`,
    text: shared,
    kind: "order-seller",
  });

  return NextResponse.json({ id: order.id, token: order.token, goodsTotal });
}
