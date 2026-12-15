// felulet/js/kartyaAdat.js

// Felelősség: a koino adat-alakjából a KÁRTYÁK által várt alakot előállítani.
//
// ===== ⭐ MIÉRT ITT, ÉS MIÉRT EGY HELYEN =====
//
// A prototípus kártyái ezt az alakot olvassák:
//
//     { entitasId, entitasTipus, olvasatlanErtesitesek, adatok: { cim, szoveg, … } }
//
// A koino `/api/pakli`-ja viszont a SAJÁT szótárában beszél: `{ azonosito, tipus, cim, … }`.
// A kettő között valakinek fordítania kell. Három hely jöhetett szóba, és kettő rossz:
//
//   ⛔ **a kártyákban** — akkor minden kártya-fájlt át kellene írni, és elveszne az, ami az
//      átemelést olcsóvá tette: hogy a kártyák **változatlanul** jönnek;
//   ⛔ **az `/api/pakli`-ban** — akkor az API a prototípus szótárát beszélné, és a
//      terminál- vagy natív kliens is ezt az idegen alakot kapná;
//   ✅ **itt, a lapon, EGY fájlban** — a felület fordít, a program marad önmaga.
//
// ⚠️ ÉS EZ NEM SÉRTI A „VÉKONY LAP" ELVET. Az arról szól, hogy a lap **ne SZÁMOLJON** —
// ne dolgozza fel az eseményeket, ne érvényesítsen szabályt, ne döntsön el semmit. A
// **mező-átnevezés nem számítás.** Itt egyetlen érték sem születik: minden mező vagy
// átkerül, vagy hiányzik.
//
// Használják: `koinoPakli.js` (a lapos lapozás), és az `apiHelper.js` (a prototípus pakli-útvonalai — lent, D100).

// ===================================
// AMI HIÁNYZIK — és ez tudatos
// ===================================
//
// A kártyák olyan mezőket is olvasnak, amiknek a koinoban **nincs megfelelője**. Ezeket
// nem találjuk ki, hanem üresen hagyjuk — a kártya elbírja (a prototípusban is lehet üres),
// és így a hiány LÁTSZIK, nem tűnik el egy kitalált érték mögött:
//
//   · `gondolatTipus`, `kategoriak` → a két entitástípus nem létezik (végpont-térkép 2.)
//   · `olvasatlanErtesitesek`       → ⭐ D101 ⑥: a program mondja (a postafiók ős-láncaiból); ha nem mondja, 0
//   · `kulonvalasok`                → a prototípus különválás-fogalma
//   · ~~`modositva`, `szuloModositva`~~ → ⭐⭐ D138 ② (2026-12-14) óta a program ADJA (a fejléc 📅 dátuma és a
//                                     színe — lent, az `adatok`-ban); eddig itt üresen maradt („a koinoban az
//                                     egyezmény MAGA a nyoma a változásnak”), és a dátum nem látszott
//   · `szovegMezo`                  → a blokk-alapú szöveg (5.7); a koino ma sima szöveget
//                                     tárol — ⭐ és a `SzovegMezoMegjelenito` ezt **kezeli**
//                                     („3. sima string"), ezért nem kell átalakítani

// A javaslat státuszának szavai. ⚠️ A koino a saját szótárát használja
// (`javaslatSzamitas.js`), a prototípus kártyái a magukét — és a `JavaslatKartya` a
// **szavazás-fület** kifejezetten az `'Aktiv'` értékhez köti.
const STATUSZ_KIFELE = {
  folyamatban: 'Aktiv',
  elfogadva: 'Elfogadva',
  elvetve: 'Elvetve'
};

