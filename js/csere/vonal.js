// js/csere/vonal.js

// Felelősség: a CSERE PÁRBESZÉDE — ugyanaz a protokoll, egy kapcsolaton.
//
// ⭐ MIT CSINÁL, ÉS MIT NEM. Ez a fájl SEMMIT nem tud a koinoról: nem ismer eseményt,
// szabályt, tudatpontot. Csak annyit tesz, hogy a csere lépéseit — a
// [`tartomany.js`](tartomany.js) üzeneteit, a [`szeletEgyeztetes.js`](szeletEgyeztetes.js)
// listáit és az eseményeket — oda-vissza küldi egy foglalat-szerű kapcsolaton. Ha itt hiba
// van, az szállítási hiba; a lépések helyessége a saját önpróbáikban dől el, hálózat nélkül.
// *(2026-09-27-ig a [`csere.js`](csere.js) ÁLLÁS-objektumai utaztak itt.)*
//
// ⭐ A KAPCSOLATOT A HÍVÓ ADJA (1. szabály). 2026-09-26-ig ez a fájl TCP-t is nyitott (figyelő,
// hívás); a D69/2 óta nincs TCP a készülékek között — a kapcsolat a UDP-rés
// (`udpVonal.js` → `udpKapcsolat`), és a párbeszéd ugyanúgy fut rajta, egyetlen sor
// változtatás nélkül.
//
// ===== A VONAL ALAKJA: soronként egy JSON-üzenet =====
//
// Ugyanaz, mint a tár alakja (`esemenyek.jsonl`): egy sor = egy üzenet. Nincs külön
// hálózati séma, amit külön karban kellene tartani, és a forgalom emberi szemmel is
// olvasható — egy `nc`-vel bele lehet nézni.
//
//   {"uzenet":"NYITAS","koino":"…","lenyomat":"…"}  — melyik koinoról, és a szeleteim lenyomata
//   {"uzenet":"SZELETEK","lepes":[…]}   — az első szint: melyik szelet tér el?
//   {"uzenet":"ELTERO",…} · {"uzenet":"RESZVETEL",…}  — az eltérő szeletek, és ki melyikben van
//   {"uzenet":"TARTOMANYOK","lepesek":{…}} — a második szint: a szeleteken belüli eltérés
//   {"uzenet":"ESEMENY","esemeny":{…}}  — tessék, egy esemény
//   {"uzenet":"KEREK","azonositok":[…]} — ezek hiányoznak nekem
//   {"uzenet":"KESZ"}                   — mindent elküldtem, amit kértél
//
// ⭐ A NYITÓ LENYOMAT AZ ELSŐ, ÉS EZ A LÉNYEG (D35 óta). A hétköznapi eset az, hogy KÉT CSERE
// KÖZÖTT SEMMI NEM TÖRTÉNT: ha a két nyitó lenyomat egyezik, azonnal végeztünk. ⭐ 2026-09-27 óta
// (a C 7–8. pontja) ha nem egyezik, már nem a szerzőnkénti ÁLLÁS megy (100 000 eseménynél egy
// eltérésért 160 KB — 48. mérés), hanem tartomány-egyeztetés szeletenként (D74; ~4 KB — 50. mérés).
// ⛔ A régi `LENYOMAT`/`ALLAS` menettel TISZTA TÖRÉS (D72).
//
// ===== SZIMMETRIKUS: NINCS KLIENS ÉS SZERVER =====
//
// Mindkét fél UGYANAZT a menetet futtatja: elmondja az állását, kér, ad, beolvaszt. A
// résen ez szó szerint igaz: ott senki nem „csatlakozik" — a két oldal
// megkülönböztethetetlen. Ezért van egyetlen `parbeszed` függvény, és nem kettő.
//
// ⚠️ A MÁSIK FÉL IDEGEN. Amit küld, az adat, nem parancs: minden esemény átmegy az
// `esemenyMentese` ellenőrzésén (aláírás + azonosító), az értelmezhetetlen sort kihagyjuk,
// a túl hosszú sort pedig elvágjuk — egy rosszindulatú fél ne tudjon memóriát elfogyasztani.
//
// Használják: udpVonal.js (a résen: csere, szelet-kérés, fájl-randevú), a próbák.

// ⚠️ 2026-09-26-IG ITT ÁLLT A `node:net` IMPORTJA (TCP). A D69/2 óta a párbeszéd csak egy
// foglalat-szerű kapcsolatot kap (a UDP-résen: `udpVonal.js` → `udpKapcsolat`).

import { koinoLetrejotteE, KOINON_KULCS } from '../esemeny/esemeny.js';
// ⭐⭐ D128: az utazó esemény mellé a készülék tanúsítványa (a fogadónál a lánca első eseménye gyakran nincs meg).
import { kiseroAdo } from '../tar/esemenyTar.js';
// ⭐⭐ D124 (PR6 ①): a nyelvváltozat — a jel minden munka első üzenetében, és a társé ellenőrizve, mielőtt bármi újat tennénk.
import { sajatNyelv, nyelvJel, nyelvEllenorzese, nyelvKeszlet } from './nyelvValtozat.js';
// ⭐⭐ D124 ④: a fordító-szél — a közös nyelv eldőlte után az üzenetsor fordít (a régi társnak a régi alakra), és a közös
// számításokat a közös nyelv szerint adja (`forditoSzel.js` — a régi nyelvek jegyzéke).
import { vonalSzele } from './forditoSzel.js';
import { ujAlakuLetrejotteE } from '../allapot/koinoLanc.js';   // ⭐ D118 (②a)
import { beolvasztas } from './csere.js';
// ⭐ A C 7–8. pontja (2026-09-27): a csere szeletenként, tartomány-egyeztetéssel (D74).
import { egyeztetesNyitasa, egyeztetesLepese } from './tartomany.js';
import {
  szeletParok, egyeztetesiHalmaz, egyeztetettEsemenyek, elteresekSzeletei, szeletbeTartozik, ervenyesKulcs,
  vonalKulcsa, GYOKER_KULCS, szeletPar, KOINO_LETREJOTTE_KULCS
} from './szeletEgyeztetes.js';
import { rendezettHalmaz, halmazLenyomata } from '../esemeny/halmaz.js';
import {
  gyokerDarabBol, gyokerDarabKulcsai, gyokerJelSzovege, gyokerJelOlvasasa, GYOKER_MAX_MELYSEG,
  koinonDarabBol, koinonDarabKulcsai,
  // ⭐⭐ D130 (④c1): a segítő kosarak a nyitó jelben
  koinonKosarKulcsai, kosarJelSzovege, kosarJelOlvasasa, kozosKoinonKosarak, KOINON_KOSAR_JEL_KORLAT
} from './cimjegyzek.js';
// ⭐⭐ D107 L2 (a kereső-réteg ③b): a kereső-régiók a cserében — a kulcsok és a hely (tiszta számítás), a befogadás a
// kereső-tár kapuján (`keresoTar.js` — ugyanaz az `esemenyMentese`, 3. szabály).
import { keresoRegioKulcsai, keresoRegioBol, bejegyzesHelye, regiobaEsik } from './keresoReteg.js';
import { bejegyzesAlakja, bejegyzesBefogadasa } from '../tar/keresoTar.js';
import {
  valtozottKulcsok, valtozottAlakja, valtozottUnio, kivulLenyomat, uParjai, parokAlakja, uOsztalyozasa,
  emlekezetFeljegyzes, VALTOZOTT_KORLAT
} from './tarsEmlekezet.js';

// ⭐ D98/2–3: a lánc-körben egy cserében legfeljebb ennyi szerzőről kérdezünk és felelünk (a `lancEllenorzes.js`
// `LANC_SZERZO_KORLAT`-ja — a vonal nem importál a számítás rétegéből, ezért itt is áll; a kettő egyezik).
const LANC_KOR_SZERZOK = 3;
// ⭐ D97/1: a közös halmaz (a részvételi halmazok ujjlenyomatai és változatai).
import { ervenyesValtozat, halmazUzenet, halmazAlkalmazasa, kozosSzuro } from './kozosHalmaz.js';
// ⚠️ A `kovetkezoKeres` 2026-09-15-ig innen jött: az „eddigi méret → következő eltolás"
// képlet a SOROS átvitel alakja volt. Több forrásnál a munkamegosztás mondja meg, melyik
// szelet következik (D68 / 6.) — a képlet maga viszont megmarad a `fajlAtvitel.js`-ben,
// mert a szelet-határokat ugyanúgy ő számolja.
import { SZELET_MERET, szeletEllenorzes, ujMunkamegosztas } from './fajlAtvitel.js';
// ⭐ D92/6: a kérelem alakja (a menet itt, a tartalom a `kerelem.js`-é — az nem importál hálózatot).
import { kerelemAlakja, valaszAlakja, felajanlasValaszAlakja, felkeresValaszAlakja, SOROZAT_KORLAT, TORZS_KOD_KORLAT } from './kerelem.js';
// ⭐ A kereső-réteg ⑤: a kérdés válaszának alakja (a találatokat a kérdező maga ellenőrzi).
import { keresesValaszAlakja } from './kereses.js';

// Egy sor legfeljebb ekkora lehet. Egy esemény ~400 bájt, egy 10 000 fős ÁLLÁS ~1,6 MB —
// a 8 MB tehát bőven elég, de egy végtelen sor már nem fér bele.
const SOR_KORLAT = 8 * 1024 * 1024;

// ⭐⭐ D119 (③): AZ ERDŐ A NYITÁSBAN — a nyitott koino-n kívül az erdő többi koinoja (amivel ez a munka cserélni tud), legfeljebb
// ennyi. Egy koinos erdőnél üres lista (`"cs":[]` — ~8 bájt csereként); a régi program nem küldi (akkor nincs erdőbeli kör).
export const ERDO_KORLAT = 64;

/**
 * ⭐⭐ D119 (③): a társ erdeje a nyitásából — a nyitott koinoja és a `cs` lista (korlátosan, szövegek). Null, ha nem mondta (régi
 * program) vagy hibás: akkor nincs erdőbeli kör.
 * @param {Object} nyitas
 * @returns {Array<string>|null}
 */
/**
 * ⭐⭐ D124: a társ nyelvének ellenőrzése a vonalon — a közös nyelv, vagy megnevezett hiba. ⛔ Hiba előtt KIÜRÍTJÜK a kimenő
 * sort: a társ a MI jelünkből (a NYITAS-unkból, a kérelmünkből) nevez meg minket, és ha a zárás eldobja (mérve, a nyelv-próba
 * szelet-útján: a kiszolgáló a kérelem olvasásakor azonnal zárt, a NYITAS-a nem ért át, a kérő csak „nem válaszol”-t látott),
 * a hiba az ő oldalán néma marad.
 * ⭐⭐ D124 ④: a közös nyelvet az üzenetsor is megkapja (`nyelvRogzitese`) — onnan a szélén fordít.
 */
async function tarsNyelvenekEllenorzese(kapcsolat, sor, uzenet, sajatNy, keszlet) {
  try {
    const nyelv = nyelvEllenorzese(uzenet, sajatNy);
    sor.nyelvRogzitese(nyelv, sajatNy, keszlet);
    return nyelv;
  } catch (hiba) {
    console.warn('tarsNyelvenekEllenorzese - nincs közös nyelv', { kod: hiba.kod, irany: hiba.irany ?? null,
      tarse: hiba.tarsNyelve ?? null, sajat: sajatNy });
    if (typeof kapcsolat?.kiurites === 'function') { try { await kapcsolat.kiurites(); } catch { /* zárt */ } }
    throw hiba;
  }
}

export function erdoNyitasbol(nyitas) {
  const cs = nyitas?.cs;
  if (!Array.isArray(cs) || cs.length > ERDO_KORLAT || typeof nyitas.koino !== 'string') return null;
  if (!cs.every((k) => typeof k === 'string' && k.length >= 1 && k.length <= 64)) return null;
  return [...new Set([nyitas.koino, ...cs])];
}

// Egy egyeztetés legfeljebb ennyi oda-vissza lépés. Nem díszítés: ha valami körbe-körbe járna,
// azt HIBAKÉNT akarjuk látni, nem végtelen ciklusként. (A tartomány-egyeztetés log16(méret)
// lépésben ér véget — 100 000 eseménynél ~5.)
const LEPES_KORLAT = 64;

// ⛔ Egy szelet-kulcs lista (ELTERO, RESZVETEL) legfeljebb ennyi elemű (9. szabály). ⚠️ Az első
// találkozás (egy üres készülék) az összes szeletet egy listában kapja — a sor-korlát (8 MB)
// ~180 000 kulcsot enged; ennél nagyobb koinonál az első találkozást részletekben kell (⏸️).
const KULCS_KORLAT = 180000;

// Egy beszélgetésben legfeljebb ennyi (friss UDP-)címet fogadunk el. Nem szigor, hanem
// olcsóság: a címjegyzék MINDEN cserén utazik, tehát a mérete a napi forgalomban jelenik
// meg (D35). Tíz cím bőven elég ahhoz, hogy a gráf összefüggő maradjon (D33: ~14 kapcsolat
// fejenként még egymillió főnél is).
const CIM_KORLAT = 10;

// ⭐ D95/1, D95/3: egy CIMEK-ben legfeljebb ennyi összegző szelet és ennyi küldő szelet, és egy körben legfeljebb ennyi
// kért saját esemény (a társ listája és kérése felülről korlátos — 9. szabály).
const OSZ_KORLAT = 64;
const KUL_KORLAT = 64;
const KUL_ESEMENY_KORLAT = 256;

// ⭐ D95/2: a tagsági kísérők köre — egy kérdésben legfeljebb ennyi szerző, egy válaszban legfeljebb ennyi esemény
// (D113: legalább egy szerző teljes lánca — a `tagsagKisero.js` válasz-korlátja; a bájtot a válaszoló korlátozza, a
// sor-korlát alatt).
const TAGSAG_SZERZO_KORLAT = 32;
const TAGSAG_ESEMENY_KORLAT = 1024;

// ⭐⭐⭐ ÉS AMIT MÁSOKRÓL MONDUNK, AZ HÁROM (Csaba döntése, 2026-09-20 — a 34. mérés után).
//
// ⛔ A 34. mérés megfordította a kérdést: **nem a cím-szám dönti el, hogy a hír körbeér-e**,
// hanem a horgonyok aránya. K=0 és K=10 között **nincs mérhető különbség** — mert a
// találkozás MAGA is címcsere. ⭐ A saját címünk viszont mindig megy: *azt a másik sehonnan
// máshonnan nem tudhatja meg.*
//
// ⚠️ Az ára mérve (33. mérés): egy cím ~96 bájt körönként, tízzel a „nincs újdonság" kör
// 386 → 1346 bájt (napi 5,4 MB 14 társnál). Hárommal ez ~670 bájttal olcsóbb — *és épp
// ebbe a helybe fér bele a kötés-kulcs, ami nélkül a hirdetőtábla nem működne.*
// ⭐ A mérleg a 38. mérésben zárult: a mai kör **931 bájt** (napi 3,8 MB 14 társnál),
// vagyis a tábla ára elfért abban, amit a cím-korlát felszabadított.
const IDEGEN_CIM_KORLAT = 3;

// ===================================
// AZ ÜZENET-SOR — a bejövő sorok kiolvasása
// ===================================

/**
 * A kapcsolatra érkező sorokat üzenetekké alakítja, és `kovetkezo()`-vel adagolja.
 *
 * Miért kell külön ilyen? Mert a kapcsolat nem üzeneteket szállít, hanem bájt-folyamot (a
 * résen is: a `udpKapcsolat` 1000 bájtos darabokra vág) — egy `data` esemény tartalmazhat
 * fél üzenetet vagy hármat is. A sorokra bontás a mi dolgunk.
 *
 * @param {Object} kapcsolat - foglalat-szerű kapcsolat (`on('data')`, `setEncoding`…)
 * @returns {{kovetkezo: () => Promise<Object>}}
 */
export function uzenetSor(kapcsolat) {
  const beerkezett = [];
  const varakozok = [];
  let puffer = '';
  let hiba = null;
  let lezarult = false;
  // ⭐⭐ D124 ④: A FORDÍTÓ-SZÉL — a közös nyelv eldőlte után (`nyelvRogzitese`) a kivett üzenet a logika alakjában jön ki, a kimenő
  // (`ki`) a vonal alakjában megy. Előtte (és az első üzeneteknél mindig) érintetlen. ⚠️ A fordítás a KIVÉTELKOR történik: ami a
  // közös nyelv előtt érkezett, de utána veszik ki, az is fordítva jön (a társ már a közös nyelven küldte).
  let szel = null;

  const kiszolgal = () => {
    while (varakozok.length && (beerkezett.length || lezarult || hiba)) {
      const { teljesites, elutasitas } = varakozok.shift();
      if (beerkezett.length) {
        const u = beerkezett.shift();
        if (!szel || szel.azonos) { teljesites(u); continue; }
        // ⚠️ A társ üzenete nem a közös nyelv alakja: megnevezett hiba (mint a „Várt üzenet: …”), nem összeomlás.
        try { teljesites(szel.be(u)); }
        catch (h) { elutasitas(new Error('A társ üzenete nem a közös (' + szel.nyelv + '.) nyelv alakja — ' + h.message)); }
      }
      else if (hiba) elutasitas(hiba);
      else elutasitas(new Error('A vonal lezárult, mielőtt a válasz megjött volna'));
    }
  };

  kapcsolat.setEncoding('utf8');

  kapcsolat.on('data', (darab) => {
    puffer += darab;

    let vege;
    while ((vege = puffer.indexOf('\n')) !== -1) {
      const sor = puffer.slice(0, vege);
      puffer = puffer.slice(vege + 1);
      if (!sor.trim()) continue;
      try {
        beerkezett.push(JSON.parse(sor));
      } catch {
        // Egy értelmetlen sor nem szakíthatja meg a cserét — ahogy a tárban sem.
        console.warn('uzenetSor - értelmezhetetlen sor, kihagyva', { hossz: sor.length });
      }
    }

    if (puffer.length > SOR_KORLAT) {
      hiba = new Error('Túl hosszú sor érkezett — a vonalat elvágjuk');
      kapcsolat.destroy();
    }
    kiszolgal();
  });

  kapcsolat.on('error', (h) => { hiba = h; kiszolgal(); });
  kapcsolat.on('end', () => { lezarult = true; kiszolgal(); });
  kapcsolat.on('close', () => { lezarult = true; kiszolgal(); });

  return {
    kovetkezo() {
      return new Promise((teljesites, elutasitas) => {
        varakozok.push({ teljesites, elutasitas });
        kiszolgal();
      });
    },
    /** ⭐ D124 ④: a közös nyelv eldőlt — innen a szélén fordítunk (ugyanazon a kapcsolaton ugyanaz marad). */
    nyelvRogzitese(nyelv, sajat, keszlet) { szel = vonalSzele(keszlet, sajat, nyelv); },
    /** ⭐ D124 ④: egy kimenő üzenet a vonal alakjában. */
    ki(u) { return szel ? szel.ki(u) : u; },
    /** ⭐ D124 ④: egy a közös nyelv ELŐTT kivett, de már a közös nyelven küldött üzenet a logika alakjában (a fájl-randevú). */
    be(u) { return szel ? szel.be(u) : u; },
    /** ⭐ D124 ④: egy közös számítás a közös nyelv szerint (a régi nyelvek jegyzékéből, ha ott van; különben a mai). */
    szamitas(nev, mai) { return szel ? szel.szamitas(nev, mai) : mai; },
    /** ⭐ D124 ④: a vonal közös nyelve (null, amíg nem dőlt el). */
    get nyelv() { return szel ? szel.nyelv : null; }
  };
}

// ===================================
// A PÁRBESZÉD — egy kapcsolat teljes menete
// ===================================

/**
 * Lefuttatja a cserét egy már felépült kapcsolaton — mindkét oldalon ugyanígy.
 *
 * ===== ⭐⭐ A CSERE SZELETENKÉNT (a C 7–8. pontja, 2026-09-27 — a szeletelési terv 4.5) =====
 *
 * ⛔ 2026-09-27-IG ITT A KOINO-SZINTŰ LENYOMAT ÉS A SZERZŐNKÉNTI ÁLLÁS MENT (LENYOMAT → ALLAS →
 * KEREK → ESEMENY, körökben). Az ÁLLÁS a SZERZŐK számával nőtt: 100 000 eseménynél egyetlen
 * eltérésért 160,2 KB (48. mérés). ⭐ Helyette tartomány-egyeztetés (D72/4, D74), két szinten —
 * az ára az eltérések száma × log(méret): ugyanaz az eltérés ~4 KB (50. mérés).
 *
 *   0. NYITAS     — koino · tükör · fájl-kérelem · az első szint nyitó lenyomata
 *                   (utána, mint eddig: FAJLOK és CIMEK). Egyező lenyomat → kész (a hétköznapi eset).
 *   1. SZELETEK   — tartomány-egyeztetés a „szelet:lenyomat" párokon: melyik szelet tér el?
 *   2. ELTERO     — aki listát dolgozott fel, megmondja, amit megtudott (mindkét oldalé)
 *   3. RESZVETEL  — az eltérő szeletek közül ki melyikből marad ki ((a): senki; (b): 9. pont)
 *   4. TARTOMANYOK — a közösen eltérő szeletekben az esemény-azonosítók egyeztetése
 *   5. ESEMENY… KEREK · ESEMENY… KESZ — az átadás: amit a másiknak hiányzónak találtam, azt
 *                   küldöm; amit magamnak, azt kérem; a csak nálam lévő szeletet egészben küldöm
 *
 * ⭐ KI NYIT? A két nyitó lenyomat közül a NAGYOBB nyit, a kisebb felel — mindkét fél ugyanazt a
 * két szöveget látja, tehát ugyanúgy dönt (új üzenet nélkül; a fájl-randevú szerep-döntése is így
 * megy). Egyező lenyomatnál nincs mit egyeztetni.
 *
 * ⛔ TISZTA TÖRÉS (D72): egy régi társ `LENYOMAT`-tal nyit — arra megnevezett hibával állunk le
 * (`REGI-PROTOKOLL`), és a régi program is megáll a `NYITAS`-on.
 *
 * ⚠️ A MÁSIK FÉL IDEGEN: minden listáját ellenőrizzük (alak, méret), a tartomány-üzeneteit a
 * `tartomany.js` ellenőrzi, és amit küld, az ugyanazon a kapun megy be, mint a saját (3. szabály).
 * ⛔ Csak a közös (vagy általunk kért) szeletek eseményeit vesszük át, és csak azokból adunk.
 *
 * @param {Object} kapcsolat - foglalat-szerű kapcsolat (`write`, `on('data')`, `remoteAddress`…)
 * @param {Object} tar
 * @param {string} koino
 * @param {Object} [beallitas]
 * @param {Function} [beallitas.reszvesz] - (szelet-kulcs) → részt veszek-e benne; alapból mind (a)
 * @param {number} [beallitas.gyokerMelyseg] - ⭐ D95/4: a gyökér becsült mélysége — ha megvan (és a tábla-kulcs is), a gyökér
 *   darabonként cserélődik
 * @param {number} [beallitas.koinonMelyseg] - ⭐⭐ D130 (③c): a koinon mélysége (az ismert tagokból) — ha megvan (és a
 *   tábla-kulcs is), a koinon-darabom egyeztetődik a társéval (a NYITÁS `knd` jele)
 * @param {Array<{melyseg: number, darab: bigint}>} [beallitas.koinonSegitok] - ⭐⭐ D130 (④c1): a segítő kosaraim (a NYITÁS `knk`
 *   jele) — a társ bármelyik tartott kosarával egyeztetődnek; a `koinonMelyseg` nélkül nincs hatásuk
 * @param {Function} [beallitas.reszvetelHalmaz] - ⭐ D97/1: async () → a részvételi halmazom (Set), vagy null („minden”)
 * @param {Object} [beallitas.halmazTar] - ⭐ D97/1: { sajatNaplo(kulcsok), tarsOlvas(aláíró), tarsIr(aláíró, ismert) }
 * @param {Array<Object>} [beallitas.koinoLetrejotteLanc] - ⭐ D118 (②a): a koino létrejötteinek lánca a gyökértől (az utolsó a
 *        `koinoLetrejotte`) — a létrejötte-szelet ezt hordozza; ha nincs, csak a koino létrejöttét
 * @param {Object} [beallitas.koinoLetrejotte] - ⭐ D96: a koino `KoinoLetrehozas` eseménye (ha ismert) — mindenki részt vesz
 *   benne, a halmaza egyedül ez az esemény
 * @returns {Promise<Object>} { korok, uj, kuldott, masKoino, kivulrolIgyLatszom, … ,
 *   elteroSzeletek, egyeztetoUzenetek }
 */
