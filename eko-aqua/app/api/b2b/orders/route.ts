import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { company, itemBySku } from "@/lib/catalog";
import { formatMoney } from "@/lib/paths";
import { netPrice } from "@/lib/pricing";
import { listOrders, newId, rateLimit, saveMail, saveOrder } from "@/lib/store";
import { clean } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`b2b:${ip}`)) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte nekoliko minuta." }, { status: 429 });
  }
  const user = await currentUser();
  if (!user || user.role !== "b2b") {
    return NextResponse.json({ error: "Prijavite se poslovnim nalogom." }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  const sr = body.locale !== "en";
  const delivery: "courier" | "pickup" | null =
    body.delivery === "pickup" ? "pickup" : body.delivery === "courier" ? "courier" : null;
  if (!delivery) {
    return NextResponse.json({ error: sr ? "Izaberite dostavu." : "Choose delivery." }, { status: 400 });
  }
  const address = clean(body.address, 160);
  const city = clean(body.city, 80);
  const postal = clean(body.postal, 12);
  const note = clean(body.note, 800);
  if (delivery === "courier" && (!address || !city || !postal)) {
    return NextResponse.json(
      { error: sr ? "Za kurira trebaju adresa, grad i poštanski broj." : "Courier delivery needs an address, city and postal code." },
      { status: 400 },
    );
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
    return NextResponse.json({ error: sr ? "Izaberite bar jedan artikal." : "Choose at least one item." }, { status: 400 });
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
      return NextResponse.json({ error: sr ? "Artikal nije u poslovnom cenovniku." : "That item is not on the trade price list." }, { status: 400 });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) {
      return NextResponse.json({ error: sr ? "Količina nije ispravna." : "The quantity is invalid." }, { status: 400 });
    }
    const price = netPrice(product.price, user.discountPercent);
    goodsTotal += price * qty;
    items.push({ sku, name: sr ? product.name.sr : product.name.en, qty, price });
  }
  const createdAt = new Date().toISOString();
  const order = {
    id: newId("B2B"),
    token: newId("T"),
    createdAt,
    locale: sr ? "sr" as const : "en" as const,
    items,
    goodsTotal,
    delivery,
    payment: "proforma" as const,
    customer: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      company: user.company,
      pib: user.pib,
      address,
      city,
      postal,
      note,
    },
    channel: "b2b" as const,
    userId: user.id,
    discountPercent: user.discountPercent,
  };
  saveOrder(order);
  const lines = items.map((item) => `${item.qty} × ${item.name} — ${formatMoney(item.price * item.qty)}`).join("\n");
  const shared = [
    `B2B porudžbina ${order.id}`,
    `${user.company}, PIB ${user.pib}`,
    `${user.name}, ${user.email}, ${user.phone}`,
    `Rabat: ${user.discountPercent}%`,
    lines,
    `Roba neto: ${formatMoney(goodsTotal)}`,
    delivery === "pickup" ? "Lično preuzimanje, dostava 0 RSD." : "Kurir. Dostava po tarifi, nije uračunata.",
    "Plaćanje: predračun.",
    address ? `${address}, ${postal} ${city}` : "",
    note ? `Napomena: ${note}` : "",
  ].filter(Boolean).join("\n");
  saveMail({
    id: newId("MAIL"),
    createdAt,
    to: user.email,
    subject: `Porudžbina ${order.id} — Eko Aqua System`,
    text: `${user.name},\n\nprimili smo poslovnu porudžbinu.\n\n${shared}`,
    kind: "b2b-buyer",
  });
  saveMail({
    id: newId("MAIL"),
    createdAt,
    to: company.email,
    subject: `B2B porudžbina ${order.id}`,
    text: shared,
    kind: "b2b-seller",
  });
  return NextResponse.json({ id: order.id, goodsTotal, count: listOrders().filter((item) => item.userId === user.id).length });
}