/**
 * ⭐ AZ IKON CÍME (Csaba, 2026-11-20: a „Kérdés” gondolattípus ikonja helyett a fejlécen a `/api/fajl/…` szöveg állt). A feltöltött
 * ikon az eseményben RELATÍV címmel él (`/api/fajl/<lenyomat>` — `apiHelper.js` `formDataJsonna`; a többi készüléken is ugyanaz, ezért
 * nem lehet abszolút), az örökölt kártyák (`GondolatTipusKartya`, `KategoriaKartya`, `GondolatKartya`) viszont csak `http(s)://`-sel
 * kezdődőt rajzolnak képnek, a többit szövegnek (a prototípusban az ikon emoji vagy teljes cím volt). ⭐ Itt fordítunk, a lap saját
 * címével — a kártyák bájtra a prototípuséi maradnak. A `/api/fajl/` jelszó nélkül is kérhető (tartalom-címzett — `koino.js`
 * `jelszoMentes`), tehát a kép betölt.
 * @param {*} ikon
 * @returns {*}
 */
export function ikonCime(ikon) {
  if (typeof ikon !== 'string' || !ikon.startsWith('/api/fajl/')) return ikon ?? null;
  const eredet = typeof globalThis.location?.origin === 'string' ? globalThis.location.origin : '';
  return eredet ? eredet + ikon : ikon;
}

/**
 * A feloldott besorolás ({ azonosito, nev, ikon }) az ikon címével — ⭐⭐ D133: és a prototípus azonosító-mezőivel (`id`, `_id`).
 * ⛔ A szerkesztési javaslat ablaka (az örökölt `JavaslatModal`) a mostani típust az `adatok.gondolatTipus.id`-ből, a kategóriákat a
 * `kategoria.id ?? kategoria._id`-ből tölti elő — enélkül az előtöltés üres maradt volna, és mivel a lap a besorolást MINDIG küldi,
 * egy puszta címjavítás észrevétlenül KIVETTE volna a gondolat típusát és kategóriáit (a fordító eltérést látott volna).
 */
const besorolasIkonnal = (b) => (b && typeof b === 'object'
  ? { ...b, id: b.azonosito ?? b.id ?? null, _id: b.azonosito ?? b._id ?? null, ikon: ikonCime(b.ikon) } : b);

/**
 * Egy `/api/pakli` kártya → a prototípus kártya-alakja.
 *
 * @param {Object} k - a koino kártya-adata
 * @returns {Object} a kártyák által várt entitás-objektum
 */
