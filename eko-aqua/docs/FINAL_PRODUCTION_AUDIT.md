# Završni pregled pred objavu

Datum merenja: 5. 12. 2026, oko 12:05 po srednjoevropskom vremenu. Pregled je rađen na ovom okruženju, ne na živom domenu ekoaquasystem.com.

Checkpoint pre ovih izmena je git commit `7b82590`. Produkcijski `npm run build` posle izmena prolazi. `npm audit` posle `npm audit fix` javlja 0 ranjivosti. Sajt nije objavljen.

Oznake: PASS je provereno i drži. WARNING je tačno, ali nije spremno za javni saobraćaj. FAIL je provereni problem koji još stoji. NOT VERIFIED nije mereno.

## Šta je urađeno

- HTTP zaglavlja: `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`. `Strict-Transport-Security` samo u produkcijskom buildu. Provereno na `next start`: HSTS jeste u odgovoru.
- Ulazna šifra se gasi kad je `SITE_INDEXABLE=true`, ili kad je `SITE_GATE=false`. Dok to nije uključeno, šifra ostaje. U ovom okruženju šifra i dalje radi.
- `/robots.txt` i `/sitemap.xml` više ne traže šifru. Dok indeksiranje nije uključeno, robots kaže `Disallow: /`. Provereno bez kolačića: odgovor je 200 i taj tekst.
- Javni canonical, Open Graph slika, hreflang `sr` / `en` / `x-default`, JSON-LD Organization, LocalBusiness, WebSite i BreadcrumbList na liniji proizvoda. Product šema više ne tvrdi `InStock`.
- Privatne adrese (prijava, portal, nalog, korpa, plaćanje, admin, poziv, potvrda) izbačene su iz sitemapa i imaju `noindex` u metapodacima. Robots za uključeno indeksiranje ih i dalje zabranjuje.
- `/api/supabase/` vraća 403 bez administratorske sesije. Provereno i za anonimnog i za B2B nalog.
- Asistent: najviše 30 pitanja u 10 minuta po IP adresi. Link u ručnom odgovoru mora biti putanja sajta ili `https`.
- PDF ime fajla se čisti od znakova koji lome zaglavlje.
- U produkciji se probni nalozi ne upisuju sami ako je `users.json` prazan.
- `npm audit fix` je skinuo critical nalaz u `cross-spawn` i moderate nalaze u `minimatch`. Next je ostao 16.4.6.
- Tamnija tirkizna `#006f7a` umesto `#009dab` na tekstu, da kontrast na beloj i svetloj podlozi pređe 4.5:1. Tačke u hero slajderu imaju dodirnu površinu 24px. Dupla traka proizvoda je `inert`.
- Hero učitava samo trenutnu scenu, sa širinom i visinom. Traka i mozaik ispod prvog ekrana imaju `loading="lazy"`.

## Bezbednost

| Stavka | Status | Dokaz |
| --- | --- | --- |
| SQL injection na JSON sloju | PASS | Nema SQL upita. Supabase klijent u ovom okruženju nije spojen. |
| XSS u JSON-LD i asistentu | PASS | JSON-LD ide kroz `JSON.stringify`. Ručni link ne prihvata `javascript:`. |
| CSRF na prijavi i porudžbini | PASS | Sesija je `httpOnly` i `SameSite=Lax`. Prekogranični POST ne šalje taj kolačić. |
| Brute force prijave | PASS | `/api/auth/login/` ima limit 10 pokušaja u 10 minuta po IP. Isti obrazac imaju upit, porudžbina i asistent. Limit je u memoriji procesa, ne preživljava više instanci. |
| Neovlašćen API | PASS | `/api/supabase/` bez admina je 403. Trade rute bez sesije su 401. |
| IDOR, tuđa firma | WARNING | B2B izvoz sa tuđim `companyId` i dalje vraća samo Hotel Moskva, firmu tog naloga. Neodobrena dokumenta `FA-1108` i `PR-204` za taj nalog vraćaju 403, a admin dobija 200 na nacrt. U podacima postoji samo jedna firma, pa dva prava klijenta nisu mogla da se uporede. |
| Suspendovan nalog | PASS | Posle prijave status je privremeno stavljen na `suspended`. Isti kolačić na `/api/trade/` dobio je 401. Status je vraćen na `active` i prijava ponovo prolazi. |
| Upload fajlova | PASS | Nema rute za upload. |
| Spam formi | PASS | Honeypot polje, rok obrasca i limit po IP. Pošta se ne šalje, ostaje u `data/outbox.json`. |
| Tajne u frontendu | PASS | `SUPABASE_SECRET_KEY` se čita samo u `lib/supabase.ts`, koji zove serverska ruta. Nema `NEXT_PUBLIC_` tajni. |
| Sigurnosna zaglavlja | PASS | Izmereno na produkcijskom `next start`. CSP i dalje dozvoljava `unsafe-inline` zbog boot skripte preloadera i inline stilova. |
| Clickjacking | PASS | `X-Frame-Options: DENY` i `frame-ancestors 'none'`. |
| Ulazna šifra i Google | WARNING | Šifra je i dalje uključena. Početna bez kolačića ide na `/ulaz/` sa 307. To je namerno dok se ne kaže `SITE_INDEXABLE=true`. |
| Demo lozinke | WARNING | README i `lib/demo-accounts.ts` i dalje nose probni admin i Hotel Moskvu. Produkcijski prazan disk ih više ne pravi sam. Ako se postojeći `data/users.json` prebaci na server, te lozinke rade. Moraju se zameniti pre objave. |
| HTTPS i domen | NOT VERIFIED | Nema provere sertifikata, www preusmerenja ni Vercel podešavanja. HSTS jeste u produkcijskom odgovoru. |

