# Održavanje sajta Eko Aqua System

Ovo je uputstvo za osobu koja posle objave menja sadržaj i prati sistem. Tajne vrednosti se ne upisuju ovde.

## Struktura

Aplikacija je u folderu `eko-aqua`. Next.js 16, React 19, TypeScript.

- `app/` stranice, `robots.txt`, `sitemap.xml` i API rute.
- `components/` izgled javnog sajta, prodavnice, B2B portala i administracije.
- `lib/catalog.ts` proizvodi, cene, dokumenta i podaci firme koji su već na sajtu.
- `lib/paths.ts` adrese i 301 preusmerenja sa starog sajta.
- `lib/aqua/` lokalni asistent, bez spoljnog AI servisa.
- `public/media/` fotografije. `public/docs/` PDF dokumenta.
- `data/` lokalni zapisi porudžbina, upita, firmi i korisnika. Taj folder nije u git-u.

## Environment varijable

Imena, bez vrednosti:

| Ime | Čemu služi |
| --- | --- |
| `SUPABASE_URL` | Adresa Supabase projekta. Server je čita. |
| `SUPABASE_PUBLISHABLE_KEY` | Javni ključ. Nije dovoljan sam. |
| `SUPABASE_SECRET_KEY` | Tajni ključ. Samo server. Ne stavljati prefiks `NEXT_PUBLIC_`. |
| `SUPABASE_JWKS_URL` | Adresa javnih ključeva za proveru tokena. |
| `NEXT_PUBLIC_SITE_URL` | Javna adresa, na primer `https://ekoaquasystem.com`. Ulazi u canonical i sitemap. |
| `SITE_INDEXABLE` | `true` tek kad sajt sme na Google. Tada se gasi i ulazna šifra. |
| `SITE_GATE` | `false` gasi samo šifru, indeksiranje ostaje kako je `SITE_INDEXABLE`. |
| `AUTH_SECRET` | Potpis sesije. Duga slučajna vrednost. Ako se promeni, svi se odjavljuju. |
| `GATE_SECRET` | Potpis ulazne šifre. Ako se promeni, stari ulazni kolačić prestaje da važi. |
| `ALLOW_DEMO_ACCOUNTS` | Na produkciji ostaje prazno. `true` samo na zatvorenom testu. |

Primer imena je u `.env.example`. Pravi `.env` se ne šalje u git.

## Objavljivanje

1. `npm install`
2. `npm run lint` i `npm run build`
3. Postaviti varijable iz tabele. `ALLOW_DEMO_ACCOUNTS` prazno.
4. Zameniti probne naloge pravim administratorom i novom lozinkom.
5. `SITE_INDEXABLE=true` i `NEXT_PUBLIC_SITE_URL` na pravi domen tek kad pravnik i vlasnik potvrde tekstove.
6. Na Vercel-u povezati domen, uključiti HTTPS, i podesiti da `www` i adresa bez `www` idu na jednu kanonsku adresu. To se radi u podešavanjima domena, ne u ovom kodu, i ovde nije provereno na živom domenu.
7. Posle objave otvoriti `/robots.txt`. Dok je indeksiranje ugašeno, tu piše `Disallow: /`. Kad se uključi, tu je sitemap.

Povratak na prethodnu verziju: na Vercel-u Promote ranije uspešne deployment-e. Kod ostaje u git istoriji. Ne brišu se podaci korisnika tom radnjom ako baza nije u istom deployment-u.

## Supabase

U ovom okruženju `GET /api/supabase/` za administratora vraća `configured: false`. Porudžbine, firme i korisnici i dalje stoje u JSON fajlovima na disku. To nije trajna baza za više servera.

Kad se Supabase stvarno uključi:

- Tajni ključ ostaje samo u serverskoj varijabli.
- Uključiti Row Level Security na svakoj tabeli pre nego što bilo koji klijent dobije ključ u pregledaču.
- Politika mora da veže red za firmu ulogovanog korisnika. Administratorski unos ide preko servera, ne preko javnog ključa.
- Storage bucket za fakture nije javan. Link se izdaje posle provere firme.
- Rezervna kopija: u Supabase dashboardu uključiti dnevni backup koji paket dozvoljava, i jednom ručno preuzeti izvoz pre većih izmena.
- Ovaj kod još ne premešta JSON zapise u tabele. Dok se to ne uradi, kopija diska ili export JSON fajlova je rezerva.

## Administracija

Administracija nije u javnom meniju. Adresa je `/admin/login/`. Posle prijave panel je na `/admin/`.

- Novi poslovni nalog ide pozivnicom. Korisnik sam bira lozinku.
- Suspendovan nalog i suspendovana firma ne prolaze ni kroz postojeći kolačić. To je provereno na probnom nalogu, pa je nalog vraćen na aktivan.
- Faktura koja nije odobrena i označena za kupca ne može da se preuzme tim nalogom. Provereno na `FA-1108` i `PR-204`.
- Poruke iz formi trenutno stoje u `data/outbox.json`. Prava pošta još nije povezana.

## Proizvodi

Cene, pakovanja i redosled na početnoj menjaju se u `lib/catalog.ts`.

- `shopItems` drži SKU, cenu u dinarima i da li artikal ide u korpu.
- `documents` je tabela na `/dokumentacija/`. PDF ide u `public/docs/`.
- Fotografija pakovanja ide u `public/media/studio/`. Scena iz upotrebe ide u `public/media/upotreba/` i u `lib/use-photos.ts`.
- Ne upisivati zalihu kao „na stanju“ u strukturirane podatke dok zaliha nije potvrđena. Šema proizvoda namerno nema `InStock`.

## Asistent AQUA

Asistent odgovara iz kataloga, dokumenata i ručno dodatog para pitanje-odgovor. Nema poziva ka plaćenom modelu.

- Uključivanje, pozdrav, parovi i sinonimi su na `/admin/aqua/`.
- Novi link sme da bude putanja na ovom sajtu ili `https` adresa. Druge šeme se odbacuju.
- Javni upit je ograničen na 30 pitanja u deset minuta po adresi.
- Česta i neodgovorena pitanja su u `data/aqua.json`. Email i telefon se skidaju pre snimanja.
- Ne dodavati odgovor koji nije u deklaraciji ili sertifikatu. Asistent na nepoznato pitanje vraća kontakt, ne savet.

## Oporavak

1. Ako objava ne radi, na Vercel-u vratiti prethodni deployment.
2. Ako nedostaje sesija, proveriti da `AUTH_SECRET` nije promenjen usred rada.
3. Ako se izgube JSON zapisi, vratiti poslednju kopiju `data/`. Nema automatske kopije dok podaci ne pređu u Supabase.
4. Ako Google i dalje vidi ulaznu šifru, proveriti da je `SITE_INDEXABLE=true` na produkcijskom okruženju, ne samo u lokalnom fajlu.