export async function parbeszed(kapcsolat, tar, koino, beallitas = {}) {
  console.log('parbeszed - KEZDÉS', { koino });

  // ⛔⛔ AZ ÜZENETSOR AZ ELSŐ `await` ELŐTT (2026-10-26 — mérve, a D119 ③ kézi próbáján, ~6 futásból egyszer): a kapcsolat a
  // megérkezett darabot nyugtázza és továbbadja (`data`), és ha még senki nem hallgat rá, ELVÉSZ — a küldő nem ismétli. Az
  // üzenetsor eddig a nyitó lenyomat számítása (a halmaz-lenyomat, a szelet-párok — `await`) UTÁN kötődött rá, és ha a társ
  // nyitása épp ebben a résben ért ide, az első olvasott üzenet a következője volt („Várt üzenet: NYITAS, érkezett: CIMEK”).
  // ⭐ D119 (③): az erdőbeli körben a kapcsolatot (és az üzenetsorát) egy átadott kérés hozhatja — akkor az a hívóé.
  const sor = beallitas.sor ?? uzenetSor(kapcsolat);

  // ===== ⭐⭐ D95/4: A GYÖKÉR DARABJAI =====
  //
  // Ha a hívó megadja a gyökér mélységét, a gyökér nem egészében, hanem DARABONKÉNT cserélődik: a darabjaim (a
  // tábla-aláíróm szerint, a mélységem ±1 szintjén — `cimjegyzek.js`) a NYITÁS-ban mennek a rövid lenyomatukkal, a társ
  // a tábla-aláírómból és a mélységemből ugyanezeket a kulcsokat számolja ki, és csak a KÖZÖS darabok közül az ELTÉRŐK
  // kerülnek egyeztetésre. ⛔ A nyitó lenyomatba nem kerülnek: két különböző darabú készülék lenyomata így soha nem
  // egyezne, és minden „nincs újdonság” csere végigfutná az első szintet (6. szabály).
  const tablaKulcsElore = typeof beallitas.tablaKulcs === 'function'
    ? beallitas.tablaKulcs() : (beallitas.tablaKulcs ?? null);
  const gyokerMelyseg = Number.isInteger(beallitas.gyokerMelyseg) && beallitas.gyokerMelyseg >= 0
    && beallitas.gyokerMelyseg <= GYOKER_MAX_MELYSEG && typeof tablaKulcsElore?.alairo === 'string'
    ? beallitas.gyokerMelyseg : null;
  const sajatDarabKulcsok = gyokerMelyseg === null ? [] : gyokerDarabKulcsai(tablaKulcsElore.alairo, gyokerMelyseg);
  const sajatDarabSet = new Set(sajatDarabKulcsok);
  const hivoReszvesz = beallitas.reszvesz ?? (() => true);

  // ===== ⭐⭐ D107 L2: A KERESŐ-RÉGIÓK (a kereső-réteg ③b — a gyökér-darab mintája) =====
  //
  // Ha a hívó kereső-tárat és mélységet ad, a régióim (a tábla-aláíróm helyén, a mélységem ±1 szintjén — `keresoReteg.js`)
  // a NYITÁS `kd` jelében mennek a rövid lenyomatukkal; a társ a kulcsaikat a tábla-aláírómból számolja, és a legsekélyebb
  // KÖZÖS eltérő régió kerül egyeztetésre. A régió halmaza BEJEGYZÉS-azonosítókból áll (a kereső-tárból — nem esemény), az
  // átadás `BEJEGYZES` üzenettel megy, a fogadó csak a közös régióba eső bejegyzést veszi fel, a kereső-tár kapuján.
  // ⛔ A nyitó lenyomatba nem kerülnek (mint a gyökér-darabok): különben két különböző régiójú készülék „nincs újdonság”
  // cseréje is végigfutná az első szintet.
  const keresoTar = beallitas.keresoTar && typeof beallitas.keresoTar.regioHalmaza === 'function' ? beallitas.keresoTar : null;
  const keresoMelyseg = keresoTar && Number.isInteger(beallitas.keresoMelyseg) && beallitas.keresoMelyseg >= 0
    && beallitas.keresoMelyseg <= GYOKER_MAX_MELYSEG && typeof tablaKulcsElore?.alairo === 'string'
    ? beallitas.keresoMelyseg : null;
  const sajatRegioKulcsok = keresoMelyseg === null ? [] : keresoRegioKulcsai(tablaKulcsElore.alairo, keresoMelyseg);
  const sajatRegioSet = new Set(sajatRegioKulcsok);
  /** Egy régió halmaza (rendezett bejegyzés-azonosítók). */
  const regioHalmazOf = (k) => {
    const r = keresoRegioBol(k);
    return r && keresoTar ? keresoTar.regioHalmaza(r.melyseg, r.darab) : [];
  };

  // ===== ⭐⭐ D130 (③c): A KOINON DARABJA (a gyökér-darab mintája — KO6 (A): átfedés nélkül) =====
  //
  // Ha a hívó megadja a koinon mélységét, a NYITÁS `knd` jele a koinon-darabom és a két fele rövid lenyomatát viszi (a
  // kulcsokat a társ a tábla-aláírómból számolja — a gyökér jelének alakja). Tartani csak a SAJÁT darabomat tartom: a közös
  // darab a kettő közül a kisebbik, ha a nagyobbikban van (`cimjegyzek.js` `kozosKoinonDarab`) — az mindkét félnél egészében
  // megvan. ⛔ A nyitó lenyomatba nem kerül (mint a gyökér-darab), és a koinon kulcsa (`KOINON_KULCS` — a darabok közös
  // halmaza) egészében sosem cserélődik.
  const koinonMelyseg = Number.isInteger(beallitas.koinonMelyseg) && beallitas.koinonMelyseg >= 0
    && beallitas.koinonMelyseg <= GYOKER_MAX_MELYSEG && typeof tablaKulcsElore?.alairo === 'string'
    ? beallitas.koinonMelyseg : null;
  const sajatKoinonKulcsok = koinonMelyseg === null ? [] : koinonDarabKulcsai(tablaKulcsElore.alairo, koinonMelyseg);
  // ⭐⭐ D130 (④c1): a SEGÍTŐ kosaraim (a hívó adja — a ④c pótlása vállalta őket; a mélységük a sajátomtól eltérhet): mindegyik és a
  // két fele tartott kulcs, és a jel `knk` mezője viszi őket (legfeljebb `KOINON_KOSAR_JEL_KORLAT`). A 0. mélységű kosár nem lehet
  // segítő (az az egész koinon, azt mindenki tartja).
  const sajatSegitok = koinonMelyseg === null ? [] : (Array.isArray(beallitas.koinonSegitok) ? beallitas.koinonSegitok : [])
    .filter((x) => x && Number.isInteger(x.melyseg) && x.melyseg >= 1 && x.melyseg <= GYOKER_MAX_MELYSEG
      && typeof x.darab === 'bigint' && x.darab >= 0n && x.darab < (1n << BigInt(x.melyseg)))
    .slice(0, KOINON_KOSAR_JEL_KORLAT);
  const sajatSegitoKulcsok = sajatSegitok.map((x) => koinonKosarKulcsai(x.melyseg, x.darab));
  const sajatKoinonSet = new Set([...sajatKoinonKulcsok, ...sajatSegitoKulcsok.flat()]);

  // A gyökér-darabban a saját darabjaim döntenek; a teljes gyökér pedig, ha darabonként megy, egészében nem cserélődik.
  // ⭐ D96: a koino létrejöttének (esemény-)kulcsában mindenki részt vesz. ⭐ D107 L2: a kereső-régióban a saját régióim.
  // ⭐⭐ D130 (③c): a koinon-darabban a saját darabom és a két fele; a koinon kulcsában soha.
  const reszvesz = (k) => (k === KOINO_LETREJOTTE_KULCS ? true : keresoRegioBol(k) ? sajatRegioSet.has(k)
    : k === KOINON_KULCS ? false : koinonDarabBol(k) ? sajatKoinonSet.has(k)
    : gyokerDarabBol(k) ? sajatDarabSet.has(k)
    : (k === GYOKER_KULCS && sajatDarabSet.size ? false : hivoReszvesz(k)));

  // ===== ⭐ D96: A KOINO LÉTREJÖTTE MINT ESEMÉNY — a párok közt mindig, a halmaza egyedül az esemény =====
  const letrejotteEsemeny = beallitas.koinoLetrejotte && typeof beallitas.koinoLetrejotte === 'object'
    && koinoLetrejotteE(beallitas.koinoLetrejotte, koino)
    && ervenyesKulcs(beallitas.koinoLetrejotte.azonosito) ? beallitas.koinoLetrejotte : null;
  // ⭐⭐ D118 (②a): a létrejötte-szelet a koino létrejötteinek TELJES LÁNCÁT hordozza (a gyökértől a koinoig — a hívó adja,
  // `koinoLetrejotteLanc`; az utolsó maga a koino létrejötte) — a sarj kapuja a tövét csak így ellenőrizheti.
  const letrejotteLanca = !letrejotteEsemeny ? []
    : Array.isArray(beallitas.koinoLetrejotteLanc) && beallitas.koinoLetrejotteLanc.length
      && beallitas.koinoLetrejotteLanc[beallitas.koinoLetrejotteLanc.length - 1]?.azonosito === letrejotteEsemeny.azonosito
      ? beallitas.koinoLetrejotteLanc.filter((e) => e && typeof e === 'object' && ervenyesKulcs(e.azonosito))
      : [letrejotteEsemeny];
  const letrejotteAzonositok = rendezettHalmaz(letrejotteLanca.map((e) => e.azonosito));
  const letrejottePar = letrejotteEsemeny
    ? KOINO_LETREJOTTE_KULCS + ':' + await halmazLenyomata(letrejotteAzonositok) : null;
  // ⭐⭐ D124 ④: a szelet-párok számítása a KÖZÖS nyelv szerint — a nyitásig a legújabbé (lent, a nyelv-készletből), utána a
  // fordító-szél adja (a régi nyelvek jegyzékéből, ha a közös nyelven más volt).
  let szeletParokSzamitasa = szeletParok;
  /** A résztvevő szeletek párjai (a szűrő szerint) + a koino létrejöttének párja (ha ismerem). */
  const parokSzamitasa = async (szuro) => {
    const p = await szeletParokSzamitasa(tar, koino, szuro);
    return letrejottePar ? rendezettHalmaz([...p, letrejottePar]) : p;
  };
  const halmazOf = async (k) => (k === KOINO_LETREJOTTE_KULCS ? letrejotteAzonositok
    : keresoRegioBol(k) ? regioHalmazOf(k)
    : egyeztetesiHalmaz(tar, koino, k));
  const esemenyekOf = async (k) => (k === KOINO_LETREJOTTE_KULCS ? letrejotteLanca
    : egyeztetettEsemenyek(tar, koino, k));

  // ⭐ Amit a társtól megtudtunk a fájlokról (5.7) — a hívó dolga elrakni.
  let fajlokNala = [];

  // ⭐ A MÉRÉSEK műszere (70. mérés): ha a hívó ad egy Map-et, üzenet-típusonként összeadjuk a kiküldött (nyílt) bájtokat.
  const uzenetMeres = beallitas.uzenetMeres instanceof Map ? beallitas.uzenetMeres : null;
  // ⭐ D124 ④: a kimenő üzenet a szélen át (a közös nyelv alakjában — a hétköznapi esetben érintetlenül).
  const kuld = (uzenet) => {
    const szoveg = JSON.stringify(sor.ki(uzenet)) + '\n';
    if (uzenetMeres) uzenetMeres.set(uzenet.uzenet, (uzenetMeres.get(uzenet.uzenet) ?? 0) + Buffer.byteLength(szoveg));
    return kapcsolat.write(szoveg);
  };

  /** A következő üzenet — és ellenőrizzük, hogy azt kaptuk-e, amit vártunk. */
  const varj = async (tipus) => {
    const uzenet = await sor.kovetkezo();
    // ⭐ D109 (KK6): a társ kiszolgálási kerete most nem enged — a nyitás után a CIMEK helyett ezt küldte. Tiszta vég, nem
    // hiba: a hívó (`koino.js` `resMunka`) a `kod`-ból tudja, hogy később próbálja (vagy mást).
    if (uzenet.uzenet === 'KESOBB' && tipus !== 'KESOBB') {
      const hiba = new Error('A társ most nem szolgál ki (a kiszolgálási kerete betelt)');
      hiba.kod = 'KESOBB';
      hiba.kesobb = Number.isInteger(uzenet.mp) && uzenet.mp > 0 ? uzenet.mp : null;
      throw hiba;
    }
    if (uzenet.uzenet !== tipus) {
      throw new Error('Várt üzenet: ' + tipus + ', érkezett: ' + uzenet.uzenet);
    }
    return uzenet;
  };

  let uj = 0, kuldott = 0, masKoino = null;
  let kivulrolIgyLatszom = null, kapottUdpCimek = [];
  let kapottTablaKulcs = null;      // a társ tábla-kulcsa — a KÖTÉS azonosítója
  let oveKoinoLista = null;         // ⭐⭐ D128 (③d): a társ CIMEK-je a koino-listával (a bizonyítás után dolgozzuk fel)
  let kapottDhtGepek = [];          // néhány DHT-gép, amit ő ismer (nem bizalom, csak cím)
  let elteroSzeletek = 0, egyeztetoUzenetek = 0;
  let ujAzonositok = [];            // ⭐ D82: a most beérkezett események (az észlelőnek)
  let kapottRaj = { vallal: [], tippek: {} };   // ⭐ D91: a társ vállalása és a raj tippjei (a hívóé)
  let tarsKorlatozva = false;       // ⭐ D93/3: a zárt koino kapuja a társat nem engedte be (csak a megengedett szeletek)
  let tarsAzonossaga = null;        // ⭐ D93/3: a társ személye, ha EBBEN a kézfogásban bizonyította ({ sz, h })
  let osszegzesEredmeny = null;     // ⭐ D95/1: a nagy szeletek összegzésének eredménye (a hívóé)
  let tagsagEredmeny = null;        // ⭐ D95/2: a tagsági kísérők köre (a hívóé)
  let kezbesitve = [];              // ⭐ D95/3: a saját eseményeim, amiket egy tartó átvett vagy már tudott (a hívóé)
  let lancEredmeny = null;          // ⭐ D98/2–3: a lánc-kör eredménye (a hívóé)
  let ujBejegyzesek = 0, kuldottBejegyzesek = 0;   // ⭐ D107 L2: a kereső-régió bejegyzései (felvett · elküldött)
  let tarsMelysegei = null;         // ⭐ D110: a társ bemondott mélységei a NYITÁS jeleiből (a hívó tanul belőlük)
  let tarsErdo = null;            // ⭐ D119 (③): a társ erdeje a nyitásából (a hívó ebből számolja a közös koinokat)

  // ⭐⭐ D124: a saját nyelvem (a próbák a `beallitas.nyelv`-vel mást mondhatnak), és a közös — a társ első üzenetéből.
  // ⭐ D124 ④: a nyelv-készlet (a régi nyelvek lépései) — a fordító-szél ebből fordít.
  const keszlet = nyelvKeszlet(beallitas);
  const sajatNy = sajatNyelv(beallitas);
  let nyelv = null;
  // a nyitásig a legújabb nyelv számítása (a kitalált próba-nyelvé más — a mai programé maga a `szeletParok`)
  szeletParokSzamitasa = vonalSzele(keszlet, sajatNy, sajatNy[1]).szamitas('szeletParok', szeletParok);
  const eredmeny = () => ({
    korok: 1, uj, kuldott, reszletesAllasok: 0, masKoino, kivulrolIgyLatszom, kapottUdpCimek, nyelv,
    kapottTablaKulcs, kapottDhtGepek, fajlokNala, elteroSzeletek, egyeztetoUzenetek, ujAzonositok, kapottRaj,
    tarsKorlatozva, tarsAzonossaga, osszegzesEredmeny, tagsagEredmeny, kezbesitve, lancEredmeny,
    ...(ujBejegyzesek || kuldottBejegyzesek ? { ujBejegyzesek, kuldottBejegyzesek } : {}),
    ...(tarsMelysegei ? { tarsMelysegei } : {}),
    ...(tarsErdo ? { tarsErdo } : {})
  });

  // ===== ⭐⭐ D93/3: A ZÁRT KOINO KAPUJA — a hívóé (`beallitas.zartKapu`), a vonal semmit nem tud a tagságról =====
  //
  // A kapu egy ítéletet ad: { szabad } — vagy { szabad: false, kell, szeletek }: a társ nem (ellenőrzött) tag, tehát csak a
  // megengedett szeleteket (a koino létrejötte, az ő és a mi azonosság-szeletünk) egyeztetjük vele, fájlt nem adunk, és
  // idegen címet sem. A `kell` azt mondja: kérjük a bizonyítását (a személyes aláírást és a tagsági csomagot). ⛔ Ha a
  // kapu maga hibázik, ZÁRVA marad (a hiba nem nyithat ki egy zárt koinot).
  const zartKapu = typeof beallitas.zartKapu === 'function' ? beallitas.zartKapu : null;
  const kezfogas = beallitas.kezfogas ?? null;
  const kapuItelete = async (adatok) => {
    if (!zartKapu) return { szabad: true };
    try {
      const v = await zartKapu(adatok);
      return v && typeof v === 'object' ? v : { szabad: false, kell: false, szeletek: [] };
    } catch (hiba) {
      console.warn('parbeszed - a zárt koino kapuja hibázott (zárva marad)', { ok: hiba.message });
      return { szabad: false, kell: false, szeletek: [] };
    }
  };
  /**
   * A társ bemondott személye — csak ha a személyes aláírása EBBEN a kézfogásban érvényes. ⭐⭐ D128 (③c): a készülék tanúsítványával
   * (`t` — a kézfogás ellenőrizte): a saját készülékem tanúsítványát a hívó a tárba veszi (egy új telefon még semmit nem írt).
   */
  const bizonyitottSzemely = (ki) => (ki && typeof ki === 'object' && typeof kezfogas?.kiEllenoriz === 'function'
    && kezfogas.kiEllenoriz(ki) ? { sz: ki.sz, h: typeof ki.h === 'string' ? ki.h : null, k: ki.k, t: ki.t } : null);
  /**
   * ⭐⭐ D128 (③d — 9.12): A KOINO-LISTÁM — csak a SAJÁT készülékemnek: a hívó dönti el a társ tábla-aláírójából (a kapu kötése szerint
   * az én nevem és egy másik készülékem), és ha igen, a lista (mely koinokban vagyok, és ott hol tart a láncom). Másnak soha (D6: a
   * láncra sem). Elhagyható mező: a régi program nem küldi, és nem is olvassa.
   */
  const koinoListaMezo = async () => {
    if (typeof beallitas.koinoLista !== 'function' || typeof beallitas.sajatKeszulekE !== 'function') return {};
    const alairo = kapottTablaKulcs?.alairo;
    try {
      return alairo && (await beallitas.sajatKeszulekE(alairo)) ? { kl: await beallitas.koinoLista() } : {};
    } catch (hiba) {
      console.warn('parbeszed - a koino-lista nem küldhető', { ok: hiba.message });
      return {};
    }
  };
  /** ⭐⭐ D128 (③d): a társ koino-listája a hívóhoz — az is csak a saját készülékemtől fogadja el (ugyanaz a kötés). */
  const koinoListaFogadasa = async (ove) => {
    if (!Array.isArray(ove?.kl) || typeof beallitas.koinoListaFogadasa !== 'function' || !kapottTablaKulcs?.alairo) return;
    try { await beallitas.koinoListaFogadasa(kapottTablaKulcs.alairo, ove.kl); }
    catch (hiba) { console.warn('parbeszed - a koino-lista nem fogadható', { ok: hiba.message }); }
  };
  /** Amit a bizonyításunkhoz küldünk: a személyes aláírás és a tagsági csomag (ha van) — ⭐ D122: és a meghívóm bizonyítéka. */
  const sajatBizonyitek = async () => {
    let csomag = null;
    try { csomag = typeof beallitas.tagsagiCsomag === 'function' ? await beallitas.tagsagiCsomag() : null; }
    catch (hiba) { console.warn('parbeszed - a tagsági csomag nem elérhető', { ok: hiba.message }); }
    let meghivo = null;
    try { meghivo = typeof beallitas.meghivoBizonyitek === 'function' ? await beallitas.meghivoBizonyitek() : null; }
    catch (hiba) { console.warn('parbeszed - a meghívó bizonyítéka nem elérhető', { ok: hiba.message }); }
    const m = meghivoBizonyitekAlakja(meghivo);
    return { ...(kezfogas?.ki ? { ki: kezfogas.ki } : {}), ...(csomag ? { csomag } : {}), ...(m ? { meghivo: m } : {}) };
  };

  // ===== 0. A NYITÁS =====
  //
  // ⭐ Az első szint nyitó lenyomata a résztvevő szeletek párjainak lenyomata: ha a kettőé egyezik,
  // UGYANAZT tudjuk minden közös szeletről, és a kör itt véget ér (a hétköznapi eset).
  let parok = await parokSzamitasa(reszvesz);
  const [[, , sajatLenyomat]] = await egyeztetesNyitasa(parok);

  // ===== ⭐⭐ ÉS A FÁJL-KÉRELEM IS ITT UTAZIK (5.7 / a szállítás) =====
  //
  // ⛔⛔ MIÉRT A NYITÁS MELLETT, ÉS NEM KÜLÖN KÖRBEN? Mert **a fájl-csere MERŐLEGES az
  // esemény-cserére**: két készülék eseményei egyezhetnek, miközben a **fájljaik teljesen
  // eltérnek** — hiszen a bájtok sosem utaztak. *A kérdést tehát akkor is fel kell tenni, ha
  // nincs mit cserélni eseményből.*
  const sajatKerelem = beallitas.fajlKerelem ?? null;

  // ⭐ A TÜKÖR (2026-08-29, Csaba nyomán): megmondjuk a másiknak, MILYEN CÍMRŐL LÁTJUK. ⚠️ Ebből
  // semmilyen bizalom nem következik (3. szabály) — megfigyelés, nem igazság.
  // ⭐⭐ D89/1, D93/3: A TÁBLA-KULCS A KÉZFOGÁS ALÁÍRÁSÁVAL (`aa`) — 2026-10-04 óta a NYITÁSBAN (korábban a
  // CIMEK-ben): a zárt koino kapuja ebből tudja meg, ismeri-e már a társat, és ha nem, a CIMEK-ben kéri a
  // bizonyítását. Ettől a tábla-kulcs nem bemondás: aki aláírta, az vett részt EBBEN a kézfogásban.
  const tablaKulcs = tablaKulcsElore;
  // ⭐ D95/4: a darabjaim rövid lenyomata (11 jel = 66 bit; az üres darabé üres) a mélységgel, EGY szövegben
  // (`m:l1:l2:l3` — a kulcsokat a társ számolja). ⚠️ Minden cserén utazik, ezért tömör (6. szabály; mérve).
  let sajatGyd = null;
  if (sajatDarabKulcsok.length) {
    const l = [];
    for (const k of sajatDarabKulcsok) l.push((await szeletPar(tar, koino, k))?.slice(44, 55) ?? null);
    sajatGyd = { m: gyokerMelyseg, l, szoveg: gyokerJelSzovege(gyokerMelyseg, l) };
  }
  // ⭐⭐ D107 L2: a kereső-régióim rövid lenyomata — ugyanaz az alak, mint a `gyd` (`m:l1:l2:l3`; az üres régióé üres).
  let sajatKd = null;
  if (sajatRegioKulcsok.length) {
    const l = [];
    for (const k of sajatRegioKulcsok) {
      const h = regioHalmazOf(k);
      l.push(h.length ? (await halmazLenyomata(h)).slice(0, 11) : null);
    }
    sajatKd = { m: keresoMelyseg, l, szoveg: gyokerJelSzovege(keresoMelyseg, l) };
  }
  // ⭐⭐ D130 (③c): a koinon-darabom és a két fele rövid lenyomata — ugyanaz az alak (`m:l1:l2:l3`; az üres darabé üres).
  let sajatKnd = null;
  if (sajatKoinonKulcsok.length) {
    const l = [];
    for (const k of sajatKoinonKulcsok) l.push((await szeletPar(tar, koino, k))?.slice(44, 55) ?? null);
    sajatKnd = { m: koinonMelyseg, l, szoveg: gyokerJelSzovege(koinonMelyseg, l) };
  }
  // ⭐⭐ D130 (④c1): a segítő kosaraim — ugyanez a három lenyomat kosaranként, a mélységgel és a darab számával (`m:d:l:l0:l1`)
  const sajatKnk = [];
  for (let i = 0; i < sajatSegitok.length; i++) {
    const l = [];
    for (const k of sajatSegitoKulcsok[i]) l.push((await szeletPar(tar, koino, k))?.slice(44, 55) ?? null);
    sajatKnk.push({ melyseg: sajatSegitok[i].melyseg, darab: sajatSegitok[i].darab, lenyomatok: l,
      szoveg: kosarJelSzovege({ melyseg: sajatSegitok[i].melyseg, darab: sajatSegitok[i].darab, lenyomatok: l }) });
  }
  // ⭐ D95/2: van-e FÜGGŐ tagság-kérdésem (akinek a tagságát a szeleteimben nem tudom)? Ha igen, a tagsági kör akkor is
  // lemegy, ha a szeletek egyeznek — a társnál lehet meg a csomag. ⚠️ Csak egy jel a nyitásban (1 bájt), ha van.
  let sajatTk = false;
  if (typeof beallitas.tagsagFuggo === 'function') {
    try { sajatTk = (await beallitas.tagsagFuggo()) > 0; } catch { sajatTk = false; }
  }
  // ===== ⭐⭐ D97/1: A KÖZÖS HALMAZ — a részvételi halmazom VÁLTOZATA a nyitásban =====
  //
  // Ha nem minden szeletben veszek részt (a szigorú (b)), a nyitó lenyomat a KÖZÖS halmazon fut: a két fél a másik
  // halmazát ujjlenyomatokként ismeri (a tábla-aláírója alatt megjegyezve — `kozosHalmaz.js`), és a nyitásban csak a
  // változat utazik (11 jel). A „minden” részvétel (a mai mód) változat nélkül megy — akkor minden a régiben marad.
  let sajatP = null, sajatNaplo = null;
  if (beallitas.halmazTar && typeof beallitas.reszvetelHalmaz === 'function') {
    try {
      sajatP = await beallitas.reszvetelHalmaz();
      if (sajatP) sajatNaplo = await beallitas.halmazTar.sajatNaplo(sajatP);
    } catch (hiba) {
      console.warn('parbeszed - a részvételi halmaz nem érhető el', { ok: hiba.message });
      sajatP = null;
      sajatNaplo = null;
    }
  }
  // ⭐ D119 (③): ha az első üzenetet egy másik koino cseréje már elolvasta és átadta, a nyitást is az küldte el — itt nincs újabb.
  if (!beallitas.elsoUzenet) kuld({
    // ⭐ 2026-09-27: a LENYOMAT → NYITAS váltást még maga az üzenet neve jelezte (külön mező nélkül — „az minden cserén
    // utazna”). ⭐⭐ D124 (2026-11-06): a nyelvváltozat mégis mező (`ny`) — a 90. mérés szerint +10 bájt (a „nincs újdonság”
    // csere < 1%-a), és nélküle az újabb program csak annyit tudna meg a régiről, hogy „nem válaszol”.
    uzenet: 'NYITAS', koino, lenyomat: sajatLenyomat, ...nyelvJel(sajatNy),
    // ⭐⭐ D119 (③): az erdőm többi koinoja (amivel ez a munka cserélni tud) — a két fél ebből számolja a közöseket.
    ...(Array.isArray(beallitas.erdo) ? { cs: beallitas.erdo.slice(0, ERDO_KORLAT) } : {}),
    ...(tablaKulcs ? { tabla: tablaKulcs } : {}),
    ...(tablaKulcs && typeof kezfogas?.alairas === 'string' ? { aa: kezfogas.alairas } : {}),
    latlak: { cim: kapcsolat.remoteAddress, port: kapcsolat.remotePort },
    // ⚠️ A JELZÉS A KÉPESSÉGRŐL SZÓL, NEM A KÉRELEMRŐL: ennélkül az a fél, akinek
    // épp nincs mit kérnie, némán kimaradna — és a másik hiába várna rá.
    ...(beallitas.fajlValasz ? { fajlCsere: true } : {}),
    ...(sajatKerelem ? { fajlKerek: sajatKerelem } : {}),
    ...(sajatTk ? { tk: 1 } : {}),
    ...(sajatGyd ? { gyd: sajatGyd.szoveg } : {}),
    ...(sajatKd ? { kd: sajatKd.szoveg } : {}),
    ...(sajatKnd ? { knd: sajatKnd.szoveg } : {}),
    ...(sajatKnk.length ? { knk: sajatKnk.map((x) => x.szoveg) } : {}),
    ...(sajatNaplo ? { pv: sajatNaplo.v } : {})
  });

  const elsoUzenet = beallitas.elsoUzenet ?? await sor.kovetkezo();

  // ===== ⭐⭐ D124 (PR6 ①): A KÖZÖS NYELV — a társ első üzenetéből, MIELŐTT bármi mást tennénk =====
  //
  // Bármi az első üzenet (`NYITAS`, `KERELEM`, `FAJLKEREK`, `VALASZ`), a jele benne van (a PR6 előtti programé nincs — az az
  // 1-es). Ha nincs közös nyelv, megnevezett hibával állunk meg: a társ a mi `NYITAS`-unk jeléből ugyanezt számolja, tehát ő is.
  nyelv = await tarsNyelvenekEllenorzese(kapcsolat, sor, elsoUzenet, sajatNy, keszlet);

  // ===== ⭐⭐ A FÁJL-SZELET KISZOLGÁLÁSA (5.7 / B) — saját kapcsolat, a nyitás helyett =====
  //
  // ⏸️ 2026-09-26 ÓTA ÉLESBEN SENKI NEM KEZD ÍGY (a TCP-s több forrás kikerült, D69/2); az ág
  // viszont szállítás-független, és a UDP-s több forrás erre épülhet. A `csereProba.js` méri.
  if (elsoUzenet.uzenet === 'FAJLKEREK' && beallitas.fajlOlvas) {
    // ⛔ D93/3: ez az ág nem hoz személyt — zárt koinoban nem szolgál ki.
    if (!(await kapuItelete({})).szabad) {
      kuld({ uzenet: 'KESZ', tiltva: 'zart' });
      return { ...eredmeny(), fajlokNala: [], tarsKorlatozva: true };
    }
    await fajlSzeletekKiszolgalasa(sor, kuld, beallitas.fajlOlvas, elsoUzenet);
    console.log('parbeszed - VÉGE (fájl-átvitel)');
    return { ...eredmeny(), fajlokNala: [] };
  }

  // ===== ⭐⭐ D119 (③): AZ ERDŐ MÁSIK KOINOJÁNAK SZÓLÓ KÉRÉS — a hívó a koino példányának adja át =====
  //
  // A kérés (a kérelem, egy továbbadott kérelem válasza) megnevezi a koinoját. Ha az az erdőm egy másik koinoja, a hívó
  // (`beallitas.atadas`) annak a példányával szolgálja ki, ugyanezen a kapcsolaton (az első üzenettel és az üzenetsorral) —
  // különben a nyitott koino tárából felelnénk egy másik koino kérdésére. Ha a hívó nem ismeri a koinot, a régi út marad.
  if ((elsoUzenet.uzenet === 'KERELEM' || elsoUzenet.uzenet === 'VALASZ') && typeof elsoUzenet.koino === 'string'
      && elsoUzenet.koino !== koino && typeof beallitas.atadas === 'function') {
    const atadott = await beallitas.atadas(elsoUzenet, { kapcsolat, sor });
    if (atadott) {
      console.log('parbeszed - VÉGE (az erdő másik koinojának átadva)', { koino: elsoUzenet.koino });
      return atadott;
    }
  }

  // ===== ⭐⭐ A KÉRELEM (D92/6): „ADD IDE EZT” — a nyitás helyett =====
  //
  // Három alapkérdés: SZELET (bárkitől — D84/1), FEJLÉCEK (gyökér + minták, két menetben) és TÖRZS (a fájlok —
  // csak a vállalótól). ⭐ A tartalmat a hívó adja (`beallitas.kerelemKiszolgalo`): a vonal semmit nem tud a
  // koinoról. ⚠️ A bizalom itt sem más: amit így kapnak, ugyanazon az `esemenyMentese` kapun megy be (3. szabály).
  if (elsoUzenet.uzenet === 'KERELEM') {
    const kiszolgalo = beallitas.kerelemKiszolgalo ?? null;
    // ⛔⛔ D93/3: ZÁRT KOINOBAN CSAK TAGNAK. A kérő a kérelemben hozza a személyes aláírását (a kézfogás átiratára) és a
    // horgonyát; ha nálunk nem ellenőrzött, egy körben elkérjük a tagsági csomagját (`KELL` → `TAGSAG`). A nem tag a
    // megengedett szeleteket kérheti (a koino létrejötte, a saját és a mi azonosság-szeletünk) — mást nem. ⭐ D102 (J3): az
    // ítélet EGYSZER létrejön, az első kérelemnél — a sorozat ugyanattól a társtól, ugyanazon a védett résen jön.
    let kapuV = { szabad: true };
    // ⭐⭐ D109 (KK3): KI KÉR? — a személy (ha bizonyított), és a tábla-kulcsa, ha a kézfogás átiratára tett aláírásával
    // jött (mint a nyitásban); különben csak a cím. A kiszolgálási keret ebből számol.
    const kerelemTablaja = elsoUzenet.tabla && typeof elsoUzenet.tabla === 'object' && typeof kezfogas?.ellenoriz === 'function'
      && kezfogas.ellenoriz(elsoUzenet.tabla, elsoUzenet.aa) ? elsoUzenet.tabla : null;
    if (zartKapu) {
      const ki = bizonyitottSzemely(elsoUzenet.ki);
      // ⭐ D109 (KK3), ⛔ a D131 lelete (2026-11-29): a kérelem tábla-kulcsa (ha a kézfogás átiratára tett aláírásával jött — mint a
      // nyitásban) a kapuhoz is megy: a kapu a bizonyított személyhez köti (mint a cserében). Enélkül egy zárt koinoban a kérelmeket a
      // keret a SZEMÉLY alatt, az utánuk jövő első cserét a TÁBLA-KULCS alatt számolta (a kötés még nem volt meg) — ugyanaz a társ két
      // keretet kapott (a D109 próbája a D131-ben, amikor a vendég tag lett).
      const tabla = kerelemTablaja ?? null;
      kapuV = await kapuItelete({ ki, tabla });
      if (!kapuV.szabad && kapuV.kell && ki) {
        kuld({ uzenet: 'KELL' });
        const be = await sor.kovetkezo();
        const csomag = be.uzenet === 'TAGSAG' && be.csomag && typeof be.csomag === 'object' ? be.csomag : null;
        // ⭐⭐ D122: a meghívó bizonyítéka a kérelem útján is (két hálózat között a belépő első munkája a jelentkezés — MH6 —, egy
        // kérelem: ha a bizonyíték csak a cserében utazna, ez a rés kárba menne, és a meghívás a következő kopogtatásra várna)
        const meghivo = be.uzenet === 'TAGSAG' ? meghivoBizonyitekAlakja(be.meghivo) : null;
        kapuV = await kapuItelete({ ki, tabla, csomag, ...(meghivo ? { meghivo } : {}) });
      }
      if (ki) tarsAzonossaga = ki;
    }

    // ⭐⭐ D109 (KK2, KK4): A KISZOLGÁLÁSI KERET — a hívó adja (`beallitas.kiszolgalasiKeret`: `itelet(tars)` és
    // `feljegyez(tars + bajt, keres)`); a vonal csak megkérdezi és könyvel, a számokat nem ismeri. Minden kérés előtt az
    // ítélet; a keret fölött `KESZ` + `kesobb` (KK6 — egy régi kérő üres válasznak látja), utána a kiküldött bájt.
    const keret = beallitas.kiszolgalasiKeret ?? null;
    const kerelemTarsa = {
      szemely: bizonyitottSzemely(elsoUzenet.ki)?.sz ?? null,
      tabla: typeof kerelemTablaja?.alairo === 'string' ? kerelemTablaja.alairo : null,
      cim: kapcsolat.remoteAddress ?? null,
      tag: !!(zartKapu && kapuV.szabad && kapuV.tag === true && bizonyitottSzemely(elsoUzenet.ki))
    };

    /** Egy kérelem kiszolgálása (az elsőé és a sorozat többié ugyanígy). @returns {{k, kiszolgalva, tiltva?, kesobb?}} */
    const egyKerelem = async (uzenet) => {
      const k = kerelemAlakja(uzenet);
      if (zartKapu && !kapuV.szabad) {
        const megengedett = k?.fajta === 'szelet' && Array.isArray(kapuV.szeletek) && kapuV.szeletek.includes(k.kulcs);
        if (!megengedett) {
          // ⭐ (2026-12-10): ha a társ egy már elfogyott (más által felhasznált) meghívómmal jött, megmondjuk neki — a régi program a
          // mezőt átlépi (D124: az ismeretlen MEZŐ nem törés)
          kuld({ uzenet: 'KESZ', tiltva: 'zart', ...(kapuV.meghivoElfogyott ? { meghivo: 'elfogyott' } : {}) });
          return { k, kiszolgalva: null, tiltva: true };
        }
        tarsKorlatozva = true;
      }
      let maradekBajt = Infinity;
      if (keret) {
        const it = await keret.itelet(kerelemTarsa);
        if (it && !it.szabad) {
          kuld({ uzenet: 'KESZ', kesobb: it.kesobb });
          return { k, kiszolgalva: null, kesobb: it.kesobb };
        }
        if (Number.isFinite(it?.maradekBajt)) maradekBajt = it.maradekBajt;
      }
      const b0 = kapcsolat.bytesWritten ?? 0;
      const konyvel = async () => {
        if (keret) await keret.feljegyez({ ...kerelemTarsa, bajt: (kapcsolat.bytesWritten ?? 0) - b0, keres: 1 });
      };
      let kiszolgalva = null;
      // ⭐⭐ D92/1 (c): ha NEM tudjuk kiszolgálni, de a kérelem továbbadható (van még ugrás), és vállaljuk, ÁTVESSZÜK —
      // a válasz később, lépésenként jön vissza (`VALASZ`). A kérdező címét nem kapjuk meg, csak azt, akitől jött (D87).
      const atvesz = async () => {
        if (!k?.az || !(k.htl > 0) || !kiszolgalo?.atvesz) return false;
        if (!(await kiszolgalo.atvesz(k, { cim: kapcsolat.remoteAddress, port: kapcsolat.remotePort }))) return false;
        kuld({ uzenet: 'ATVESZEM', az: k.az });
        kiszolgalva = 'atvett';
        return true;
      };
      if (k?.fajta === 'szelet') {
        // ⭐ D85: UGYANAZ a halmaz, amit a csere egyeztet — a szelet saját eseményei + a hozzá bejelentettek. ⭐ D75/3 (a
        // bekapcsolás): ha a hívó adja (`kerelemKiszolgalo.szelet`), az ÁTMENETI tárból is (amit csak láttam, azt is
        // kiszolgálom — a törzs kivételével).
        const kertek = kiszolgalo?.szelet ? await kiszolgalo.szelet(vonalKulcsa(k.kulcs))
          : await egyeztetettEsemenyek(tar, koino, vonalKulcsa(k.kulcs));
        if (!kertek.length && await atvesz()) { /* átvettük */ } else {
          // Eseményenként külön üzenet — így egy nagy szelet sem ütközik a sorhossz-korlátba.
          const ad = kiseroAdo(tar);   // ⭐⭐ D128
          for (const esemeny of kertek) kuld({ uzenet: 'ESEMENY', esemeny: await ad(esemeny) });
          // ⭐ D95/2: a döntési események szerzőinek tagsági kísérői is (a kérő a szerzők azonosság-szeletét nem tartja) —
          // ⛔ a nem tagnak (zárt koino) nem: az harmadik felek láncát mutatná meg.
          const kiserok = kertek.length && !tarsKorlatozva && kiszolgalo?.kiserok ? (await kiszolgalo.kiserok(kertek)) ?? [] : [];
          const vanMar = new Set(kertek.map((e) => e.azonosito));
          let kiseroDb = 0;
          for (const esemeny of kiserok) {
            if (!esemeny || vanMar.has(esemeny.azonosito)) continue;
            kuld({ uzenet: 'ESEMENY', esemeny: await ad(esemeny) });
            kiseroDb++;
          }
          kuldott += kertek.length + kiseroDb;
          kiszolgalva = 'szelet';
        }
      } else if (k?.fajta === 'fejlecek' && kiszolgalo?.fejlecek) {
        const { valasz, mintak, tartja } = await kiszolgalo.fejlecek(k);
        // ⭐ A ház (D100): az üres lista csak akkor „nem tudom” (továbbadás), ha az entitást NEM tartom — aki tartja, annak
        // az üres lista a válasz (nincs hajtása). Különben a hajtástalan gondolat fejléc-kérése soha nem zárulna le.
        if (!valasz.lista.length && !tartja && await atvesz()) { /* átvettük */ } else {
          kuld({ uzenet: 'FEJLECEK', valasz });
          // ⭐ A gyökerek bemondása UTÁN a kérdező mondja meg, hol kér mintát (különben a tartó válogatna).
          const u = await sor.kovetkezo();
          if (u.uzenet === 'MINTAKEREK') kuld({ uzenet: 'MINTAK', ...(await mintak(u.kert, u.megvan)) });
          kiszolgalva = 'fejlecek';
        }
      } else if (k?.fajta === 'kereses' && kiszolgalo?.kereses) {
        // ⭐⭐ A kereső-réteg ⑤: A KÉRDÉS — a tartó egy hely indexelt bejegyzései közül a kérdésre illőket adja, a szerzők
        // tagsági kísérőivel (a kérdező maga ellenőrzi a tagságot — 3. szabály), a hely méretével és az osztódással.
        const v = await kiszolgalo.kereses(k);
        kuld({ uzenet: 'KERESESVALASZ', ...keresesValaszAlakja(v) });
        kiszolgalva = 'kereses';
      } else if (k?.fajta === 'felajanlas' && kiszolgalo?.felajanlas) {
        // ⭐⭐ D107 L4 (④c): A FELAJÁNLÁS — a tulajdonos a régióm tartójaként nekem adja a bejegyzéseit; a kiszolgáló a
        // kereső-tár kapuján veszi fel (a hely a régióimba esik, a csomag a kapun, a megújítás és a tagság ellenőrizve), és
        // megmondja, mi OSZTÓDOTT (K7). A vonal csak továbbadja. ⭐ D111 (K11): a felajánló ELLENŐRZÖTT tábla-kulcsát is
        // (a kézfogás átiratára tett aláírásából) — a kiszolgáló tartó-tippként jegyzi a gondolatai mellé.
        const v = await kiszolgalo.felajanlas(k, { tabla: kerelemTarsa.tabla });
        kuld({ uzenet: 'FELAJANLASVALASZ', ...felajanlasValaszAlakja(v) });
        kiszolgalva = 'felajanlas';
      } else if (k?.fajta === 'felkeres' && kiszolgalo?.felkeres) {
        // ⭐⭐ D130 (④c2): A FELKÉRÉS — egy kosár tartója (a ④c pótlása) megkér, hogy tartsam a kosarát. A kiszolgáló dönti el (a
        // kerete, a mélysége, és a hiányt maga is megnézi — később, a címjegyzék-körében); a vonal csak továbbadja, a felkérő
        // ELLENŐRZÖTT tábla-kulcsával és a címével (onnan kérheti el a kosarat, ha vállalja).
        const v = await kiszolgalo.felkeres(k, { tabla: kerelemTarsa.tabla,
          honnan: { cim: kapcsolat.remoteAddress ?? null, port: kapcsolat.remotePort ?? null } });
        kuld({ uzenet: 'FELKERESVALASZ', ...felkeresValaszAlakja(v) });
        kiszolgalva = 'felkeres';
      } else if (k?.fajta === 'torzs' && kiszolgalo?.torzs) {
        // ⛔ D84/1: a törzset csak a vállaló adja — a kiszolgáló üres listát mond, ha nem vállalja. ⚠️ És csak azt
        // sorolja fel, ami TÉNYLEG megvan nála: a fájl-hurok az első hiányzónál kilép (a kérő a következőre várna).
        // ⭐ D109 (KK6): ha a fájlok a keret maradékát túllépnék, a kiszolgáló a beférőket adja, a többire „később”.
        const t = await kiszolgalo.torzs(k, { maradekBajt });
        const lenyomatok = Array.isArray(t) ? t : (Array.isArray(t?.lenyomatok) ? t.lenyomatok : []);
        const torzsKesobb = !Array.isArray(t) && Number.isInteger(t?.kesobb) ? t.kesobb : null;
        if (!lenyomatok.length && !torzsKesobb && await atvesz()) {
          console.log('parbeszed - törzs átvéve továbbadásra', { az: k.az });
          kuld({ uzenet: 'KESZ' });
          await konyvel();
          return { k, kiszolgalva: 'atvett' };
        }
        kuld({ uzenet: 'TORZS', kulcs: k.kulcs, lenyomatok, ...(torzsKesobb ? { kesobb: torzsKesobb } : {}) });
        const kovetkezo = await sor.kovetkezo();
        if (kovetkezo.uzenet === 'FAJLKEREK' && lenyomatok.length && beallitas.fajlOlvas) {
          const szabad = new Set(lenyomatok);
          await fajlSzeletekKiszolgalasa(sor, kuld,
            async (l) => (szabad.has(l) ? beallitas.fajlOlvas(l) : null), kovetkezo);
        }
        kiszolgalva = 'torzs';
      }
      // ⚠️ Amit nem tudunk vagy nem akarunk kiszolgálni, arra is KESZ megy (a kérő ne várjon a tétlenségi óráig).
      if (kiszolgalva !== 'torzs') kuld({ uzenet: 'KESZ' });
      await konyvel();
      return { k, kiszolgalva };
    };

    const elso = await egyKerelem(elsoUzenet);
    if (elso.tiltva) {
      console.log('parbeszed - VÉGE (kérelem: zárt koino, nem tag)', { fajta: elso.k?.fajta ?? null });
      return { ...eredmeny(), kerelem: true, tarsKorlatozva: true, kerelemKiszolgalva: null, szeletKiszolgalva: null,
        kerelemTiltva: true };
    }
    // ⭐⭐ D102 (J3): A KÉRELEM-SOROZAT — ha a kérő jelezte (`sorozat`), ugyanazon a kapcsolaton további kérelmek jönnek
    // (legfeljebb `SOROZAT_KORLAT`), egyenként kiszolgálva; a `VEGE` (vagy bármi más) zárja. A 74. mérés pótlása: egy jól
    // ellátott tartónál a kapcsolatonkénti egy kérelem mindent sorba állít.
    const sorozat = [elso];
    if (elsoUzenet.sorozat === true) {
      while (sorozat.length < SOROZAT_KORLAT) {
        const u = await sor.kovetkezo();
        if (u.uzenet !== 'KERELEM') break;
        sorozat.push(await egyKerelem(u));
      }
    }
    const kiNyom = (x) => (x.kiszolgalva ? { fajta: x.kiszolgalva, kulcs: x.k.kulcs } : null);
    console.log('parbeszed - VÉGE (kérelem kiszolgálva)', { fajta: elso.k?.fajta ?? null, kulcs: elso.k?.kulcs ?? null,
      kiszolgalva: elso.kiszolgalva, sorozat: sorozat.length });
    return { ...eredmeny(), kerelem: true, kerelemKiszolgalva: kiNyom(elso),
      szeletKiszolgalva: elso.kiszolgalva === 'szelet' ? elso.k.kulcs : null,
      ...(sorozat.length > 1 ? { kerelmekKiszolgalva: sorozat.map(kiNyom) } : {}),
      ...(sorozat.some((x) => x.kesobb) ? { kerelemKesobb: Math.max(...sorozat.map((x) => x.kesobb ?? 0)) } : {}) };
  }

  // ===== ⭐⭐ D92/1 (c): A VÁLASZ VISSZAÚTJA — egy továbbadott kérelem válasza, lépésenként (D87) =====
  //
  // Aki egy kérelmet átvett, a választ annak hozza vissza, akitől kapta — ő vagy maga a kérdező, vagy egy újabb
  // továbbító (nem tudni, melyik). A tartalmat a hívó dolgozza fel (`beallitas.valaszFogado`): a vonal nem tud a
  // koinoról, és a kapu (3. szabály) itt sem engedékenyebb.
  if (elsoUzenet.uzenet === 'VALASZ') {
    const v = valaszAlakja(elsoUzenet);
    let fogadva = false;
    if (v && beallitas.valaszFogado) {
      try { fogadva = await beallitas.valaszFogado(v, { cim: kapcsolat.remoteAddress, port: kapcsolat.remotePort }); }
      catch (hiba) { console.warn('parbeszed - a válasz feldolgozása nem sikerült', { ok: hiba.message }); }
    }
    kuld({ uzenet: 'KESZ' });
    console.log('parbeszed - VÉGE (válasz fogadva)', { az: v?.az ?? null, fogadva });
    return { ...eredmeny(), valaszFogadva: v ? { az: v.az, fajta: v.fajta, kulcs: v.kulcs, fogadva: !!fogadva } : null };
  }

  // ⛔ TISZTA TÖRÉS (D72): a régi program `LENYOMAT`-tal nyit.
  if (elsoUzenet.uzenet === 'LENYOMAT') {
    const hiba = new Error('A társ a RÉGI csere-protokollt beszéli (LENYOMAT) — a programját '
      + 'frissíteni kell; a szeletenkénti cserét (2026-09-27) nem érti.');
    hiba.kod = 'REGI-PROTOKOLL';
    throw hiba;
  }
  if (elsoUzenet.uzenet !== 'NYITAS') {
    throw new Error('Várt üzenet: NYITAS, érkezett: ' + elsoUzenet.uzenet);
  }
  const oveNyitas = elsoUzenet;
  if (oveNyitas.latlak?.cim) kivulrolIgyLatszom = oveNyitas.latlak;
  // ⭐⭐ D119 (③): a társ erdeje (a nyitott koinoja és a `cs` lista) — a MÁSIK koinos nyitásnál is: a hívó ebből tudja, mely
  // koinoink közösek (az erdőbeli kör sorban cseréli őket).
  tarsErdo = erdoNyitasbol(oveNyitas);

  // ----- MÁSIK KOINO? Akkor nincs miről beszélni -----
  //
  // ⚠️ MÉRVE, 2026-08-29: e nélkül két KÜLÖNBÖZŐ koino készüléke is „cserélt" — az eseményeik
  // átkerültek egymás mappájába. Mindkét fél ugyanitt ismeri fel, tehát egyszerre lépnek ki.
  if (oveNyitas.koino !== koino) {
    console.warn('parbeszed - a másik fél MÁSIK koinoé', { sajat: koino, ove: oveNyitas.koino });
    masKoino = oveNyitas.koino ?? '(ismeretlen)';
    return eredmeny();
  }
  if (typeof oveNyitas.lenyomat !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(oveNyitas.lenyomat)) {
    throw new Error('A társ nyitása hibás (nincs érvényes nyitó lenyomat)');
  }

  // ----- ⭐⭐ D124 ④: A KÖZÖS SZÁMÍTÁS A KÖZÖS NYELVEN -----
  //
  // Ha a közös nyelven a szelet-párok számítása más volt (a régi nyelvek jegyzéke), a párokat újraszámoljuk. A nyitó
  // lenyomatunk a legújabb szerint ment el: a társ az eltérésnek veszi, és az egyeztetés a régi párokon helyesen halad (mint a
  // D97/1 közös halmazánál) — csak a „nincs újdonság” gyors útja marad el a vegyes párnál, az átmenet alatt.
  {
    const kozosParok = sor.szamitas('szeletParok', szeletParok);
    if (kozosParok !== szeletParokSzamitasa) {
      szeletParokSzamitasa = kozosParok;
      parok = await parokSzamitasa(reszvesz);
    }
  }

  // ----- ⭐⭐ D93/3: A TÁRS TÁBLA-KULCSA (a nyitásból) ÉS A ZÁRT KOINO KAPUJÁNAK ELSŐ ÍTÉLETE -----
  //
  // ⛔ D89/1: a társ tábla-kulcsa CSAK a kézfogásra tett érvényes aláírásával számít — aláírás vagy kézfogás nélkül
  // (régi program, közbeékelődő) nincs kötés belőle. A kapu ebből (a tábla-kulcshoz megjegyzett személyből) dönt
  // először; ha nem ismeri a társat, a CIMEK-ben kéri a bizonyítását.
  {
    const bemondott = oveNyitas.tabla && typeof oveNyitas.tabla === 'object' ? oveNyitas.tabla : null;
    kapottTablaKulcs = bemondott && typeof kezfogas?.ellenoriz === 'function'
      && kezfogas.ellenoriz(bemondott, oveNyitas.aa) ? bemondott : null;
  }
  let kapu = await kapuItelete({ tabla: kapottTablaKulcs });

  // ----- ⭐⭐ D109 (KK4, KK6): A KISZOLGÁLÁSI KERET A CSERÉBEN -----
  //
  // A csere is kiszolgálás: amit a társnak hiányzónak találok, azt küldöm. A KÖTÉSEM (a tábla-kulcsa a kötés-jegyzékemben —
  // a saját cserém) nem kerül a keret alá; egy idegen igen — különben egy új tábla-kulccsal érkező „mindent kérő” újra és
  // újra lehúzhatná egy „mindent” tartótól a koinot. Ha a keret nem enged, a CIMEK helyett `KESOBB` megy, és itt vége (a
  // társ a `varj`-ban tisztán kilép); ha enged, az átadás legfeljebb a maradék bájtig küld (a többit a következő csere —
  // a tartomány-egyeztetés onnan folytatja).
  let kuldesKeret = Infinity;
  let keretMiattKimaradt = 0;
  if (beallitas.kiszolgalasiKeret) {
    const it = await beallitas.kiszolgalasiKeret.itelet({
      szemely: null,
      tabla: typeof kapottTablaKulcs?.alairo === 'string' ? kapottTablaKulcs.alairo : null,
      cim: kapcsolat.remoteAddress ?? null,
      tag: !!(zartKapu && kapu.szabad && kapu.tag === true)
    });
    if (it && !it.szabad) {
      kuld({ uzenet: 'KESOBB', mp: it.kesobb });
      console.log('parbeszed - VÉGE (a kiszolgálási keret: később)', { mp: it.kesobb });
      return { ...eredmeny(), kesobbMondtam: it.kesobb };
    }
    if (Number.isFinite(it?.maradekBajt)) kuldesKeret = it.maradekBajt;
  }
  let keretbenKuldott = 0;
  /** Befér-e még ez az esemény a társnak szánt maradékba (a kötésnél és keret nélkül mindig). */
  const keretbeFer = (e) => {
    if (!Number.isFinite(kuldesKeret)) return true;
    const meret = Buffer.byteLength(JSON.stringify({ uzenet: 'ESEMENY', esemeny: e })) + 40;
    if (keretbenKuldott + meret > kuldesKeret) { keretMiattKimaradt++; return false; }
    keretbenKuldott += meret;
    return true;
  };

  // ----- ⭐ D95/4: A KÖZÖS GYÖKÉR-DARABOK KÖZÜL AZ ELTÉRŐK (mindkét fél ugyanazt számolja: a két nyitásból) -----
  const elteroDarabok = [];
  {
    // ⭐ D106: a mélység a koino saját határáig (`GYOKER_MAX_MELYSEG`) — a jel olvasása egy helyen (`cimjegyzek.js`).
    const g = gyokerJelOlvasasa(oveNyitas.gyd);
    if (sajatGyd && typeof kapottTablaKulcs?.alairo === 'string' && g) {
      const oveKulcsok = gyokerDarabKulcsai(kapottTablaKulcs.alairo, g.melyseg);
      const oveL = new Map(oveKulcsok.map((k, i) => [k, g.lenyomatok[i] ?? null]));
      // ⭐ A darabok egymásba ágyazottak (a mélyebb a sekélyebb része): ha a LEGSEKÉLYEBB közös darab egyezik, a
      // mélyebbek is; ha eltér, elég azt egyeztetni (a mélyebbek benne vannak). A kulcsok mélység szerint jönnek.
      const i = sajatDarabKulcsok.findIndex((k) => oveL.has(k));
      if (i >= 0 && oveL.get(sajatDarabKulcsok[i]) !== sajatGyd.l[i]) elteroDarabok.push(sajatDarabKulcsok[i]);
    }
  }
  // ⭐⭐ D107 L2: ugyanígy a kereső-régiók — a legsekélyebb közös régió, ha eltér (mindkét fél ugyanazt számolja).
  // ⭐⭐ D110: a társ bemondott mélységei (a gyökér-darab és a kereső-régió jelének első tagja) — csak hitelesített
  // tábla-kulccsal (a hívó a tábla-aláírója alatt jegyzi; egy névtelen bemondás nem tanít). A vonal csak továbbadja.
  if (typeof kapottTablaKulcs?.alairo === 'string') {
    const gm = gyokerJelOlvasasa(oveNyitas.gyd)?.melyseg;
    const km = gyokerJelOlvasasa(oveNyitas.kd)?.melyseg;
    if (Number.isInteger(gm) || Number.isInteger(km)) {
      tarsMelysegei = { g: Number.isInteger(gm) ? gm : null, k: Number.isInteger(km) ? km : null };
    }
  }
  const elteroRegiok = [];
  {
    const g = gyokerJelOlvasasa(oveNyitas.kd);
    if (sajatKd && typeof kapottTablaKulcs?.alairo === 'string' && g) {
      const oveL = new Map(keresoRegioKulcsai(kapottTablaKulcs.alairo, g.melyseg).map((k, i) => [k, g.lenyomatok[i] ?? null]));
      const i = sajatRegioKulcsok.findIndex((k) => oveL.has(k));
      if (i >= 0 && oveL.get(sajatRegioKulcsok[i]) !== sajatKd.l[i]) elteroRegiok.push(sajatRegioKulcsok[i]);
    }
  }
  // ⭐⭐ D130 (③c): a közös koinon-darab — a kettő közül a kisebbik, ha eltér (mindkét fél ugyanazt számolja).
  // ⭐⭐ D130 (④c1): a két fél MINDEN tartott kosara (a saját darab a tábla-aláírásból, a segítők a `knk`-ból) — bármely közös pár.
  const elteroKoinon = [];
  if (typeof kapottTablaKulcs?.alairo === 'string') {
    const g = gyokerJelOlvasasa(oveNyitas.knd);
    const sajatok = [
      ...(sajatKnd ? [{ alairo: tablaKulcsElore.alairo, melyseg: koinonMelyseg, lenyomatok: sajatKnd.l }] : []),
      ...sajatKnk.map((x) => ({ melyseg: x.melyseg, darab: x.darab, lenyomatok: x.lenyomatok }))];
    const ovek = [
      ...(g ? [{ alairo: kapottTablaKulcs.alairo, melyseg: g.melyseg, lenyomatok: g.lenyomatok }] : []),
      ...(Array.isArray(oveNyitas.knk) ? oveNyitas.knk.slice(0, KOINON_KOSAR_JEL_KORLAT).map(kosarJelOlvasasa).filter(Boolean) : [])];
    for (const k of kozosKoinonKosarak(sajatok, ovek)) if (k.a !== k.b) elteroKoinon.push(k.kulcs);
  }

  // ----- ⭐⭐ D97/1: A KÖZÖS HALMAZ ELŐKÉSZÍTÉSE — mindkét fél tudja, kell-e (a két nyitásból) -----
  //
  // A CÍMEK egy jelet visz (`kz` = állapot : amit a társ halmazából ismerek : a közös lenyomat eleje): `k` — a metszetet
  // ki tudom számolni, és a kapu enged; `s` — a társ mostani halmazát nem ismerem (csere kell); `x` — ebben a cserében
  // nincs közös halmaz (a zárt koino kapuja korlátoz). Aki nem küld jelet, annál a régi menet fut — a társnál is.
  const ovePv = ervenyesValtozat(oveNyitas.pv) ? oveNyitas.pv : null;
  const kozosMod = !!(sajatNaplo || ovePv) && !!beallitas.halmazTar && typeof tablaKulcsElore?.alairo === 'string'
    && typeof kapottTablaKulcs?.alairo === 'string';
  let tarsIsmert = null;
  if (kozosMod && ovePv) {
    try { tarsIsmert = await beallitas.halmazTar.tarsOlvas(kapottTablaKulcs.alairo); } catch { tarsIsmert = null; }
  }
  const enIsmerem = !ovePv || tarsIsmert?.v === ovePv;
  const kozosLenyomat = async (szuro) =>
    (await egyeztetesNyitasa(await parokSzamitasa((k) => reszvesz(k) && szuro(k))))[0][2];
  const kzSzoveg = async () => {
    if (!kozosMod) return null;
    const ism = ovePv ? (tarsIsmert?.v ?? '') : '';
    if (!kapu.szabad) return 'x:' + ism + ':';
    if (!enIsmerem) return 's:' + ism + ':';
    return 'k:' + ism + ':' + (await kozosLenyomat(kozosSzuro(sajatP, ovePv ? tarsIsmert.ujjak : null))).slice(0, 11);
  };
  const kzAlakja = (x) => {
    const t = typeof x === 'string' ? /^([ksx]):([A-Za-z0-9_-]{11})?:([A-Za-z0-9_-]{11})?$/.exec(x) : null;
    return t ? { allapot: t[1], ism: t[2] ?? null, kl: t[3] ?? null } : null;
  };
  let sajatKz = null, oveKz = null;

  let oKerte = false;               // ⭐ D93/3: a társ kérte-e a bizonyításunkat (a CIMEK-ben)
  // ⭐⭐ D95/1, D95/3: a két fokú vállalás és a csak küldő részvétel listái (a CIMEK-ben mennek, csak ismert tagnak)
  let sajatOsz = [], sajatKul = [], oveOsz = [], oveKul = [];
  const lista = (x, korlat) => (Array.isArray(x) ? x.filter((e) => e && typeof e === 'object' && ervenyesKulcs(e.k)).slice(0, korlat) : []);
  // ⭐ D95/3: a csak küldő felajánlás a nem tagnak (zárt koino) is megy — de csak a neki megengedett szeletekben (a saját
  // azonosság-szeletében: így jut el hozzá a meghívása); az összegző lista csak tagnak.
  const sajatListak = async () => {
    const szabadKulcs = (k) => kapu.szabad || (Array.isArray(kapu.szeletek) && kapu.szeletek.includes(k));
    sajatOsz = kapu.szabad
      ? lista(typeof beallitas.osszegzoSzeletek === 'function' ? await beallitas.osszegzoSzeletek() : [], OSZ_KORLAT) : [];
    sajatKul = lista(typeof beallitas.kuldoSzeletek === 'function' ? await beallitas.kuldoSzeletek(szabadKulcs) : [], KUL_KORLAT)
      .filter((x) => szabadKulcs(x.k));
  };

  // ----- A CÍMJEGYZÉK: „kiket ismerek" (D36–D38) — csak UDP-címek -----
  //
  // ⭐ Még egy „nincs újdonság" beszélgetés is terjessze a címeket, különben a hálózat nem tudna
  // magától bővülni. ⚠️ EZEK NEM ESEMÉNYEK: a cím múlandó körülmény, csak a vonalon utazik.
  // ⭐ D93/3: a címek két részletben is jöhetnek — ha a kapu a társat még nem ismerte, az idegen címeket és a DHT-gépeket
  // csak az ítélete UTÁN küldi (a bizonyítási kör végén, egy pótló CIMEK-ben); a két részlet összeadódik.
  let idegenUdpKuldheto = [], dhtKuldheto = [];
  const cimekBeolvasasa = (ove) => {
    kapottDhtGepek = [...new Set([...kapottDhtGepek, ...(Array.isArray(ove.dht)
      ? ove.dht.filter((g) => typeof g === 'string') : [])])].slice(0, IDEGEN_CIM_KORLAT);
    kapottUdpCimek = [...kapottUdpCimek, ...(Array.isArray(ove.udp) ? ove.udp : [])
      .filter((c) => c && typeof c.hoszt === 'string' && Number.isInteger(c.port)
        && c.port > 0 && c.port < 65536 && Number.isInteger(c.kor) && c.kor >= 0)]
      .slice(0, CIM_KORLAT);
  };
  {
    // ⚠️ LEHET FÜGGVÉNY IS: a figyelő (postaláda) hosszan fut, és a friss címek listája
    // ablakonként más.
    const udpForras = typeof beallitas.udpCimek === 'function'
      ? beallitas.udpCimek() : beallitas.udpCimek;
    const udpCimek = (Array.isArray(udpForras) ? udpForras : [])
      .filter((c) => c && typeof c.hoszt === 'string' && Number.isInteger(c.port));
    // ⭐ A SAJÁT CÍM MINDIG ELÖL ÉS MINDIG MEGY, a többiekből legfeljebb három.
    const sajatUdp = typeof beallitas.sajatUdpCim === 'function'
      ? beallitas.sajatUdpCim() : (beallitas.sajatUdpCim ?? null);
    const idegenUdp = udpCimek.filter((c) => !(sajatUdp
      && c.hoszt === sajatUdp.hoszt && c.port === sajatUdp.port));
    // ⭐ ÉS NÉHÁNY MEGISMERT DHT-GÉP (Csaba döntése, 2026-09-20). ⛔ D93/3: a zárt koino nem szabad társának
    // egyiket sem (csak a saját címünket) — a koino hálózata is a koino tartalma.
    const dhtForras = typeof beallitas.dhtGepek === 'function'
      ? beallitas.dhtGepek() : beallitas.dhtGepek;
    const dhtGepek = kapu.szabad && Array.isArray(dhtForras) ? dhtForras : [];
    if (kapu.kell) {
      idegenUdpKuldheto = idegenUdp.slice(0, IDEGEN_CIM_KORLAT);
      dhtKuldheto = Array.isArray(dhtForras) ? dhtForras : [];
    }

    // ⭐ D95/1: az összegezve tartott szeleteim (a legutóbb ellenőrzött gyökérrel és időponttal), és D95/3: a csak küldő
    // szeleteimben a saját eseményeim azonosítói — csak ismert tagnak (a nagy szeletek neve is a koino tartalma).
    // ⚠️ Ha a kapu még nem döntött (első találkozás), a bővebb lista a bizonyítás utáni pótlásban megy.
    await sajatListak();
    sajatKz = await kzSzoveg();
    kuld({
      uzenet: 'CIMEK',
      ...(sajatKz ? { kz: sajatKz } : {}),
      ...(dhtGepek.length ? { dht: dhtGepek } : {}),
      ...(sajatOsz.length ? { osz: sajatOsz } : {}),
      ...(sajatKul.length ? { kul: sajatKul } : {}),
      // ⭐ D93/3: kérjük a társ bizonyítását (a személyes aláírás és a tagsági csomag a következő körben jön).
      ...(kapu.kell ? { kell: 1 } : {}),
      // ⭐⭐ D128 (③d): a koino-listám — ha a társ már ismert saját készülékem
      ...(await koinoListaMezo()),
      udp: [
        ...(sajatUdp ? [{ hoszt: sajatUdp.hoszt, port: sajatUdp.port, kor: 0 }] : []),
        ...(kapu.szabad ? idegenUdp.slice(0, IDEGEN_CIM_KORLAT) : [])
      ]
    });
    const ove = await varj('CIMEK');
    oKerte = ove.kell === 1;
    // ⚠️ Az alakját itt nem ellenőrizzük, csak továbbadjuk (1. szabály); a hívó ellenőriz.
    cimekBeolvasasa(ove);
    oveKoinoLista = ove;   // ⭐⭐ D128 (③d): a bizonyítás UTÁN dolgozzuk fel (lent)
    oveOsz = lista(ove.osz, OSZ_KORLAT);
    oveKul = lista(ove.kul, KUL_KORLAT);
    oveKz = kzAlakja(ove.kz);
  }

  // ----- ⭐⭐ D93/3: A BIZONYÍTÁS — ha bármelyik fél kérte, egy kör -----
  //
  // Mindkét fél tudja, lesz-e (a két CIMEK-ből). Aki kérte, megkapja a társ személyes aláírását (a kézfogás átiratára,
  // a koinoval együtt) és horgonyát, és ha van, a tagsági csomagját — ebből a kapu végleg dönt. ⭐ A kapu a tábla-kulcs
  // és a személy kötését megjegyzi, így a következő cserén már nem kér (a hétköznapi csere nem drágul).
  if (kapu.kell || oKerte) {
    kuld({ uzenet: 'TAGSAG', ...(oKerte ? await sajatBizonyitek() : {}) });
    const be = await varj('TAGSAG');
    if (kapu.kell) {
      const ki = bizonyitottSzemely(be.ki);
      const csomag = be.csomag && typeof be.csomag === 'object' ? be.csomag : null;
      // ⭐ D122: a meghívó bizonyítéka (csak az alakja — a hívó ellenőrzi; a vonal semmit nem tud a meghívókról)
      const meghivo = meghivoBizonyitekAlakja(be.meghivo);
      kapu = await kapuItelete({ tabla: kapottTablaKulcs, ki, csomag, ...(meghivo ? { meghivo } : {}) });
      if (ki) tarsAzonossaga = ki;
      // ⭐ A címek pótlása: ha az ítélet beengedte, most megy a többi címünk (ha nem, üres — a társ vár rá); és D95/1,
      // D95/3: az összegző és a küldő szeleteim is (az első CIMEK-ben a kapu még nem döntött).
      // ⚠️ Csak akkor számoljuk újra, ha a kapu most engedett be (a lista így csak bővülhet — a két fél ugyanazt látja).
      if (kapu.szabad) await sajatListak();
      if (kozosMod) sajatKz = await kzSzoveg();
      kuld({ uzenet: 'CIMEK', udp: kapu.szabad ? idegenUdpKuldheto : [],
        ...(kapu.meghivoElfogyott ? { meghivo: 'elfogyott' } : {}),   // ⭐ (2026-12-10): a meghívóm már elfogyott — a belépő tudja meg
        ...(sajatKz ? { kz: sajatKz } : {}),
        ...(kapu.szabad && dhtKuldheto.length ? { dht: dhtKuldheto } : {}),
        ...(sajatOsz.length ? { osz: sajatOsz } : {}),
        ...(sajatKul.length ? { kul: sajatKul } : {}),
        // ⭐⭐ D128 (③d): első találkozáskor a bizonyítás UTÁN derül ki, hogy a társ a saját készülékem — a lista a pótlásban megy
        ...(await koinoListaMezo()) });
    }
    if (oKerte) {
      const potlas = await varj('CIMEK');
      if (potlas.meghivo === 'elfogyott') await meghivoElfogyottJelzes(beallitas.meghivoElfogyott);
      cimekBeolvasasa(potlas);
      if (Array.isArray(potlas.kl)) oveKoinoLista = potlas;   // ⭐⭐ D128 (③d)
      if (Array.isArray(potlas.osz)) oveOsz = lista(potlas.osz, OSZ_KORLAT);
      if (Array.isArray(potlas.kul)) oveKul = lista(potlas.kul, KUL_KORLAT);
      if (potlas.kz !== undefined) oveKz = kzAlakja(potlas.kz);
    }
  }

  // ⭐⭐ D128 (③d): a társ koino-listája — a bizonyítás UTÁN: első találkozáskor épp a bizonyítás köti meg, hogy a társ a saját
  // készülékem (az első CIMEK-ben jött listája így is elfogadható). A hívó csak a saját készülékemtől fogadja el.
  await koinoListaFogadasa(oveKoinoLista);

  // ----- ⛔⛔ D93/3: A KORLÁTOZÁS — a nem szabad társsal csak a megengedett szeleteket egyeztetjük -----
  //
  // ⚠️ A nyitó lenyomat (a teljes halmazé) már elment — a két fél ebből dönti el, ki nyit, ezért az marad; az egyeztetés
  // viszont a megengedett szeletek párjain fut (a társ a mi lenyomatunkat csak „eltér”-jelnek látja).
  const korlat = kapu.szabad ? null : new Set((Array.isArray(kapu.szeletek) ? kapu.szeletek : []).filter(ervenyesKulcs));
  if (korlat) {
    tarsKorlatozva = true;
    // ⭐ A megengedett szeleteket a saját vállalásomtól függetlenül egyeztetjük: a nem tag azonosság-szeletét (ahová a
    // meghívása kerül) a tag a szigorú (b) alatt nem vállalja — de a belépéshez épp ez kell.
    parok = await parokSzamitasa((k) => korlat.has(k));
  }
  const korlatonBelul = (k) => !korlat || korlat.has(k) || k === KOINO_LETREJOTTE_KULCS;

  // ----- ⭐⭐ D97/1: A KÖZÖS HALMAZ — a döntés, és ha kell, a halmazok cseréje -----
  //
  // Ha mindkét fél `k`-t mondott, a két közös lenyomat-elejét vetjük össze. Ha valamelyik `s`, a halmazok cseréje jön
  // (HALMAZ: amit a társ nem ismer a halmazomból — a változás, vagy a teljes lista; a fogadó a változatot ellenőrzi), aztán
  // a közös lenyomatok (KOZOS). Ha bárhol hiba van (vagy `x`), a régi menet fut — a két fél ugyanígy dönt.
  let kozos = null;                 // { sajatL, oveL, szuro } — ha a közös halmazon egyeztetünk
  const sajatKzA = kzAlakja(sajatKz);
  if (kozosMod && sajatKzA && sajatKzA.allapot !== 'x' && oveKz && oveKz.allapot !== 'x') {
    if (sajatKzA.allapot === 'k' && oveKz.allapot === 'k' && oveKz.kl) {
      kozos = { sajatL: sajatKzA.kl, oveL: oveKz.kl, szuro: kozosSzuro(sajatP, ovePv ? tarsIsmert.ujjak : null) };
    } else {
      const kuldeni = sajatNaplo && oveKz.ism !== sajatNaplo.v ? halmazUzenet(sajatNaplo, oveKz.ism) : {};
      kuld({ uzenet: 'HALMAZ', ...kuldeni });
      const be = await varj('HALMAZ');
      let ismert = tarsIsmert;
      let rendben = true;
      if (ovePv && !enIsmerem) {
        ismert = halmazAlkalmazasa(tarsIsmert, be);
        rendben = !!ismert && ismert.v === ovePv;
        try { await beallitas.halmazTar.tarsIr(kapottTablaKulcs.alairo, rendben ? ismert : null); }
        catch { /* nem végzetes — a következő cserén újra */ }
      }
      const szuro = rendben ? kozosSzuro(sajatP, ovePv ? ismert.ujjak : null) : null;
      const sajatL = szuro ? (await kozosLenyomat(szuro)).slice(0, 11) : null;
      kuld({ uzenet: 'KOZOS', l: sajatL });
      const bk = await varj('KOZOS');
      const oveL = typeof bk.l === 'string' && /^[A-Za-z0-9_-]{11}$/.test(bk.l) ? bk.l : null;
      if (sajatL && oveL) kozos = { sajatL, oveL, szuro };
    }
  }
  if (kozos) parok = await parokSzamitasa((k) => reszvesz(k) && kozos.szuro(k));
  const nyitoSajat = kozos ? kozos.sajatL : sajatLenyomat;
  const nyitoOve = kozos ? kozos.oveL : oveNyitas.lenyomat;

  // ----- ⭐⭐ D95/2: A TAGSÁGI KÍSÉRŐK KÖRE (a szelet-csere végén — lent hívjuk) -----
  //
  // A döntésben csak az ellenőrzött tag számít (D93/1), a szerzők azonosság-szeletét viszont a szigorú (b) alatt nem
  // tartom: akinek a tagságát nem tudom, annak a csomagját a társtól kérem (TAGSAGKEREK — mindkét fél egyszerre), és a
  // társ a kért szerzők csomagját (vagy ha nincs, a tagsági láncát) küldi (TAGSAGCSOMAGOK); ha egyik fél sem kérdez, a
  // második üzenet elmarad. A kapott események UGYANAZON a kapun mennek be (a hívó `tagsagFogadas`-a). ⭐ A vonal semmit
  // nem tud a tagságról (`tagsagKisero.js`). ⛔ A nem szabad társnak (zárt koino) nem adunk semmit.
  const tagsagKor = async (ujak) => {
    const hivas = async (nev, ...ervek) => {
      if (typeof beallitas[nev] !== 'function') return null;
      try { return await beallitas[nev](...ervek); }
      catch (hiba) { console.warn('parbeszed - ' + nev + ' nem sikerült', { ok: hiba.message }); return null; }
    };
    const szerzoLista = (x) => (Array.isArray(x) ? [...new Set(x.filter(ervenyesKulcs))].slice(0, TAGSAG_SZERZO_KORLAT) : []);
    const sajatKert = szerzoLista(await hivas('tagsagKerdesek', ujak));
    kuld({ uzenet: 'TAGSAGKEREK', szerzok: sajatKert });
    const oveKert = szerzoLista((await varj('TAGSAGKEREK')).szerzok);
    if (!sajatKert.length && !oveKert.length) return;
    const valasz = !korlat && oveKert.length ? (await hivas('tagsagValasz', oveKert)) ?? [] : [];
    const adT = kiseroAdo(tar);   // ⭐⭐ D128
    const kiserok = [];
    for (const e of (Array.isArray(valasz) ? valasz : []).slice(0, TAGSAG_ESEMENY_KORLAT)) kiserok.push(await adT(e));
    kuld({ uzenet: 'TAGSAGCSOMAGOK', esemenyek: kiserok });
    const be = await varj('TAGSAGCSOMAGOK');
    if (!sajatKert.length) return;
    const kapott = (Array.isArray(be.esemenyek) ? be.esemenyek : []).filter((e) => e && typeof e === 'object')
      .slice(0, TAGSAG_ESEMENY_KORLAT);
    const r = await hivas('tagsagFogadas', kapott, sajatKert);
    if (r) {
      uj += r.uj ?? 0;
      ujAzonositok = [...ujAzonositok, ...(Array.isArray(r.ujAzonositok) ? r.ujAzonositok : [])];
      tagsagEredmeny = { kert: sajatKert.length, megtudott: r.megtudott ?? 0, fuggo: r.fuggo ?? null };
    }
  };

  // ----- ⭐⭐ D98/2–3: A LÁNC-KÖR (a szelet-csere végén — lent hívjuk) -----
  //
  // Mindkét fél bemondja a SAJÁT szerzői kulcsát (`en` — a társ ebből tudja, a következő cserén kit kérdezzen a saját
  // láncáról), és a kérdéseit (LANCKEREK): a jelölt szerzők (a társ ismert kulcsa és a most kapott események szerzői)
  // láncáról. Aki a láncot tartja, felel (LANCVALASZ); a válasz önmagát igazolja (a szerző aláírt gyökereihez — a
  // `lancEllenorzes.js` dönt), a vonal semmit nem tud a láncról. Ha egyik fél sem kérdez, a második üzenet elmarad (a
  // „nincs újdonság” csere — ami a nyitásnál véget ér — nem drágul).
  // ⛔ A nem szabad társnak (zárt koino) nem felelünk.
  const lancKor = async (ujak) => {
    const hivas = async (nev, ...ervek) => {
      if (typeof beallitas[nev] !== 'function') return null;
      try { return await beallitas[nev](...ervek); }
      catch (hiba) { console.warn('parbeszed - ' + nev + ' nem sikerült', { ok: hiba.message }); return null; }
    };
    const tarsAlairo = typeof kapottTablaKulcs?.alairo === 'string' ? kapottTablaKulcs.alairo : null;
    const sajatKerdesek = (await hivas('lancKerdesek', ujak, tarsAlairo)) ?? [];
    const kerdesek = Array.isArray(sajatKerdesek) ? sajatKerdesek.slice(0, LANC_KOR_SZERZOK) : [];
    const en = typeof beallitas.sajatSzerzo === 'string' && ervenyesKulcs(beallitas.sajatSzerzo) ? beallitas.sajatSzerzo : null;
    kuld({ uzenet: 'LANCKEREK', ...(en ? { en } : {}), kerdesek });
    const be = await varj('LANCKEREK');
    const oveKerdesek = Array.isArray(be.kerdesek) ? be.kerdesek.slice(0, LANC_KOR_SZERZOK) : [];
    const oveEn = typeof be.en === 'string' && ervenyesKulcs(be.en) ? be.en : null;
    if (tarsAlairo && oveEn) await hivas('lancTars', tarsAlairo, oveEn);
    if (!kerdesek.length && !oveKerdesek.length) return;
    const valaszok = !korlat && oveKerdesek.length ? (await hivas('lancValasz', oveKerdesek)) ?? [] : [];
    kuld({ uzenet: 'LANCVALASZ', valaszok: Array.isArray(valaszok) ? valaszok.slice(0, LANC_KOR_SZERZOK) : [] });
    const bv = await varj('LANCVALASZ');
    if (kerdesek.length) {
      lancEredmeny = await hivas('lancFogadas', kerdesek,
        Array.isArray(bv.valaszok) ? bv.valaszok.slice(0, LANC_KOR_SZERZOK) : []);
    }
  };

  // ----- ⭐⭐ D95/1, D95/3: A NAGY SZELET ÉS A SAJÁT ESEMÉNYEK — két kör, ha bármelyik fél mondott listát -----
  //
  // Mindkét fél tudja, lesz-e (a két CIMEK-ből). 1. kör (OSSZEGZESEK): a társ összegző szeleteire a válaszom (ha a szeletet
  // teljesen tartom: az új gyökér és az azóta lezárt döntések összegzései), és a társ felajánlott saját eseményeiből amit
  // kérek. 2. kör (OSSZEGZESMINTAKEREK): a kapott gyökerekre és összegzésekre a minta-helyeim (ÉN sorsolom, a gyökér UTÁN),
  // és a kért saját eseményeim; aztán a minták (OSSZEGZESMINTAK). ⭐ A vonal semmit nem tud a koinoról: a tartalom a
  // hívóé (`osszegzoTartas.js`). ⛔ A nem szabad társnak (zárt koino) nem adunk semmit.
  if (sajatOsz.length || sajatKul.length || oveOsz.length || oveKul.length) {
    const hivas = async (nev, ...ervek) => {
      if (typeof beallitas[nev] !== 'function') return null;
      try { return await beallitas[nev](...ervek); }
      catch (hiba) { console.warn('parbeszed - ' + nev + ' nem sikerült', { ok: hiba.message }); return null; }
    };
    const valaszok = !korlat && oveOsz.length ? (await hivas('osszegzesValasz', oveOsz)) ?? [] : [];
    // ⭐ D95/3: a fogadó a hiányzókat kéri, és megmondja, mi van már meg (a küldő így tudja, hogy kézbesült).
    const fogadas = oveKul.length ? (await hivas('kuldoKerem', oveKul)) ?? {} : {};
    const kerem = Array.isArray(fogadas) ? fogadas : (Array.isArray(fogadas.kerem) ? fogadas.kerem : []);
    const megvan = Array.isArray(fogadas.megvan) ? fogadas.megvan : [];
    kuld({ uzenet: 'OSSZEGZESEK', valaszok, kerem, ...(megvan.length ? { megvan } : {}) });
    const be = await varj('OSSZEGZESEK');
    const kapottValaszok = Array.isArray(be.valaszok) ? be.valaszok.slice(0, OSZ_KORLAT) : [];
    const kerdesek = sajatOsz.length && kapottValaszok.length ? await hivas('osszegzesMintaKerdesek', kapottValaszok) : null;
    const felajanlott = new Set(sajatKul.flatMap((x) => (Array.isArray(x.sajat) ? x.sajat : [])));
    const kertSajat = (Array.isArray(be.kerem) ? be.kerem : []).filter((az) => felajanlott.has(az)).slice(0, KUL_ESEMENY_KORLAT);
    const sajatEsemenyek = [];
    const adS = kiseroAdo(tar);   // ⭐⭐ D128
    for (const az of kertSajat) { const e = await tar.esemeny(az); if (e) sajatEsemenyek.push(await adS(e)); }
    kuld({ uzenet: 'OSSZEGZESMINTAKEREK', kerdesek, esemenyek: sajatEsemenyek });
    // ⭐ D95/3: KÉZBESÍTVE — amit elküldtem (a társ kérte), és amiről azt mondta, már megvan (csak a felajánlottakból).
    kezbesitve = [...new Set([...sajatEsemenyek.map((e) => e.azonosito),
      ...(Array.isArray(be.megvan) ? be.megvan : []).filter((az) => felajanlott.has(az))])];
    const keres = await varj('OSSZEGZESMINTAKEREK');
    // A társ saját eseményei, amiket KÉRTEM — ugyanazon a kapun (3. szabály).
    const kertem = new Set(kerem);
    const pusholt = (Array.isArray(keres.esemenyek) ? keres.esemenyek : []).filter((e) => e && kertem.has(e.azonosito));
    if (pusholt.length) {
      const b = await beolvasztas(tar, pusholt, koino);
      uj += b.uj;
      ujAzonositok = [...ujAzonositok, ...b.ujAzonositok];
    }
    kuldott += sajatEsemenyek.length;
    const mintak = !korlat && keres.kerdesek ? await hivas('osszegzesMintak', keres.kerdesek) : null;
    kuld({ uzenet: 'OSSZEGZESMINTAK', mintak });
    const bm = await varj('OSSZEGZESMINTAK');
    if (kerdesek) osszegzesEredmeny = await hivas('osszegzesFogadas', kapottValaszok, kerdesek, bm.mintak);
  }

  // ----- ⭐⭐ A FÁJL-KÉRELEM MEGVÁLASZOLÁSA (5.7) -----
  //
  // ⛔ CSAK AMIT KÉRDEZTEK: a teljes fájl-listám elárulná, **mit néztem meg** (D6).
  // ⛔⛔ SZIMMETRIKUS: egy protokoll-lépés feltétele csak olyan dolog lehet, amit MINDKÉT fél
  // ugyanúgy lát — itt a két képesség-jelzés együtt (mérve, 2026-09-13).
  if (oveNyitas.fajlCsere && !!beallitas.fajlValasz) {
    try {
      // ⛔ D93/3: a zárt koino nem szabad társának fájlt nem adunk (a kérdés ettől még elhangzik — szimmetria).
      const van = korlat ? [] : await beallitas.fajlValasz(oveNyitas.fajlKerek ?? []);
      kuld({ uzenet: 'FAJLOK', van });
    } catch (hiba) {
      // ⚠️ A fájl-réteg hibája NE döntse el az esemény-cserét: a két réteg külön él (D3).
      console.warn('parbeszed - a fájl-válasz nem sikerült', { hiba: hiba.message });
      kuld({ uzenet: 'FAJLOK', van: [] });
    }
    const ove = await varj('FAJLOK');
    // ⛔⛔ CSAK ARRÓL, AMIT KÉRDEZTÜNK (2026-09-27, átnézés): a metszet a saját kérelmünkkel —
    // ami korlátos (`KERELEM_KORLAT`) — a választ is korlátossá teszi (9. szabály).
    const kerdeztuk = new Set(Array.isArray(sajatKerelem) ? sajatKerelem : []);
    fajlokNala = Array.isArray(ove.van)
      ? [...new Set(ove.van)].filter((lenyomat) => kerdeztuk.has(lenyomat))
      : [];
  }

  // ----- ⭐⭐ D98/1 (F): A TÁRSANKÉNTI EMLÉKEZET — a feljegyzés a csere végén (`tarsEmlekezet.js`) -----
  //
  // A társ tábla-aláírója alatt a tárom mostani állása és a maradék (a csere végén is eltérő szeletek). ⛔ A zárt koino
  // korlátozott útján nem (ott nem a teljes közös halmazon egyeztettünk).
  const emlekezetTar = beallitas.emlekezetTar && typeof beallitas.emlekezetTar.olvas === 'function'
    && typeof kapottTablaKulcs?.alairo === 'string' && !korlat ? beallitas.emlekezetTar : null;
  const emlekezetIrasa = async (maradek) => {
    if (!emlekezetTar) return;
    try { await emlekezetTar.ir(kapottTablaKulcs.alairo, emlekezetFeljegyzes(tar, maradek)); }
    catch (hiba) { console.warn('parbeszed - a társankénti emlékezet nem írható', { ok: hiba.message }); }
  };

  if (nyitoOve === nyitoSajat && !elteroDarabok.length && !elteroRegiok.length && !elteroKoinon.length) {
    // ⭐ Ugyanazt tudjuk minden közös szeletről — a hétköznapi eset, egyetlen nyitás-csere.
    // ⭐ D95/2: ha bármelyik félnek függő tagság-kérdése van (a nyitás jele), a tagsági kör ekkor is lemegy.
    if (sajatTk || oveNyitas.tk === 1) await tagsagKor([]);
    await emlekezetIrasa([]);
    console.log('parbeszed - VÉGE (egyező nyitó lenyomat, nincs mit egyeztetni)');
    return eredmeny();
  }

  // ⭐ KI NYIT? A nagyobb lenyomatú; a kisebb felel (mindkettő ugyanazt látja). ⭐ D95/4: ha a nyitó lenyomatok egyeznek
  // (csak egy gyökér-darab tér el), a nagyobb tábla-aláírójú.
  const enNyitok = nyitoOve !== nyitoSajat ? nyitoSajat > nyitoOve
    : tablaKulcsElore.alairo > kapottTablaKulcs.alairo;

  // ===== ⭐⭐ 1/F. D98/1: A VÁLTOZOTT SZELETEK — az első szint helyett, ha mindkét fél emlékszik a legutóbbi cseréjükre =====
  //
  // Mindkét fél elküldi, mi változott NÁLA a legutóbbi közös cserénk óta (VALTOZOTT — null, ha nincs feljegyzése: akkor a
  // mai menet). A két lista uniója (U) mindkét félnél ugyanaz; a VALTOZOTTPAROK a U-n KÍVÜLI párok lenyomatát és a U párjait
  // viszi. ⭐ Ha a két kívüli lenyomat egyezik, U-n kívül minden egyezik (ellenőrizve, nem elhitt), és a U a két fél párjaiból
  // osztályozható — mindkét fél ugyanazt kapja, ezért az ELTERO is elmarad. Ha nem egyezik, a rendes első szint fut (a
  // két fél ugyanazt a két lenyomatot látja, tehát ugyanúgy dönt). 70. mérés: változásonként ~1–2 KB helyett ~0,1 KB.
  let fLelet = null;
  if (nyitoOve !== nyitoSajat) {
    let sajatV = null;
    if (emlekezetTar) {
      try {
        sajatV = valtozottKulcsok(tar, await emlekezetTar.olvas(kapottTablaKulcs.alairo), {
          letrejotte: letrejotteAzonositok,   // ⭐ D118 (②a): a létrejöttek lánca
          szuro: (k) => reszvesz(k) && (kozos ? kozos.szuro(k) : true)
        });
      } catch (hiba) {
        console.warn('parbeszed - a társankénti emlékezet nem olvasható', { ok: hiba.message });
        sajatV = null;
      }
    }
    kuld({ uzenet: 'VALTOZOTT', k: sajatV });
    egyeztetoUzenetek++;
    const oveV = valtozottAlakja((await varj('VALTOZOTT')).k);
    if (sajatV && oveV) {
      const U = valtozottUnio(sajatV, oveV);
      if (U.length <= VALTOZOTT_KORLAT) {
        const sajatL = uParjai(parok, U);
        const kv = await kivulLenyomat(parok, new Set(U));
        kuld({ uzenet: 'VALTOZOTTPAROK', kv, l: sajatL });
        egyeztetoUzenetek++;
        const be = parokAlakja(await varj('VALTOZOTTPAROK'), U.length);
        if (be.kv === kv) fLelet = uOsztalyozasa(U, sajatL, be.l);
      }
    }
  }

  // ===== 1. AZ ELSŐ SZINT — melyik szelet tér el? (ha a nyitó lenyomatok egyeznek, nincs mit keresni) =====
  const parLelet = { kellNekem: [], kellNeki: [] };
  if (nyitoOve !== nyitoSajat && !fLelet) {
    // A felelő a nyitó lenyomatával kezd (azt a nyitásban már megkapta).
    let bejovo = [[null, 'L', oveNyitas.lenyomat]];
    let enJovok = !enNyitok;
    // ⚠️ D97/1: a közös halmazon (és a korlátozott társnál) a nyitásbeli lenyomat a TELJES részvételé, nem a közös
    // párosoké — az egyeztetés ezt csak „eltér” jelnek veszi, és a részekre bontással onnan helyesen halad (próba mérte:
    // egy külön, közös nyitó üzenet semmit nem adott hozzá).
    for (let lepes = 0; ; lepes++) {
      if (lepes > LEPES_KORLAT) throw new Error('Az első szint nem ért véget ' + LEPES_KORLAT + ' lépésben');
      if (enJovok) {
        const { valasz, kellNekem, kellNeki } = await egyeztetesLepese(parok, bejovo);
        parLelet.kellNekem.push(...kellNekem);
        parLelet.kellNeki.push(...kellNeki);
        kuld({ uzenet: 'SZELETEK', lepes: valasz });
        egyeztetoUzenetek++;
        if (valasz === null) break;
      } else {
        const u = await varj('SZELETEK');
        if (u.lepes === null) break;
        bejovo = u.lepes;
      }
      enJovok = !enJovok;
    }
  }

  // ===== 2. AZ ELTÉRŐ SZELETEK — amit én tudok meg, azt a másik is megtudja =====
  // ⭐ D98/1: a változott szeletek útján mindkét fél ugyanazt a leletet számolta — nincs mit elküldeni (a társé a tükörkép).
  const sajatLelet = fLelet ?? elteresekSzeletei(parLelet.kellNekem, parLelet.kellNeki);
  if (!fLelet) kuld({ uzenet: 'ELTERO', ...sajatLelet });
  const oveLelet = fLelet ? { mindketten: fLelet.mindketten, nalam: fLelet.nalad, nalad: fLelet.nalam } : await varj('ELTERO');
  const kulcsLista = (lista) => {
    if (!Array.isArray(lista) || lista.length > KULCS_KORLAT || !lista.every(ervenyesKulcs)) {
      throw new Error('Hibás ELTERO üzenet (a szelet-kulcsok listája)');
    }
    return lista;
  };
  // ⭐ Az ő „nálam"-ja nálam „nálad", és fordítva.
  // ⛔ D93/3: a társ által bemondott szelet-kulcsokat is a megengedettekre szűkítjük — különben egy nem tag az ELTERO
  // `nalad` listájában akármelyik szeletet „kérhetné”.
  const mindketten = new Set([...sajatLelet.mindketten, ...kulcsLista(oveLelet.mindketten)].filter(korlatonBelul));
  // ⭐ D95/4: a közös, eltérő gyökér-darabok — mindkét fél ugyanazokat adja hozzá (a korlátozott társnál a részvételi
  // lépés kimondja, hogy kimaradnak, így a két fél nem csúszik el).
  for (const k of elteroDarabok) mindketten.add(k);
  // ⭐ D107 L2: a közös, eltérő kereső-régió is (a korlátozott társnál — zárt koino, nem tag — a részvétel kimondja, hogy
  // kimarad: a kereső-index tartalma sem jár a nem tagnak).
  for (const k of elteroRegiok) mindketten.add(k);
  // ⭐⭐ D130 (③c): a közös, eltérő koinon-darab is (a korlátozott társnál a részvétel kimondja, hogy kimarad).
  for (const k of elteroKoinon) mindketten.add(k);
  const csakNalam = new Set([...sajatLelet.nalam, ...kulcsLista(oveLelet.nalad)].filter(korlatonBelul));
  const csakNala = new Set([...sajatLelet.nalad, ...kulcsLista(oveLelet.nalam)].filter(korlatonBelul));

  // ===== 3. A RÉSZVÉTEL — ki melyik eltérő szeletből marad ki =====
  const mind = new Set([...mindketten, ...csakNalam, ...csakNala]);
  // ⭐ Korlátozásnál (zárt koino) a megengedett szeletekben a saját vállalásomtól függetlenül részt veszek (mint a
  // párok számolásánál), máshol a részvételem dönt.
  const kimaradok = [...mind].filter((k) => (korlat ? !korlatonBelul(k) : !reszvesz(k))).sort();
  // ⭐⭐ D91: A RAJ — az eltérő szeletek közül melyiket VÁLLALOM (a megnézettet soha — D75/3), és néhány ismert
  // tartójuk (név nélkül). Csak itt utazik (ha van eltérő szelet), tehát a „nincs újdonság" csere nem drágul.
  // ⚠️ A hívó dönti el, mit mond (`beallitas.raj` — ez a fájl nem ismeri a vállalást).
  const sajatRaj = typeof beallitas.raj === 'function' ? (beallitas.raj([...mind].sort()) ?? {}) : {};
  const sajatVallal = Array.isArray(sajatRaj.vallal) ? sajatRaj.vallal.filter((k) => mind.has(k)) : [];
  const sajatTippek = sajatRaj.tippek && typeof sajatRaj.tippek === 'object' ? sajatRaj.tippek : {};
  kuld({ uzenet: 'RESZVETEL', kimarad: kimaradok,
    ...(sajatVallal.length ? { vallal: sajatVallal } : {}),
    ...(Object.keys(sajatTippek).length ? { raj: sajatTippek } : {}) });
  const oveReszvetel = await varj('RESZVETEL');
  const oveKimarad = new Set(kulcsLista(oveReszvetel.kimarad));
  kapottRaj = rajAlakja(oveReszvetel, mind);
  const enKimaradok = new Set(kimaradok);
  const egyeztetendo = [...mindketten].filter((k) => !enKimaradok.has(k) && !oveKimarad.has(k)).sort();
  const kuldendoSzeletek = [...csakNalam].filter((k) => !oveKimarad.has(k)).sort();
  const vartSzeletek = [...csakNala].filter((k) => !enKimaradok.has(k)).sort();
  elteroSzeletek = egyeztetendo.length + kuldendoSzeletek.length + vartSzeletek.length;

  // ===== 4. A MÁSODIK SZINT — a közösen eltérő szeletek eseményei =====
  const halmazok = new Map();
  for (const k of egyeztetendo) halmazok.set(k, await halmazOf(k));
  const kellNekem = new Set();
  const kellNeki = new Set();
  {
    const lepesKor = async (lepesek) => {
      const ki = {};
      for (const [k, uzenet] of Object.entries(lepesek)) {
        if (!halmazok.has(k)) throw new Error('Hibás TARTOMANYOK üzenet: nem egyeztetett szelet');
        const { valasz, kellNekem: kn, kellNeki: kni } = await egyeztetesLepese(halmazok.get(k), uzenet);
        for (const x of kn) kellNekem.add(x);
        for (const x of kni) kellNeki.add(x);
        if (valasz) ki[k] = valasz;
      }
      return ki;
    };
    let kesz = false;
    if (enNyitok) {
      const nyitok = {};
      for (const k of egyeztetendo) nyitok[k] = await egyeztetesNyitasa(halmazok.get(k));
      kuld({ uzenet: 'TARTOMANYOK', lepesek: nyitok });
      egyeztetoUzenetek++;
      kesz = egyeztetendo.length === 0;
    }
    for (let lepes = 0; !kesz; lepes++) {
      if (lepes > LEPES_KORLAT) throw new Error('A második szint nem ért véget ' + LEPES_KORLAT + ' lépésben');
      const be = await varj('TARTOMANYOK');
      const lepesek = be.lepesek && typeof be.lepesek === 'object' ? be.lepesek : {};
      if (!Object.keys(lepesek).length) break;
      const ki = await lepesKor(lepesek);
      kuld({ uzenet: 'TARTOMANYOK', lepesek: ki });
      egyeztetoUzenetek++;
      if (!Object.keys(ki).length) kesz = true;
    }
  }

  // ===== 5. AZ ÁTADÁS =====
  //
  // ⭐ Amit a MÁSIKNAK hiányzónak találtam, azt küldöm; a csak nálam lévő szeletet egészben
  // (a létrejötteivel); amit MAGAMNAK hiányzónak találtam, azt kérem.
  // ⭐⭐ D107 L2: a kereső-régiók halmaza BEJEGYZÉS-azonosítókból áll — azokat `BEJEGYZES` viszi (a kereső-tárból), nem ESEMENY.
  const regioIdk = new Set();
  for (const k of egyeztetendo) if (keresoRegioBol(k) && halmazok.has(k)) for (const a of halmazok.get(k)) regioIdk.add(a);
  // ⭐ D111 (K11): a bejegyzéssel a gondolat tartó-tippjei is mennek (az idejükkel — a régió társa nem frissítheti fel őket).
  const bejegyzesKuldese = async (a) => {
    const b = keresoTar?.bejegyzes(a);
    if (!b || !keretbeFer(b)) return;
    const t = keresoTar.tippek ? await keresoTar.tippek(b.g) : [];
    kuld({ uzenet: 'BEJEGYZES', bejegyzes: b, ...(t.length ? { t } : {}) });
    kuldottBejegyzesek++;
  };
  const kuldesre = new Map();
  for (const k of kuldendoSzeletek) {
    for (const e of await esemenyekOf(k)) kuldesre.set(e.azonosito, e);
  }
  const bejegyzesKuldesre = [];
  for (const a of kellNeki) {
    if (regioIdk.has(a)) { bejegyzesKuldesre.push(a); continue; }
    const e = await tar.esemeny(a);
    if (e) kuldesre.set(a, e);
  }
  let atadva = 0;
  const ad = kiseroAdo(tar);   // ⭐⭐ D128: készülékenként az első mellé a tanúsítvány
  for (const e of kuldesre.values()) {
    if (!keretbeFer(e)) continue;
    kuld({ uzenet: 'ESEMENY', esemeny: await ad(e) });
    atadva++;
  }
  for (const a of bejegyzesKuldesre) await bejegyzesKuldese(a);
  kuld({ uzenet: 'KEREK', azonositok: [...kellNekem].sort() });
  kuldott += atadva;

  const erkezett = [];
  const erkezettBejegyzesek = [];
  let oveKerese = null;
  for (;;) {
    const uzenet = await sor.kovetkezo();
    if (uzenet.uzenet === 'KEREK') { oveKerese = uzenet; break; }
    if (uzenet.uzenet === 'BEJEGYZES') { erkezettBejegyzesek.push({ b: uzenet.bejegyzes, t: uzenet.t }); continue; }
    if (uzenet.uzenet !== 'ESEMENY') throw new Error('Váratlan üzenet az átadás közben: ' + uzenet.uzenet);
    erkezett.push(uzenet.esemeny);
  }

  // ⛔ CSAK A KÖZÖSEN EGYEZTETETT SZELETEKBŐL ADUNK — amit ő kér, annak ott kell lennie.
  const adhatok = new Set();
  for (const h of halmazok.values()) for (const a of h) adhatok.add(a);
  const kertek = Array.isArray(oveKerese.azonositok) ? oveKerese.azonositok : [];
  if (kertek.length > adhatok.size) throw new Error('Hibás KEREK üzenet: több kérés, mint amit egyeztettünk');
  let valaszolt = 0;
  for (const a of kertek) {
    if (typeof a !== 'string' || !adhatok.has(a)) continue;
    if (regioIdk.has(a)) { await bejegyzesKuldese(a); continue; }
    const e = await tar.esemeny(a);
    if (e && keretbeFer(e)) { kuld({ uzenet: 'ESEMENY', esemeny: await ad(e) }); valaszolt++; }
  }
  kuld({ uzenet: 'KESZ' });
  kuldott += valaszolt;

  for (;;) {
    const uzenet = await sor.kovetkezo();
    if (uzenet.uzenet === 'KESZ') break;
    if (uzenet.uzenet === 'BEJEGYZES') { erkezettBejegyzesek.push({ b: uzenet.bejegyzes, t: uzenet.t }); continue; }
    if (uzenet.uzenet !== 'ESEMENY') throw new Error('Váratlan üzenet az átadás közben: ' + uzenet.uzenet);
    erkezett.push(uzenet.esemeny);
  }

  // ----- ⭐⭐ D107 L2: A KERESŐ-RÉGIÓ BEFOGADÁSA — csak az egyeztetett közös régióba eső bejegyzés, a kereső-tár kapuján -----
  // ⛔ A hazug társ a régió halmazába akármit beírhat: a helyet MI számoljuk (a bejegyzés fiókjából, gondolatából,
  // osztódásából), és a csomag minden eseménye az `esemenyMentese`-n megy át (3. szabály). A kereső-tár a tartós tárat nem
  // érinti (L1).
  if (erkezettBejegyzesek.length && keresoTar) {
    const regiok = egyeztetendo.map((k) => keresoRegioBol(k)).filter(Boolean);
    for (const x of erkezettBejegyzesek.slice(0, KULCS_KORLAT)) {
      const b = bejegyzesAlakja(x.b);
      if (!b) continue;
      const h = bejegyzesHelye(b.k, b.g, b.s);
      if (!regiok.some((r) => regiobaEsik(h, r.melyseg, r.darab))) continue;
      const r = await bejegyzesBefogadasa(keresoTar, b);
      if (r.uj) ujBejegyzesek++;
      // ⭐ D111: a tipp csak a befogadott (vagy már meglévő, érvényes) bejegyzés gondolatához — puha, ellenőrizetlen tipp.
      if (r.azonosito && x.t && keresoTar.tippFeljegyzese) await keresoTar.tippFeljegyzese(b.g, x.t);
    }
  }

  // ----- A BEOLVASZTÁS: ugyanaz a kapu, mint a saját műveleteinknél -----
  // ⛔ Csak a közös vagy általunk várt szeletekből vesszük át (a (b)-ben ez tartja távol a mások
  // érdeklődését a tárunktól); a koino-szűrés és az ellenőrzés a `beolvasztas` dolga.
  const megengedett = new Set([...egyeztetendo, ...vartSzeletek]);
  // ⭐ D96: a koino létrejöttének kulcsán csak EZ a koino létrehozása jöhet — ⭐ D118/2: lenyomat-nevű koinonál csak az az
  // esemény, amelyiknek az azonosítója maga a név (egy második, azonos nevű létrejötte így nem jut át — a lelet).
  // ⭐⭐ D118 (②a): és az új alakú tő-létrejöttek — hogy a koino láncán vannak-e, azt a `beolvasztas` dönti el (a lánc a
  // kapott létrejöttekből és a tárból együtt követhető; ami nincs rajta, az idegen).
  const atveheto = erkezett.filter((e) => e && typeof e === 'object' && (szeletbeTartozik(e, megengedett)
    || (megengedett.has(KOINO_LETREJOTTE_KULCS) && (koinoLetrejotteE(e, koino) || ujAlakuLetrejotteE(e)))));
  const beolvasztva = await beolvasztas(tar, atveheto, koino);
  uj += beolvasztva.uj;
  ujAzonositok = [...ujAzonositok, ...beolvasztva.ujAzonositok];

  // ===== 6. ⭐⭐ D95/2: A TAGSÁGI KÍSÉRŐK — az új (és a függő) szerzők tagsága =====
  await tagsagKor(beolvasztva.ujAzonositok);

  // ===== 7. ⭐⭐ D98/2–3: A LÁNC-KÖR — minden cserében, ami nem ért véget a nyitásnál =====
  // ⛔ A feltétel SZIMMETRIKUS kell legyen: az eltérő szeletek száma a zárt koino korlátozott útján a két félnél eltérhet (a
  // korlát csak az egyik félé) — egy első változat ezen akadt el (a teljes próbasor mérte). A nyitásnál véget nem ért csere
  // viszont mindkét félnél ugyanaz (a két nyitó lenyomat és a gyökér-darabok jele mindkettőnél megvan).
  await lancKor(beolvasztva.ujAzonositok);

  // ⭐ D98/1: a feljegyzés — a maradék az, ahol valamelyik fél kimaradt (ott a két fél a csere után is eltér).
  await emlekezetIrasa([...mind].filter((k) => enKimaradok.has(k) || oveKimarad.has(k)));

  console.log('parbeszed - VÉGE', {
    uj, kuldott, elteroSzeletek, egyeztetoUzenetek, kimaradt: erkezett.length - atveheto.length, keretMiattKimaradt
  });
  return { ...eredmeny(), ...(keretMiattKimaradt ? { keretMiattKimaradt } : {}) };
}

