import { company } from "@/lib/catalog";
import { pagePath } from "@/lib/paths";
import type { Locale } from "@/lib/types";
import type { AquaCard, AquaEntry } from "@/lib/aqua/knowledge";
import { siteEntries } from "@/lib/aqua/knowledge";
import { readAqua, type AquaCustom, type AquaSynonym } from "@/lib/aqua/store";
import { distance, fold, tokens } from "@/lib/aqua/text";

export type AquaReply = {
  confident: boolean;
  text: string;
  cards: AquaCard[];
  links: { href: string; label: string }[];
  suggestions: string[];
  topic: string;
};

const INTENTS: { id: string; words: string[] }[] = [
  { id: "price", words: ["cena", "cene", "cenu", "kosta", "kostaju", "koliko", "price", "cost"] },
  { id: "pack", words: ["pakovanje", "pakovanja", "litar", "litra", "balon", "sprej", "ml", "rasprsivac"] },
  { id: "order", words: ["naruci", "narucim", "naruciti", "kupi", "kupiti", "korpa", "order", "buy", "shop"] },
  { id: "delivery", words: ["dostava", "dostavu", "kurir", "preuzimanje", "preuzmem", "isporuka", "delivery", "pickup"] },
  { id: "docs", words: ["sertifikat", "sertifikati", "dokument", "dokumenta", "uputstvo", "deklaracija", "iso", "echa", "certificate"] },
  { id: "usage", words: ["upotreba", "koristi", "koristim", "ugradnja", "ugradim", "razblazenje", "kako", "usage", "install"] },
  { id: "contact", words: ["kontakt", "telefon", "pozov", "adresa", "mejl", "email", "contact", "phone"] },
  { id: "company", words: ["kompanija", "firma", "o nama", "krusevac", "about", "company"] },
  { id: "b2b", words: ["b2b", "veleprodaja", "ponuda", "portal", "saradnja", "quote"] },
];

const GREET = ["zdravo", "cao", "hello", "hi", "hej", "pozdrav", "dobar dan", "dobro vece", "dobro jutro"];
const THANKS = ["hvala", "thanks", "thank you", "zahvaljujem"];

const BASE_SYNONYMS: [string, string][] = [
  ["kamenac", "anticalc kamenca tvrda talog"],
  ["dezinfekcija", "dezanol hlor povrsina"],
  ["septicka", "bacti jama odvod"],
  ["otpadna", "aquaenzym enzim"],
  ["magnezijum", "clavis"],
  ["dostava", "kurir isporuka"],
  ["sertifikat", "dokument iso echa"],
];

function vary(options: string[], seed: string) {
  let hash = 0;
  for (const char of seed) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return options[hash % options.length];
}

function intentsOf(query: string) {
  return INTENTS.filter((intent) => intent.words.some((word) => query.includes(word))).map((intent) => intent.id);
}

function synonymBag(extra: AquaSynonym[]) {
  const groups = BASE_SYNONYMS.map(([word, aliases]) => [word, ...aliases.split(" ")]);
  for (const item of extra) {
    const words = [item.word, ...item.aliases.split(/[,;]+/)]
      .map((part) => fold(part))
      .filter(Boolean);
    if (words.length) groups.push(words);
  }
  return groups;
}

function expand(query: string, groups: string[][]) {
  const parts = new Set(query.split(" ").filter(Boolean));
  for (const group of groups) {
    if (group.some((word) => parts.has(word) || query.includes(word))) {
      for (const word of group) parts.add(word);
    }
  }
  return [...parts].join(" ");
}

const STOP = new Set(["sta", "sto", "kako", "koji", "koja", "koje", "gde", "ili", "the", "what", "how", "where", "which", "za", "je", "su", "na", "da", "mi", "se", "to", "od", "do", "and", "for", "are", "you"]);