export function kartyaAdatta(k) {
  return {
    entitasId: k.azonosito,
    // ⭐⭐ D119 (①b): a koino-verzió kártyát a lap a GONDOLAT kártyájával rajzolja (a prototípusban nincs ilyen típus) — a
    // koinos többlet (`koinoVerzio.js`) a `koinoVerzio` mezőből ismeri fel, és teszi hozzá a jelet és a „Kód” fület.
    // ⭐⭐ D126 (PR4): a nézet-kártyát is — a `koinoNezet.js` a `koinoNezet` jelből ismeri fel (👁️ jel, „Kód” fül, bekapcsolás).
    entitasTipus: k.tipus === 'KoinoVerzio' || k.tipus === 'Nezet' ? 'Gondolat' : k.tipus,
    ...(k.koinoVerzio ? { koinoVerzio: k.koinoVerzio } : {}),
    ...(k.tipus === 'Nezet' ? { koinoNezet: true } : {}),

    // ⭐ D101 ⑥: az ága alatti olvasatlan értesítések — a program számolja (a postafiók ős-láncaiból, `koino.js`).
    olvasatlanErtesitesek: Number.isInteger(k.olvasatlanErtesitesek) ? k.olvasatlanErtesitesek : 0,

    // ⭐⭐ A TUDATPONT-SOR MEZŐI — és ezek a kártya LEGFELSŐ szintjén vannak, nem az
    // `adatok`-ban. ⚠️ *Ez mérésből derült ki, nem olvasásból:* elsőre mindent az
    // `adatok`-ba tettem, és a kártya három nullát mutatott. A `Kartya.js`
    // `_kozosTudatpontSorFeltoltese`-e pontosan ezt a négy nevet olvassa.
    hozzajarulokSzama: k.hozzajarulok ?? 0,
    eemberSajatTudatpontEntitason: k.sajatPont ?? 0,
    entitasSajatTudatpont: k.osszesPont ?? 0,
    hierarchikusOsszesPont: k.agazatiPont ?? 0,

    // A kategória/gondolattípus kártya a szülőt a legfelső szinten olvassa.
    szuloId: k.szulo ?? null,

    // ⭐ A HÁZ (D100): a `Pakli.js` a testvérek sorrendjéhez (`testverRendezes.js`) a LEGFELSŐ szinten olvassa a
    // létrehozás idejét, és a hierarchikus pakli a mélységet.
    letrehozva: k.letrehozva ?? null,
    melysegiSzint: k.melysegiSzint ?? null,

    // ⭐ H2: az össz-pont forrása és hogy tartom-e — a kártya nem olvassa (bájtra a prototípusé), a jelölést a
    // `koinoPakli.js` teszi rá a kirajzolás után. Csak a hierarchikus paklinál van.
    koinoForras: k.osszPontForras
      ? { tartom: k.tartom === true, osszPontForras: k.osszPontForras, pontokIsmeretlenek: k.pontokIsmeretlenek === true,
        // ⭐ D112 ⑤: ha egy felderítés pillanatképe (rögzítve) — mikor rögzítették
        rogzitve: Number.isFinite(k.rogzitve) ? k.rogzitve : null }
      : null,

    // ⭐ D116: mi maradt felderítetlen alatta (a program számolja — `pakli.js` `felderitetlenTudas`); a kártya nem olvassa,
    // a `koinoPakli.js` jelöli. null: alatta mindent ismerek.
    koinoHiany: k.hiany && typeof k.hiany === 'object' ? k.hiany : null,
    // ⭐ (Csaba, 2026-10-23): a leszármazottak és a testvérek ismert száma és a még nem ismert — a kártya fejlécére
    koinoSzamok: k.szamok && typeof k.szamok === 'object' ? k.szamok : null,
    // ⭐ D120: a törzs mérete (a hivatkozásból — a szöveg és a fájljai, a kártyánál a kód) — a `koinoTorzs.js` jelöli a fejlécen
    koinoTorzsMeret: Number.isSafeInteger(k.torzsMeret) ? k.torzsMeret : null,

    adatok: {
      cim: k.cim ?? '',

      // ⭐⭐ A BESOROLÁS-KÁRTYÁK `nev`-et olvasnak, nem `cim`-et (5.4).
      //
      // ⚠️ A koinoban MINDEN entitásnak `cim`-e van — a kategóriának is az a neve. Ez
      // szándékos: így az állapot-számítás, a rendezés és az egyezmény-végrehajtás
      // változtatás nélkül működik rajtuk, nincs párhuzamos `nev` mező. A prototípus
      // kártyái más szót használnak, tehát **itt fordítunk** — ez a fájl dolga.
      nev: k.cim ?? '',
      ikon: ikonCime(k.ikon),

      // ⭐ FELOLDVA érkezik a programtól ({ azonosito, nev, ikon }), nem azonosítóként —
      // a feloldás keresés az állapotban, tehát számítás, tehát a programé.
      gondolatTipus: besorolasIkonnal(k.gondolatTipus ?? null),
      kategoriak: (k.kategoriak ?? []).map(besorolasIkonnal),

      // ----- ⭐ A JAVASLAT MEZŐI (5.5) -----
      //
      // ⚠️ AZ ARÁNYOK EZRELÉKBEN ÉRKEZNEK, és ez nem szeszély: a koino **egész
      // aritmetikával** számol, hogy kerekítés soha ne dönthessen el szavazást. A kártya
      // százalékot ír ki — a váltás tehát itt, a felületen történik, ahol már csak
      // megjelenítés. *A programban egyetlen tört szám sem születik.*
      ...(k.javaslat ? {
        // ⭐ A D27 SZERINT A NEVE: SZERKESZTÉSI javaslat. A "fajta" mező mondja meg, melyikről
        // van szó — az általános javaslat majd más feliratot kap.
        javaslatTipus: k.javaslat.muvelet,
        javaslatFajta: k.javaslat.fajta === 'altalanos' ? 'Általános' : 'Szerkesztési',

        // ⚠️⚠️ A STÁTUSZ SZAVAI ELTÉRNEK — és ez nem kozmetika: a `JavaslatKartya` a
        // **szavazás-fület** csak `'Aktiv'` státusznál rajzolja ki. A koino
        // `'folyamatban'`-t mond, tehát fordítás nélkül **a szavazás soha nem jelenne meg**.
        // ⭐ Ezt is a böngésző mondta meg, nem a kód olvasása.
        statusz: STATUSZ_KIFELE[k.javaslat.statusz] ?? k.javaslat.statusz,
        szavazhat: k.javaslat.szavazhatok,
        dontesiIdo: k.javaslat.dontesiIdo,
        // ⭐ D85/4: az `EgyezmenyKartya` a döntés dátumát írja ki — ez a lezárás pillanata.
        ...(k.javaslat.statusz === 'elfogadva' ? { dontesDatum: k.javaslat.lezarasIdeje } : {}),
        // ⚠️ A prototípus kártyája EGY nevet ír ki („módosított gondolat"), a koino
        // viszont **több entitást** is érinthet (2026-09-07). Az elsőt adjuk neki, a
        // teljes listát külön — így a kártya változatlan maradhat, és a részletek-nézet
        // mégis meg tudja mutatni, mi minden van a javaslatban.
        modositottGondolat: k.javaslat.erintettCim,
        erintettek: k.javaslat.erintettek ?? [],
        // ⭐⭐ A RÉSZ-DÖNTÉSEK: a szerkesztési javaslat érintettenként külön dől el
        // (töredék-modell), és **minden résznek teljesítenie kell a sajátját**. A kártya
        // az elsőt mutatja; a részletek-nézet megmutathatja, melyik rész buktatja el.
        reszek: k.javaslat.reszek ?? [],
        indoklas: k.javaslat.indoklas,

        tamogatotsagiArany: (k.javaslat.tamogatottsagEzrelek ?? 0) / 10,
        ellenzoiArany: (k.javaslat.ellenzoiEzrelek ?? 0) / 10,
        tartozkodoiArany: (k.javaslat.tartozkodoiEzrelek ?? 0) / 10,
        reszveteliArany: (k.javaslat.reszveteliEzrelek ?? 0) / 10,

        // ⭐ A koino saját mezői, hogy a részletek-nézet is hozzájuk férjen.
        szavazok: k.javaslat.szavazok,
        nevezo: k.javaslat.nevezo,
        bizonyossagiMutato: k.javaslat.bizonyossagiMutato,
        kesoiSzavazatok: k.javaslat.kesoiSzavazatok,
        fajta: k.javaslat.fajta,
        egyezmeny: k.javaslat.egyezmeny
      } : {}),

      // ⏸️ „Hány gondolat használja ezt a kategóriát?" — a besorolás-kártyák mutatnák.
      // Ma nincs meg: ez visszafelé mutató kérdés (ki hivatkozik rám?), amihez a
      // szeletelt tárban külön mutató kellene. ⚠️ Nem találunk ki számot: a hiány
      // látszódjon. *(A kereső-réteg kérdése — Szakasz 6.)*
      hasznaloGondolatokSzama: null,

      // ⭐ A koino sima szöveget tárol; a megjelenítő ezt az alakot ismeri.
      // ⚠️ A LISTA NEM HOZZA a szöveget (9. szabály — lásd `js/allapot/pakli.js`), ezért
      // itt csak az van, amit külön elkértünk. A `vanSzoveg` megmondja, érdemes-e kérni.
      szoveg: k.szoveg ?? null,
      szovegMezo: k.szoveg ?? null,
      vanSzoveg: k.vanSzoveg === true,

      // A koino saját mezői — a kártya nem olvassa mindet, de a részletek-nézetnek kellenek,
      // és így egy helyen látszik, mit tudunk valójában.
      szulo: k.szulo ?? null,
      szerzo: k.szerzo ?? null,
      letrehozva: k.letrehozva ?? null,
      // ⭐⭐ D138 ②: a fejléc 📅 dátuma (az utolsó tartalmi módosítás, ha nincs, a létrehozás) és a szülőé — a színt a prototípus
      // kártyája számolja belőlük (`Kartya._datumFejlecElem`: piros, ha a szülő azóta változott; zöld, ha utána); a program adja
      modositva: Number.isFinite(k.modositva) ? k.modositva : null,
      szuloModositva: Number.isFinite(k.szuloModositva) ? k.szuloModositva : null,
      osszesPont: k.osszesPont ?? 0,
      agazatiPont: k.agazatiPont ?? 0,
      hozzajarulok: k.hozzajarulok ?? 0
    }
  };
}