// ⚠️ ITT ÁLLT 2026-09-26-IG A `figyeloIndulasa` ÉS A `csereVonalon` — a TCP-postaláda és a
// TCP-hívás. A D69/2 óta a fogadás az állandó UDP-kapué (`udpKapu.js`), a párbeszéd a résen
// fut (`udpVonal.js` → `csereUdpResen`), mindkét oldalon ugyanúgy.

// ===================================
// ⭐ BÖNGÉSZŐ-LEKÉRÉS — egyetlen entitás elhozása
// ===================================

/**
 * Elkér EGY entitást (szeletet) egy társtól, és beolvasztja a saját tárunkba.
 *
 * ===== MIÉRT KELL, HA VAN CSERE? =====
 *
 * A rendes csere MINDENT áthoz, amit a másik tud és mi nem. Böngészéskor viszont **egyetlen
 * entitás** kell — az, amire épp rákoppintottunk. Csaba észrevétele indította: *„böngészés
 * közben az összes entitásnak elérhetőnek kell lennie"*; a periodikus csere erre elvileg
 * alkalmatlan, mert hiába ér körbe minden esemény, ha egy nem tárolt entitást akarok
 * megnyitni MOST.
 *
 * ===== A MENET =====
 *
 *   mi  → KERELEM { fajta: 'szelet', kulcs }   (D92/6 óta — korábban SZELETKEREK)
 *   ő   → ESEMENY × N, majd KESZ
 *
 * ⭐ A másik fél `NYITAS`-sal kezd (a párbeszéd szimmetrikus) — azt egyszerűen átlépjük; a
 * `parbeszed` az első bejövő üzenetből (`KERELEM`) látja, hogy ez nem csere.
 * *(2026-09-27-ig ez `LENYOMAT` volt — a tiszta törés óta a régi programmal ez sem megy.)*
 *
 * ⚠️ A KAPOTT ESEMÉNYEK UGYANAZON A KAPUN MENNEK BE (`esemenyMentese`, 3. szabály). Attól,
 * hogy mi kértük, semmivel nem lesznek hitelesebbek.
 *
 * ⭐ A megvalósítás lent: `szeletKapcsolaton` (a kapcsolatot a hívó nyitja — a résen a
 * `szeletUdpResen`, `udpVonal.js`).
 */

