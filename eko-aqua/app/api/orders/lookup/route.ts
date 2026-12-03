import { NextResponse } from "next/server";
import { formatMoney } from "@/lib/paths";
import { findOrder, rateLimit } from "@/lib/store";
import { clean, validEmail } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`lookup:${ip}`, 12)) {
    return NextResponse.json({ error: "Previše pokušaja." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { id?: unknown; email?: unknown } | null;
  const id = clean(body?.id, 40);
  const email = clean(body?.email, 120).toLowerCase();
  const order = id && validEmail(email) ? findOrder(id) : null;
  if (!order || order.customer.email !== email) {
    return NextResponse.json({ error: "Nema porudžbine za taj broj i email." }, { status: 404 });
  }
  const summary = [
    order.id,
    order.items.map((item) => `${item.qty} × ${item.name}`).join(", "),
    formatMoney(order.goodsTotal),
    order.delivery === "pickup" ? "Preuzimanje" : "Kurir",
    order.payment === "proforma" ? "Predračun" : "Pouzeće",
  ].join(" · ");
  return NextResponse.json({ summary });
}