/**
 * Egy egész oldalnyi kártya.
 * @param {Array<Object>} kartyak
 * @returns {Array<Object>}
 */
export function oldalAdatta(kartyak) {
  return (kartyak ?? []).map(kartyaAdatta);
}

// ===================================
// ⭐⭐ A HÁZ (D100, H3): A PROTOTÍPUS PAKLI-ÚTVONALAI
// ===================================
//
// Az örökölt `Pakli.js` bájtra változatlanul jött át, tehát a PROTOTÍPUS útvonalait kérdezi, a prototípus alakjában
// várja a választ:
//
//   · `pakli` / `pakli?entitasId=…&entitasTipus=…` → `{ kivalasztottEntitas, pakli, testverek }` (a fa-szelet)
//   · `pakli/rendezett?mod=…&irany=…[&agazatId=…]`  → `{ rendezettLista }` (a lapos nézet)
//
// A program a saját szótárát beszéli (`/api/pakli/hierarchikus?entitas=…`, `/api/pakli?rendezes=…`). ⭐ Ugyanaz az
// érv, mint a kártyáknál: a fordítás a lapon, EGY fájlban — itt. Az `apiHelper.js` (a prototípus teljes
// szerver-kapcsolata ezen az egy fájlon megy át) csak megkérdezi: „ez prototípus-útvonal? hova menjen, és mit kapjon
// vissza?”.
//
// ⚠️ Ami a fordításban NEM fér el, mert a `Pakli.js` nem tárolja (a `betoltes`, a `hianyzik`, a lapos lapozás
// kurzora), azt a válasz mellett egy jelzés viszi (`jel` → a `koino:pakliValasz` esemény), és a `koinoPakli.js` veszi
// át. Itt sem születik érték: minden mező átkerül vagy hiányzik.

