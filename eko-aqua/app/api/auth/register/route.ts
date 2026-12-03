import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { listUsers, newId, rateLimit, saveMail, saveUser } from "@/lib/store";
import { company } from "@/lib/catalog";
import { ensurePendingFirm } from "@/lib/trade-store";
import { clean, freshEnough, validEmail } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`register:${ip}`, 5)) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte nekoliko minuta." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  if (clean(body.website, 80)) return NextResponse.json({ error: "Zahtev je odbijen." }, { status: 400 });
  if (!freshEnough(body.startedAt)) {
    return NextResponse.json({ error: "Obrazac je istekao. Osvežite stranicu." }, { status: 400 });
  }
  const sr = body.locale !== "en";
  const email = clean(body.email, 120).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const name = clean(body.name, 80);
  const firm = clean(body.company, 120);
  const pib = clean(body.pib, 20);
  const phone = clean(body.phone, 30);
  if (firm.length < 2 || name.length < 2 || !validEmail(email) || phone.length < 6 || pib.length < 8) {
    return NextResponse.json(
      { error: sr ? "Proverite firmu, PIB, ime, email i telefon." : "Check the company, tax ID, name, email and phone." },
      { status: 400 },
    );
  }
  if (password.length < 8 || password.length > 80) {
    return NextResponse.json(
      { error: sr ? "Lozinka treba da ima bar 8 znakova." : "The password needs at least 8 characters." },
      { status: 400 },
    );
  }
  if (listUsers().some((user) => user.email === email)) {
    return NextResponse.json(
      { error: sr ? "Nalog sa tim emailom već postoji." : "An account with that email already exists." },
      { status: 409 },
    );
  }
  const { salt, hash } = hashPassword(password);
  const user = {
    id: newId("USR"),
    email,
    name,
    role: "b2b" as const,
    status: "pending" as const,
    passwordSalt: salt,
    passwordHash: hash,
    company: firm,
    pib,
    phone,
    discountPercent: 12,
    createdAt: new Date().toISOString(),
  };
  saveUser(user);
  ensurePendingFirm(user);
  saveMail({
    id: newId("MAIL"),
    createdAt: user.createdAt,
    to: company.email,
    subject: `Zahtev za B2B nalog — ${firm}`,
    text: `${firm}\n${name}\n${email}\n${phone}\nPIB: ${pib}\nStatus: na čekanju`,
    kind: "b2b-request",
  });
  return NextResponse.json({ ok: true });
}
