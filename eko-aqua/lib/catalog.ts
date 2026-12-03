import type { DocItem, Line, NewsItem, ReferenceGroup, ShopItem } from "./types";

export const company = {
  legalName: "Eko Aqua System d.o.o.",
  shortName: "Eko Aqua System",
  founded: 2010,
  street: "Gazimestanska 35",
  city: "Kruševac",
  countrySr: "Srbija",
  countryEn: "Serbia",
  email: "kontakt@ekoaquasystem.com",
  phones: [
    { display: "063 259 988", tel: "+38163259988" },
    { display: "037 442 614", tel: "+38137442614" },
    { display: "037 425 998", tel: "+38137425998" },
  ],
  partner: {
    name: "AQUASYSTEM s.r.o.",
    address: "Hradská 76, Bratislava 821 07",
    phones: ["+421 2 4464 1061", "+421 2 4446 1508"],
  },
  person: "Dr Mića Rangelov",
};

/**
 * Redosled linija na početnoj. Promena ovog niza menja početnu
 * bez izmene šablona. Clavis ostaje u svojoj kategoriji prodavnice.
 */
export const homepageLineIds = ["dezanol", "anticalc", "bacti"];

const img = (src: string, sr: string, en: string) => ({ src, alt: { sr, en } });

export const lines: Line[] = [
  {
    id: "dezanol",
    purpose: "dezinfekcija",
    name: "Dezanol Plus",
    summary: {
      sr: "Sredstvo za dezinfekciju površina, za domaćinstvo i profesionalnu upotrebu.",
      en: "A surface disinfectant for household and professional use.",
    },
    lead: {
      sr: "Dezanol Plus je pH neutralna, bezbojna tečnost blagog mirisa hlora. Na postojećem sajtu proizvođač navodi baktericidno, virucidno, fungicidno i sporicidno dejstvo i uklanjanje neprijatnih mirisa. Obim dejstva je onaj koji stoji u priloženim ispitivanjima.",
      en: "Dezanol Plus is a pH-neutral, colourless liquid with a mild chlorine odour. The manufacturer states bactericidal, virucidal, fungicidal and sporicidal action and odour removal. The scope of that action is the scope in the attached test reports.",
    },
    points: [
      { sr: "Pakovanja 0,2 l, 0,5 l i 10 l", en: "0.2 l, 0.5 l and 10 l packs" },
      { sr: "Aktivni hlor iz vode i soli, MLC postupak", en: "Active chlorine from water and salt, MLC process" },
      { sr: "Nije za materijale podložne koroziji", en: "Not for materials prone to corrosion" },
    ],
    body: [
      {
        sr: "Tehnologija višeslojne konverzije (MLC) zasniva se na elektro-hemijsko-fizičkom dejstvu vode i natrijum-hlorida. Polazne supstance se razdvajaju u anodnu i katodnu komoru, privremeno odvojene dijafragmom. U anodnoj komori nastaje dezinfekciono sredstvo: mešavina hipohloraste kiseline, natrijum-hipohlorita i hlordioksida, sa aktivnim hlorom ispod 0,09%. U katodnoj komori ostaje slaba baza i proizvodi se ne mešaju.",
        en: "Multi-layer conversion (MLC) is an electro-chemo-physical treatment of water and sodium chloride. The inputs are separated into an anode and a cathode chamber by a diaphragm. The disinfectant forms in the anode chamber: a mixture of hypochlorous acid, sodium hypochlorite and chlorine dioxide, with active chlorine below 0.09%. A weak base remains in the cathode chamber. The two outputs are not recombined.",
      },
      {
        sr: "Matična kompanija AQUASYSTEM s.r.o. iz Bratislave, prema tekstu objavljenom na sajtu, od 27. novembra 2020. nalazi se na listi ECHA po članu 95 uredbe o biocidnim proizvodima za aktivni hlor dobijen elektrolizom natrijum-hlorida, za tipove PT1, PT2, PT3, PT4 i PT5. Eko Aqua System navodi da se, kao ćerka firma, poziva na tu listu. Važenje tog pozivanja treba potvrditi pre produkcije.",
        en: "According to the text on the current site, the parent company AQUASYSTEM s.r.o., Bratislava, has been on the ECHA Article 95 list since 27 November 2020 for active chlorine produced by electrolysis of sodium chloride, product types PT1 to PT5. Eko Aqua System states that, as a subsidiary, it relies on that listing. That reliance should be confirmed before production launch.",
      },
      {
        sr: "U proizvodnji se vodi dodaje samo so visoke čistoće. Oprema se, prema opisu proizvođača, može postaviti i na mestu primene. Cena iznajmljivanja tehnologije i modularne veličine nisu deo online prodavnice — za njih služi poslovni upit.",
        en: "Production adds only high-purity salt to water. The manufacturer says the equipment can be placed at the point of use. Technology rental and modular capacity are not part of the online shop — use a business enquiry for those.",
      },
    ],
    applications: [
      { sr: "Zdravstvo, stomatologija i veterina", en: "Healthcare, dentistry and veterinary use" },
      { sr: "Proizvodnja i promet hrane i pića", en: "Food and beverage production and sale" },
      { sr: "Škole, vrtići, sportski i poslovni objekti", en: "Schools, kindergartens, sports and business premises" },
      { sr: "Javni prevoz i prostori sa velikom frekvencijom", en: "Public transport and high-traffic spaces" },
      { sr: "Domaćinstvo i površine sa buđi", en: "Households and mould-affected surfaces" },
    ],
    action: "both",
    image: "/media/studio/dezanol-hero.jpg",
    gallery: [
      img("/media/studio/dezanol-hero.jpg", "Dezanol Plus, tri pakovanja", "Dezanol Plus, three packs"),
      img("/media/studio/dezanol-02.jpg", "Dezanol Plus 0,2 l sa raspršivačem", "Dezanol Plus 0.2 l with sprayer"),
      img("/media/studio/dezanol-05.jpg", "Dezanol Plus 0,5 l sa raspršivačem", "Dezanol Plus 0.5 l with sprayer"),
      img("/media/studio/dezanol-10.jpg", "Dezanol Plus 10 l balon", "Dezanol Plus 10 l canister"),
    ],
    sections: [
      {
        id: "upotreba",
        sr: "dezanol-upotreba",
        en: "usage",
        title: { sr: "Upotreba", en: "Usage" },
        body: [
          {
            sr: "Dezanol Plus je namenjen opštoj, profesionalnoj i industrijskoj dezinfekciji površina. Postojeći sajt navodi primenu na podovima i radnim površinama, u zdravstvu i veterini, u prehrambenoj industriji, u školama i vrtićima, u sportskim i poslovnim objektima i na mestima sa velikom frekvencijom ljudi. Navodi i dezinfekciju vazduha i uklanjanje neprijatnih mirisa.",
            en: "Dezanol Plus is intended for general, professional and industrial surface disinfection. The current site lists floors and work surfaces, healthcare and veterinary settings, the food industry, schools and kindergartens, sports and business premises, and high-traffic places. It also mentions air disinfection and odour removal.",
          },
          {
            sr: "Sredstvo se ne preporučuje za materijale podložne koroziji. Korake, razblaženja i vremena kontakta ne izmišljamo na ovoj stranici: ona stoje u dokumentaciji koju treba potvrditi pre produkcije.",
            en: "The product is not recommended for materials prone to corrosion. This page does not invent dilution steps or contact times. Those belong in the documentation, which should be confirmed before launch.",
          },
        ],
      },
      {
        id: "procedura",
        sr: "dezanol-dezinfekciona-procedura",
        en: "procedure",
        title: { sr: "Dezinfekciona procedura", en: "Disinfection procedure" },
        body: [
          {
            sr: "Operativna procedura ostaje u važećem uputstvu za konkretno pakovanje i namenu. Na starom sajtu je ova stranica bila vezana i za ispitivanje na SARS-CoV-2. Taj izveštaj je u dokumentaciji, a marketinška tvrdnja o uništavanju virusa nije izdvojena izvan tog izveštaja.",
            en: "The working procedure stays in the current instructions for the specific pack and use. The old page was also tied to a SARS-CoV-2 test. That report is in the documentation. A marketing claim about destroying the virus is not repeated outside that report.",
          },
          {
            sr: "Za firmu koja uvodi sredstvo u postupak rada, pošaljite upit sa namenom i površinama. Za gotova pakovanja koristite prodavnicu.",
            en: "If a company is adding the product to a work procedure, send an enquiry with the intended use and surfaces. Ready packs are in the shop.",
          },
        ],
      },
      {
        id: "sertifikati",
        sr: "dezanol-sertifikati",
        en: "certificates",
        title: { sr: "Sertifikati i ispitivanja", en: "Certificates and tests" },
        body: [
          {
            sr: "Ovde su dokumenta koja su javno stajala uz Dezanol Plus: rešenje Ministarstva zaštite životne sredine, laboratorijska ispitivanja, ISO 9001:2015 i lista ECHA. Datum važenja svakog dokumenta treba potvrditi pre objave u produkciji.",
            en: "These are the documents that were public next to Dezanol Plus: a decision of the Ministry of Environmental Protection, laboratory tests, ISO 9001:2015 and the ECHA list. The validity date of each document should be confirmed before production.",
          },
        ],
      },
    ],
  },
  {
    id: "anticalc",
    purpose: "kamenac",
    name: "Anticalc",
    summary: {
      sr: "Uređaj za fizičku modifikaciju vode, protiv taloženja kamenca.",
      en: "A physical water modifier for scale deposits.",
    },
    lead: {
      sr: "Anticalc je fizički modifikator pijaće i tehnološke vode. Cilj je da se spreči stvaranje tvrdih i mekih taloga u cevovodima, slavinama, grejačima i tehnološkim sistemima. Uređaj radi bez struje, bez hemikalija i bez redovnog održavanja.",
      en: "Anticalc is a physical modifier for drinking and process water. It is meant to stop hard and soft deposits in pipes, taps, heaters and process systems. The device uses no power, no chemicals and no routine maintenance.",
    },
    points: [
      { sr: "Modeli P 20 MM i PT 20 MM", en: "Models P 20 MM and PT 20 MM" },
      { sr: "Navoj 1/2\", 3/4\" ili 1\"", en: "1/2\", 3/4\" or 1\" thread" },
      { sr: "Jedan artikal u prodavnici, izbor modela upitom", en: "One shop item, model choice by enquiry" },
    ],
    body: [
      {
        sr: "Proizvođač opisuje dejstvo kao fizičku modifikaciju vode magnetnim poljem i hidrodinamičkim osobinama vode, tako da kristali kamenca ne rastu na čvrstoj površini. Ako uređaj nije mehanički oštećen, proizvođač navodi da vek nije ograničen. Svaki uređaj se, prema tekstu, proverava pre isporuke.",
        en: "The manufacturer describes the effect as a physical modification of water by a magnetic field and the hydrodynamic behaviour of water, so that scale crystals do not grow on a solid surface. If the device is not mechanically damaged, the manufacturer states that its life is not limited. Each unit is said to be checked before delivery.",
      },
      {
        sr: "Najbolje mesto je glavna dovodna cev na ulazu u zgradu, da budu pokriveni i hladna i topla voda. Ako se ugradi samo ispred bojlera, veš-mašine ili mašine za sudove, zaštićen je taj uređaj.",
        en: "The preferred place is the main inlet pipe, so both cold and hot lines are covered. Installed only before a boiler, washing machine or dishwasher, it protects that appliance.",
      },
    ],
    applications: [
      { sr: "Kućni vodovod i bojleri", en: "Household plumbing and boilers" },
      { sr: "Ugostiteljstvo i hoteli", en: "Hospitality and hotels" },
      { sr: "Tehnološka voda u proizvodnji", en: "Process water in production" },
    ],
    action: "both",
    image: "/media/studio/anticalc.jpg",
    gallery: [
      img("/media/studio/anticalc.jpg", "Anticalc uređaj", "Anticalc device"),
      img("/media/studio/anticalc.jpg", "Anticalc na dovodu vode", "Anticalc on a water line"),
      img("/media/studio/anticalc.jpg", "Dva Anticalc uređaja", "Two Anticalc devices"),
      img("/media/anticalc-crtez.png", "Crtež ugradnje Anticalc", "Anticalc installation drawing"),
      img("/media/studio/kristali.jpg", "Vidljivi kristali kamenca", "Visible scale crystals"),
      img("/media/talog.jpg", "Fini talog", "Fine deposit"),
      img("/media/mikroskop.jpg", "Snimak elektronskim mikroskopom", "Electron microscope image"),
    ],
    specs: [
      { label: { sr: "Prečnik", en: "Diameter" }, cold: "80 ± 2 mm", hot: "80 ± 2 mm" },
      { label: { sr: "Dužina", en: "Length" }, cold: "316 ± 5 mm", hot: "301 ± 5 mm" },
      {
        label: { sr: "Priključci", en: "Connections" },
        cold: "G 3/4\" plastični, spoljni navoj",
        hot: "G 3/4\" plastični, spoljni navoj",
      },
      {
        label: { sr: "Radni pritisak", en: "Working pressure" },
        cold: "23 °C – 3,33 MPa; 45 °C – 1,50 MPa",
        hot: "60 °C – 1,51 MPa; 80 °C – 0,68 MPa",
      },
      { label: { sr: "Maksimalna temperatura", en: "Maximum temperature" }, cold: "45 °C", hot: "80 °C" },
      { label: { sr: "Cevi", en: "Pipes" }, cold: "1/2\" – 3/4\" – 1\"", hot: "1/2\" – 3/4\" – 1\"" },
    ],
    sections: [
      {
        id: "kako-deluje",
        sr: "anticalc-kako-deluje",
        en: "how-it-works",
        title: { sr: "Kako deluje", en: "How it works" },
        body: [
          {
            sr: "Taloženje kalcijum-karbonata se, prema opisu, sprečava modifikacijom vode, a ne dodavanjem hemikalije. Analiza elektronskim mikroskopom i sertifikati su u dokumentaciji. Fotografije kristala i taloga preuzete su sa postojećeg sajta.",
            en: "Calcium carbonate deposition is described as prevented by modifying the water, not by adding a chemical. The electron-microscope analysis and certificates are in the documentation. Crystal and deposit photographs come from the current site.",
          },
        ],
      },
      {
        id: "upotreba",
        sr: "anticalc-upotreba",
        en: "usage",
        title: { sr: "Upotreba", en: "Usage" },
        body: [
          {
            sr: "Uređaj je namenjen pijaćoj i tehnološkoj vodi. P 20 MM je za hladniju vodu, do 45 °C. PT 20 MM je za toplu vodu, na primer cirkulaciju grejanja, do 80 °C. U online prodavnici je jedan artikal „Anticalc“. Model navedite u napomeni porudžbine ili pošaljite upit ako niste sigurni.",
            en: "The device is for drinking and process water. P 20 MM is for cooler water, up to 45 °C. PT 20 MM is for hot water, such as a heating circuit, up to 80 °C. The shop lists one item, “Anticalc”. Name the model in the order note, or send an enquiry if you are unsure.",
          },
        ],
      },
      {
        id: "ugradnja",
        sr: "anticalc-ugradnja",
        en: "installation",
        title: { sr: "Ugradnja", en: "Installation" },
        body: [
          {
            sr: "Montaža je na standardne navoje G 1/2\", G 3/4\" ili G 1\". Kućište je malo i staje u postojeći razvod. Posle ugradnje nema priključka na struju i nema potrošnog materijala.",
            en: "It mounts on standard G 1/2\", G 3/4\" or G 1\" threads. The body is small enough for an existing installation. After fitting there is no power connection and no consumable.",
          },
        ],
      },
      {
        id: "sertifikati",
        sr: "anticalc-sertifikati",
        en: "certificates",
        title: { sr: "Sertifikati", en: "Certificates" },
        body: [
          {
            sr: "Analiza elektronskim mikroskopom i sertifikati na srpskom i slovačkom preuzeti su sa stranice Anticalc sertifikata. Datume izdavanja treba pročitati u samim PDF dokumentima i potvrditi pre produkcije.",
            en: "The electron-microscope analysis and the Serbian and Slovak certificates come from the Anticalc certificates page. Issue dates should be read in the PDFs and confirmed before production.",
          },
        ],
      },
    ],
  },
  {
    id: "aquaenzym",
    purpose: "otpadne",
    name: "Aquaenzym",
    summary: {
      sr: "Enzimski preparat za tretman otpadnih voda. Prodaja ide kroz poslovnu ponudu.",
      en: "An enzyme preparation for wastewater treatment. Sold through a business quote.",
    },
    lead: {
      sr: "Aquaenzym je biološki aktivna mešavina četiri enzima: lipaze, proteaze, amilaze i hemiceluloze. Namenjen je profesionalnom tretmanu otpadnih voda, po važećoj dokumentaciji.",
      en: "Aquaenzym is a biologically active mix of four enzymes: lipase, protease, amylase and hemicellulose. It is for professional wastewater treatment, according to the current documentation.",
    },
    points: [
      { sr: "Nije u online korpi", en: "Not in the online cart" },
      { sr: "Masti, skrob, celuloza, fekalije", en: "Fats, starch, cellulose, faecal matter" },
      { sr: "Deklaracija proizvođača iz Slovačke", en: "Declaration by the Slovak manufacturer" },
    ],
    body: [
      {
        sr: "Enzimi razlažu životinjske i biljne masti, skrob, ugljene hidrate, fekalije i celulozu do lakih masnih kiselina, jedinjenja sa ostatkom ugljenika i glicerola, koje zatim nastavlja biološki proces. Proizvođač navodi da preparat vezuje nečistoće i da odgovara postrojenjima koja rade neprekidno.",
        en: "The enzymes break animal and vegetable fats, starch, carbohydrates, faecal matter and cellulose down to light fatty acids, residual carbon compounds and glycerol, which a biological process then continues. The manufacturer says the preparation binds impurities and suits plants that run continuously.",
      },
      {
        sr: "Na starom sajtu se navodi smanjenje neprijatnih mirisa, održavanje kanalizacije, manji talog i mast, razbijanje masnog čepa u septičkim jamama i uticaj na parametre otpadne vode (HPK, BPK, masti, nerastvorene materije). Te rezultate treba čitati u dokumentaciji za konkretno postrojenje, ne kao opšte obećanje.",
        en: "The old site mentions less odour, sewer maintenance, less sludge and fat, breaking a fat cap in septic tanks, and an effect on wastewater parameters (COD, BOD, fats, undissolved solids). Those results should be read in the documentation for a specific plant, not as a general promise.",
      },
    ],
    applications: [
      { sr: "Postrojenja za preradu otpadnih voda", en: "Wastewater treatment plants" },
      { sr: "Industrijska otpadna voda", en: "Industrial wastewater" },
      { sr: "Kanalizacija i prelivni sudovi", en: "Sewers and overflow tanks" },
    ],
    action: "quote",
    image: "/media/studio/aquaenzym.jpg",
    gallery: [img("/media/studio/aquaenzym.jpg", "Oznaka enzimske linije Aquaenzym", "Aquaenzym enzyme line mark")],
    sections: [
      {
        id: "princip",
        sr: "aquaenzym",
        en: "principle",
        title: { sr: "Princip rada", en: "Working principle" },
        body: [
          {
            sr: "Četiri enzima ciljaju različite organske materije. Proizvođač navodi da se u postrojenju poboljšava odvajanje aktivnog mulja, smanjuje fibrozna buđ i poboljšava biocenoza, te da se biološki fosfor lakše razgrađuje. To su tvrdnje iz opisa proizvoda i podležu dokumentaciji.",
            en: "Four enzymes target different organic materials. The manufacturer says sludge separation improves, filamentous mould is reduced, the biocenosis improves, and biological phosphorus is broken down more readily. Those are product-description statements and depend on the documentation.",
          },
        ],
      },
      {
        id: "upotreba",
        sr: "aquaenzym-upotreba",
        en: "usage",
        title: { sr: "Upotreba", en: "Usage" },
        body: [
          {
            sr: "Doziranje i mesto ubrizgavanja zavise od postrojenja. Zato Aquaenzym nema dugme za korpu. U upitu navedite tip vode, protok i problem koji rešavate.",
            en: "Dose and injection point depend on the plant. That is why Aquaenzym has no cart button. In the enquiry, state the water type, flow and the problem you are solving.",
          },
        ],
      },
      {
        id: "bezbednost",
        sr: "aquaenzym-mere-bezbednosti",
        en: "safety",
        title: { sr: "Mere bezbednosti", en: "Safety" },
        body: [
          {
            sr: "AQUASYSTEM s.r.o., Hradská 76, Bratislava, izdaje deklaraciju o saglasnosti za Aquaenzym i navodi da je proizvod bezbedan kada se koristi po uputstvu. Primena van uputstva nije pokrivena tom rečenicom.",
            en: "AQUASYSTEM s.r.o., Hradská 76, Bratislava, issues a declaration of conformity for Aquaenzym and states that the product is safe when used as instructed. Use outside the instructions is not covered by that sentence.",
          },
        ],
      },
      {
        id: "sertifikati",
        sr: "aquaenzym-sertifikati",
        en: "certificates",
        title: { sr: "Dokumentacija", en: "Documentation" },
        body: [
          {
            sr: "Javna stranica sertifikata sadrži deklaraciju proizvođača, ne poseban PDF. Lista ECHA za aktivni hlor odnosi se na Dezanol, ne na Aquaenzym, i ovde nije prikazana kao odobrenje za enzime.",
            en: "The public certificates page contains the manufacturer’s declaration, not a separate PDF. The ECHA active-chlorine list refers to Dezanol, not to Aquaenzym, and is not shown here as an enzyme approval.",
          },
        ],
      },
    ],
  },
  {
    id: "bacti",
    purpose: "septicke",
    name: "Bacti +",
    summary: {
      sr: "Preparat sa korisnim bakterijama za septičke jame i odvode.",
      en: "A beneficial-bacteria preparation for septic tanks and drains.",
    },
    lead: {
      sr: "Bacti + je spoj prirodnih bakterija za biološki tretman septičkih jama, postrojenja, kanalizacije, sifona, toaleta i suvih toaleta. Proizvođač navodi da je bezbedan za ljude, instalacije i životnu sredinu.",
      en: "Bacti + is a blend of natural bacteria for biological treatment of septic tanks, plants, sewers, traps, toilets and dry toilets. The manufacturer states that it is safe for people, plumbing and the environment.",
    },
    points: [
      { sr: "Pakovanje u online prodavnici", en: "Pack sold in the online shop" },
      { sr: "Početna i mesečna doza po m³", en: "Starting and monthly dose per m³" },
      { sr: "Uputstvo u PDF-u", en: "Instructions in PDF" },
    ],
    body: [
      {
        sr: "Bakterije prerađuju ugljene hidrate, biljni materijal, masti, ulja i proteine. Proizvođač opisuje da sat vremena posle doziranja počinju da razlažu organski materijal, da potiskuju bakterije koje prave miris i da voda na izlazu bude higijenski čistija. Mesečno održavanje drži populaciju.",
        en: "The bacteria process carbohydrates, plant material, fats, oils and proteins. The manufacturer describes them starting to break down organic material within an hour, pushing back odour-causing bacteria, and leaving hygienically cleaner water at the outlet. A monthly dose keeps the population.",
      },
      {
        sr: "Početna doza za septičku jamu ili postrojenje: 2 merice po m³. Mesečno: 1 merica (20 g) po m³, u toalet, pa ispiranje. Odvodi: jednom nedeljno 0,2 l rastvora (1 merica u 0,2 l mlake vode, 20 minuta aktivacije). Spoljni i suvi toaleti: 3 l rastvora dva puta mesečno (1 merica u 3 l). Dezinfekciona sredstva i jaki deterdženti su otrovni za ove mikroorganizme, pa Bacti + ide tek kada oni više nisu u sistemu. Potpuno začepljenje prvo otvoriti mehanički.",
        en: "Starting dose for a septic tank or plant: 2 scoops per m³. Monthly: 1 scoop (20 g) per m³, into the toilet, then flush. Drains: once a week, 0.2 l of solution (1 scoop in 0.2 l of lukewarm water, activate for 20 minutes). Outdoor and dry toilets: 3 l of solution twice a month (1 scoop in 3 l). Disinfectants and strong detergents are toxic to these microorganisms, so apply Bacti + only after they are gone. Open a complete blockage mechanically first.",
      },
    ],
    applications: [
      { sr: "Septičke jame i mala postrojenja", en: "Septic tanks and small plants" },
      { sr: "Sifoni, kuhinja i kupatilo", en: "Traps, kitchen and bathroom" },
      { sr: "Spoljni i suvi toaleti", en: "Outdoor and dry toilets" },
    ],
    action: "buy",
    image: "/media/studio/bacti.jpg",
    gallery: [
      img("/media/studio/bacti.jpg", "Pakovanje Bacti +", "Bacti + pack"),
      img("/media/studio/bacti.jpg", "Bacti + na naslovnoj", "Bacti + product visual"),
      img("/media/studio/bacti.jpg", "Primena Bacti +", "Bacti + in use"),
      img("/media/studio/bacti.jpg", "Bacti + detalj", "Bacti + detail"),
    ],
    sections: [],
  },
  {
    id: "difuzor",
    purpose: "doziranje",
    name: "Dezinfekcioni difuzor",
    summary: {
      sr: "Mehanički dozator sa nožnim mehanizmom. Porudžbina ide upitom.",
      en: "A mechanical dispenser with a foot pedal. Ordered by enquiry.",
    },
    lead: {
      sr: "Dozator za tečnost za pranje ili dezinfekciju ruku. Aktivira se stopalom, tako da ruke ne dodiruju kućište. Nema spoljnog izvora energije. Kućište je od materijala otpornih na vlagu i temperaturu.",
      en: "A dispenser for hand-wash liquid or hand disinfectant. A foot pedal means hands do not touch the housing. There is no external power source. The housing is made of materials resistant to moisture and temperature.",
    },
    points: [
      { sr: "Samo mehanički delovi", en: "Mechanical parts only" },
      { sr: "Uputstvo za upotrebu u PDF-u", en: "Instructions in PDF" },
      { sr: "Cena na upit", en: "Price on enquiry" },
    ],
    body: [
      {
        sr: "Difuzor nije bio artikal sa cenom u javnoj prodavnici. Na ovoj stranici je zato samo upit, sa unapred popunjenim proizvodom.",
        en: "The diffuser was not a priced item in the public shop. This page therefore offers an enquiry only, with the product already filled in.",
      },
    ],
    applications: [
      { sr: "Ulazi u objekte i ambulante", en: "Building entrances and clinics" },
      { sr: "Proizvodnja hrane", en: "Food production" },
    ],
    action: "quote",
    image: "/media/studio/difuzor.jpg",
    gallery: [
      img("/media/studio/difuzor.jpg", "Dezinfekcioni difuzor", "Disinfection diffuser"),
      img("/media/studio/difuzor.jpg", "Difuzor, drugi pogled", "Diffuser, second view"),
      img("/media/studio/difuzor.jpg", "Difuzor, treći pogled", "Diffuser, third view"),
    ],
    sections: [],
  },
  {
    id: "clavis",
    purpose: "clavis",
    name: "Clavis Mg",
    summary: {
      sr: "Sprej u pakovanjima 30, 110 i 250 ml. Zasebna kategorija prodavnice.",
      en: "A spray in 30, 110 and 250 ml. A separate shop category.",
    },
    lead: {
      sr: "Clavis Mg je zasebna linija u prodavnici. Proizvođač navodi magnezijum-hlorid, biljne ekstrakte i etarska ulja. Zdravstvene tvrdnje sa starog opisa nisu preuzete, jer za njih nema izdvojene dokumentacije na sajtu.",
      en: "Clavis Mg is a separate shop line. The manufacturer lists magnesium chloride, plant extracts and essential oils. Health claims from the old description are not repeated, because the site has no separate documentation for them.",
    },
    points: [
      { sr: "110 ml i 250 ml mogu u korpu", en: "110 ml and 250 ml can go in the cart" },
      { sr: "30 ml bez prikazane cene", en: "30 ml has no published price" },
      { sr: "Nije na početnoj dok klijent ne izabere", en: "Not on the homepage until the client chooses it" },
    ],
    body: [
      {
        sr: "Stari tekst govori o oporavku mišića, grčevima i upali. To nisu tvrdnje ovog sajta. Ako klijent dostavi dokumentaciju, linija se može istaknuti tako što se njen identifikator doda u homepageLineIds.",
        en: "The old text talks about muscle recovery, cramps and inflammation. Those are not claims of this site. If the client supplies documentation, the line can be featured by adding its id to homepageLineIds.",
      },
    ],
    applications: [
      { sr: "Maloprodajno pakovanje", en: "Retail pack" },
    ],
    action: "both",
    image: "/media/studio/clavis-250.jpg",
    gallery: [
      img("/media/studio/clavis-250.jpg", "Clavis Mg sprej 250 ml", "Clavis Mg spray 250 ml"),
      img("/media/studio/clavis-110.jpg", "Clavis Mg sprej 110 ml", "Clavis Mg spray 110 ml"),
      img("/media/studio/clavis-30.jpg", "Clavis Mg sprej 30 ml", "Clavis Mg spray 30 ml"),
      img("/media/studio/clavis-250.jpg", "Clavis Mg, primena", "Clavis Mg, application"),
      img("/media/studio/clavis-110.jpg", "Clavis Mg, ambalaža", "Clavis Mg, packaging"),
    ],
    sections: [],
  },
];