/** A lapos nézet egy oldala (a program úgyis korlátoz — `MAX_DARAB`; a többit a „További kártyák” hozza). */
export const LAPOS_OLDAL = 50;

/**
 * A `/api/pakli/hierarchikus` válasza → a `Pakli.pakliLekerese` alakja.
 * @param {Object} h - a koino válasza (`pakliHierarchia` + `betoltes`)
 * @returns {{kivalasztottEntitas: Object|null, pakli: Array<Object>, testverek: Array<Object>}}
 */
export function hierarchiaAdatta(h) {
  const pakli = oldalAdatta(h?.pakli);
  const kivalasztott = h?.kivalasztott ?? null;
  const elem = kivalasztott ? pakli.find((p) => p.entitasId === kivalasztott) : null;
  return {
    // ⛔ D101 ④: a TELJES elem, nem csak az azonosító és a típus. A `Pakli.js` csak az azonosítót olvassa ki belőle, a
    // `SikidomKartyaPanel` viszont ebből építi a kártyát („a kártya teljes adatait a meglévő pakli-végpont adja”) — a
    // prototípus szolgáltatása csak `{ entitasId, entitasTipus }`-t adott, ezért a Síkidom adatlapja ott „(cím nélkül)”
    // állt (régi hiba; a böngésző mérte). A bővebb válasz a Pakli.js-nek semmit nem változtat.
    kivalasztottEntitas: elem ?? null,
    pakli,
    testverek: oldalAdatta(h?.testverek)
  };
}

/**
 * A `/api/pakli` (lapos, rendezett oldal) válasza → a `Pakli.rendezettLekerese` alakja.
 * @param {Object} oldal
 * @returns {{rendezettLista: Array<Object>}}
 */
