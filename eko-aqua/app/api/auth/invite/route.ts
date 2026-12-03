import { NextResponse } from "next/server";
import { claimInvite } from "@/lib/trade-store";
import { rateLimit } from "@/lib/store";
import { clean } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`invite:${ip}`, 8)) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte nekoliko minuta." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  const token = clean(body.token, 80);
  const password = typeof body.password === "string" ? body.password : "";
  if (token.length < 10 || password.length < 8 || password.length > 80) {
    return NextResponse.json({ error: "Proverite pozivnicu i lozinku od bar 8 znakova." }, { status: 400 });
  }
  const result = claimInvite(token, password);
  if ("error" in result && result.error) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
