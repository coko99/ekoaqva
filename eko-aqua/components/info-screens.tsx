import Link from "next/link";
import { FaqList } from "@/components/faq-list";
import { QuoteForm, AccountLookup } from "@/components/forms";
import { DocsTable } from "@/components/docs-table";
import { company, news, newsBySlug, referenceGroups } from "@/lib/catalog";
import { faqFor } from "@/lib/faq";
import { ui } from "@/lib/i18n";
import { newsPath, pagePath, t } from "@/lib/paths";
import type { Locale } from "@/lib/types";

export function PageIntro({
  title,
  text,
}: {
  title: string;
  text?: string;
}) {
  return (
    <header className="max-w-3xl">
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      {text ? <p className="mt-3 text-lg leading-8 text-ink/80">{text}</p> : null}
    </header>
  );
}

export function DocsScreen({
  locale,
  query,
  product,
}: {
  locale: Locale;
  query: string;
  product: string;
}) {
  const copy = ui(locale);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageIntro title={copy.docsTitle} text={copy.docsText} />
      <DocsTable locale={locale} query={query} product={product} />
    </div>
  );
}

export function ReferencesScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageIntro title={copy.refsTitle} text={copy.refsText} />
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {referenceGroups.map((group) => (
          <section key={group.id} className="glass rounded-3xl p-5">
            <h2 className="text-lg font-semibold">{t(group.title, locale)}</h2>
            <ul className="mt-3 space-y-1 text-sm leading-6">
              {group.names.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export function CompaniesScreen({ locale, product }: { locale: Locale; product: string }) {
  const sr = locale === "sr";
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[0.85fr_1.15fr]">
      <div>
        <PageIntro
          title={sr ? "Za firme" : "For companies"}
          text={
            sr
              ? "Ovde ostavljate upit za artikal koji traži posebnu ponudu, na primer Aquaenzym ili izbor Anticalc modela. Ako firma već ima nalog, cene i ponavljanje porudžbine su u B2B portalu."
              : "Leave an enquiry here for a product that needs its own quote, such as Aquaenzym or an Anticalc model. An approved company sees prices and repeat orders in the B2B portal."
          }
        />
        <Link href={pagePath(locale, "login")} className="neon-b2b mt-6 inline-flex min-h-12 items-center rounded-full px-5 text-sm font-medium">
          {sr ? "B2B prijava" : "B2B sign in"}
        </Link>
      </div>
      <QuoteForm locale={locale} product={product} />
      <div className="lg:col-span-2">
        <FaqList title={sr ? "Najčešća pitanja" : "Common questions"} items={faqFor("companies", locale)} />
      </div>
    </div>
  );
}

export function AboutScreen({ locale }: { locale: Locale }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_16rem]">
      <div>
        <PageIntro
          title={locale === "en" ? "About us" : "O nama"}
          text={
            locale === "en"
              ? "Eko Aqua System d.o.o. was founded in 2010 as a joint company with AQUASYSTEM s.r.o., Bratislava. The work is research and production of disinfection products and wastewater treatment, plus devices for hard water."
              : "Eko Aqua System d.o.o. osnovano je 2010. kao mešovito društvo sa AQUASYSTEM s.r.o. iz Bratislave. Delatnost je istraživanje i proizvodnja sredstava za dezinfekciju i prečišćavanje otpadnih voda, uz uređaje za tvrdu vodu."
          }
        />
        <div className="mt-6 space-y-4 text-[15px] leading-7">
          <p>
            {locale === "en"
              ? "The current site lists use in the food industry, healthcare, dentistry, veterinary practice, agriculture, municipal services and public transport. Commercial wording on this site stays inside the confirmed use of each product."
              : "Postojeći sajt navodi primenu u prehrambenoj industriji, zdravstvu, stomatologiji, veterini, poljoprivredi, komunalnim delatnostima i javnom prevozu. Komercijalni tekst na ovom sajtu ostaje u potvrđenoj nameni konkretnog proizvoda."}
          </p>
          <p>
            {locale === "en"
              ? "Products are the result of long research and carry certificates from authorised bodies in the EU and in Serbia. The exact certificate, its issuer and its date are on the documentation page."
              : "Proizvodi su rezultat dugog istraživanja i imaju sertifikate ovlašćenih tela u EU i u Srbiji. Tačan sertifikat, izdavalac i datum stoje na stranici dokumentacije."}
          </p>
        </div>
        <section className="mt-8 glass rounded-3xl p-5">
          <h2 className="text-xl font-semibold">{locale === "en" ? "References" : "Reference"}</h2>
          <p className="mt-2 text-sm leading-6 text-ink/75">
            {locale === "en"
              ? "Names carried from the existing site, without customer logos or counts."
              : "Nazivi preneti sa postojećeg sajta, bez logotipa i bez broja kupaca."}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {referenceGroups.flatMap((group) => group.names).slice(0, 6).map((name) => (
              <li key={name} className="rounded-full border border-white/15 px-3 py-1 text-sm">{name}</li>
            ))}
          </ul>
          <Link href={pagePath(locale, "references")} className="mt-4 inline-block text-sm font-semibold text-water">
            {locale === "en" ? "All references" : "Sve reference"}
          </Link>
        </section>
      </div>
      <aside className="glass rounded-3xl p-4">
        <img src="/media/mica.jpg" alt={company.person} className="h-24 w-24 rounded-full object-cover" />
        <p className="mt-3 font-semibold">{company.person}</p>
        <p className="text-sm text-ink/70">
          {locale === "en"
            ? "Named on the current website."
            : "Ime je objavljeno na postojećem sajtu."}
        </p>
      </aside>
    </div>
  );
}

export function ContactScreen({ locale }: { locale: Locale }) {
  const map = "https://www.openstreetmap.org/search?query=Gazimestanska%2035%20Kru%C5%A1evac";
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2">
      <div>
        <PageIntro
          title={locale === "en" ? "Contact" : "Kontakt"}
          text={
            locale === "en"
              ? "Call, write, or send a company enquiry. Pickup is from the warehouse in Kruševac when you note it on the order."
              : "Pozovite, pišite ili pošaljite upit za firmu. Lično preuzimanje je u magacinu u Kruševcu, uz napomenu na porudžbini."
          }
        />
        <address className="mt-6 space-y-2 text-sm not-italic leading-7">
          <p className="font-semibold">{company.legalName}</p>
          <p>
            {company.street}, {company.city}, {locale === "en" ? company.countryEn : company.countrySr}
          </p>
          {company.phones.map((phone) => (
            <p key={phone.tel}>
              <a className="text-water" href={`tel:${phone.tel}`}>{phone.display}</a>
            </p>
          ))}
          <p>
            <a className="text-water" href={`mailto:${company.email}`}>{company.email}</a>
          </p>
          <p className="pt-3 font-semibold">{company.partner.name}</p>
          <p>{company.partner.address}</p>
          {company.partner.phones.map((phone) => (
            <p key={phone}>{phone}</p>
          ))}
          <p className="pt-3">
            <a className="font-semibold text-water" href={map}>
              {locale === "en" ? "Open the map" : "Otvori mapu"}
            </a>
          </p>
        </address>
      </div>
      <QuoteForm locale={locale} product="" />
    </div>
  );
}

