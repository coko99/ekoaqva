import { NextResponse } from "next/server";
import { issueSession, sessionCookie, verifyPassword } from "@/lib/auth";
import { listUsers, rateLimit } from "@/lib/store";
import { firmForUser } from "@/lib/trade-store";
import { clean, validEmail } from "@/lib/text";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`login:${ip}`, 10)) {
    return NextResponse.json({ error: "Previše pokušaja. Sačekajte nekoliko minuta." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Neispravan zahtev." }, { status: 400 });
  const email = clean(body.email, 120).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const sr = body.locale !== "en";
  if (!validEmail(email) || password.length < 8) {
    return NextResponse.json(
      { error: sr ? "Proverite email i lozinku." : "Check the email and password." },
      { status: 400 },
    );
  }
  const user = listUsers().find((item) => item.email === email);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return NextResponse.json(
      { error: sr ? "Email ili lozinka nisu tačni." : "The email or password is wrong." },
      { status: 401 },
    );
  }
  if (user.status === "invited") {
    return NextResponse.json(
      {
        error: sr
          ? "Otvorite pozivnicu iz mejla i postavite lozinku."
          : "Open the invitation from your email and set a password.",
      },
      { status: 403 },
    );
  }
  if (user.status === "suspended") {
    return NextResponse.json(
      {
        error: sr ? "Ovaj nalog je suspendovan." : "This account is suspended.",
      },
      { status: 403 },
    );
  }
  if (user.status !== "active") {
    return NextResponse.json(
      {
        error: sr
          ? "Nalog još nije odobren. Administracija mora da ga aktivira."
          : "This account is not active yet. An administrator has to approve it.",
      },
      { status: 403 },
    );
  }
  if (user.role === "b2b") {
    const firm = firmForUser(user);
    if (firm?.status === "suspended") {
      return NextResponse.json(
        {
          error: sr
            ? "Pristup firme je privremeno zaustavljen."
            : "This company's access is paused.",
        },
        { status: 403 },
      );
    }
  }
  const cookie = sessionCookie(issueSession(user));
  const response = NextResponse.json({ role: user.role, name: user.name });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
