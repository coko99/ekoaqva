# Eko Aqua System

Korporativni sajt i test prodavnica za Eko Aqua System d.o.o. iz Kruševca. Sadržaj, cene i dokumenta su snimak javnog sajta [ekoaquasystem.com](https://ekoaquasystem.com/) od 24. 11. 2026.

Srpski je podrazumevani jezik. Engleski katalog je na `/en/` i vodi na upit, bez online naplate.

## Pokretanje

```bash
cd eko-aqua
npm install
npm run dev
```

Aplikacija sluša na portu 3471. Ceo sajt prvo traži šifru za ulazak: `1706`. Posle tačnog unosa ulaz važi 30 dana u tom pregledaču.

Porudžbine i upiti upisuju se u `data/orders.json`, `data/inquiries.json` i `data/outbox.json`. To su lokalni sandučići testa. Produkcijska pošta još nije povezana: poruka za kupca i za `kontakt@ekoaquasystem.com` stoji u outbox-u i može da se proveri posle probne porudžbine.

Indeksiranje je ugašeno dok se ne postavi `SITE_INDEXABLE=true`. Taj isti prekidač gasi i ulaznu šifru, da Google može da uđe. `SITE_GATE=false` gasi samo šifru. Javni URL za canonical je `NEXT_PUBLIC_SITE_URL`. U produkciji se probni nalozi ne upisuju sami. `ALLOW_DEMO_ACCOUNTS` ne sme biti `true` na javnom sajtu.

Izveštaj pred objavu je u `docs/FINAL_PRODUCTION_AUDIT.md`. Održavanje je u `docs/ODRZAVANJE.md`.

## Uređivanje

Jedan izvor cena, pakovanja i redosleda na početnoj je `lib/catalog.ts`.

- `homepageLineIds` menja koje linije i kojim redom stoje na početnoj. Šablon se ne dira. Clavis nije u tom nizu.
- `shopItems` drži SKU, cenu u dinarima, `buyable` i slike. `null` cena i `buyable: false` znače samo upit (Clavis 30 ml).
- `documents` je tabela na `/dokumentacija/`. PDF fajlovi su u `public/docs/`.
- Tekstovi suvišni za hrom sajta (meni, korpa, naplata) su u `lib/i18n.ts`.

Aquaenzym i dezinfekcioni difuzor nemaju cenu u korpi. Vode na `/ponuda/?proizvod=...`.

## Izgled, prijave i B2B

Vizuelni pravac je tamni tečni stakleni interfejs: providne ploče, plavi odsjaj i zeleni akcent iz logotipa. Logo na tamnoj podlozi stoji na beloj pločici da crni natpis ostane čitljiv.

Fotografije pakovanja u `public/media/studio/` su nova serija u istom studiju (tamna pozadina, cijan odsjaj, zeleni rub). Tehnički crtež Anticalc, tabela parametara, mikroskopski snimak i skenirane preporuke nisu precrtavani, jer su dokazni materijal, ne ambalaža. Logo je originalan.

Meni sajta: Početna, Proizvodi, Za firme, O nama i Kontakt. Prodavnica i B2B prijava su izdvojena dugmad. Dokumentacija ostaje na `/dokumentacija/` i vezana je za stranice proizvoda i podnožje. Reference ostaju na `/reference/` i vezane su za „O nama“ i podnožje. Javni sajt nema link ka administraciji.

Dugme „Pomoć“ stoji dole desno. Na korpi i naplati je običan tekstualni link. WhatsApp i Viber se ne otvaraju dok brojevi u `lib/channels.ts` ostanu prazni. Pretraga u zaglavlju traži proizvod, dokument i pitanje. Najčešća pitanja su na početnoj, na Dezanolu, na Anticalcu i na strani Za firme.

Ulazi:

- Fizička lica kupuju bez naloga na `/prodavnica/`.
- Firme ostavljaju upit na `/za-firme/` (postojeća adresa `/ponuda/` i dalje radi) i prijavljuju se na `/prijava/`. Odobren nalog vidi samo svoju firmu: katalog, brzu porudžbinu, ponude, istoriju, dokumenta i potrošnju. Cena ide redom ugovor, grupa, pa osnovni B2B cenovnik. Od količinskog rabata i akcije ostaje samo povoljniji. PDV je 20% i prikazan je odvojeno. Potvrđena porudžbina pamti cenu, pa kasnija izmena cenovnika ne dira istoriju.
- Artikli sa definisanom cenom, kao pakovanja Dezanol Plus, poručuju se odmah. Aquaenzym, izbor Anticalc modela i ostalo bez fiksne veleprodajne cene idu na upit. Komercijalista na `/admin/ponude/` šalje PDF, kupac prihvata, i od toga nastaje jedna porudžbina sa uslovima koje je prihvatio.
- Administracija nije u meniju. Vlasnik šalje glavnom administratoru `/admin/login/`. Posle prijave se otvara jedan panel na `/admin/`: pregled, porudžbine sa svih kanala, klijenti, korisnici, ponude, fakture, katalog, statistika i sadržaj sajta. Poslovni nalog sa te adrese ide na svoj B2B portal. Pristup panelu i podacima proverava server prema ulozi. Karton firme je na `/admin/klijent/firma-moskva/`. Faktura ima odvojeno odobrenje i status plaćanja. Pozivnica ide na `/poziv/`, a korisnik sam postavlja lozinku. Mejlovi za sada stoje u `data/outbox.json`.

Probni nalozi ostaju samo u lokalnom testu. Ovaj javni repozitorijum ne sadrži lozinke, `.env` ni `data/.session-secret`. Sesija je httpOnly kolačić. Ako `AUTH_SECRET` nije zadat, potpis se pravi u `data/.session-secret` i ne ide u repozitorijum.

## Prodavnica na testu

- Cene su sa PDV-om. Serverski obračun ne veruje ceni iz pregledača.
- Kurir: iznos robe je odvojen, dostava ide po tarifi kurira i plaća se pri preuzimanju. Nije ubačena kao broj, jer stari tekstovi nisu bili usaglašeni.
- Lično preuzimanje u Kruševcu: dostava 0 RSD.
- Van Srbije korpa odbija porudžbinu i upućuje na upit.
- Plaćanje: pouzeće ili predračun (firma i PIB).
- Engleski: katalog i upit, bez korpe.

## Mapa adresa

Stare adrese koje su ostale iste: `/`, `/dezanol/`, `/anticalc/`, `/aquaenzym/`, `/bacti/`, `/dezinfekcioni-difuzor/`, `/prodavnica/`, `/kontakt/`, `/o-nama/`, `/reference/`, `/vesti/`, `/posao/`, `/korpa/`, `/placanje/`, `/moj-nalog/`, `/transport-i-dostava/`, `/uslovi-koriscenja/`, `/privatnost/`, `/preporuke-dezinfekciono_sredstvo/`, podstranice proizvoda i stavke prodavnice (`/prodavnica/dezanol-sr/dezanol-0-2l-sa-rasprsivacem/` i ostale).

| Stara adresa | Nova adresa |
| --- | --- |
| `/en/home/` | `/en/` |
| `/en/dezanol-3/` i podstranice | `/en/dezanol/` |
| `/en/anticalc-2/` i podstranice | `/en/anticalc/` |
| `/en/aquaenzym-2/` i podstranice | `/en/aquaenzym/` |
| `/en/bacti-2/` | `/en/bacti/` |
| `/en/shop-2/` | `/en/shop/` |
| `/en/about-us/` | `/en/about/` |
| `/en/cart/`, `/en/checkout/` | `/en/quote/` |
| `/en/my-account/` | `/en/account/` |
| `/en/terms-and-conditions/` | `/en/terms/` |
| `/en/transport-and-delivery/` | `/en/delivery/` |
| `/aquaenzym-2/` | `/aquaenzym/` |
| `/bacti-je-novi-clan-porodice/` | `/vesti/bacti-je-novi-clan-porodice/` |
| vest o veterinarskoj primeni | `/vesti/dezanol-veterina/` |
| vest o antraksu | `/vesti/` (nije prenesen tekst) |

Nove adrese: `/proizvodi/`, `/dokumentacija/`, `/ponuda/`, `/za-firme/`, `/clavis/`, `/prijava/`, `/portal/`, `/admin/login/`, `/admin/`, `/en/sign-in/`, `/en/for-companies/`, `/en/portal/`, `/en/admin/login/`, `/en/admin/`, `/en/documents/`, `/en/quote/`, `/en/products/`.

## Čeka potvrdu pre produkcije

- Fokusne linije na početnoj (sada Dezanol Plus, Anticalc, Bacti +).
- Cene i zalihe. Snimak javne prodavnice: Anticalc 38.400, Bacti + 1.997, Clavis 110 ml 899, Clavis 250 ml 1.500, Clavis 30 ml bez cene, Dezanol 0,2 l 216, 0,5 l 378, 10 l 2.364.
- Koji model Anticalc je u toj ceni (P 20 MM ili PT 20 MM). U napomeni porudžbine se traži model.
- Adresa. Sajt objavljuje Gazimestansku 35. Poslovni imenik pominje i Pana Đukića 35. Treba sedište, adresa preuzimanja i pin na mapi.
- Važenje PDF dokumenata, posebno izveštaj koji uključuje SARS-CoV-2 i lista ECHA od 26. 9. 2024.
- Da li se zdravstvene rečenice o Clavis Mg smeju vratiti. Sada nisu na sajtu.
- Reference: nazivi su preneti, logotipi nisu, broj „preko 700“ nije istaknut.
- Pravilo dostave: tarifa kurira pri preuzimanju, bez ugrađenog iznosa.
- Da li engleski dobija pravu prodaju ili ostaje katalog sa upitom.
- Stari WooCommerce nalozi i istorija porudžbina nisu uvezeni.
- Povezivanje pravog emaila umesto `data/outbox.json`.