/**
 * ⭐⭐ A FÁJL-SZELETEK KISZOLGÁLÁSA — a `fajlHozatala` párja, egy kapcsolaton.
 *
 * ⛔⛔ CIKLUSBAN SZOLGÁLUNK KI, EGY KAPCSOLATON — és ezt a MÉRÉS kényszerítette ki.
 * Elsőre szeletenként ÚJ kapcsolat nyílt. TCP-n ez működik (a figyelő minden kapcsolatot
 * külön elfogad), ⚠️ de az **átfúrt résen nincs „elfogadás"**: ott egy foglalat van és egy
 * társ. A második szelet kérésekor már senki nem figyelt — a párbeszéd elakadt.
 *
 * ⚠️ A KISZOLGÁLÓ NEM ÍTÉL: ha nincs meg a fájl, azt mondja, hogy nincs meg — nem
 * magyarázkodik és nem vádol (D19).
 */
async function fajlSzeletekKiszolgalasa(sor, kuld, fajlOlvas, elsoKeres) {
  let keres = elsoKeres;
  let szeletek = 0;

  for (;;) {
    const lenyomat = keres.lenyomat;
    const eltolas = Number.isInteger(keres.eltolas) ? keres.eltolas : 0;

    let bajtok = null;
    try {
      bajtok = await fajlOlvas(lenyomat);
    } catch (hiba) {
      console.warn('fajlSzeletekKiszolgalasa - a fájl olvasása nem sikerült',
        { hiba: hiba.message });
    }

    if (!bajtok) {
      kuld({ uzenet: 'FAJLNINCS', lenyomat });
    } else {
      // ⛔ EGY SZELET, NEM AZ EGÉSZ FÁJL. A kérelmező mondja meg, hol tart — így egy
      // megszakadt átvitel **onnan folytatódik**, ahol abbamaradt.
      const vege = Math.min(eltolas + SZELET_MERET, bajtok.length);
      const szelet = bajtok.subarray(Math.min(eltolas, bajtok.length), vege);
      kuld({
        uzenet: 'FAJLSZELET',
        lenyomat,
        eltolas,
        // ⚠️ base64, mert a vonal **soronként egy JSON-üzenet** (ugyanaz az alak, mint a
        // táré) — a nyers bájt eltörné a sorokat. Az ára +33% EGY szeleten.
        adat: Buffer.from(szelet).toString('base64'),
        teljes: bajtok.length,
        vege: vege >= bajtok.length
      });
      szeletek++;
    }

    console.log('fajlSzeletekKiszolgalasa - szelet kiszolgálva',
      { lenyomat, eltolas, megvolt: !!bajtok });

    // ⭐ Kér még? Ha a kapcsolat lezárul (végeztünk), a sor hibával válaszol — az a
    // rendes befejezés, nem baj.
    if (!bajtok) break;
    try {
      keres = await sor.kovetkezo();
    } catch {
      break;
    }
    // ⭐ A `KESZ` a kimondott befejezés (lásd a kliens oldalát); bármi más is kiléptet.
    if (keres.uzenet !== 'FAJLKEREK') break;
  }

  return { szeletek };
}