export const shopItems: ShopItem[] = [
  {
    sku: "dezanol-02",
    lineId: "dezanol",
    slug: "dezanol-0-2l-sa-rasprsivacem",
    category: "dezanol-sr",
    enCategory: "dezanol",
    name: { sr: "Dezanol Plus 0,2 l sa raspršivačem", en: "Dezanol Plus 0.2 l with sprayer" },
    price: 216,
    buyable: true,
    image: "/media/studio/dezanol-02.jpg",
    gallery: [img("/media/studio/dezanol-02.jpg", "Dezanol Plus 0,2 l", "Dezanol Plus 0.2 l")],
    summary: {
      sr: "Malo pakovanje sa raspršivačem. Cena sa PDV-om, snimak prodavnice od 24. 11. 2026.",
      en: "Small pack with a sprayer. Price includes VAT, shop snapshot of 24 November 2026.",
    },
  },
  {
    sku: "dezanol-05",
    lineId: "dezanol",
    slug: "dezanol-0-5l-sa-rasprsivacem",
    category: "dezanol-sr",
    enCategory: "dezanol",
    name: { sr: "Dezanol Plus 0,5 l sa raspršivačem", en: "Dezanol Plus 0.5 l with sprayer" },
    price: 378,
    buyable: true,
    image: "/media/studio/dezanol-05.jpg",
    gallery: [
      img("/media/studio/dezanol-05.jpg", "Dezanol Plus 0,5 l", "Dezanol Plus 0.5 l"),
      img("/media/studio/dezanol-05.jpg", "Dezanol Plus 0,5 l, drugi kadar", "Dezanol Plus 0.5 l, second view"),
    ],
    summary: {
      sr: "Pakovanje od pola litra sa raspršivačem.",
      en: "Half-litre pack with a sprayer.",
    },
  },
  {
    sku: "dezanol-10",
    lineId: "dezanol",
    slug: "dezanol-10l-balon",
    category: "dezanol-sr",
    enCategory: "dezanol",
    name: { sr: "Dezanol Plus 10 l balon", en: "Dezanol Plus 10 l canister" },
    price: 2364,
    buyable: true,
    image: "/media/studio/dezanol-10.jpg",
    gallery: [img("/media/studio/dezanol-10.jpg", "Dezanol Plus 10 l", "Dezanol Plus 10 l")],
    summary: {
      sr: "Balon od 10 litara za veću potrošnju.",
      en: "A 10 litre canister for higher use.",
    },
  },
  {
    sku: "anticalc",
    lineId: "anticalc",
    slug: "anticalc",
    category: "anticalc",
    enCategory: "anticalc",
    name: { sr: "Anticalc", en: "Anticalc" },
    price: 38400,
    buyable: true,
    image: "/media/studio/anticalc.jpg",
    gallery: [
      img("/media/studio/anticalc.jpg", "Anticalc", "Anticalc"),
      img("/media/anticalc-tabela.jpg", "Tabela parametara Anticalc", "Anticalc parameter table"),
    ],
    summary: {
      sr: "Uređaj iz javne prodavnice. Model P 20 MM ili PT 20 MM napišite u napomeni.",
      en: "The device from the public shop. Write model P 20 MM or PT 20 MM in the note.",
    },
  },
  {
    sku: "bacti",
    lineId: "bacti",
    slug: "bacti",
    category: "bacti-sr",
    enCategory: "bacti",
    name: { sr: "Bacti +", en: "Bacti +" },
    price: 1997,
    buyable: true,
    image: "/media/studio/bacti.jpg",
    gallery: [img("/media/studio/bacti.jpg", "Bacti +", "Bacti +")],
    summary: {
      sr: "Sredstvo za održavanje septičke jame i odvoda.",
      en: "A product for maintaining a septic tank and drains.",
    },
  },
  {
    sku: "clavis-110",
    lineId: "clavis",
    slug: "clavis-mg-sprej-110ml",
    category: "clavis",
    enCategory: "clavis",
    name: { sr: "Clavis Mg sprej 110 ml", en: "Clavis Mg spray 110 ml" },
    price: 899,
    buyable: true,
    image: "/media/studio/clavis-110.jpg",
    gallery: [img("/media/studio/clavis-110.jpg", "Clavis Mg 110 ml", "Clavis Mg 110 ml")],
    summary: { sr: "Pakovanje od 110 ml.", en: "110 ml pack." },
  },
  {
    sku: "clavis-250",
    lineId: "clavis",
    slug: "clavis-mg-sprej-250ml",
    category: "clavis",
    enCategory: "clavis",
    name: { sr: "Clavis Mg sprej 250 ml", en: "Clavis Mg spray 250 ml" },
    price: 1500,
    buyable: true,
    image: "/media/studio/clavis-250.jpg",
    gallery: [img("/media/studio/clavis-250.jpg", "Clavis Mg 250 ml", "Clavis Mg 250 ml")],
    summary: { sr: "Pakovanje od 250 ml.", en: "250 ml pack." },
  },
  {
    sku: "clavis-30",
    lineId: "clavis",
    slug: "clavis-mg-sprej-30ml",
    category: "clavis",
    enCategory: "clavis",
    name: { sr: "Clavis Mg sprej 30 ml", en: "Clavis Mg spray 30 ml" },
    price: null,
    buyable: false,
    image: "/media/studio/clavis-30.jpg",
    gallery: [img("/media/studio/clavis-30.jpg", "Clavis Mg 30 ml", "Clavis Mg 30 ml")],
    summary: {
      sr: "Cena i kupovina nisu prikazane u javnoj prodavnici. Pošaljite upit.",
      en: "Price and purchase were not shown in the public shop. Send an enquiry.",
    },
  },
];

