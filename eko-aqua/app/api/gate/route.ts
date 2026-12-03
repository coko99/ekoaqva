import { NextResponse } from "next/server";
import { GATE_COOKIE, gateToken, matchesGateCode, safeNext } from "@/lib/gate";
import { rateLimit } from "@/lib/store";
import { clean } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`gate:${ip}`, 12)) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte nekoliko minuta." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { code?: unknown; next?: unknown } | null;
  if (!matchesGateCode(clean(body?.code, 12))) {
    return NextResponse.json({ error: "Šifra nije tačna." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true, next: safeNext(body?.next) });
  const secure = new URL(request.url).protocol === "https:";
  response.cookies.set(GATE_COOKIE, await gateToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