/**
 * ⭐⭐⭐ PASSZÍV FÁJL-KISZOLGÁLÁS EGY KAPCSOLATON (2026-09-14) — a randevúhoz.
 *
 * ⛔⛔ MIÉRT NEM A `parbeszed` EZ: mert a `parbeszed` **kezdeményez** — rögtön küld egy
 * `LENYOMAT`-ot. TCP-n ez rendben van (a kapcsolatot a kérő nyitotta, tehát a szerepek
 * eleve el vannak osztva), ⚠️ de az **átfúrt résen mindkét fél ugyanazt a szerepet játssza**:
 * ha mindkét oldal `parbeszed`-et futtatna „kiszolgálóként", a két LENYOMAT találkozna, és
 * a két gép **rendes cserébe kezdene egymással** — miközben az egyikük épp fájlt kér.
 *
 * ⭐ MÉRVE (2026-09-14, a randevú első nekifutása): pontosan ez történt. A kiszolgáló
 * fájl-ága a második szeletnél egy **`CIMEK`** üzenetet kapott `FAJLKEREK` helyett, kilépett,
 * és a 70 KB-os fájl fele úton maradt. *A tünet félrevezető volt („a társ nem kért semmit"),
 * az ok pedig szerkezeti: aki kiszolgál, az NE beszéljen elsőként.*
 *
 * ⭐ Ez a függvény tehát **néma, amíg nem kérdezik**. Ugyanazt a kiszolgáló-logikát futtatja,
 * amit a `parbeszed` fájl-ága — egy helyen, két hívóval.
 *
 * @param {Object} kapcsolat - a MÁR MEGNYITOTT kapcsolat (TCP-foglalat vagy UDP-rés)
 * @param {Function} fajlOlvas - (lenyomat) → bájtok|null
 * @returns {Promise<{kiszolgalt: boolean, ok?: string, szeletek: number}>}
 */
