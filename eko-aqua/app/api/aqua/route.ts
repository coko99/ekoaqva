import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { answerQuestion } from "@/lib/aqua/reply";
import { readAqua, rememberAsk, writeAqua, type AquaCustom, type AquaSynonym } from "@/lib/aqua/store";
import { privateSafe } from "@/lib/aqua/text";
import { currentUser } from "@/lib/auth";
import { rateLimit } from "@/lib/store";

function safeHref(value: string) {
  if (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return url.toString();
  } catch {
    /* reject javascript: and other schemes */
  }
  return "";
}

export const dynamic = "force-dynamic";

function clean(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Nečitljiv zahtev." }, { status: 400 });

  if (body.admin) {
    const user = await currentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Samo administracija." }, { status: 403 });
    }
    const desk = readAqua();
    const action = clean(body.action, 40);
    if (action === "toggle") desk.enabled = Boolean(body.enabled);
    if (action === "greeting") {
      desk.greeting = {
        sr: clean(body.greetingSr, 400) || desk.greeting.sr,
        en: clean(body.greetingEn, 400) || desk.greeting.en,
      };
    }
    if (action === "entry-add") {
      const question = clean(body.question, 180);
      const answer = clean(body.answer, 800);
      if (question.length < 4 || answer.length < 4) {
        return NextResponse.json({ error: "Pitanje i odgovor su obavezni." }, { status: 400 });
      }
      const entry: AquaCustom = {
        id: randomBytes(4).toString("hex"),
        question,
        answer,
        keywords: clean(body.keywords, 180),
        href: safeHref(clean(body.href, 180)),
      };
      desk.entries.unshift(entry);
    }
    if (action === "entry-delete") {
      const id = clean(body.id, 20);
      desk.entries = desk.entries.filter((item) => item.id !== id);
    }
    if (action === "synonym-add") {
      const word = clean(body.word, 40);
      const aliases = clean(body.aliases, 180);
      if (word.length < 2 || aliases.length < 2) {
        return NextResponse.json({ error: "Unesite reč i sinonime." }, { status: 400 });
      }
      const row: AquaSynonym = { id: randomBytes(4).toString("hex"), word, aliases };
      desk.synonyms.unshift(row);
    }
    if (action === "synonym-delete") {
      const id = clean(body.id, 20);
      desk.synonyms = desk.synonyms.filter((item) => item.id !== id);
    }
    writeAqua(desk);
    return NextResponse.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`aqua:${ip}`, 30)) {
    return NextResponse.json({ error: "Previše pitanja. Sačekajte nekoliko minuta." }, { status: 429 });
  }
  const desk = readAqua();
  if (!desk.enabled) return NextResponse.json({ error: "Asistent je isključen." }, { status: 404 });
  const locale = body.locale === "en" ? "en" : "sr";
  const query = clean(body.query, 400);
  if (query.length < 2) return NextResponse.json({ error: "Napišite pitanje." }, { status: 400 });
  const topic = clean(body.topic, 40);
  const reply = answerQuestion(locale, query, topic);
  rememberAsk(privateSafe(query), reply.confident);
  return NextResponse.json(reply);
}

export async function GET() {
  const user = await currentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Samo administracija." }, { status: 403 });
  }
  const desk = readAqua();
  const ranked = [...desk.asks].sort((a, b) => b.count - a.count);
  return NextResponse.json({
    enabled: desk.enabled,
    greeting: desk.greeting,
    entries: desk.entries,
    synonyms: desk.synonyms,
    frequent: ranked.filter((item) => item.answered).slice(0, 15),
    missed: ranked.filter((item) => !item.answered).slice(0, 15),
  });
}