function sameWord(queryToken: string, hayToken: string) {
  if (hayToken === queryToken) return 1;
  if (queryToken.length >= 5 && (hayToken.startsWith(queryToken) || queryToken.startsWith(hayToken))) return 0.9;
  if (queryToken.length >= 5 && hayToken.length >= 5 && Math.abs(queryToken.length - hayToken.length) <= 1) {
    const gap = distance(queryToken, hayToken);
    if (gap === 1) return 0.84;
  }
  return 0;
}

function tokenFit(queryTokens: string[], hay: string, groups: string[][]) {
  const meaningful = queryTokens.filter((token) => !STOP.has(token));
  const used = meaningful.length ? meaningful : queryTokens;
  if (!used.length) return 0;
  const hayTokens = hay.split(" ").filter((part) => part.length > 2);
  let total = 0;
  for (const queryToken of used) {
    const accepted = new Set([queryToken]);
    for (const group of groups) {
      if (group.includes(queryToken)) for (const word of group) accepted.add(word);
    }
    let best = 0;
    for (const candidate of accepted) {
      for (const hayToken of hayTokens) best = Math.max(best, sameWord(candidate, hayToken));
      if (best === 1) break;
    }
    total += best;
  }
  return total / used.length;
}

function scoreEntry(entry: AquaEntry, query: string, queryTokens: string[], intent: string[], topic: string, groups: string[][]) {
  const hay = fold(`${entry.title} ${entry.keywords} ${entry.text}`);
  const title = fold(entry.title);
  let score = tokenFit(queryTokens, hay, groups);
  score += tokenFit(queryTokens, title, groups) * 0.45;
  if (hay.includes(query) && query.length > 4) score += 0.18;
  if (intent.some((item) => entry.intents.includes(item))) score += 0.08;
  if (topic && entry.lineId === topic) score += 0.12;
  if (intent.includes("price") && entry.kind === "pack") score += 0.16;
  if (intent.includes("docs") && entry.kind === "doc") score += 0.06;
  if (intent.includes("contact") && entry.kind === "contact") score += 0.2;
  if (intent.includes("b2b") && entry.id === "b2b") score += 0.2;
  if (entry.kind === "faq" && tokenFit(queryTokens, title, groups) > 0.8) score += 0.35;
  return score;
}

function safeHref(value: string) {
  if (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return url.toString();
  } catch {
    return "";
  }
  return "";
}

function customEntries(locale: Locale, rows: AquaCustom[]): AquaEntry[] {
  return rows
    .filter((row) => row.question.trim() && row.answer.trim())
    .map((row) => ({
      id: `custom-${row.id}`,
      kind: "custom" as const,
      lineId: "",
      intents: ["product"],
      title: row.question,
      text: row.answer,
      href: safeHref(row.href) || pagePath(locale, "contact"),
      keywords: fold(`${row.question} ${row.keywords}`),
      cards: [],
      links: safeHref(row.href) ? [{ href: safeHref(row.href), label: row.question }] : [],
    }));
}

function suggestions(locale: Locale, topic: string) {
  if (locale === "en") {
    if (topic === "anticalc") return ["Which Anticalc model do I need?", "Where is the installation note?", "How do I order?"];
    if (topic === "dezanol") return ["Which Dezanol packs are there?", "Where are the certificates?", "How is delivery charged?"];
    return ["Which Dezanol packs are there?", "What is Anticalc for?", "How does a company get a quote?"];
  }
  if (topic === "anticalc") return ["Koji model Anticalc mi treba?", "Gde je uputstvo za ugradnju?", "Kako naručujem?"];
  if (topic === "dezanol") return ["Koja pakovanja Dezanol ima?", "Gde su sertifikati?", "Kako se računa dostava?"];
  if (topic === "bacti") return ["Čemu služi Bacti +?", "Koja je cena?", "Kako naručujem?"];
  return ["Koja pakovanja Dezanol ima?", "Čemu služi Anticalc?", "Kako firma dobija ponudu?"];
}