export async function fajlKiszolgalas(kapcsolat, fajlOlvas, beallitas = {}) {
  const sor = uzenetSor(kapcsolat);
  // ⭐⭐ D124: a kiszolgáló nem beszél elsőként (lent: a randevú) — a nyelvét az első VÁLASZA mondja ki. ⭐ D124 ④: a válasz a
  // közös nyelv alakjában (a szélen át), a jel utána kerül rá (az örök alakjában — a kérő ebből tudja meg a közös nyelvet).
  const keszlet = nyelvKeszlet(beallitas);
  const sajatNy = sajatNyelv(beallitas);
  let nyelvetMondtam = false;
  const kuld = (targy) => {
    const f = sor.ki(targy);
    const t = nyelvetMondtam ? f : { ...f, ...nyelvJel(sajatNy) };
    nyelvetMondtam = true;
    return kapcsolat.write(JSON.stringify(t) + '\n');
  };

  // ⚠️ Ez a hívás DOBHAT (időtúllépés, lezárás) — és ez a rendes befejezés: a társ nem
  // kért semmit. A hívó dönti el, mit kezd vele; itt nem nyeljük el (D19).
  const elso = await sor.kovetkezo();

  // ⭐ D119 (③): a kérő kimondta, hogy végzett (`udpVonal.js` `fajlRandevu`) — nem várjuk ki a tétlenségi órát.
  if (elso.uzenet === 'FAJLVEGE') {
    console.log('fajlKiszolgalas - VÉGE (a társ végzett)');
    return { kiszolgalt: false, vege: true, ok: 'a társ végzett (FAJLVEGE)', szeletek: 0 };
  }

  if (elso.uzenet !== 'FAJLKEREK') {
    // ⚠️ Nem hiba, csak nem ez a dolgunk: megnevezzük, mi jött helyette.
    console.log('fajlKiszolgalas - VÉGE (nem fájl-kérés)', { uzenet: elso.uzenet });
    return { kiszolgalt: false, ok: 'nem fájl-kérés: ' + elso.uzenet, szeletek: 0 };
  }

  // ⭐⭐ D124: a kérő nyelve. Ha nincs közös, a válasz `FAJLNINCS` a jelünkkel — a PR6 előtti kérő ezt hiánynak olvassa (és
  // tisztán kilép), egy újabb kérő a jelből ugyanazt számolja, mint mi —, és mi megnevezett hibával állunk meg.
  try {
    sor.nyelvRogzitese(nyelvEllenorzese(elso, sajatNy), sajatNy, keszlet);
  } catch (hiba) {
    kuld({ uzenet: 'FAJLNINCS', lenyomat: elso.lenyomat });
    // a válaszunk (a jelünkkel) érjen át, mielőtt a hívó zár — a kérő ebből nevez meg minket
    if (typeof kapcsolat.kiurites === 'function') { try { await kapcsolat.kiurites(); } catch { /* zárt */ } }
    console.log('fajlKiszolgalas - VÉGE (nincs közös nyelv)', { kod: hiba.kod, irany: hiba.irany ?? null });
    throw hiba;
  }

  // ⭐ D109 (KK4, a D114 átvizsgálásának lelete): a fájl is kiszolgálás — ha a keret nem enged, „később” (a `FAJLNINCS`
  // `kesobb` mezőjével — kompatibilis: a régi kérő hiánynak olvassa). Fájlonként egyszer kérdezünk (egy fájl ≤ 2 MB).
  const kesobb = typeof beallitas.kesobb === 'function' ? await beallitas.kesobb() : null;
  if (Number.isInteger(kesobb) && kesobb > 0) {
    kuld({ uzenet: 'FAJLNINCS', lenyomat: elso.lenyomat, kesobb });
    console.log('fajlKiszolgalas - VÉGE (később)', { kesobb });
    return { kiszolgalt: false, kesobb, ok: '„később” — a kiszolgálási keret', szeletek: 0 };
  }

  const { szeletek } = await fajlSzeletekKiszolgalasa(sor, kuld, fajlOlvas, elso);
  console.log('fajlKiszolgalas - VÉGE', { szeletek });
  return { kiszolgalt: true, szeletek };
}