export function rendezettAdatta(oldal) {
  return { rendezettLista: oldalAdatta(oldal?.kartyak) };
}

// ===================================
// ⭐ A RÉSZLETES ADATOK (Csaba, 2026-11-20: „a részletes adatok, menüpont, még nem mutatja az adatokat”)
// ===================================
//
// Az örökölt `ReszletekModal` a prototípus válaszát olvassa — típusonként egy al-objektumot (`gondolat`, `kategoria`,
// `gondolatTipus`, `javaslat`, `egyezmeny`) és a pontokat külön (`tudatpont`, `tudatpontok`). A program a saját szótárában,
// laposan felel (`pakli.js` `entitasReszletei`): fordítás nélkül minden sor „—” volt (a létrehozás ideje, a pontok, a
// hozzájárulók, a szavazás állása). ⭐ Ugyanaz az elv, mint a kártyáknál: a fordítás itt, egy helyen; a javaslat arányai is
// ugyanúgy (ezrelékből százalék), mint a kártyán.

/** A szavazat a prototípus szerkesztő-színezésének szavával (`ReszletekModal._szerkesztoSzinOsztaly`). */
const SZAVAZAT_ALLAPOTA = { Tamogat: 'Tamogatja', Ellenez: 'Ellenzi', Tartozkodik: 'Tartozkodik' };

/** Ezrelékből százalék (a koino egész ezrelékben számol — a kártya is így vált); hiányzó érték: null (az ablak „—”-t ír). */
const szazalekra = (ezrelek) => (Number.isFinite(ezrelek) ? ezrelek / 10 : null);

/**
 * Egy e-ember a részletekben: ⭐⭐ D140 (RA2) a profilja BECENEVE, ha a program megtalálta (a darabja a készüléken — `eemberNeve.js`);
 * különben a kulcsa rövid alakja (D6: a láncon nincs név). Ha én vagyok, az is (mint a hozzájárulók listája).
 */
const eemberFelirata = (szerzo, en = false, nevek = null) => (typeof szerzo === 'string' && szerzo
  ? (en ? 'te — ' : '') + (typeof nevek?.[szerzo] === 'string' ? nevek[szerzo] : szerzo.slice(0, 8) + '…') : '—');

/** ⭐⭐ D140 (RA1): a kézikönyv-bejegyzés szerzője a program — a szerkesztők alján. */
const PROGRAM_SZERKESZTO = 'a program (a koino kézikönyve)';

/**
 * Egy érintett típusa az ablaknak: a gondolat, kategória, gondolattípus a prototípus kulcsával (az ablak fordítja), egy javaslat-
 * entitás (egy egyezmény is lehet érintett — D27/5) a teljes nevével — a „javaslat” és az „egyezmény” soha nem magában.
 */
const erintettTipusa = (r) => (r.tipus === 'Javaslat' || r.tipus === 'Egyezmeny'
  ? (r.fajta === 'altalanos' ? 'Általános ' : 'Szerkesztési ') + (r.tipus === 'Egyezmeny' ? 'egyezmény' : 'javaslat')
  : (r.tipus ?? null));

/**
 * A `/api/<tipus>/<id>/reszletek` válasza → a `ReszletekModal` alakja. Minden típus al-objektuma kitöltve (az ablak a kártya
 * típusa szerint választ: a koino-verzió és a nézet gondolat-kártya, az elfogadott javaslat egyezmény), a program saját
 * mezői a `koino` alatt maradnak.
 * @param {Object} v - a program válasza (`{ data: … }`)
 * @returns {Object} `{ data: { gondolat, kategoria, gondolatTipus, tudatpont, javaslat, egyezmeny, eeEmberSzavazat, tudatpontok, koino } }`
 */
