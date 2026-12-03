import { linePath, pagePath, t } from "@/lib/paths";
import type { Copy, Locale } from "@/lib/types";

export type FaqPlace = "home" | "dezanol" | "anticalc" | "companies";

type FaqEntry = {
  id: string;
  place: FaqPlace;
  question: Copy;
  answer: Copy;
  more: (locale: Locale) => { href: string; label: string };
};

const entries: FaqEntry[] = [
  {
    id: "kako-narucujem",
    place: "home",
    question: { sr: "Kako naručujem?", en: "How do I order?" },
    answer: {
      sr: "U prodavnici izaberite pakovanje i dodajte ga u korpu. Na naplati ostavljate podatke za isporuku. Nalog nije potreban.",
      en: "Choose a pack in the shop and add it to the cart. At checkout you leave the delivery details. An account is not required.",
    },
    more: (locale) => ({ href: pagePath(locale, "shop"), label: locale === "sr" ? "Otvori prodavnicu" : "Open the shop" }),
  },
  {
    id: "dostava",
    place: "home",
    question: { sr: "Kako se obračunava dostava?", en: "How is delivery charged?" },
    answer: {
      sr: "Cena robe je sa PDV-om. Trošak kurira nije u toj ceni i plaća se po tarifi kurirske službe pri preuzimanju.",
      en: "The goods price includes VAT. The courier charge is not included and is paid on delivery, at the courier tariff.",
    },
    more: (locale) => ({ href: pagePath(locale, "delivery"), label: locale === "sr" ? "Uslovi dostave" : "Delivery terms" }),
  },
  {
    id: "preuzimanje",
    place: "home",
    question: { sr: "Da li je moguće lično preuzimanje u Kruševcu?", en: "Can I pick the order up in Kruševac?" },
    answer: {
      sr: "Da. Lično preuzimanje u Kruševcu, Gazimestanska 35, nema trošak dostave. To birate na naplati.",
      en: "Yes. Pickup in Kruševac, at Gazimestanska 35, has no delivery charge. You choose it at checkout.",
    },
    more: (locale) => ({ href: pagePath(locale, "delivery"), label: locale === "sr" ? "Preuzimanje" : "Pickup" }),
  },
  {
    id: "ponuda-firme",
    place: "home",
    question: { sr: "Kako firma dobija ponudu?", en: "How does a company get a quote?" },
    answer: {
      sr: "Upit se ostavlja na strani Za firme, i bez naloga. Firma sa odobrenim B2B nalogom vidi svoje cene u portalu.",
      en: "Leave an enquiry on the For companies page, with no account. An approved B2B account sees its prices in the portal.",
    },
    more: (locale) => ({ href: pagePath(locale, "companies"), label: locale === "sr" ? "Za firme" : "For companies" }),
  },
  {
    id: "sertifikati",
    place: "home",
    question: { sr: "Gde su sertifikati i uputstva?", en: "Where are the certificates and instructions?" },
    answer: {
      sr: "Na stranici dokumentacije, i uz proizvod koji ih ima. Datum i izdavalac stoje u samom dokumentu.",
      en: "On the documentation page, and beside a product that has them. The date and issuer are inside the file.",
    },
    more: (locale) => ({ href: pagePath(locale, "docs"), label: locale === "sr" ? "Dokumentacija" : "Documentation" }),
  },
  {
    id: "anticalc-model",
    place: "anticalc",
    question: { sr: "Koji model mi treba?", en: "Which model do I need?" },
    answer: {
      sr: "P 20 MM je za hladniju vodu, do 45 °C. PT 20 MM je za toplu vodu, do 80 °C. U prodavnici je jedan artikal. Model navedite u napomeni ili pitajte nas.",
      en: "P 20 MM is for cooler water, up to 45 °C. PT 20 MM is for hot water, up to 80 °C. The shop lists one item. Name the model in the note, or ask us.",
    },
    more: (locale) => ({
      href: linePath(locale, "anticalc", "upotreba"),
      label: locale === "sr" ? "Upotreba modela" : "How the models are used",
    }),
  },
  {
    id: "anticalc-mere",
    place: "anticalc",
    question: { sr: "Gde mogu da vidim dimenzije i uputstvo za ugradnju?", en: "Where are the dimensions and the installation notes?" },
    answer: {
      sr: "Potvrđene mere su u tabeli na ovoj stranici. Ugradnja je na navoje G 1/2\", G 3/4\" ili G 1\", bez struje i bez potrošnog materijala.",
      en: "The confirmed sizes are in the table on this page. It mounts on G 1/2\", G 3/4\" or G 1\" threads, with no power and no consumable.",
    },
    more: (locale) => ({
      href: linePath(locale, "anticalc", "ugradnja"),
      label: locale === "sr" ? "Uputstvo za ugradnju" : "Installation notes",
    }),
  },
  {
    id: "dezanol-pakovanja",
    place: "dezanol",
    question: { sr: "Koja pakovanja postoje?", en: "Which packs are there?" },
    answer: {
      sr: "Dezanol Plus 0,2 l i 0,5 l sa raspršivačem, i balon od 10 l. Cena i da li je pakovanje u prodavnici stoje u tabeli.",
      en: "Dezanol Plus 0.2 l and 0.5 l with a sprayer, and a 10 l can. The price and whether the pack is in the shop are in the table.",
    },
    more: (locale) => ({
      href: `${linePath(locale, "dezanol")}#pakovanja`,
      label: locale === "sr" ? "Tabela pakovanja" : "Pack table",
    }),
  },
  {
    id: "dezanol-dokumenta",
    place: "dezanol",
    question: { sr: "Gde su deklaracija i dokumentacija za proizvod?", en: "Where are the declaration and the product documents?" },
    answer: {
      sr: "Rešenje ministarstva, laboratorijska ispitivanja i sertifikati su u dokumentaciji Dezanol Plus. Posebna deklaracija nije izdvojena kao PDF.",
      en: "The ministry decision, laboratory tests and certificates are in the Dezanol Plus documents. A separate declaration is not published as its own PDF.",
    },
    more: (locale) => ({
      href: `${pagePath(locale, "docs")}?proizvod=dezanol`,
      label: locale === "sr" ? "Dokumentacija proizvoda" : "Product documents",
    }),
  },
  {
    id: "b2b-nalog",
    place: "companies",
    question: { sr: "Kako otvaram B2B nalog?", en: "How do I open a B2B account?" },
    answer: {
      sr: "Zahtev ostavljate u B2B portalu. Prijava radi tek kada administrator odobri nalog.",
      en: "Leave the request in the B2B portal. Sign-in works after an administrator approves the account.",
    },
    more: (locale) => ({
      href: `${pagePath(locale, "portal")}#pristup`,
      label: locale === "sr" ? "Zatraži pristup" : "Request access",
    }),
  },
  {
    id: "b2b-pre-registracije",
    place: "companies",
    question: { sr: "Mogu li da zatražim ponudu pre registracije?", en: "Can I ask for a quote before registering?" },
    answer: {
      sr: "Da. Forma na ovoj strani ne traži nalog. Dovoljni su firma, ime, email i poruka.",
      en: "Yes. The form on this page does not ask for an account. The company, name, email and message are enough.",
    },
    more: (locale) => ({ href: "#upit", label: locale === "sr" ? "Otvori formu" : "Open the form" }),
  },
  {
    id: "b2b-istorija",
    place: "companies",
    question: { sr: "Gde vidim prethodne porudžbine?", en: "Where do I see previous orders?" },
    answer: {
      sr: "U B2B portalu, posle prijave odobrenim nalogom. Dok nalog nije odobren, istorija se ne otvara.",
      en: "In the B2B portal, after you sign in with an approved account. Until it is approved, the history stays closed.",
    },
    more: (locale) => ({ href: pagePath(locale, "portal"), label: locale === "sr" ? "B2B portal" : "B2B portal" }),
  },
];

export function faqFor(place: FaqPlace, locale: Locale) {
  return entries
    .filter((entry) => entry.place === place)
    .map((entry) => ({
      id: entry.id,
      question: t(entry.question, locale),
      answer: t(entry.answer, locale),
      more: entry.more(locale),
    }));
}

export function allFaq(locale: Locale) {
  return entries.map((entry) => ({
    id: entry.id,
    place: entry.place,
    question: t(entry.question, locale),
    answer: t(entry.answer, locale),
    href:
      entry.place === "home"
        ? `${pagePath(locale, "home")}#${entry.id}`
        : entry.place === "companies"
          ? `${pagePath(locale, "companies")}#${entry.id}`
          : `${linePath(locale, entry.place)}#${entry.id}`,
  }));
}
