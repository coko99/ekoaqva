import { NextResponse } from "next/server";
import { company } from "@/lib/catalog";
import type { Locale } from "@/lib/types";
import { newId, rateLimit, saveInquiry, saveMail } from "@/lib/store";
import { clean, freshEnough, validEmail } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`inquiry:${ip}`)) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte nekoliko minuta." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  if (clean(body.website, 80)) return NextResponse.json({ error: "Zahtev je odbijen." }, { status: 400 });
  if (!freshEnough(body.startedAt)) {
    return NextResponse.json({ error: "Obrazac je istekao. Osvežite stranicu." }, { status: 400 });
  }

  const locale: Locale = body.locale === "en" ? "en" : "sr";
  const inquiry = {
    id: newId("UPIT"),
    createdAt: new Date().toISOString(),
    locale,
    company: clean(body.company, 120),
    name: clean(body.name, 80),
    email: clean(body.email, 120).toLowerCase(),
    phone: clean(body.phone, 30),
    product: clean(body.product, 160),
    quantity: clean(body.quantity, 80),
    message: clean(body.message, 4000),
  };

  if (inquiry.company.length < 2) {
    if (body.kind === "help") inquiry.company = locale === "sr" ? "Pitanje sa sajta" : "Question from the site";
  }
  if (inquiry.company.length < 2 || inquiry.name.length < 2 || !validEmail(inquiry.email) || inquiry.message.length < 10) {
    return NextResponse.json({
      error: locale === "sr"
        ? "Proverite firmu, ime, email i poruku (najmanje 10 znakova)."
        : "Check the company, name, email and message (at least 10 characters).",
    }, { status: 400 });
  }

  saveInquiry(inquiry);
  const text = [
    `Upit ${inquiry.id}`,
    `Firma: ${inquiry.company}`,
    `Ime: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Telefon: ${inquiry.phone}` : "",
    inquiry.product ? `Proizvod: ${inquiry.product}` : "",
    inquiry.quantity ? `Količina: ${inquiry.quantity}` : "",
    "",
    inquiry.message,
  ].filter((line) => line !== "").join("\n");

  saveMail({
    id: newId("MAIL"),
    createdAt: inquiry.createdAt,
    to: company.email,
    subject: `Poslovni upit ${inquiry.id}`,
    text,
    kind: "inquiry-seller",
  });
  saveMail({
    id: newId("MAIL"),
    createdAt: inquiry.createdAt,
    to: inquiry.email,
    subject: locale === "sr" ? `Kopija upita ${inquiry.id}` : `Copy of enquiry ${inquiry.id}`,
    text,
    kind: "inquiry-customer",
  });

  return NextResponse.json({ id: inquiry.id, email: inquiry.email, product: inquiry.product });
}