/**
 * ⭐⭐ EGY FÁJL ELHOZÁSA — szeletenként, folytathatóan (5.7 / B).
 *
 * ===== A MENET =====
 *
 *   mi  → FAJLKEREK { lenyomat, eltolas }
 *   ő   → FAJLSZELET { adat, vege } — vagy FAJLNINCS
 *
 * ⚠️ EGY KAPCSOLAT, MINDEN SZELET (lent: az átfúrt résen nincs „elfogadás”). Minden szelet
 * önállóan értelmes, és egy megszakadás **nem hagy félkész állapotot a protokollban** — a
 * részleges fájl szeletei úgyis megmondják, hol tartunk.
 *
 * ⛔⛔ ÉS A LEZÁRÁS: a bájtok **ideiglenes helyen** gyűlnek, és csak akkor kerülnek a
 * végleges (lenyomat-)nevükre, ha **újra lenyomatolva** azt adják ki. *Így egy megszakadt
 * vagy meghamisított letöltés soha nem hagy hátra hamis fájlt* (3. szabály).
 *
 * @param {Object} blob - a fájl-tár (`fajlBlobTarolo`)
 * @param {string} koino
 * @param {string} lenyomat
 * @param {Function} kapcsolatNyitas - () → a MÁR MEGNYITOTT kapcsolat (1. szabály: a hívóé)
 * @param {Object} [beallitas] - `korlat` (a fájl felső mérete), `munka` (a több forrás közös
 *        munkamegosztása, D68 / 6.), `adott` (() → — egy szelet megjött ettől a forrástól; D114)
 * @returns {Promise<{kesz: boolean, ok?: string, romlott?: boolean, bajt: number, szeletek: number}>}
 */
export async function fajlHozatala(blob, koino, lenyomat, kapcsolatNyitas, beallitas = {}) {
  const korlat = beallitas.korlat ?? Infinity;
  console.log('fajlHozatala - KEZDÉS', { lenyomat });

  let szeletek = 0;
  let bajt = 0;

  // ⭐⭐ A KAPCSOLATOT A HÍVÓ NYITJA (1. szabály). Ez a függvény **nem tudja**, hogy TCP-n,
  // UDP-n vagy egy átfúrt résen beszél — és épp ezért működik mindhármon.
  //
  // ⛔ EGY KAPCSOLAT, MINDEN SZELET. Elsőre szeletenként új kapcsolat nyílt — TCP-n ez
  // működik, ⚠️ de az **átfúrt résen nincs „elfogadás"**: ott egy foglalat van és egy
  // társ, tehát a második szeletnél már senki nem figyelt. *A mérés kényszerítette ki.*
  const kapcsolat = await kapcsolatNyitas();
  // ⭐ D92: a törzs több fájlja EGY kapcsolaton — a hívó a saját sorát adja (egy kapcsolatra egy olvasó), és a
  // kapcsolatot nyitva hagyjuk (a KESZ-t és a zárást ő mondja ki).
  const nyitvaHagy = beallitas.nyitvaHagy === true;
  const sor = beallitas.sor ?? uzenetSor(kapcsolat);

  // ⭐⭐⭐ A MUNKA MEGOSZTHATÓ (D68 / 6., 2026-09-15). Ha a hívó ad egy munkamegosztást, N
  // forrás ugyanannak a fájlnak a **különböző szeleteit** hozza, egyszerre. Ha nem ad,
  // ez a példány egyedül dolgozik — *és akkor pontosan a korábbi viselkedés marad.*
  const munka = beallitas.munka ?? ujMunkamegosztas(await blob.reszlegesSzeletek(lenyomat));
  let enZartamLe = false;

  // ⭐⭐ D124: a nyelvem az első fájl-kérésben, és a társé az első válaszából (a NYITAS-ából, ha a túloldalon a csere áll; a
  // fájl-randevú kiszolgálójánál az első FAJLSZELET / FAJLNINCS jeléből). Ha a kapcsolat nyelve már eldőlt (a kérelem törzse —
  // `nyelvLatva`), egyik sem kell.
  const keszlet = nyelvKeszlet(beallitas);
  const sajatNy = sajatNyelv(beallitas);
  let nyelvLatva = beallitas.nyelvLatva === true;
  let nyelvetMondtam = nyelvLatva;
  // ⭐ D124 ④: a kimenő a szélen át (a `FAJLKEREK` első üzenet — érintetlen; a `KESZ` a közös nyelv alakjában)
  const kuld = (u) => kapcsolat.write(JSON.stringify(sor.ki(u)) + '\n');

  try {
    for (;;) {
      const kertEltolas = await munka.kovetkezo();
      if (kertEltolas === null) break;        // nincs több dolgunk ezzel a fájllal

      let sikerult = false;
      try {
        kuld({ uzenet: 'FAJLKEREK', koino, lenyomat, eltolas: kertEltolas, ...(nyelvetMondtam ? {} : nyelvJel(sajatNy)) });
        nyelvetMondtam = true;

        // ⚠️ A másik fél NYITAS-sal kezdhet (a párbeszéd szimmetrikus) — átlépjük, ahogy
        // a `szeletKapcsolaton` is teszi. ⭐ D124: de előbb a nyelvét megnézzük.
        let uzenet;
        for (;;) {
          uzenet = await sor.kovetkezo();
          // ⭐ D124 ④: a randevú kiszolgálójának első válasza már a KÖZÖS nyelven jön (ő a kérésünkből tudta), de mi csak a
          // jeléből tudjuk meg — ezért a jeles üzenetet is felismerjük (egy újabb nyelven a neve más mezőben lehet), és a közös
          // nyelv eldőlte után a logika alakjára fordítjuk. (A NYITAS első üzenet: a szél érintetlenül hagyja.)
          if (!nyelvLatva && (uzenet.uzenet === 'NYITAS' || uzenet.uzenet === 'FAJLSZELET' || uzenet.uzenet === 'FAJLNINCS'
              || 'ny' in uzenet)) {
            await tarsNyelvenekEllenorzese(kapcsolat, sor, uzenet, sajatNy, keszlet);
            nyelvLatva = true;
            uzenet = sor.be(uzenet);
          }
          if (uzenet.uzenet === 'FAJLSZELET' || uzenet.uzenet === 'FAJLNINCS') break;
        }

        if (uzenet.uzenet === 'FAJLNINCS' && Number.isInteger(uzenet.kesobb) && uzenet.kesobb > 0) {
          // ⭐ D109 (KK6): a tartó kerete most nem enged — nem hiány, hanem „később”. A szelet visszakerül a közösbe.
          console.log('fajlHozatala - VÉGE (később)', { lenyomat, kesobb: uzenet.kesobb });
          return { kesz: false, ok: '„később” — a tartó kiszolgálási kerete', kesobb: uzenet.kesobb, bajt, szeletek };
        }
        if (uzenet.uzenet === 'FAJLNINCS') {
          // ⚠️ NEM HIBA, HANEM HIÁNY (D19): a társ azt mondta, nála sincs meg. Lehet, hogy
          // törölte (D3: a tartalmi réteg elveszhet), vagy a jegyzetünk elavult.
          // ⭐ A szeletet VISSZAADJUK a közösbe: másnál még meglehet.
          console.log('fajlHozatala - VÉGE (nála sincs meg)', { lenyomat });
          return { kesz: false, ok: 'a társnál sincs meg', bajt, szeletek };
        }

        // ⭐⭐ D120: A TÖRZS-HATÁR — a válasz megmondja a teljes méretet; ha nagyobb a fájl korlátjánál, MEGÁLLUNK (a határig
        // hozni, aztán eldobni pazarlás volna), és kimondjuk (`tulNagy` — a hívó megjegyzi, a lap kérhetőként mutatja). A
        // részlegest nem írjuk (a D114 aktív forrásai különben befejeznék). ⚠️ A `teljes` a társ szava: ha kisebbet mond, a
        // lenti szelet-ellenőrzés a korlátnál úgyis megfogja. ⛔ A KESZ-t kimondjuk: a kiszolgáló a szelet után a következő
        // kérésre vár ezen a kapcsolaton — nélküle a következő fájl kapcsolata a tétlenségi óráig várt (mérve: három fájlból
        // mind a három elbukott, 22 mp alatt).
        if (Number.isInteger(korlat) && Number.isSafeInteger(uzenet.teljes) && uzenet.teljes > korlat) {
          if (!nyitvaHagy) { try { kuld({ uzenet: 'KESZ' }); } catch { /* zárt */ } }
          console.log('fajlHozatala - VÉGE (nagyobb a határnál)', { lenyomat, teljes: uzenet.teljes, korlat });
          return { kesz: false, tulNagy: uzenet.teljes, ok: 'nagyobb a határnál (' + uzenet.teljes + ' > ' + korlat + ' bájt)',
            bajt, szeletek };
        }

        const darab = new Uint8Array(Buffer.from(uzenet.adat ?? '', 'base64'));
        const ellenorzes = szeletEllenorzes(kertEltolas, uzenet.eltolas, darab.length, korlat);
        if (!ellenorzes.rendben) {
          // ⛔ A ROSSZ SZELET NEM KERÜL BE, és eldobjuk a félkész fájlt: különben a következő
          // kör egy elrontott alapra építene.
          await blob.reszlegesEldobas(lenyomat);
          // ⭐ D120 (a mérés lelete): a KESZ-t itt is kimondjuk — különben a kiszolgáló ezen a kapcsolaton a következő kérésre
          // vár, és a következő fájl kapcsolata a tétlenségi óráig hiába kér.
          if (!nyitvaHagy) { try { kuld({ uzenet: 'KESZ' }); } catch { /* zárt */ } }
          console.warn('fajlHozatala - VÉGE (rossz szelet)', { ok: ellenorzes.ok });
          return { kesz: false, ok: ellenorzes.ok, bajt, szeletek };
        }

        // ⭐ A TELJES MÉRET AZ ELSŐ VÁLASZBÓL — ettől indulhat a többi forrás is.
        munka.meretMegvan(uzenet.teljes);

        if (darab.length > 0) {
          await blob.reszlegesIras(lenyomat, kertEltolas, darab);
          bajt += darab.length;
          szeletek++;
        }
        munka.kesz(kertEltolas);
        sikerult = true;
        // ⭐ D114 (T3): a hívó tudja, ki ez a forrás — a közös jegyzék így látja, kik adtak szeletet ehhez a próbálkozáshoz.
        if (darab.length > 0 && typeof beallitas.adott === 'function') beallitas.adott();

        // ⚠️ Az ÜRES szelet és a `vege` jelzés a fájl végét jelenti — ilyenkor a méret is
        // biztosan ismert, tehát a `keszEgesz()` mondja meg, van-e még dolgunk.
        if (darab.length === 0) munka.meretMegvan(kertEltolas);
        if (munka.keszEgesz()) break;
      } finally {
        // ⛔ HA NEM SIKERÜLT, A SZELET VISSZAKERÜL A KÖZÖSBE — egy másik forrás elviheti.
        // *Enélkül egy elnémult társ magával vinné azt a darabot, amit épp ő kért.*
        if (!sikerult) munka.elengedi(kertEltolas);
      }
    }

    // ⛔⛔ KIMONDJUK, HOGY VÉGEZTÜNK — és ezt is a mérés kényszerítette ki.
    //
    // TCP-n elég lenne bezárni a kapcsolatot: a másik fél olvasása hibával végződik,
    // és tudja, hogy vége. ⚠️ **A UDP-nek viszont nincs lezárása** — a kiszolgáló nem
    // értesül róla, és a következő kérésre várna a tétlenségi órája lejártáig.
    // *Amit a szállítás nem mond meg, azt a protokollnak kell.*
    // ⭐ Minden ág a SAJÁT kapcsolatán mondja ki: a `KESZ` a kapcsolat vége, nem a fájlé.
    if (!nyitvaHagy) { try { kuld({ uzenet: 'KESZ' }); } catch { /* zárt */ } }

    if (!munka.keszEgesz()) {
      // ⚠️ Nincs több dolgunk, de a fájl nincs kész: a hiányzó szeleteket másnak kell
      // elhoznia (vagy egy későbbi kör). *A részleges fájl MEGMARAD — a feladás itt nem
      // adatvesztés, hanem társ-váltás (28. mérés).*
      console.log('fajlHozatala - VÉGE (részlegesen)', { lenyomat, bajt, szeletek });
      return { kesz: false, ok: 'nem lett meg minden szelet', bajt, szeletek };
    }

    if (munka.lezarasEnyem()) {
      // ⛔⛔ A LEZÁRÁS ELLENŐRIZ: a név maga a bizonyíték.
      enZartamLe = true;
      const lezaras = await blob.reszlegesLezaras(lenyomat);
      munka.lezarasKesz(lezaras);
      console.log('fajlHozatala - VÉGE',
        { lenyomat, kesz: lezaras.rendben, bajt, szeletek });
      // ⭐ A `romlott` TOVÁBBMEGY A HÍVÓHOZ (D68 / 6.): ő tudja, KIKTŐL jöttek a szeletek,
      // és ő jegyezheti fel, hogy a következő körben mással próbáljunk.
      return { kesz: lezaras.rendben, ok: lezaras.ok, romlott: lezaras.romlott === true,
               bajt, szeletek, enZartamLe };
    }

    // ⭐ Más ág zárja le — megvárjuk az eredményét, hogy ugyanazt mondjuk róla.
    // *Két ág nem adhat két igazságot ugyanarról a fájlról.*
    const lezaras = await munka.lezarasraVar();
    return { kesz: lezaras.rendben, ok: lezaras.ok, romlott: lezaras.romlott === true,
             bajt, szeletek, enZartamLe };
  } finally {
    munka.kilep();
    // ⚠️ A UDP-vonalon ELŐBB KI KELL ÜRÍTENI, különben az utolsó darab elveszik —
    // a TCP-foglalatnak nincs ilyen metódusa, ezért kérdezünk rá.
    // ⭐ D92: a nyitva hagyott kapcsolatot a hívó zárja (a törzs következő fájlja ugyanezen jön).
    if (!nyitvaHagy) {
      if (typeof kapcsolat.kiurites === 'function') await kapcsolat.kiurites();
      kapcsolat.destroy();
    }
  }
}

/**
 * ⭐ EGY SZELET ELKÉRÉSE EGY MÁR MEGNYITOTT KAPCSOLATON — a szállítás a hívóé (1. szabály).
 *
 * ⭐ Ugyanaz a minta, mint a `fajlHozatala`-nál: a függvény **nem tudja**, min beszél. Így
 * fut az állandó UDP-kapu résén is (`szeletUdpResen`, D69/2), ahol a túloldalon a rendes
 * csere-munka áll — annak `parbeszed`-je az első üzenetből (`KERELEM`) látja, hogy ez
 * nem csere, hanem egy szelet kérése.
 *
 * @param {Object} tar
 * @param {string} koino
 * @param {Object} kapcsolat - a MÁR MEGNYITOTT kapcsolat (foglalat-szerű)
 * @param {string} entitas
 * @returns {Promise<{entitas: string, kapott: number, uj: number, bajtKuldott: number, bajtKapott: number}>}
 */
export async function szeletKapcsolaton(tar, koino, kapcsolat, entitas, tovabb = {}, azonossag = {}) {
  const sor = uzenetSor(kapcsolat);
  // ⭐ D124 ④: a kimenő a szélen át (a közös nyelv eldőlte után a közös nyelv alakjában)
  const kuld = (u) => kapcsolat.write(JSON.stringify(sor.ki(u)) + '\n');
  // ⭐⭐ D124: a nyelvem — a jel a kérelemben, és a társé az ő első üzenetéből (a NYITAS-ából, vagy ütközésnél a kérelméből).
  const keszlet = nyelvKeszlet(azonossag);
  const sajatNy = sajatNyelv(azonossag);
  // ⭐ D93/3: a személyünk (`azonossag.ki` — a rés-réteg írja alá a kézfogás átiratára) — a zárt koino kapujának.
  const sajatKerelem = { uzenet: 'KERELEM', koino, fajta: 'szelet', kulcs: entitas,
    ...(tovabb.az ? { az: tovabb.az, htl: tovabb.htl } : {}),
    ...(azonossag.ki ? { ki: azonossag.ki } : {}),
    ...(azonossag.tabla ? { tabla: azonossag.tabla.kulcs, aa: azonossag.tabla.aa } : {}),
    ...nyelvJel(sajatNy),
    // ⭐⭐ D141 (KÜ1): a sors — minden küldéskor új, és a VÉGÉN (a régi programú társ a két szöveget veti össze: ott ne döntsön)
    sors: kerelemSorsa(azonossag.sors) };
  kuld(sajatKerelem);

  const erkezett = [];
  let atvette = false;
  let tiltva = false;
  let kesobb = null;
  for (;;) {
    const uzenet = await sor.kovetkezo();
    // ⭐⭐ D124: a társ nyelve — ha nincs közös, megnevezett hibával állunk meg (ő a kérelmünk jeléből ugyanezt számolja).
    if (uzenet.uzenet === 'NYITAS' || uzenet.uzenet === 'KERELEM') await tarsNyelvenekEllenorzese(kapcsolat, sor, uzenet, sajatNy, keszlet);
    // ⭐ A ⑦ lelete: a társ is kérelemmel nyitott (`kerelemUtkozes`) — vagy mi megyünk elöl, vagy kiszolgáljuk, és a miénk vár.
    if (uzenet.uzenet === 'KERELEM') {
      if (await kerelemUtkozes(sajatKerelem, uzenet, { kapcsolat, sor, kuld, utkozesben: azonossag.utkozesben }) === 'elol') continue;
      const r = { entitas, atvette: false, utkozes: true, kapott: 0, uj: 0, ...(tar ? {} : { esemenyek: [] }),
        bajtKuldott: kapcsolat.bytesWritten, bajtKapott: kapcsolat.bytesRead };
      console.log('szeletKapcsolaton - VÉGE (ütközés: a társ kérelme ment elöl)', r);
      return r;
    }
    if (uzenet.uzenet === 'KESZ') {
      tiltva = uzenet.tiltva === 'zart';
      if (uzenet.meghivo === 'elfogyott') await meghivoElfogyottJelzes(azonossag.meghivoElfogyott);
      kesobb = Number.isInteger(uzenet.kesobb) && uzenet.kesobb > 0 ? uzenet.kesobb : null;
      break;
    }
    // ⭐ D93/3: a társ nem tud ellenőrizni minket — a tagsági csomagunkkal felelünk.
    if (uzenet.uzenet === 'KELL') { kuld(await tagsagValasz(azonossag)); continue; }
    if (uzenet.uzenet === 'ESEMENY') erkezett.push(uzenet.esemeny);
    // ⭐ D92/1 (c): a társ nem tartja, de továbbadja — a válasz később, `VALASZ`-ként jön.
    if (uzenet.uzenet === 'ATVESZEM') atvette = true;
    // A NYITAS-t (és bármi mást) átlépjük — lásd a fenti magyarázatot.
  }

  // ⚠️ UGYANAZ A KAPU, mint a rendes cserénél: ellenőrizetlen esemény innen sem kerül be. ⭐ D92/1 (c): tár NÉLKÜL
  // (a továbbító — K2: nem tartja meg) csak összegyűjtjük, és a hívó viszi tovább; a kérdező kapuja dönt.
  const beolvasztva = tar ? await beolvasztas(tar, erkezett, koino) : { uj: 0 };

  const eredmeny = {
    entitas,
    atvette,
    ...(tiltva ? { tiltva: true } : {}),
    ...(kesobb ? { kesobb } : {}),
    ...(tar ? {} : { esemenyek: erkezett }),
    kapott: erkezett.length,
    uj: beolvasztva.uj,
    bajtKuldott: kapcsolat.bytesWritten,
    bajtKapott: kapcsolat.bytesRead
  };
  console.log('szeletKapcsolaton - VÉGE', eredmeny);
  return eredmeny;
}

/**
 * ⭐⭐ D130 (④c3): a társ NYITÓ JELÉBŐL, amit a pótló a jelöltről tudni akar — a tartott kosarai (`knd` — a saját darabja, `knk` — a
 * segítő kosarai; a terhét a hívó számolja: `cimjegyzek.js` `nyitasTerhe`) és a tábla-aláírója. ⚠️ Az aláíró itt ELLENŐRIZETLEN: csak
 * a kopogtató témájához kell (a kiválasztott jelölt készülék-témáján jelentkezünk — ha hamis, legfeljebb nem talál meg).
 * @returns {{knd: string|null, knk: Array<string>, alairo: string|null}|null}
 */
function tarsKosarJele(n) {
  if (!n || typeof n !== 'object') return null;
  return {
    knd: typeof n.knd === 'string' ? n.knd.slice(0, 80) : null,
    knk: Array.isArray(n.knk) ? n.knk.filter((x) => typeof x === 'string').slice(0, KOINON_KOSAR_JEL_KORLAT) : [],
    alairo: typeof n.tabla?.alairo === 'string' && /^[A-Za-z0-9_-]{43}$/.test(n.tabla.alairo) ? n.tabla.alairo : null
  };
}

/**
 * ⭐⭐ EGY KÉRELEM (D92/6) EGY MÁR MEGNYITOTT KAPCSOLATON — a FEJLÉCEK és a TÖRZS (a szeletet a `szeletKapcsolaton`
 * kéri). A szállítás és a tartalom a hívóé: a minta-helyeket a `mintaValaszto` mondja meg (a gyökerek ismeretében),
 * a törzs fájljait a `blob`-ba hozza (ugyanazon a kapcsolaton, egymás után). ⚠️ Az ellenőrzés a hívóé
 * (`kerelem.js`): ez a függvény csak a menetet viszi.
 *
 * @param {Object} kapcsolat
 * @param {string} koino
 * @param {{fajta: string, kulcs: string, n?: number, m?: boolean, utan?: {p: number, az: string}}} kerelem
 * @param {Object} [beallitas] - `mintaValaszto(valasz) → kert`, `megvan` (a már meglévő esemény-azonosítók),
 *        `blob` és `korlat` (a törzshöz)
 * @returns {Promise<Object>} fejléceknél { valasz, kert, mintak, esemenyek }; törzsnél { lenyomatok, fajlok }
 */