export function DeliveryScreen({ locale }: { locale: Locale }) {
  const sr = locale === "sr";
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-[15px] leading-7">
      <PageIntro
        title={sr ? "Transport i dostava" : "Delivery and payment"}
        text={
          sr
            ? "Cena robe je sa PDV-om. Trošak kurira nije uračunat u tu cenu i plaća se po tarifi kurirske službe pri preuzimanju. Lično preuzimanje u Kruševcu nema trošak dostave."
            : "Goods prices include VAT. The courier charge is not included and is paid on delivery according to the courier tariff. Pickup in Kruševac has no delivery charge."
        }
      />
      <p>
        {sr
          ? "Plaćanje je pouzećem ili, za firmu, po predračunu. Ako želite predračun, izaberite tu opciju na naplati i upišite firmu i PIB. Robu šaljemo po evidentiranoj uplati."
          : "Payment is cash on delivery or, for a company, against a proforma invoice. Choose that option at checkout and enter the company and tax ID. Goods ship after the payment is recorded."}
      </p>
      <p>
        {sr
          ? "Rok je u većini slučajeva 3 do 4 dana. Ako pošiljka kasni, javite se telefonom ili emailom. Isporuka van Srbije ne ide kroz korpu — za nju služi upit."
          : "Most orders leave within 3 to 4 days. If a parcel is late, call or email. Delivery outside Serbia is not in the cart — use an enquiry."}
      </p>
      <p>
        {sr
          ? "Ovo pravilo usklađuje stari tekst dostave i uslove korišćenja, koji nisu isto opisivali prikaz troška prevoza. Pre produkcije klijent potvrđuje da li tarifa ostaje ovakva."
          : "This rule aligns the old delivery text and the terms, which described the transport cost differently. The client confirms the rule before production."}
      </p>
    </div>
  );
}

