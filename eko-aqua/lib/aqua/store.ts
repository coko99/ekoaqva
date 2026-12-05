import fs from "fs";
import path from "path";
import type { Locale } from "@/lib/types";

export type AquaCustom = {
  id: string;
  question: string;
  answer: string;
  keywords: string;
  href: string;
};

export type AquaSynonym = {
  id: string;
  word: string;
  aliases: string;
};

export type AquaAsk = {
  key: string;
  count: number;
  answered: boolean;
  lastAt: string;
};

export type AquaFile = {
  enabled: boolean;
  greeting: { sr: string; en: string };
  entries: AquaCustom[];
  synonyms: AquaSynonym[];
  asks: AquaAsk[];
};

const file = path.join(process.cwd(), "data", "aqua.json");

export const defaultGreeting = {
  sr: "Zdravo, ja sam AQUA. Pitajte me o proizvodima, pakovanjima, dokumentima ili kontaktu. Odgovaram samo onim što je objavljeno na sajtu.",
  en: "Hello, I am AQUA. Ask me about products, packs, documents or contact. I answer only from what is published on the site.",
};

function empty(): AquaFile {
  return { enabled: true, greeting: defaultGreeting, entries: [], synonyms: [], asks: [] };
}

export function readAqua(): AquaFile {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<AquaFile>;
    return {
      enabled: parsed.enabled !== false,
      greeting: {
        sr: parsed.greeting?.sr || defaultGreeting.sr,
        en: parsed.greeting?.en || defaultGreeting.en,
      },
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      synonyms: Array.isArray(parsed.synonyms) ? parsed.synonyms : [],
      asks: Array.isArray(parsed.asks) ? parsed.asks : [],
    };
  } catch {
    return empty();
  }
}

export function writeAqua(next: AquaFile) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const target = `${file}.tmp`;
  fs.writeFileSync(target, JSON.stringify(next, null, 2));
  fs.renameSync(target, file);
}

export function aquaPublic() {
  const desk = readAqua();
  return { enabled: desk.enabled, greeting: desk.greeting };
}

export function rememberAsk(key: string, answered: boolean) {
  if (key.length < 2) return;
  const desk = readAqua();
  const found = desk.asks.find((item) => item.key === key && item.answered === answered);
  if (found) {
    found.count += 1;
    found.lastAt = new Date().toISOString();
  } else {
    desk.asks.push({ key, count: 1, answered, lastAt: new Date().toISOString() });
  }
  desk.asks.sort((a, b) => b.count - a.count || b.lastAt.localeCompare(a.lastAt));
  desk.asks = desk.asks.slice(0, 200);
  writeAqua(desk);
}

export function greetingFor(locale: Locale) {
  return readAqua().greeting[locale] || defaultGreeting[locale];
}