export function reszletekAdatta(v) {
  const d = v?.data;
  if (!d || typeof d !== 'object') return v;
  const tudatpont = { eemberHozzajarulas: d.eemberHozzajarulas ?? 0, osszesPont: d.osszesPont ?? 0,
    hozzajarulokSzama: d.hozzajarulokSzama ?? 0 };
  const entitas = {
    cim: d.cim ?? '', nev: d.nev ?? d.cim ?? '', ikon: ikonCime(d.ikon), leiras: null,
    letrehozva: d.letrehozva ?? null,
    // a koinoban nincs külön „módosítva” mező: az utolsó végrehajtott szerkesztési javaslat (módosítás) lezárása (a program mondja)
    modositva: d.modositva ?? null,
    szerkesztok: (d.szerkesztok ?? []).map((s) => ({
      eemberId: { eemberNev: s.program === true ? PROGRAM_SZERKESZTO : eemberFelirata(s.szerzo, s.en === true, d.nevek) },
      allapot: SZAVAZAT_ALLAPOTA[s.szavazat] ?? 'NemSzavazott' }))
  };
  const j = d.javaslat && typeof d.javaslat === 'object' ? d.javaslat : null;
  const kozos = j ? {
    javaslatTipus: j.muvelet ?? null,
    letrehozo: { eemberNev: eemberFelirata(j.letrehozo, j.letrehozoEn === true, d.nevek) },
    // ⭐⭐ D140: az érintett címe és a változása röviden (a program mondja — `pakli.js` `valtozasLeirasa`)
    erintettEntitasok: (j.erintettek ?? []).map((r) => ({ entitasId: r.entitas, entitasTipus: erintettTipusa(r), muvelet: r.muvelet,
      cim: r.cim ?? null, leiras: r.leiras ?? null })),
    reszveteliArany: szazalekra(j.reszveteliEzrelek),
    tamogatotsagiArany: szazalekra(j.tamogatottsagEzrelek),
    bizonyossagiMutato: szazalekra(j.bizonyossagiMutato)
  } : null;
  return {
    ...v,
    data: {
      gondolat: entitas, kategoria: entitas, gondolatTipus: entitas, tudatpont,
      ...(j ? {
        javaslat: { ...kozos, statusz: STATUSZ_KIFELE[j.statusz] ?? j.statusz, letrehozva: d.letrehozva ?? null,
          javaslatTamogatoinakSzama: j.tamogatok ?? 0, javaslatEllenzoinekSzama: j.ellenzok ?? 0,
          javaslatTartozkodoinakSzama: j.tartozkodok ?? 0, dontesiIdo: j.dontesiIdo ?? null },
        eeEmberSzavazat: j.sajatSzavazat ? { szavazatTipus: j.sajatSzavazat } : null,
        egyezmeny: { ...kozos, vegrehajtva: j.lezarasIdeje ?? null,
          tamogatokSzama: j.tamogatok ?? 0, ellenzokSzama: j.ellenzok ?? 0, tartozkodokSzama: j.tartozkodok ?? 0 },
        tudatpontok: tudatpont
      } : {}),
      koino: d
    }
  };
}

/**
 * ⭐ Prototípus-útvonal-e — és ha igen, hova menjen, és mit kapjon vissza a hívó.
 *
 * @param {string} utvonal - ahogy a `Pakli.js` kéri (az `/api/` nélkül)
 * @returns {{utvonal: string, fordit: Function, jel: Function, horgonyt: boolean}|null} null: nem az (megy változatlanul)
 */