export function TermsScreen({ locale }: { locale: Locale }) {
  const sr = locale === "sr";
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-[15px] leading-7">
      <PageIntro title={sr ? "Uslovi korišćenja" : "Terms of use"} />
      <p>
        {sr
          ? "Kupovina i slanje upita znače da ste pročitali ove uslove. Prodavnica radi u skladu sa Zakonom o zaštiti potrošača. Kupovina je moguća i bez naloga: podatke za dostavu ostavljate na naplati."
          : "Buying or sending an enquiry means you have read these terms. The shop follows the consumer protection rules. You can buy without an account: delivery details are left at checkout."}
      </p>
      <p>
        {sr
          ? "Cene su sa PDV-om i važe u trenutku porudžbine, prema snimku od 24. 11. 2026. dok klijent ne potvrdi zalihe. Fotografija može da se razlikuje od isporučenog pakovanja. Isporuka iz korpe je samo na teritoriji Srbije."
          : "Prices include VAT and apply at the moment of the order, from the 24 November 2026 snapshot until stock is confirmed. A photograph may differ from the pack that is delivered. Cart delivery is only inside Serbia."}
      </p>
      <p>
        {sr
          ? "Ako proizvod nije dostupan u razumnom roku, obaveštavamo kupca. Predračun za firmu šaljemo kada je ta opcija izabrana."
          : "If a product is not available in a reasonable time, we tell the buyer. A company proforma is sent when that option is chosen."}
      </p>
    </div>
  );
}

export function PrivacyScreen({ locale }: { locale: Locale }) {
  const sr = locale === "sr";
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-[15px] leading-7">
      <PageIntro title={sr ? "Privatnost" : "Privacy"} />
      <p>
        {sr
          ? "Za porudžbinu čuvamo ime, email, telefon, adresu isporuke i sadržaj korpe. Za upit čuvamo firmu, ime, email, telefon ako je ostavljen, proizvod i poruku. Podaci služe da se roba isporuči ili da se odgovori na upit."
          : "For an order we keep the name, email, phone, delivery address and cart. For an enquiry we keep the company, name, email, phone if given, product and message. The data is used to deliver goods or to answer the enquiry."}
      </p>
      <p>
        {sr
          ? "Analitika, kada se uključi, dobija samo događaj: pregled proizvoda, dodavanje u korpu, početak kupovine, potvrđenu porudžbinu ili poslati upit. U nju ne ide ime, email, telefon ni adresa."
          : "Analytics, once enabled, receives only the event: a product view, an add to cart, the start of checkout, a confirmed order or a sent enquiry. It does not receive a name, email, phone or address."}
      </p>
    </div>
  );
}