## Supabase i baza

| Stavka | Status |
| --- | --- |
| RLS politike | NOT VERIFIED. Nema tabela u ovom okruženju. |
| Service role u pregledaču | PASS. Ruta za status je samo za admina, a ključ se ne vraća. Admin poziv je vratio `configured: false` i sva četiri polja prazna. |
| Odvojeni podaci dve firme | WARNING. Kod bira firmu iz sesije, ne iz parametra. Drugi pravi nalog ne postoji u podacima, pa uporedni test dva klijenta nije odrađen. |
| Rezervna kopija | FAIL kao proces. JSON fajlovi nemaju automatski backup. Supabase backup nije mogao da se proveri jer projekat ovde nije spojen. |
| Indeksi i potrošnja paketa | NOT VERIFIED. |

Poslovni podaci i dalje žive u `data/*.json`. To radi na jednom disku. Na više serverless instanci zapisi se ne dele i mogu da se prepišu. To je glavni razlog što sistem još nije spreman za stvarne firme.

## B2B i administracija

| Stavka | Status |
| --- | --- |
| Prijava admina i B2B naloga | PASS. Oba probna naloga su se prijavila. |
| Odjava | NOT VERIFIED u ovom prolazu. Ruta `/api/auth/logout/` postoji, nije posebno pozvana. |
| Reset lozinke | NOT VERIFIED. Nema toka „zaboravljena lozinka“. Nova lozinka ide preko pozivnice. |
| Suspenzija usred sesije | PASS. Opisano gore. Posle testa nalog je vraćen. |
| Fakture i nacrti | PASS za jedinu firmu. Vidi tabelu bezbednosti. |
| Admin ruta bez sesije | PASS. `/admin/` bez sesije vraća 307. |
| Indeksiranje admina i portala | PASS u kodu. Te adrese nisu u sitemapi i imaju `noindex`. Dok je celom sajtu `noindex`, to se ne razlikuje u HTML-u. |
| Serverska autorizacija | PASS. Sakrivanje dugmeta nije jedina zaštita. `currentUser()` proverava ulogu i status. |
| Dva odvojena klijenta | NOT VERIFIED. Postoji samo Hotel Moskva. |

## SEO

| Stavka | Status |
| --- | --- |
| Jedinstven title i description po javnoj strani | PASS u `generateMetadata`. Početna koristi naslov i uvodni tekst. |
| Canonical i hreflang | PASS u HTML-u početne: `sr`, `en`, `x-default`. Canonical trenutno pokazuje na `http://localhost:3471` jer `NEXT_PUBLIC_SITE_URL` nije zadat. |
| Open Graph | PASS. Slika je scena Dezanol 500 ml, 1600×900. |
| Jedan H1 na početnoj | PASS. |
| Sitemap i robots | PASS za zatvoren sajt. Robots je javan i sve zabranjuje. Sitemap se može povući bez šifre. |
| 404 | PASS. `/nepostoji-xyz/` vraća 404 i naslov „Stranica nije pronađena“. |
| Breadcrumb | PASS vidljivo na liniji proizvoda, plus JSON-LD BreadcrumbList. |
| Product šema | PASS bez izmišljene zalihe i bez ocena. Cena ide samo ako artikal ima cenu u katalogu. |
| Google može da uđe | FAIL dok je šifra uključena. To je očekivano stanje ovog okruženja, ne greška u kodu za dan objave. |
| Lighthouse SEO | 69 na produkcijskom serveru. Jedini pad je `is-crawlable`, jer je indeksiranje ugašeno. |

