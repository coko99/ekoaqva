"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Entry = { id: string; question: string; answer: string; keywords: string; href: string };
type Synonym = { id: string; word: string; aliases: string };
type Ask = { key: string; count: number; lastAt: string };

type Desk = {
  enabled: boolean;
  greeting: { sr: string; en: string };
  entries: Entry[];
  synonyms: Synonym[];
  frequent: Ask[];
  missed: Ask[];
};

async function save(payload: Record<string, unknown>) {
  const response = await fetch("/api/aqua/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ admin: true, ...payload }),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new Error(data.error || "Zahtev nije prošao.");
}

export function AquaDesk() {
  const [desk, setDesk] = useState<Desk | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function load() {
    const response = await fetch("/api/aqua/");
    const data = (await response.json().catch(() => null)) as Desk | { error?: string } | null;
    if (!response.ok || !data || !("greeting" in data)) {
      setError((data && "error" in data && data.error) || "Pregled nije učitan.");
      return;
    }
    setDesk(data);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function run(payload: Record<string, unknown>) {
    setPending(true);
    setError("");
    try {
      await save(payload);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Greška");
    } finally {
      setPending(false);
    }
  }

  if (!desk) return <p className="text-sm">{error || "Učitavam AQUA…"}</p>;

  return (
    <div className="grid gap-6">
      <section className="glass rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">AQUA, virtuelni asistent</h2>
            <p className="mt-1 text-sm text-ink/70">Odgovara iz sadržaja sajta. Ne koristi spoljni AI servis i ne vidi B2B porudžbine.</p>
          </div>
          <Button type="button" disabled={pending} onClick={() => void run({ action: "toggle", enabled: !desk.enabled })}>
            {desk.enabled ? "Isključi asistenta" : "Uključi asistenta"}
          </Button>
        </div>
        <p className="mt-3 text-sm">{desk.enabled ? "Asistent je uključen na javnom sajtu." : "Asistent je sakriven."}</p>
      </section>

      <form
        className="glass grid gap-3 rounded-3xl p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          void run({ action: "greeting", greetingSr: form.get("sr"), greetingEn: form.get("en") });
        }}
      >
        <h2 className="text-lg font-semibold">Pozdrav</h2>
        <label className="text-sm">Srpski
          <Textarea name="sr" defaultValue={desk.greeting.sr} rows={3} className="mt-1" />
        </label>
        <label className="text-sm">English
          <Textarea name="en" defaultValue={desk.greeting.en} rows={3} className="mt-1" />
        </label>
        <Button type="submit" disabled={pending}>Sačuvaj pozdrav</Button>
      </form>

      <form
        className="glass grid gap-3 rounded-3xl p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const node = event.currentTarget;
          const form = new FormData(node);
          void run({
            action: "entry-add",
            question: form.get("question"),
            answer: form.get("answer"),
            keywords: form.get("keywords"),
            href: form.get("href"),
          }).then(() => node.reset());
        }}
      >
        <h2 className="text-lg font-semibold">Pitanje i odgovor</h2>
        <Input name="question" required placeholder="Pitanje" aria-label="Pitanje" />
        <Textarea name="answer" required rows={3} placeholder="Odgovor, samo proverena rečenica" aria-label="Odgovor" />
        <Input name="keywords" placeholder="Ključne reči, odvojene razmakom" aria-label="Ključne reči" />
        <Input name="href" placeholder="Link, na primer /kontakt/" aria-label="Link" />
        <Button type="submit" disabled={pending}>Dodaj u bazu</Button>
        <ul className="grid gap-2 text-sm">
          {desk.entries.length === 0 ? <li className="text-ink/60">Nema ručno dodatih odgovora. Katalog, dokumenta i postojeća pitanja već ulaze u pretragu.</li> : null}
          {desk.entries.map((entry) => (
            <li key={entry.id} className="rounded-2xl bg-white/70 p-3">
              <p className="font-semibold">{entry.question}</p>
              <p className="mt-1">{entry.answer}</p>
              {entry.keywords ? <p className="mt-1 text-ink/60">{entry.keywords}</p> : null}
              <button type="button" className="mt-2 text-water" onClick={() => void run({ action: "entry-delete", id: entry.id })}>Ukloni</button>
            </li>
          ))}
        </ul>
      </form>

      <form
        className="glass grid gap-3 rounded-3xl p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const node = event.currentTarget;
          const form = new FormData(node);
          void run({ action: "synonym-add", word: form.get("word"), aliases: form.get("aliases") }).then(() => node.reset());
        }}
      >
        <h2 className="text-lg font-semibold">Sinonimi</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input name="word" required placeholder="Reč, na primer kamenac" aria-label="Reč" />
          <Input name="aliases" required placeholder="Sinonimi, zarezom" aria-label="Sinonimi" />
        </div>
        <Button type="submit" disabled={pending}>Dodaj sinonime</Button>
        <ul className="grid gap-2 text-sm">
          {desk.synonyms.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white/70 px-3 py-2">
              <span>{item.word} → {item.aliases}</span>
              <button type="button" className="text-water" onClick={() => void run({ action: "synonym-delete", id: item.id })}>Ukloni</button>
            </li>
          ))}
        </ul>
      </form>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="glass rounded-3xl p-5">
          <h2 className="text-lg font-semibold">Najčešća pitanja</h2>
          <AskList rows={desk.frequent} empty="Još nema zabeleženih pitanja." />
        </section>
        <section className="glass rounded-3xl p-5">
          <h2 className="text-lg font-semibold">Bez odgovora</h2>
          <p className="mt-1 text-sm text-ink/65">Čuva se samo očišćen tekst, bez email adresa i brojeva telefona.</p>
          <AskList rows={desk.missed} empty="Nema promašaja." />
        </section>
      </div>
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
    </div>
  );
}

function AskList({ rows, empty }: { rows: Ask[]; empty: string }) {
  if (rows.length === 0) return <p className="mt-3 text-sm text-ink/60">{empty}</p>;
  return (
    <ul className="mt-3 grid gap-2 text-sm">
      {rows.map((row) => (
        <li key={row.key} className="flex items-start justify-between gap-3">
          <span>{row.key}</span>
          <span className="text-ink/60">{row.count}</span>
        </li>
      ))}
    </ul>
  );
}