export const documents: DocItem[] = [
  {
    id: "dezanol-ministarstvo",
    lineId: "dezanol",
    title: { sr: "Rešenje Ministarstva zaštite životne sredine", en: "Decision of the Ministry of Environmental Protection" },
    kind: { sr: "Rešenje", en: "Decision" },
    issuer: { sr: "Ministarstvo zaštite životne sredine", en: "Ministry of Environmental Protection" },
    version: { sr: "Datoteka sa sajta, datum u PDF-u", en: "File from the site, date inside the PDF" },
    href: "/docs/resenje-ministarstvo.pdf",
  },
  {
    id: "dezanol-ispitivanja",
    lineId: "dezanol",
    title: { sr: "Laboratorijska ispitivanja, uključujući izveštaj na SARS-CoV-2", en: "Laboratory tests, including a SARS-CoV-2 report" },
    kind: { sr: "Ispitivanje", en: "Test report" },
    issuer: { sr: "Laboratorije navedene u PDF-u", en: "Laboratories named in the PDF" },
    version: { sr: "Javni fajl „Najnovije“, važenje potvrditi", en: "Public file “Najnovije”, validity to confirm" },
    href: "/docs/ispitivanja-dezanol.pdf",
  },
  {
    id: "dezanol-sertifikati",
    lineId: "dezanol",
    title: { sr: "Sertifikati i ispitivanja", en: "Certificates and tests" },
    kind: { sr: "Sertifikat", en: "Certificate" },
    issuer: { sr: "Tela navedena u PDF-u", en: "Bodies named in the PDF" },
    version: { sr: "Javni fajl sa starog sajta", en: "Public file from the old site" },
    href: "/docs/sertifikati-ispitivanja-dezanol.pdf",
  },
  {
    id: "iso-9001",
    lineId: "dezanol",
    title: { sr: "ISO 9001:2015", en: "ISO 9001:2015" },
    kind: { sr: "Sertifikat", en: "Certificate" },
    issuer: { sr: "Telo navedeno u PDF-u", en: "Body named in the PDF" },
    version: { sr: "2015, datum izdavanja u PDF-u", en: "2015, issue date in the PDF" },
    href: "/docs/iso-9001.pdf",
  },
  {
    id: "echa",
    lineId: "dezanol",
    title: { sr: "ECHA lista člana 95, aktivni hlor", en: "ECHA Article 95 list, active chlorine" },
    kind: { sr: "Lista", en: "List" },
    issuer: { sr: "ECHA", en: "ECHA" },
    version: { sr: "Fajl od 26. 9. 2024.", en: "File dated 26 September 2024" },
    href: "/docs/echa-art-95.pdf",
  },
  {
    id: "anticalc-mikro",
    lineId: "anticalc",
    title: { sr: "Analiza elektronskim mikroskopom", en: "Electron microscope analysis" },
    kind: { sr: "Ispitivanje", en: "Test report" },
    issuer: { sr: "Laboratorija navedena u PDF-u", en: "Laboratory named in the PDF" },
    version: { sr: "Srpski PDF, maj 2021. na starom sajtu", en: "Serbian PDF, May 2021 on the old site" },
    href: "/docs/anticalc-mikroskop.pdf",
  },
  {
    id: "anticalc-sr",
    lineId: "anticalc",
    title: { sr: "Sertifikati na srpskom", en: "Certificates in Serbian" },
    kind: { sr: "Sertifikat", en: "Certificate" },
    issuer: { sr: "Tela navedena u PDF-u", en: "Bodies named in the PDF" },
    version: { sr: "Javni PDF, maj 2021.", en: "Public PDF, May 2021" },
    href: "/docs/anticalc-sertifikati-sr.pdf",
  },
  {
    id: "anticalc-sk",
    lineId: "anticalc",
    title: { sr: "Sertifikati na slovačkom", en: "Certificates in Slovak" },
    kind: { sr: "Sertifikat", en: "Certificate" },
    issuer: { sr: "Tela navedena u PDF-u", en: "Bodies named in the PDF" },
    version: { sr: "Javni PDF, maj 2021.", en: "Public PDF, May 2021" },
    href: "/docs/anticalc-sertifikati-sk.pdf",
  },
  {
    id: "aquaenzym-deklaracija",
    lineId: "aquaenzym",
    title: { sr: "Deklaracija o saglasnosti", en: "Declaration of conformity" },
    kind: { sr: "Deklaracija", en: "Declaration" },
    issuer: { sr: "AQUASYSTEM s.r.o., Bratislava", en: "AQUASYSTEM s.r.o., Bratislava" },
    version: { sr: "Tekst na stranici, bez posebnog PDF-a", en: "Text on the page, no separate PDF" },
    href: "/aquaenzym/aquaenzym-sertifikati/",
  },
  {
    id: "bacti-uputstvo",
    lineId: "bacti",
    title: { sr: "Uputstvo za Bacti +", en: "Bacti + instructions" },
    kind: { sr: "Uputstvo", en: "Instructions" },
    issuer: { sr: "Eko Aqua System", en: "Eko Aqua System" },
    version: { sr: "PDF, decembar 2022.", en: "PDF, December 2022" },
    href: "/docs/bacti-uputstvo.pdf",
  },
  {
    id: "bacti-en",
    lineId: "bacti",
    title: { sr: "Instructions for Bacti + (engleski)", en: "Instructions for Bacti + (English)" },
    kind: { sr: "Uputstvo", en: "Instructions" },
    issuer: { sr: "Eko Aqua System", en: "Eko Aqua System" },
    version: { sr: "PDF, decembar 2022.", en: "PDF, December 2022" },
    href: "/docs/bacti-instructions.pdf",
  },
  {
    id: "difuzor-manual",
    lineId: "difuzor",
    title: { sr: "Uputstvo za dezinfekcioni difuzor", en: "Disinfection diffuser manual" },
    kind: { sr: "Uputstvo", en: "Instructions" },
    issuer: { sr: "Proizvođač dozatora", en: "Dispenser manufacturer" },
    version: { sr: "Javni PDF sa starog sajta", en: "Public PDF from the old site" },
    href: "/docs/difuzor-uputstvo.pdf",
  },
];