export function prototipusUtvonala(utvonal) {
  const [ut, kerdes = ''] = String(utvonal).split('?');
  const k = new URLSearchParams(kerdes);

  // ----- A fa-szelet: `pakli` (a legerősebb gyökértől) vagy `pakli?entitasId=…` -----
  // ⚠️ A program saját lapos útja (`pakli?rendezes=…`) NEM ez — azt a `koinoPakli.js` lapozása hívja.
  if (ut === 'pakli' && !k.has('rendezes')) {
    const kert = k.get('entitasId') || null;
    return {
      utvonal: 'pakli/hierarchikus' + (kert ? '?entitas=' + encodeURIComponent(kert) : ''),
      fordit: hierarchiaAdatta,
      // A `betoltes` és a `hianyzik` a lapé (újrakérdez, kiírja) — a `Pakli.js` nem tárolná.
      jel: (v) => ({ fajta: 'hierarchia', kert, kivalasztott: v?.kivalasztott ?? null, betoltes: v?.betoltes === true,
        kitolKerni: v?.kitolKerni ?? 0, hianyzik: v?.hianyzik ?? [], pakli: (v?.pakli ?? []).length, testverek: (v?.testverek ?? []).length,
        // ⭐ D116: hány testvér nem ismert (a testvér-jelző mellé — a `koinoPakli.js`)
        testverHiany: v?.testverHiany && typeof v.testverHiany === 'object' ? v.testverHiany : null }),
      horgonyt: true
    };
  }

  // ----- A lapos nézet: `pakli/rendezett?mod=…&irany=…[&agazatId=…]` → a program első oldala -----
  // ⭐ D101: az `agazatId` (a kártya menüjének „ág-szűrt rendezése” — a `RendezesModal`) a program `agazat`-ja: a
  // `pakliOldal` csak az ág alattiakat adja (a felmenő-láncon), és kimondja, amit nem tud eldönteni (`koinoMegjegyzes`).
  if (ut === 'pakli/rendezett') {
    const q = new URLSearchParams({
      rendezes: k.get('mod') || 'ido',
      irany: k.get('irany') || 'csokkeno',
      darab: String(LAPOS_OLDAL)
    });
    if (k.get('agazatId')) q.set('agazat', k.get('agazatId'));
    return {
      utvonal: 'pakli?' + q.toString(),
      fordit: rendezettAdatta,
      jel: (v) => ({ fajta: 'lapos', kovetkezoKurzor: v?.kovetkezoKurzor ?? null, osszes: v?.osszes ?? 0,
        darab: (v?.kartyak ?? []).length, rendezes: v?.rendezes, irany: v?.irany,
        ujdonsag: v?.ujdonsag === true, ujEsemenyek: v?.ujEsemenyek ?? 0,
        agazat: v?.agazat ?? null, nemEldontheto: v?.nemEldontheto ?? 0, koinoMegjegyzes: v?.koinoMegjegyzes ?? null,
        // ⭐ D102: a bejáró — a biztos előtag, és hogy van-e még mit várni (a lap ettől kérdez újra a lapos nézetben is)
        biztos: Number.isInteger(v?.biztos) ? v.biztos : null, betoltes: v?.betoltes === true, kitolKerni: v?.kitolKerni ?? 0 }),
      horgonyt: true
    };
  }

  // ----- ⭐ A Részletes adatok: `<tipus>/<id>/reszletek` (a `ReszletekModal`) -----
  // ⚠️ A lap horgonya NÉLKÜL (a prototípus-út nem teszi rá — `apiHelper.js`), és a válasz sem állítja át: ha a program elkérte a
  // hiányzó szeletet (`betoltes`), az újrakérdezés a frissen megjött eseményeket is lássa — a horgonyos kép a régit adná.
  if (/^(gondolat|kategoria|gondolatTipus|javaslat|egyezmeny)\/[^/]+\/reszletek$/.test(ut)) {
    return { utvonal: ut, fordit: reszletekAdatta, horgonyt: false };
  }
  // ⭐ Az ablak küszöb-szakasza ugyanígy (a program a prototípus alakjában adja — fordítás nélkül, csak a horgony marad le)
  if (/^ertekJavaslat\/reszletek\/[^/]+\/[^/]+$/.test(ut)) {
    return { utvonal: ut, fordit: (x) => x, horgonyt: false };
  }
  // ⭐⭐ D140 (RA3): az ablak két al-ablaka is (a hozzájárulók egy oldala a lapozással, egy küszöb eloszlása) — a Részletes adatokkal
  // EGY képből (horgony nélkül; a program a prototípus alakjában adja)
  if (/^tudatpont\/hozzajarulok\/[^/]+\/[^/]+$/.test(ut) || /^ertekJavaslat\/eloszlas\/[^/]+\/[^/]+$/.test(ut)) {
    return { utvonal: ut + (kerdes ? '?' + kerdes : ''), fordit: (x) => x, horgonyt: false };
  }
  return null;
}