## Stari sajt i preusmerenja

Poređenje celog ekoaquasystem.com sa ovom verzijom u ovom prolazu nije ponovo skidano sa mreže. Mapa u `lib/paths.ts` i README i dalje važi za adrese koje su ranije popisane.

Provereni 308 preusmerenja, sa kolačićem ulaza:

- `/en/dezanol-3/` → `/en/dezanol/`
- `/aquaenzym-2/` → `/aquaenzym/`
- `/en/about-us/` → `/en/about/`
- `/aktivna-voda-leci-cak-i-antraks/` → `/vesti/`
- `/en/shop-2/` → `/en/shop/`

Zahtev bez kose crte prvo dobija kosu crtu, pa 308 na novu adresu. Nije sve bačeno na početnu.

| Stavka | Status |
| --- | --- |
| Poznati stari URL iz mape | PASS na uzorku iznad. |
| Potpun spisak svake stare adrese | NOT VERIFIED u ovom prolazu. |
| Tekst koji tvrdi da aktivna voda leči antraks | PASS. Nije prenesen. Vesti to i kažu. |

## Brzina

Lighthouse 12, podrazumevani mobilni profil, Chrome headless.

Prvo merenje je razvojni server, pre kontrastnih i lazy izmena: performance 75, accessibility 88, best practices 93, SEO 61. LCP 6,4 s, CLS 0, TBT 190 ms, TTFB 120 ms. To nije isto okruženje kao produkcija.

Posle izmena, `next start` na ovom računaru:

| Kategorija | Rezultat |
| --- | --- |
| Performance | 85 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 69 |
| LCP | 4,4 s |
| CLS | 0,011 |
| TBT | 30 ms |
| TTI | 4,5 s |
| TTFB | 30 ms |

Performance 90 nije dostignut. LCP i dalje drži hero fotografiju na usporenom mobilnom profilu. Nije mereno preko CDN-a. Cilj od 90 u sve četiri kategorije ovde nije ostvaren za performance i SEO. SEO će ostati nizak dok je `noindex` uključen, i to nije posebno mereno sa `SITE_INDEXABLE=true`.

| Stavka | Status |
| --- | --- |
| Produkcijski build | PASS |
| Lighthouse 90+ | FAIL za performance i SEO na ovom merenju. Accessibility i best practices su 100. |
| Pre i posle na istom serveru | NOT VERIFIED. Brojevi gore su razvojni server pa produkcijski server. |

## Asistent

Provereno na `/api/aqua/`, srpski:

| Pitanje | Ishod |
| --- | --- |
| `dezanol 10l` | Pouzdan odgovor o Dezanolu. |
| `дезанол цена` | Pouzdan odgovor sa cenom pakovanja iz kataloga. |
| `dezinol` | Pouzdan odgovor, prepoznao Dezanol. |
| `uputstvo za ugradnju anticalc` | Pouzdan odgovor o navoju i uputstvu, ne o sertifikatu. |
| `koliko kapi u hranu` | Nije pouzdan. Vraća email i telefon, ne izmišlja dozu. |

Nema poziva ka spoljnom modelu. Memorija je JSON fajl pitanja, ne rastući model. Mobilni prikaz u ovom prolazu nije ponovo sniman. Limit od 30 pitanja nije dopunjen do 429, samo je kod na mestu.

| Stavka | Status |
| --- | --- |
| Lokalni odgovori i odbijanje nepoznate doze | PASS na uzorku. |
| Limit i čist link | PASS u kodu. 429 nije izazvan do kraja. |
| Mobilni raspored | NOT VERIFIED u ovom prolazu. |

## Privatnost

Sajt čuva porudžbinu i upit u JSON. Asistent čuva tekst pitanja bez emaila i telefona. Nema učitane analitičke ni marketinške skripte, pa nema banera: nema čega da se odrekne. `dataLayer` se puni u pregledaču, ali nijedna tuđa skripta ga ne čita. Neophodni kolačići su sesija i, dok traje šifra, ulaz.