export const news: NewsItem[] = [
  {
    slug: "bacti-je-novi-clan-porodice",
    date: "2022-12-05",
    title: { sr: "Bacti + je novi član porodice", en: "Bacti + joins the range" },
    image: "/media/studio/bacti.jpg",
    body: [
      {
        sr: "U decembru 2022. Bacti + je dodat u ponudu kao preparat za biološko održavanje septičkih jama i odvoda. Doziranje i ograničenja stoje na stranici proizvoda i u PDF uputstvu.",
        en: "In December 2022 Bacti + was added as a preparation for biological maintenance of septic tanks and drains. Dosing and limits are on the product page and in the PDF instructions.",
      },
    ],
  },
  {
    slug: "dezanol-veterina",
    date: "2025-07-22",
    title: {
      sr: "Dezanol Plus u veterinarskoj primeni",
      en: "Dezanol Plus in veterinary settings",
    },
    image: "/media/studio/dezanol-hero.jpg",
    body: [
      {
        sr: "Objava iz jula 2025. odnosi se na primenu Dezanol Plus u prostorima u kojima se drže životinje. Namena ostaje dezinfekcija površina iz dokumentacije proizvoda. Stari naslov koji obećava bezbednost za sve vrste životinja nije prenet kao zdravstvena tvrdnja.",
        en: "The July 2025 note is about using Dezanol Plus in spaces where animals are kept. The use remains surface disinfection as described in the product documentation. The old headline promising safety for every animal species is not carried over as a health claim.",
      },
    ],
  },
];