export async function kerelemKapcsolaton(kapcsolat, koino, kerelem, beallitas = {}) {
  // ⭐ D102 (J3): a sorozatban ugyanaz a sor olvas tovább (a pufferben a következő üzenet már ott lehet).
  const sor = beallitas.sor ?? uzenetSor(kapcsolat);
  // ⭐ D124 ④: a kimenő a szélen át (a sorozatban a sor a kapcsolat közös nyelvét már tudja)
  const kuld = (u) => kapcsolat.write(JSON.stringify(sor.ki(u)) + '\n');
  // ⭐⭐ D124: a nyelvem — a jel az első kérelemben (a sorozat többi kérelme ugyanazon a kapcsolaton megy: ott már nem kell).
  const keszlet = nyelvKeszlet(beallitas);
  const sajatNy = sajatNyelv(beallitas);
  // ⭐ D102: a mélység (`m` — a válaszoló maga jár be) és a folytatás (`utan`) a `d` (a legjobb ág) helyett.
  const sajatKerelem = { uzenet: 'KERELEM', koino, fajta: kerelem.fajta, kulcs: kerelem.kulcs, n: kerelem.n, m: kerelem.m === true,
    ...(beallitas.nyelvetMondtam ? {} : nyelvJel(sajatNy)),
    ...(kerelem.utan ? { utan: kerelem.utan } : {}), ...(beallitas.sorozat ? { sorozat: true } : {}),
    ...(kerelem.az ? { az: kerelem.az, htl: kerelem.htl } : {}),
    // ⭐ D107 L4 (④c): a felajánlás terhe — a bejegyzések és a szerzőik tagsági kísérői.
    ...(kerelem.fajta === 'felajanlas' ? { bejegyzesek: kerelem.bejegyzesek ?? [], kiserok: kerelem.kiserok ?? [] } : {}),
    // ⭐ A kereső-réteg ⑤: a kérdés helye és szövege.
    ...(kerelem.fajta === 'kereses' ? { k: kerelem.k, s: kerelem.s ?? 0, darab: kerelem.darab ?? '0', kerdes: kerelem.kerdes } : {}),
    // ⭐⭐ D130 (④c3): a felkérés kérdezés-e (a pótló próba-felkérése — a megkérdezett nem jegyzi fel)
    ...(kerelem.fajta === 'felkeres' && kerelem.kerdes === true ? { kerdes: true } : {}),
    ...(beallitas.ki ? { ki: beallitas.ki } : {}),
    ...(beallitas.tabla ? { tabla: beallitas.tabla.kulcs, aa: beallitas.tabla.aa } : {}),
    // ⭐⭐ D141 (KÜ1): a sors — minden küldéskor új, és a VÉGÉN (lásd a szelet-kérést)
    sors: kerelemSorsa(beallitas.sors) };
  kuld(sajatKerelem);
  const bajt = () => ({ bajtKuldott: kapcsolat.bytesWritten, bajtKapott: kapcsolat.bytesRead });
  // A NYITAS-t (és bármi mást) átlépjük, amíg a válasz meg nem jön. ⭐ D93/3: a KELL-re a tagsági csomagunk megy.
  // ⭐⭐ D130 (④c3): a NYITAS-t meg is jegyezzük — a felkérés válaszához a társ tartott kosarai (a pótló ebből látja a terhét).
  let u;
  let tarsNyitas = null;
  for (;;) {
    u = await sor.kovetkezo();
    if (u.uzenet === 'NYITAS') tarsNyitas = u;
    // ⭐⭐ D124: a társ nyelve (a NYITAS-ából, vagy ütközésnél a kérelméből) — ha nincs közös, megnevezett hibával állunk meg.
    if (u.uzenet === 'NYITAS' || u.uzenet === 'KERELEM') await tarsNyelvenekEllenorzese(kapcsolat, sor, u, sajatNy, keszlet);
    if (u.uzenet === 'KELL') { kuld(await tagsagValasz(beallitas)); continue; }
    // ⭐ A ⑦ lelete: a társ is kérelemmel nyitott (`kerelemUtkozes`) — vagy mi megyünk elöl, vagy kiszolgáljuk, és a miénk vár.
    if (u.uzenet === 'KERELEM') {
      if (await kerelemUtkozes(sajatKerelem, u, { kapcsolat, sor, kuld, utkozesben: beallitas.utkozesben }) === 'elol') continue;
      return { kiszolgalta: false, utkozes: true, ...bajt() };
    }
    if (['FEJLECEK', 'TORZS', 'KESZ', 'ATVESZEM', 'FELAJANLASVALASZ', 'KERESESVALASZ', 'FELKERESVALASZ'].includes(u.uzenet)) break;
  }
  // ⭐ D92/1 (c): a társ nem tartja, de továbbadja — a válasz később, `VALASZ`-ként jön (lépésenként).
  if (u.uzenet === 'ATVESZEM') {
    for (;;) { const v = await sor.kovetkezo(); if (v.uzenet === 'KESZ') break; }
    return { kiszolgalta: false, atvette: true, ...bajt() };
  }
  if (u.uzenet === 'KESZ') {
    // ⭐ D109 (KK6): a tartó kerete most nem enged — a kérő ennyi ideig máshoz forduljon.
    const kesobb = Number.isInteger(u.kesobb) && u.kesobb > 0 ? u.kesobb : null;
    if (u.meghivo === 'elfogyott') await meghivoElfogyottJelzes(beallitas.meghivoElfogyott);
    return { kiszolgalta: false, ...(u.tiltva === 'zart' ? { tiltva: true } : {}), ...(kesobb ? { kesobb } : {}), ...bajt() };
  }

  // ⭐ A kereső-réteg ⑤: a kérdés válasza — utána a tartó KESZ-t mond.
  if (u.uzenet === 'KERESESVALASZ') {
    for (;;) { const v = await sor.kovetkezo(); if (v.uzenet === 'KESZ') break; }
    return { kiszolgalta: true, kereses: keresesValaszAlakja(u), ...bajt() };
  }
  // ⭐⭐ D130 (④c2): a felkérés válasza — utána a megkérdezett KESZ-t mond.
  if (u.uzenet === 'FELKERESVALASZ') {
    for (;;) { const v = await sor.kovetkezo(); if (v.uzenet === 'KESZ') break; }
    return { kiszolgalta: true, felkeres: felkeresValaszAlakja(u), jel: tarsKosarJele(tarsNyitas), ...bajt() };
  }
  // ⭐ D107 L4 (④c): a felajánlás válasza — utána a tartó KESZ-t mond.
  if (u.uzenet === 'FELAJANLASVALASZ') {
    for (;;) { const v = await sor.kovetkezo(); if (v.uzenet === 'KESZ') break; }
    return { kiszolgalta: true, felajanlas: felajanlasValaszAlakja(u), ...bajt() };
  }

  if (u.uzenet === 'FEJLECEK') {
    const valasz = u.valasz;
    const kert = beallitas.mintaValaszto ? beallitas.mintaValaszto(valasz) : {};
    kuld({ uzenet: 'MINTAKEREK', kert, megvan: beallitas.megvan ?? [] });
    let m;
    for (;;) { m = await sor.kovetkezo(); if (m.uzenet === 'MINTAK' || m.uzenet === 'KESZ') break; }
    if (m.uzenet === 'MINTAK') { for (;;) { const v = await sor.kovetkezo(); if (v.uzenet === 'KESZ') break; } }
    return { kiszolgalta: true, valasz, kert, mintak: m.mintak ?? {}, esemenyek: Array.isArray(m.esemenyek) ? m.esemenyek : [],
      ...bajt() };
  }

  // TÖRZS: a fájlok egymás után, ugyanazon a kapcsolaton (`nyitvaHagy`), a végén egy KESZ.
  // ⭐⭐ D119 (①b): ha a hívó megmondja, mit vár (`torzsElvart` — a saját tudásából: a koino-verzió kártya kódja a jegyzéke
  // szerint), a hosszú törzsből CSAK az elvártat hozzuk (és a megjött jegyzék után újra kérdezzük — a fájljai attól várhatók);
  // elvárás nélkül a régi 64-es határ. ⛔ Egy hamis tartó így nem tömhet tele ezernyi idegen fájllal.
  const elvartFv = typeof beallitas.torzsElvart === 'function' ? beallitas.torzsElvart : null;
  let elvart = elvartFv ? await elvartFv(kerelem.kulcs).catch(() => null) : null;
  // ⭐ D120: a törzs-határ a kérelem entitására (a hívótól — mi vállalt, mi kért): `korlat` (lenyomat → bájt | null) és `kihagy`
  // (a már ismerten határ fölötti, nem kért fájl — nem is kérjük)
  const szabaly = typeof beallitas.torzsSzabaly === 'function'
    ? await Promise.resolve(beallitas.torzsSzabaly(kerelem.kulcs)).catch(() => null) : null;
  const lenyomatok = (Array.isArray(u.lenyomatok) ? u.lenyomatok : [])
    .filter((l) => typeof l === 'string' && /^[A-Za-z0-9_-]{43}$/.test(l)).slice(0, elvart ? TORZS_KOD_KORLAT : 64);
  const fajlok = [];
  if (beallitas.blob) {
    // ⭐ D114 (T1): ha a hívó közös munka-jegyzéket ad (a valódi fájl-tárhoz), a törzs fájljai ugyanazon a
    // munkamegosztáson jönnek, mint a randevúké — egy másik tartótól épp jövő fájlhoz csatlakozunk, nem hozzuk újra. A
    // törzs egy kapcsolat, sorban: a helyet foglalja, de a korlát nem tartja vissza (`kotelezo`).
    const km = beallitas.kozosMunka ?? null;
    for (const l of lenyomatok) {
      if (elvart && !elvart.has(l)) continue;   // ⭐ D119: nem várt fájl — nem hozzuk
      if (await beallitas.blob.van(l)) { fajlok.push({ lenyomat: l, kesz: true, megvolt: true }); continue; }
      if (szabaly?.kihagy?.(l)) { fajlok.push({ lenyomat: l, kesz: false, kihagyva: true }); continue; }   // ⭐ D120
      const munka = km ? await km.belep(l, () => beallitas.blob.reszlegesSzeletek(l), { kotelezo: true }) : null;
      try {
        // ⭐ D120: a korlát fájlonként (a hívó tudja, mi vállalt és mi kért — a többi a törzs-határig)
        const fk = szabaly?.korlat ? szabaly.korlat(l) : null;
        const korlat = Number.isSafeInteger(fk) ? fk : beallitas.korlat;
        const r = await fajlHozatala(beallitas.blob, koino, l, async () => kapcsolat,
          // ⭐ D124: a kapcsolat nyelve már eldőlt (a társ NYITAS-a) — a fájl-kérés nem mondja újra, és nem is várja.
          { korlat, nyitvaHagy: true, sor, nyelvLatva: true,
            ...(munka ? { munka, adott: () => km.adott(l, beallitas.forras) } : {}) });
        fajlok.push({ lenyomat: l, kesz: r.kesz, ok: r.ok ?? null, ...(r.romlott ? { romlott: true } : {}),
          ...(Number.isSafeInteger(r.tulNagy) ? { tulNagy: r.tulNagy } : {}) });
        // ⭐ D119: a megjött jegyzék után a kód fájljai is várhatók
        if (elvart && r.kesz) elvart = (await elvartFv(kerelem.kulcs).catch(() => null)) ?? elvart;
      } finally {
        if (km) km.kilep(l);
      }
    }
  }
  try { kuld({ uzenet: 'KESZ' }); } catch { /* zárt */ }
  // ⭐ D109 (KK6): ha a tartó a keret miatt csak a fájlok egy részét adta, a többit később.
  const torzsKesobb = Number.isInteger(u.kesobb) && u.kesobb > 0 ? u.kesobb : null;
  return { kiszolgalta: true, lenyomatok, fajlok, ...(torzsKesobb ? { kesobb: torzsKesobb } : {}), ...bajt() };
}

/**
 * ⭐⭐ D102 (J3): EGY KÉRELEM-SOROZAT EGY KAPCSOLATON — a fejléc- és törzs-kérelmek egymás után (legfeljebb
 * `SOROZAT_KORLAT`), a végén `VEGE`. Ha a tartó egyet tilt (zárt koino, nem tag), a sorozat ott megáll (a többit úgysem
 * adná ki). A tartó a `sorozat` jelből tudja, hogy az első után is várjon.
 * @returns {Promise<Array<Object>>} kérelmenként a `kerelemKapcsolaton` eredménye (a meg sem kérdezettek nélkül)
 */
export async function kerelemSorozatKapcsolaton(kapcsolat, koino, kerelmek, beallitas = {}) {
  const sor = uzenetSor(kapcsolat);
  const lista = kerelmek.slice(0, SOROZAT_KORLAT);
  const eredmenyek = [];
  for (const [i, k] of lista.entries()) {
    // ⭐ D124: a nyelv-jel csak az első kérelemben megy (egy kapcsolat, egy nyelv).
    const r = await kerelemKapcsolaton(kapcsolat, koino, k, { ...beallitas, sor, sorozat: lista.length > 1,
      ...(i > 0 ? { nyelvetMondtam: true } : {}) });
    eredmenyek.push(r);
    // (a „később” után a sorozat megy tovább: a tartó a többire is röviden „később”-t mond, a kérő mindet megjegyzi)
    // ⭐ A ⑦: az ütközésben átengedtük a társ kérelmét — a sorozatunk a következő munkában jön (a társ már nem vár tőlünk többet).
    if (r.tiltva || r.utkozes) break;
  }
  if (lista.length > 1 && !eredmenyek.at(-1)?.tiltva && !eredmenyek.at(-1)?.utkozes) {
    // ⭐ D124 ④: a szélen át (a kapcsolat közös nyelvén)
    try { kapcsolat.write(JSON.stringify(sor.ki({ uzenet: 'VEGE' })) + '\n'); } catch { /* zárt */ }
  }
  return eredmenyek;
}

// ===================================
// ⭐⭐ D141 (KÜ1): A KÉRELEM SORSA
// ===================================

/** A sors bájtjai (9 bájt = 12 base64url jel — két kérelem jele gyakorlatilag soha nem egyforma). */
const SORS_BAJT = 9;

/**
 * Egy kérelem sorsa — minden küldéskor új véletlen jel (`kerelemUtkozes`: ha mindkét kérelem visz ilyet, ez dönt). A próbák rögzíthetik
 * (`beallitas.sors` — a `KOINO_SORS` környezeti változóból): így egy ütközés kimenete előre tudható.
 * @param {string|null} [rogzitett]
 * @returns {string}
 */
export function kerelemSorsa(rogzitett = null) {
  if (typeof rogzitett === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(rogzitett)) return rogzitett;
  const b = new Uint8Array(SORS_BAJT);
  globalThis.crypto.getRandomValues(b);
  return Buffer.from(b).toString('base64url');
}

/**
 * ⭐⭐ AZ ÜTKÖZÉS (a ⑦ terepi próba lelete, 2026-11-01): a társ is KÉRELEMMEL nyitott — egy munkában mindketten egymástól
 * kérünk (két „alap” készülék, mindkettő a másiknál lévőt kéri; az erdőbeli munkában a közös koino helyén a két fél egyszerre
 * lép). A kérő a társ kérelmét eddig átlépte, mint a NYITAS-t, és mindkét fél a tétlenségi óráig várt — mérve a terepen: fél
 * órán át kétpercenként „a másik fél nem válaszol”, a két kérelem egyike sem ment le.
 *
 * ⭐ A két fél UGYANAZT a két üzenetet látja (a sajátját és a társét — a JSON-alakjuk a vonalon oda-vissza ugyanaz), tehát
 * ugyanúgy dönt: a KISEBBIK (a függő kérelem véletlen azonosítója miatt gyakorlatilag pénzfeldobás) megy elöl — annak a kérője
 * tovább vár —, a nagyobbik kérő a társ kérelmét kiszolgálja ugyanazon a kapcsolaton (`utkozesben` — a hívó adja: a kérelem
 * koinojának példányával, ugyanaz az út, mint az erdőbeli átadásé), és a sajátja függőben marad (a következő munkában megy). Ha
 * nem tud kiszolgálni (nincs kiszolgálója, ismeretlen koino, vagy a két kérelem bájtra egyforma), `KESZ`-t mond, hogy a társ ne
 * várjon a tétlenségi óráig.
 * @returns {Promise<'elol'|'atengedtem'>}
 */
/**
 * ⭐⭐ D141 (KÜ1 — Csaba, 2026-12-15: „már majden fél órája próbálják a kapcsolódást, és a beléptetést”): AZ ÜTKÖZÉS DÖNTÉSE a két
 * üzenetből — mindkét fél ugyanezt számolja (a saját és a társ üzenete a vonalon oda-vissza ugyanaz). Eddig a két szöveg összevetése
 * döntött — de a két függő kérelem körről körre UGYANAZ, így mindig ugyanaz nyert: a terepen a meghívó kérelme (a belépő belépése)
 * minden körben várt, a belépőé (a tagsága) sosem teljesülhetett. ⭐ Ha mindkét kérelem sorsot visz, a sors dönt (próbálkozásonként új
 * pénzfeldobás); a régi programú társ (sors nélkül) a két szöveget veti össze — mi is azt számoljuk, különben a két fél másként döntene.
 * @param {Object} sajat - a mi kérelmünk (ahogy elküldtük)
 * @param {Object} masik - a társ kérelme (ahogy megjött)
 * @returns {'elol'|'atengedem'|'azonos'} megyünk-e elöl; `azonos`: bájtra egyforma (senki nem szolgál ki — mindkettő `KESZ`)
 */
export function utkozesDontese(sajat, masik) {
  const sorsok = typeof sajat?.sors === 'string' && typeof masik?.sors === 'string' && sajat.sors !== masik.sors;
  if (sorsok) return sajat.sors < masik.sors ? 'elol' : 'atengedem';
  const a = JSON.stringify(sajat), b = JSON.stringify(masik);
  return a < b ? 'elol' : (a > b ? 'atengedem' : 'azonos');
}

async function kerelemUtkozes(sajat, masik, { kapcsolat, sor, kuld, utkozesben }) {
  const dontes = utkozesDontese(sajat, masik);
  if (dontes === 'elol') {
    console.log('kerelemUtkozes - a mi kérelmünk megy elöl', { fajta: sajat.fajta, tarse: masik.fajta });
    return 'elol';
  }
  let kiszolgalt = null;
  if (dontes === 'atengedem' && typeof utkozesben === 'function') {
    try { kiszolgalt = await utkozesben(masik, { kapcsolat, sor }); }
    catch (hiba) { console.warn('kerelemUtkozes - a társ kérelmét nem sikerült kiszolgálni', { ok: hiba.message }); }
  }
  if (!kiszolgalt) { try { kuld({ uzenet: 'KESZ' }); } catch { /* zárt */ } }
  console.log('kerelemUtkozes - a társ kérelme ment elöl', { tarse: masik.fajta, kiszolgaltuk: !!kiszolgalt });
  return 'atengedtem';
}

/**
 * ⭐ D93/3: a `KELL`-re adott válasz — a tagsági csomagunk (ha van; ha nincs, üresen — a társ így is dönt). ⭐⭐ D122: és ha egy
 * meghívóval léptünk be, és még nem vagyunk tagok, a meghívó bizonyítéka (a kérelem útján is — lásd a kiszolgáló kérelem-ágát).
 */
async function tagsagValasz(azonossag) {
  let csomag = null;
  try { csomag = typeof azonossag?.tagsagiCsomag === 'function' ? await azonossag.tagsagiCsomag() : null; }
  catch (hiba) { console.warn('tagsagValasz - a tagsági csomag nem elérhető', { ok: hiba.message }); }
  let meghivo = null;
  try { meghivo = typeof azonossag?.meghivoBizonyitek === 'function' ? meghivoBizonyitekAlakja(await azonossag.meghivoBizonyitek()) : null; }
  catch (hiba) { console.warn('tagsagValasz - a meghívó bizonyítéka nem elérhető', { ok: hiba.message }); }
  return { uzenet: 'TAGSAG', ...(csomag ? { csomag } : {}), ...(meghivo ? { meghivo } : {}) };
}

/** ⭐⭐ D122: a meghívó bizonyítékának ALAKJA (`{ i, b }`, egyenként ≤ 64 jel) — a tartalmát a hívó ellenőrzi; különben null. */
/**
 * ⭐ (2026-12-10 — Csaba: Éva Lea meghívóját kapta): a kiszolgáló azt mondta, a meghívóm már ELFOGYOTT (más felhasználta, vagy
 * visszavonták, lejárt) — a hívó feljegyzi (a lap és a `tagsag` kimondja). A vonal semmit nem tud a meghívókról: csak továbbad.
 * @param {Function|undefined} fv - a hívó visszahívása
 */
async function meghivoElfogyottJelzes(fv) {
  if (typeof fv !== 'function') return;
  try { await fv(); } catch (hiba) { console.warn('vonal - a meghívó elfogyásának feljegyzése nem ment', { ok: hiba.message }); }
}

function meghivoBizonyitekAlakja(m) {
  return m && typeof m === 'object' && typeof m.i === 'string' && m.i.length <= 64 && typeof m.b === 'string' && m.b.length <= 64
    ? { i: m.i, b: m.b } : null;
}

/**
 * ⭐⭐ D92/1 (c): EGY VÁLASZ VISSZAVITELE — annak, akitől a kérelmet kaptuk (D87: lépésenként). A társ `parbeszed`-je
 * az első üzenetből (`VALASZ`) látja, hogy nem cserét kezdünk.
 * @returns {Promise<{bajtKuldott: number, bajtKapott: number}>}
 */
export async function valaszKapcsolaton(kapcsolat, koino, valasz, beallitas = {}) {
  const sor = uzenetSor(kapcsolat);
  // ⭐⭐ D124: a nyelvem a válaszban, és a társé a NYITAS-ából — ha nincs közös, megnevezett hibával állunk meg. (A `VALASZ` első
  // üzenet: a szél nem fordítja; a társ `KESZ`-e a közös nyelv alakjában jön, a sor fordítja.)
  const keszlet = nyelvKeszlet(beallitas);
  const sajatNy = sajatNyelv(beallitas);
  kapcsolat.write(JSON.stringify({ uzenet: 'VALASZ', koino, ...valasz, ...nyelvJel(sajatNy) }) + '\n');
  for (;;) {
    const u = await sor.kovetkezo();
    if (u.uzenet === 'NYITAS') await tarsNyelvenekEllenorzese(kapcsolat, sor, u, sajatNy, keszlet);
    if (u.uzenet === 'KESZ') break;
  }
  return { bajtKuldott: kapcsolat.bytesWritten, bajtKapott: kapcsolat.bytesRead };
}

/**
 * ⭐ D91: a társ RESZVETEL-jéből a raj — CSAK az eltérő szeletekről (amit mindketten láttunk), korlátosan, és a
 * rossz alakút eldobva (bizalom nem jár vele: egy tipp legfeljebb elérhetetlenséget okoz).
 */
export function rajAlakja(u, mind) {
  // ⛔ A gyökér nem vállalás (D90) — onnan sem vállalást, sem tippet nem fogadunk el (a vonalon a gyökér kulcsa
  // `GYOKER_KULCS`, a tárban '').
  const gyoker = (k) => k === '' || k === GYOKER_KULCS;
  const vallal = (Array.isArray(u.vallal) ? u.vallal : [])
    .filter((k) => typeof k === 'string' && !gyoker(k) && mind.has(k));
  const tippek = {};
  if (u.raj && typeof u.raj === 'object' && !Array.isArray(u.raj)) {
    for (const [k, lista] of Object.entries(u.raj)) {
      if (gyoker(k) || !mind.has(k) || !Array.isArray(lista)) continue;
      // ⚠️ Előbb szűr, aztán korlátoz (a rossz tipp ne szorítsa ki a jót) — és a feldolgozás is korlátos.
      const jo = lista.slice(0, 12).filter((t) => t && typeof t.h === 'string' && t.h.length <= 64
        && Number.isInteger(t.p) && t.p > 0 && t.p < 65536
        && (t.a === undefined || (typeof t.a === 'string' && /^[A-Za-z0-9_-]{43}$/.test(t.a))))
        .slice(0, 3)
        .map((t) => ({ ...(t.a ? { a: t.a } : {}), h: t.h, p: t.p }));
      if (jo.length) tippek[k] = jo;
    }
  }
  return { vallal, tippek };
}