Tekst na `/privatnost/` sada to kaže i ostavlja PIB, matični broj i rok čuvanja za pravnika. To nije pravni dokument koji je neko potpisao.

| Stavka | Status |
| --- | --- |
| Nema neobaveznih skripti pre saglasnosti | PASS. Nema tih skripti. |
| Pravni tekst spreman za objavu | WARNING. Firma mora da potvrdi. Pitanja su u `docs/PITANJA-ZA-KLIJENTA.md`. |

## Dizajn i pristupačnost

Svetla paleta je ostala. Promenjena je samo tamnija nijansa tirkizne da tekst prođe kontrast, i veće dodirne tačke na hero slajderu.

Lighthouse accessibility na produkcijskoj početnoj je 100. To nije pun WCAG 2.2 AA audit svih stranica, tastature i čitača. Tablet, Android i iPhone nisu posebno otvarani u ovom prolazu. Horizontalni overflow nije meren na svakoj strani.

| Stavka | Status |
| --- | --- |
| Kontrast, dodir i skrivena traka na početnoj | PASS po Lighthouse 100. |
| Sve strane, svi uređaji, tastatura | NOT VERIFIED. |
| Reduced motion na preloaderu | PASS u kodu. Skripta u `head` ne pali uvod ako sistem traži manje pokreta. Nije ponovo snimano. |

## Funkcionalni uzorak

| Provera | Rezultat |
| --- | --- |
| `/`, `/proizvodi/`, `/dezanol/`, `/prodavnica/`, `/kontakt/`, `/o-nama/`, `/privatnost/`, `/en/` | 200 |
| `/portal/` | 200, stranica traži prijavu u sadržaju |
| `/admin/` bez sesije | 307 |
| nepostojeća adresa | 404 |
| Prijava dva naloga | prolazi |
| AQUA uzorak | prolazi, vidi gore |
| WhatsApp i Viber | nema dugmeta dok su brojevi prazni. Nije bilo šta da se klikne. |
| Lint | 0 grešaka. `npx eslint . --quiet` prolazi. Ostaju upozorenja da se koristi `<img>` umesto `next/image`. |
| TypeScript i build | prolaze |

## Spremnost za Vercel

| Stavka | Status |
| --- | --- |
| Production build | PASS |
| Lint greške | PASS, 0 errors |
| Produkcijske tajne na Vercel-u | NOT VERIFIED |
| Domen, HTTPS, www | NOT VERIFIED |
| Demo podaci nisu javni | WARNING. Kod ih ne seje u produkciji. Postojeći fajl i README i dalje ih imaju. |
| Objava | Nije rađena. |

## Preostali rizici

1. JSON fajlovi nisu baza za više korisnika i više servera.
2. Nema automatske rezervne kopije.
3. Nema slanja prave pošte.
4. Ulazna šifra i `noindex` ostaju dok se svesno ne ugase.
5. Probni nalozi moraju da se uklone iz produkcijskih podataka.
6. LCP na usporenom mobilnom profilu je 4,4 s.
7. CSP dozvoljava inline skriptu.
8. Samo jedna probna firma, pa izolacija dva klijenta nije odigrana do kraja.
9. Next.js 16 i dalje upozorava da je `middleware.ts` zastareo u korist `proxy.ts`. Radi, uz upozorenje na buildu.

## Lista pred objavu

- [ ] Pravnik potvrđuje privatnost, uslove, PIB i matični broj. Pitanja: `docs/PITANJA-ZA-KLIJENTA.md`.
- [ ] Cene i zalihe potvrđene.
- [ ] WhatsApp i Viber broj, ako treba dugme.
- [ ] Pravi admin, nova lozinka. Obrisati Hotel Moskvu i demo lozinke.
- [ ] `AUTH_SECRET` i `GATE_SECRET` postavljeni na serveru.
- [ ] `NEXT_PUBLIC_SITE_URL` na kanonski domen.
- [ ] `ALLOW_DEMO_ACCOUNTS` prazan.
- [ ] `SITE_INDEXABLE=true` tek kad šifra sme da se ugasi.
- [ ] Pošta spojena, ili jasno da porudžbina ostaje samo u fajlu.
- [ ] Plan prebacivanja JSON zapisa u Supabase, sa RLS, pre stvarnih firmi.
- [ ] Backup pre uključivanja.
- [ ] Posle objave: robots više ne kaže `Disallow: /`, početna se otvara bez šifre, Search Console vidi sitemap.