export function CareersScreen({ locale }: { locale: Locale }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2">
      <PageIntro
        title={locale === "en" ? "Work with us" : "Posao"}
        text={
          locale === "en"
            ? "The old careers page had no open roles. Send a short note if you want to work with the company or distribute the products."
            : "Stara stranica posla nije imala otvoren oglas. Pošaljite kratku poruku ako želite da radite sa firmom ili da distribuirate proizvode."
        }
      />
      <QuoteForm locale={locale} product={locale === "en" ? "Careers" : "Posao"} />
    </div>
  );
}

export function NewsScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageIntro
        title={copy.news}
        text={
          locale === "en"
            ? "Two notes from the old site. A 2021 article that claimed electrolysed water cures anthrax is not migrated."
            : "Dve vesti sa starog sajta. Tekst iz 2021. koji tvrdi da aktivna voda leči antraks nije prenesen."
        }
      />
      <ul className="mt-8 space-y-6">
        {news.map((item) => (
          <li key={item.slug} className="glass rounded-3xl p-4">
            <p className="text-xs text-ink/60">{item.date}</p>
            <h2 className="mt-1 text-xl font-semibold">
              <Link href={newsPath(locale, item.slug)}>{t(item.title, locale)}</Link>
            </h2>
            <p className="mt-2 text-sm leading-6">{t(item.body[0], locale)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function NewsArticle({ locale, slug }: { locale: Locale; slug: string }) {
  const item = newsBySlug(slug);
  if (!item) return null;
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm text-ink/60">{item.date}</p>
      <h1 className="mt-2 text-4xl font-semibold">{t(item.title, locale)}</h1>
      <img src={item.image} alt="" className="mt-6 max-h-80 w-full rounded-2xl bg-mist object-contain" />
      <div className="mt-6 space-y-4 leading-7">
        {item.body.map((paragraph) => (
          <p key={paragraph.sr}>{t(paragraph, locale)}</p>
        ))}
      </div>
    </article>
  );
}

export function RecommendationsScreen({ locale }: { locale: Locale }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageIntro
        title={locale === "en" ? "Recommendations" : "Preporuke"}
        text={
          locale === "en"
            ? "Two letters that were public on the old site. They stay as scans until the client confirms they may be quoted."
            : "Dva pisma koja su bila javna na starom sajtu. Ostaju kao skenovi dok klijent ne potvrdi da se smeju citirati."
        }
      />
      <div className="mt-6 space-y-6">
        <figure>
          <img src="/media/preporuka-avantura.jpg" alt={locale === "en" ? "Recommendation from Avantura park" : "Preporuka Avantura parka"} className="w-full glass rounded-3xl" />
          <figcaption className="mt-2 text-sm text-ink/70">Avantura park</figcaption>
        </figure>
        <figure>
          <img src="/media/preporuka-veterinar.jpg" alt={locale === "en" ? "Veterinary recommendation" : "Veterinarska preporuka"} className="w-full glass rounded-3xl" />
          <figcaption className="mt-2 text-sm text-ink/70">
            {locale === "en" ? "Veterinary practice" : "Veterinarska ambulanta"}
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

export function QuoteScreen({ locale, product }: { locale: Locale; product: string }) {
  const copy = ui(locale);
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[0.8fr_1.2fr]">
      <PageIntro title={copy.quoteTitle} text={copy.quoteText} />
      <QuoteForm locale={locale} product={product} />
    </div>
  );
}

export function AccountScreen({ locale }: { locale: Locale }) {
  const copy = ui(locale);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageIntro title={copy.accountTitle} text={copy.accountText} />
      <div className="mt-6">
        <AccountLookup locale={locale} />
      </div>
      <p className="mt-6 text-sm">
        <Link className="text-water" href={pagePath(locale, "privacy")}>{copy.privacy}</Link>
      </p>
    </div>
  );
}