export const referenceGroups: ReferenceGroup[] = [
  {
    id: "industrija",
    title: { sr: "Industrija i proizvodnja", en: "Industry and production" },
    names: [
      "Tigar Tyres, Pirot",
      "Amphenol, Trstenik",
      "Frikom, Beograd",
      "Juhor, Jagodina",
      "AD Duvanska industrija, Bujanovac",
      "Eko Mlek, Kaonik",
      "Granice mlekara, Mladenovac",
      "Lafarge BFC, Beočin",
      "Merkator-S, Novi Beograd",
      "Drenik ND, Beograd",
      "MOL Serbia, Beograd",
      "Tekgas, Kruševac",
      "Albo",
      "Stamina, Beograd",
      "Kinspromet, Niš",
      "Eltex, Kruševac",
      "Pekara Toma, Beograd",
    ],
  },
  {
    id: "ugostiteljstvo",
    title: { sr: "Ugostiteljstvo i turizam", en: "Hospitality and tourism" },
    names: [
      "Hotel Moskva, Beograd",
      "K-Hotels, Beograd",
      "Todor Hotels",
      "Astoria, Beograd",
      "Avantura park, Ada Ciganlija",
      "Coffee Dream, Beograd",
      "Jat apartmani, Kopaonik",
      "Vila Raj, Vrnjačka Banja",
    ],
  },
  {
    id: "zdravstvo",
    title: { sr: "Zdravstvo i obrazovanje", en: "Healthcare and education" },
    names: [
      "Klinički centar Beograd",
      "Klinički centar Zvezdara",
      "Klinički centar Niš",
      "Opšta bolnica Kruševac",
      "Institut za javno zdravlje Batut",
      "Institut za majku i dete, Beograd",
      "Neurohirurška klinika, Beograd",
      "Specijalna ginekološka bolnica, Beograd",
      "Bolnica Sveti Nikola, Beograd",
      "Poliklinika Bocokić, Beograd",
      "Andjela apoteka, Kruševac",
      "Zubotehnička škola, Beograd",
      "Nemačka škola, Beograd",
    ],
  },
  {
    id: "usluge",
    title: { sr: "Usluge, javni sektor i ostalo", en: "Services, public sector and others" },
    names: [
      "Ministarstvo spoljnih poslova",
      "Ministarstvo finansija",
      "Banka Poštanska štedionica",
      "G4S Secure Solutions, Beograd",
      "Securitas, Beograd",
      "Atalian Global Services RS, Beograd",
      "DHL International, Srbija",
      "Marlo Farma, Beograd",
      "JKP Gradske pijace, Beograd",
      "Milan Gale Muškatirović SRC, Beograd",
      "Pet Network, Beograd",
      "Lola G. Sistem, Beograd",
      "Poljoprivredna zadruga Stari Banat, Opovo",
      "Pomoć životinjama, Beograd",
      "MD higijena, Paraćin",
    ],
  },
];

export const homeReferenceNames = [
  "Tigar Tyres",
  "Frikom",
  "Hotel Moskva",
  "Amphenol",
  "Juhor",
  "DHL",
];

export function lineById(id: string) {
  return lines.find((line) => line.id === id);
}

export function itemsForLine(lineId: string) {
  return shopItems.filter((item) => item.lineId === lineId);
}

export function itemBySku(sku: string) {
  return shopItems.find((item) => item.sku === sku);
}

export function docsForLine(lineId: string) {
  return documents.filter((doc) => doc.lineId === lineId);
}

export function newsBySlug(slug: string) {
  return news.find((item) => item.slug === slug);
}

export const shopCategories = [
  { id: "dezanol-sr", enId: "dezanol", lineId: "dezanol" },
  { id: "anticalc", enId: "anticalc", lineId: "anticalc" },
  { id: "bacti-sr", enId: "bacti", lineId: "bacti" },
  { id: "clavis", enId: "clavis", lineId: "clavis" },
];