function opener(locale: Locale, seed: string, kind: string) {
  if (locale === "en") {
    return vary(
      [
        "Here is what the site publishes.",
        "From the pages on this site:",
        kind === "pack" ? "These are the packs listed in the shop." : "This is the matching page.",
      ],
      seed,
    );
  }
  return vary(
    [
      "Evo šta je objavljeno na sajtu.",
      "Prema stranicama na sajtu:",
      kind === "pack" ? "Ovo su pakovanja iz prodavnice." : "Ovo je odgovarajuća stranica.",
    ],
    seed,
  );
}

function fallback(locale: Locale): AquaReply {
  const phones = company.phones[0]?.display ?? "";
  return {
    confident: false,
    text: locale === "en"
      ? `I do not have a checked answer for that. Write to ${company.email} or call ${phones}.`
      : `Za to nemam proveren odgovor. Pišite na ${company.email} ili pozovite ${phones}.`,
    cards: [],
    links: [{ href: pagePath(locale, "contact"), label: locale === "en" ? "Contact" : "Kontakt" }],
    suggestions: suggestions(locale, ""),
    topic: "",
  };
}

function isOnly(query: string, phrases: string[]) {
  return phrases.some((phrase) => query === phrase || query === `${phrase}!`);
}

export function answerQuestion(locale: Locale, raw: string, topic = ""): AquaReply {
  const desk = readAqua();
  const folded = fold(raw);
  const stripped = folded.replace(/^(zdravo|cao|hello|hi|hej|pozdrav|dobar dan|dobro vece|dobro jutro)\s+/, "");
  if (!stripped || isOnly(folded, GREET)) {
    return {
      confident: true,
      text: desk.greeting[locale],
      cards: [],
      links: [],
      suggestions: suggestions(locale, topic),
      topic,
    };
  }
  if (isOnly(folded, THANKS)) {
    return {
      confident: true,
      text: locale === "en"
        ? vary(["You are welcome. Ask if something else on the site is unclear.", "Glad to help. I can open another product or the contact page."], folded)
        : vary(["Nema na čemu. Pitajte ako je još nešto na sajtu nejasno.", "Drago mi je. Mogu da otvorim drugi proizvod ili kontakt."], folded),
      cards: [],
      links: [],
      suggestions: suggestions(locale, topic),
      topic,
    };
  }

  const groups = synonymBag(desk.synonyms);
  const expanded = expand(stripped, groups);
  const queryTokens = tokens(stripped);
  const intent = intentsOf(`${stripped} ${expanded}`);
  const mentioned = siteEntries(locale).find((entry) => entry.kind === "product" && entry.lineId && expanded.includes(fold(entry.title).split(" ")[0] || "___"));
  const activeTopic = mentioned?.lineId || (queryTokens.length <= 5 ? topic : "");
  const pool = [...customEntries(locale, desk.entries), ...siteEntries(locale)];
  const ranked = pool
    .map((entry) => ({ entry, score: scoreEntry(entry, expanded, queryTokens.length ? queryTokens : tokens(stripped), intent, activeTopic, groups) }))
    .sort((a, b) => b.score - a.score);
  const best = ranked[0];
  if (!best || best.score < 0.46) return fallback(locale);

  const sameLine = ranked.filter((row) => row.entry.lineId && row.entry.lineId === best.entry.lineId && row.entry.kind === "pack" && row.score > 0.4);
  const showCards = best.entry.kind === "pack" || best.entry.id.startsWith("line-") || intent.includes("price") || intent.includes("pack");
  const cards = showCards
    ? (sameLine.length ? sameLine : [best]).slice(0, 3).flatMap((row) => row.entry.cards).slice(0, 3)
    : [];
  const links = best.entry.links.slice(0, 2);
  const intro = best.entry.kind === "custom" ? "" : `${opener(locale, stripped, best.entry.kind)} `;
  return {
    confident: true,
    text: `${intro}${best.entry.text}`,
    cards,
    links,
    suggestions: suggestions(locale, best.entry.lineId || activeTopic),
    topic: best.entry.lineId || activeTopic,
  };
}
