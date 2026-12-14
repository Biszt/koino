// js/allapot/pakli.js

// Felelősség: EGY OLDALNYI KÁRTYÁT adni a pakliból — soha nem az egészet.
//
// ===== ⛔⛔ EZ A SZAKASZ 5 GERINCE (9. szabály) =====
//
// A prototípusban a `GET /api/pakli/` Mongo-lekérdezés volt, szerver-oldali rendezéssel.
// A P2P koinoban az állapot **számítás** az eseményekből — és a mai számítás az ÖSSZES
// eseményt kapja (`koinoEsemenyei`). ⚠️ **Ez az utolsó megmaradt nem-skálázó út a
// programban**, amit a Szakasz 3 szándékosan meghagyott a kis koinonak.
//
// ⭐ **Ha a felület „paklit" kérne, bebetonozná.** Ezért a kérdés alakja itt dől el, és
// ezért kellett az 5.2-nek az 5.3 (a kártyák) ELÉ kerülnie: a kártya alakja attól függ,
// mit tud kérni a lap.
//
// 🔍 A 9. szabály próbája — *„ez mit csinál egymilliárd e-embernél?"*:
//
//   · az ILLESZTÉS milliárdos: a hívó **egy oldalt** kér, kurzorral, korlátos darabszámmal,
//     és a válasz **nem hordozza a szövegeket** (azok külön kérdésre jönnek);
//   · a MEGVALÓSÍTÁS ma egyszerű: kiszámolja az állapotot, rendez, és szeletel. ⭐ Ez a
//     9. szabály szerint rendben van — *a szerkezet az első naptól milliárdos, a
//     megvalósítás mögötte lehet egyszerű* —, mert **kicserélhető anélkül, hogy egyetlen
//     hívó változna**. Pontosan úgy, ahogy a 3.2-ben a tár-illesztő.
//
// ===== ⭐⭐ A HORGONY: MIÉRT NEM CSÚSZIK EL A LAPOZÁS =====
//
// A rendezés kulcsa **változhat két lekérés között** — valaki tudatpontot rendez, és egy
// kártya átugrik a lapok határán: kimarad, vagy kétszer jelenik meg. Ez nem elméleti, a
// tudatpont épp attól él, hogy bármikor átrendezhető.
//
// ⭐ A koinoban van rá egy szép válasz, ami máshol nincs: **a tár hozzáfűzhető, tehát az
// első N esemény halmaza SOHA nem változik.** A lapozás ezért egy **horgonyhoz** kötődik —
// „az állapot, ahogy az első N eseményből látszott" —, és a további oldalak ugyanabból a
// képből jönnek. *Nem az időt fagyasztjuk be, hanem a bemenetet.*
//
// ⚠️ **A horgony HELYI FELJEGYZÉS, nem esemény** (3. szabály): sosem terjed, semmit nem
// dönt el a koinoban, és két készüléken mást jelent — ugyanaz a fajta, mint a `tarsak.js`
// `utoljara` mezője. Csak arra való, hogy EGY lapozás önmagával konzisztens maradjon.
//
// ⭐ És ami közben történt, azt **megmondjuk, nem elhallgatjuk**: az `ujdonsag` mező jelzi,
// hogy a horgony óta érkeztek események. A felület felajánlhatja a frissítést — de nem
// keverjük némán két kép sorait egymás közé.
//
// Használják: a felület kezelője (`koino.js`), és bármely másik kliens.

import { koinoEsemenyei, koinoBemenete } from '../tar/esemenyTar.js';
// ⭐⭐ D118 (③): a koino képe két rétegben (a múlt az ős szabályaival, a jelen a koinoéval).
import { koinoKepe } from './ketReteg.js';
import { programFrissitesekRaTetele } from './programFrissites.js';   // ⭐ D132 (④d — KV7): a programfrissítés-kártyák kódja
import { szetosztottPontok } from './allapotSzamitas.js';
import { TUDATPONT_KERET } from './szabalyok.js';
import { ALAP_KUSZOBOK, sajatSzavazat } from './javaslatSzamitas.js';
import { szovegFeloldasa, szovegHivatkozasE } from '../esemeny/szovegDarab.js';

/** ⭐ D120: a hivatkozások által bemondott törzs-méret (a szöveg `torzs`-a + a kártya kódjáé) — null, ha egyik sem mondja. */
function torzsMerete(entitas) {
  const m = (h) => (szovegHivatkozasE(h) && Number.isSafeInteger(h.torzs) ? h.torzs : 0);
  return (m(entitas?.szoveg) + m(entitas?.koinoVerzio?.kod)) || null;
}
import { osszPontokSzamitasa, gyerekJegyzek, ismertAlattaSzamitasa } from './osszPont.js';
// ⭐ D102: a gyökér kulcsa a fejléc-tudásban (a kérelem válasza ez alatt jegyzi a gyökér gyerekszámát és levágását) — egy
// forrásból, a csere rétegéből (csak az állandó; hálózatot nem hoz).
import { GYOKER_KULCS as GYOKER_TUDAS_KULCS } from '../csere/szeletEgyeztetes.js';
import { pillanatkep } from './ertesites.js';
// ⭐ (Csaba, 2026-10-23: „(B) Az első 200-at”) — a Struktúra magától annyit kér, mint egy alapbeállítású felderítés.
import { FELDERITES_ALAP } from './felderites.js';
// ⭐⭐ D129 (③): a kézikönyv a pakli képében (a program alap-tartalma — a pakli nem a mag része)
import { kezikonyvesE } from '../esemeny/koinoSzabalyok.js';
import { programAlapTartalma, kezikonyvKepbe, programJavaslatai } from '../kezikonyv/kezikonyv.js';
import { KOINON } from '../esemeny/rendszerEntitas.js';
import { koinoLetszama } from './koinoLetszam.js';   // ⭐⭐ D134 (K6 (A)): a koino létszáma (ma ismeretlen — az ET-8 hozza)
import { eemberekBecenevei } from './eemberNeve.js';  // ⭐⭐ D140 (RA2): a profil beceneve a kulcs helyett

/**
 * ⭐ D72 (2026-09-26): a javaslatok változásaiban a SZÖVEG-HIVATKOZÁS feloldása — a felület
 * szöveget vár, nem lenyomatot. ⚠️ Laponként korlátos munka (egy lapon korlátos számú kártya),
 * és a lista maga továbbra sem hordoz gondolat-szöveget (5.2). Ami még nincs meg, azt kimondjuk
 * (`szovegHianyzik`), nem hallgatjuk el (D19).
 */
async function valtozasFeloldasa(valtozas, darabOlvas) {
  if (!valtozas || typeof valtozas !== 'object' || !szovegHivatkozasE(valtozas.szoveg)) return valtozas;
  const f = await szovegFeloldasa(valtozas.szoveg, darabOlvas);
  return { ...valtozas, szoveg: f.szoveg, ...(f.hianyzik ? { szovegHianyzik: true, szovegLenyomat: f.lenyomat } : {}) };
}

// ===================================
// A PARAMÉTEREK
// ===================================

// A négy rendezés — ugyanaz a négy, amit a prototípus `RendezesModal`-ja kínál, hogy a
// felület átemelésekor ne kelljen fordítani.
export const RENDEZESEK = ['hierarchikus', 'ido', 'sajatPont', 'agazatiPont'];

export const ALAP_DARAB = 20;

// ⛔ A FELSŐ KORLÁT NEM UDVARIASSÁG, HANEM A 9. SZABÁLY. Enélkül a hívó `darab=999999999`-cel
// visszakérhetné az egész paklit, és az illesztés máris azt jelentené, hogy „add ide mindet".
export const MAX_DARAB = 100;

/** A Részletes adatok szerkesztő-listája legfeljebb ennyi (9. szabály — egy sokszor módosított gondolatnál se nőjön a válasz). */
export const SZERKESZTO_KORLAT = 20;

// ===================================
// A NÉZET — a horgonyhoz tartozó kép gyorsítótára
// ===================================

/**
 * Új, üres pakli-nézet.
 *
 * ⭐ MIÉRT SZABAD GYORSÍTÓTÁRAZNI? Mert a horgony **befagyasztott bemenetet** jelöl: az
 * első N esemény halmaza soha nem változik, tehát a belőle számolt kép sem. Ugyanaz az
 * érvelés, mint az `identitas.js` gyorsítótáránál (D47).
 *
 * ⚠️ Egyetlen képet tartunk — a legutóbbit. Egy lapozás végigmegy ugyanazon a horgonyon,
 * tehát ennyi elég; és így nem nő korlátlanul.
 *
 * ⭐ D95/1: az `osszegzesek` (ha van) az ellenőrzött lezárási összegzéseket adja a döntés-számításnak — a nagy szeletű
 * részek döntése az összegző tartónál ebből jön, ugyanúgy, mint a parancssorban (`koino.js` `kepetKeszit`).
 * @param {Object} [beallitas]
 * @param {Function|null} [beallitas.osszegzesek] - async () → Map('javaslat|entitás' → { osszegzes, allas })
 * @param {Function|null} [beallitas.tartott] - async () → Set (a vállalt szeleteim) vagy null („mindent”) — a szigorú (b)
 *   alatt a D14 csak a tartott szeletre ítél (72. mérés: a csak születéséből ismert gondolat különben eltűnne a lapról is)
 */
export function ujPakliNezet({ osszegzesek = null, tartott = null } = {}) {
  return { horgony: null, kep: null, szamitasok: 0, osszegzesek, tartott };
}

// ===================================
// A KÁRTYA — amit a lista visz
// ===================================

/**
 * Egy entitásból kártya-adat.
 *
 * ⛔⛔ A SZÖVEG SZÁNDÉKOSAN NINCS BENNE. Egy lista húsz kártyája húsz teljes gondolat-
 * szöveget jelentene — az a válasz mérete, ami a 6. szabály KEMÉNY felébe ütközik (az
 * adat-csomag utazik, a program nem). A szöveget a `GET /api/pakli/szoveg/:tipus/:id`
 * hozza, kártyánként, amikor tényleg kell.
 */
/**
 * Egy besorolás-hivatkozás feloldása: azonosító → { azonosito, nev, ikon }.
 *
 * ⭐ MIÉRT ITT, ÉS NEM A LAPON? Mert ez **keresés az állapotban**, vagyis számítás — a
 * vékony lap elve szerint a programé. A lap csak rajzol.
 *
 * ⚠️ A HIÁNY NEM HIBA (D19): ha a kategória még nem érkezett meg hozzánk, `null`-t adunk,
 * és a kártya egyszerűen nem mutat besorolást. Nem találunk ki nevet, és nem is jelezzük
 * vádként.
 */
function besorolas(entitasok, azonosito) {
  if (typeof azonosito !== 'string') return null;
  const e = entitasok.get(azonosito);
  if (!e) return null;
  return { azonosito, nev: e.cim ?? null, ikon: e.ikon ?? null };
}

/**
 * ⭐⭐ D85/4 (Csaba, 2026-10-02): AZ EGYEZMÉNY UGYANAZ AZ ENTITÁS, MINT A JAVASLAT — ÚJ FÁZISBAN.
 *
 * Ugyanaz az azonosító, ugyanazok a pontok, ugyanaz a hely a fában — csak a döntés lezárult.
 * *(A szabály-réteg már 2026-09-07 óta így kezeli: `szabalyok.js`, `TILTOTT_MUVELETEK`.)* Eddig a
 * kártya mégis `Javaslat` típust mondott, ezért a felület `EgyezmenyKartya`-ja soha nem jelent
 * meg. ⚠️ A típust a DÖNTÉS adja (`javaslatSzamitas.js`), nem az entitás: az entitás a
 * létrehozásakori típusát viszi (`Javaslat`), mert a fázis időfüggő (`most`), az állapot nem.
 *
 * @param {Object} entitas
 * @param {Object|null} dontes - a `javaslatokSzamitasa` eredményének eleme
 * @returns {string}
 */
function kartyaTipusa(entitas, dontes) {
  return entitas.tipus === 'Javaslat' && dontes?.statusz === 'elfogadva' ? 'Egyezmeny' : entitas.tipus;
}

/**
 * ⭐ D85/5: egy javaslat-entitás DÖNTÉSE. Egy érintettnél a javaslaté (ugyanaz az azonosító); a
 * töredéknél a CSOPORTÉ — a döntés a csoport azonosítója alatt van (`javaslatSzamitas.js`), a töredék
 * csak a saját RÉSZÉT mutatja belőle.
 */
function entitasDontese(entitas, javaslatok) {
  return javaslatok?.get(entitas?.toredek?.csoport ?? entitas?.azonosito) ?? null;
}

// ===================================
// ⭐⭐ D138 ②: A KÁRTYA DÁTUMA — az utolsó tartalmi módosítás
// ===================================
//
// A prototípus kártyájának fejlécén 📅 a módosítás napja áll, és a SZÍNE a szülőhöz méri (`Kartya._datumFejlecElem` — bájtra a
// prototípusé, a lapon is): piros, ha a kártya a szülő utolsó módosítása ELŐTTRŐL való (a szülő azóta változott), zöld, ha utána.
// Eddig a program nem adta a két mezőt, és a dátum nem látszott. Csaba (2026-12-14, (A)): mint a prototípusban (`modositasiVegrehajto.js`),
// csak a TARTALMI módosítás számít — egy végrehajtott szerkesztési egyezmény `Modositas` művelete (cím, szöveg, típus, kategóriák —
// D133); az áthelyezés és az egyesítés nem. Az ideje a döntés lezárása (a javaslat ideje + a számított döntési idő); ha nem volt
// módosítás, a létrehozás (a szerző órája). ⭐ EGY forrás: a „Részletes adatok” „Módosítva” sora is ebből jön (`entitasReszletei`).
//
// ⚠️ 9. szabály: kép-építésenként EGYSZER (a végrehajtások listáján — minden számítás új listát ad), nem kártyánként végigszűrve.
const modositasIdokTara = new WeakMap();

/**
 * Entitásonként az utolsó végrehajtott tartalmi módosítás (`Modositas`) lezárásának ideje.
 * @param {Object} kep - a `kepetKerni` eredménye (`szerkesztesiAlkalmazasok`, `javaslatok`)
 * @returns {Map<string, number>}
 */
function modositasIdok(kep) {
  const lista = kep?.szerkesztesiAlkalmazasok;
  if (!Array.isArray(lista)) return new Map();
  let idok = modositasIdokTara.get(lista);
  if (idok) return idok;
  idok = new Map();
  for (const a of lista) {
    if (a.muvelet !== 'Modositas') continue;
    const ido = kep.javaslatok?.get(a.javaslat)?.lezarasIdeje;
    if (Number.isFinite(ido)) idok.set(a.erintett, Math.max(idok.get(a.erintett) ?? ido, ido));
  }
  modositasIdokTara.set(lista, idok);
  return idok;
}

/** Egy entitás dátuma a kártyán: az utolsó tartalmi módosítása, ha nincs, a létrehozása. */
function kartyaDatuma(entitas, idok) {
  return idok.get(entitas.azonosito) ?? entitas.letrehozva ?? null;
}

/**
 * @param {Map<string, number>|null} [modositasok] - ⭐⭐ D138 ②: a `modositasIdok(kep)` — ha nincs megadva, a kártya dátum nélkül megy
 *   (inkább semmi, mint egy rossz szín)
 */
function kartya(entitas, agazatiPont, en, entitasok, dontes = null, modositasok = null) {
  // ⭐ D85/5: a töredék kártyája a SAJÁT részét mutatja (művelet, érintett, számok) — a státusz, a
  // határidő és az egyezmény a csoporté (a csoport egyben dől el, ÉS-sel).
  const resz = entitas.toredek ? (dontes?.reszek?.[entitas.toredek.sorszam - 1] ?? null) : null;
  const o = resz ?? dontes;
  return {
    azonosito: entitas.azonosito,
    tipus: kartyaTipusa(entitas, dontes),
    cim: entitas.cim,
    szulo: entitas.szulo,

    // ----- A BESOROLÁS, FELOLDVA (5.4) -----
    // A kártya nevet és ikont mutat, nem azonosítót — tehát a feloldás ide tartozik.
    ikon: entitas.ikon ?? null,
    gondolatTipus: besorolas(entitasok, entitas.gondolatTipus),
    kategoriak: (entitas.kategoriak ?? [])
      .map((k) => besorolas(entitasok, k))
      .filter((k) => k !== null),
    szerzo: entitas.szerzo,
    letrehozva: entitas.letrehozva,
    // ⭐⭐ D138 ②: a fejléc 📅 dátuma, és a színéhez a szülőé — ha a szülőt ez a készülék nem ismeri (vagy nincs), null: a szín
    // semleges (D19 — a rendszer bejelentő, nem bíró: nem találunk ki)
    ...(modositasok ? {
      modositva: kartyaDatuma(entitas, modositasok),
      szuloModositva: entitas.szulo && entitasok.has(entitas.szulo) ? kartyaDatuma(entitasok.get(entitas.szulo), modositasok) : null
    } : {}),
    osszesPont: entitas.osszesPont,
    agazatiPont,
    hozzajarulok: entitas.hozzajarulok.size,

    // ⭐ AMIT ÉN TETTEM RÁ. A kártya külön jelzi a saját pontodat — és ehhez tudni kell,
    // ki vagy. ⚠️ A `pakli.js` ezt nem találhatja ki: a hívó adja meg (`beallitas.szerzo`),
    // mert a személyazonosság a kulcs-rétegé, nem az állapoté.
    sajatPont: en ? (entitas.hozzajarulok.get(en)?.pont ?? 0) : 0,
    // ⭐⭐ D119 (①b): a koino-verzió kártya a gyermeket és a kódot nevezi meg (a lap a „Kód” fület ebből építi).
    ...(entitas.koinoVerzio ? { koinoVerzio: entitas.koinoVerzio } : {}),
    // ⭐⭐ D120: a TÖRZS mérete (a hivatkozásból — a szerző bemondása): a szöveg és a fájljai, a kártyánál a kód is. A fejlécen
    // ebből látszik, mekkora, mielőtt kérném; csak ha a hivatkozás mondja (fájl nélkül a törzs maga a szöveg — nem jelezzük).
    ...(torzsMerete(entitas) ? { torzsMeret: torzsMerete(entitas) } : {}),

    // ----- ⭐ A DÖNTÉS, HA EZ EGY JAVASLAT -----
    //
    // ⚠️ KÉT RÉTEG, EGY AZONOSÍTÓ. A javaslat **entitás** (tudatpont, küszöbök, gyerekek —
    // ez a fenti rész) ÉS **döntés** (szavazatok, státusz, egyezmény — ez itt). A kettő
    // ugyanarra az azonosítóra vonatkozik, de más réteg számolja: az entitást az
    // `allapotSzamitas.js`, a döntést a `javaslatSzamitas.js`.
    javaslat: dontes ? {
      fajta: dontes.fajta,                  // 'szerkesztesi' | 'altalanos' (D27)
      muvelet: o.muvelet,
      erintett: resz ? resz.entitas : dontes.erintett,
      erintettCim: entitasok.get(resz ? resz.entitas : dontes.erintett)?.cim ?? null,
      // ⭐ D85/5: a töredék helye a csoportban (a prototípus „1/6”-ja); egy érintettnél null.
      toredek: entitas.toredek ?? null,
      // ⭐⭐ MINDEN ÉRINTETT (2026-09-07) — a fenti kettő az ELSŐ érintett összefoglalója,
      // hogy a régi kártya-kód ne törjön; a teljes igazság ez a lista. ⚠️ A művelet
      // entitásonkénti: egy csomagban az egyik módosul, a másik áthelyeződik.
      erintettek: (dontes.erintettek ?? []).map((r) => ({
        entitas: r.entitas,
        muvelet: r.muvelet,
        cim: entitasok.get(r.entitas)?.cim ?? null,
        valtozas: r.valtozas ?? null
      })),
      valtozas: o.valtozas ?? null,
      indoklas: dontes.indoklas ?? null,
      statusz: dontes.statusz,
      dontesiIdo: dontes.dontesiIdo,
      lezarasIdeje: dontes.lezarasIdeje,

      // ⭐ EZRELÉKBEN, mert a koino egész aritmetikával számol (kerekítés soha ne
      // dönthessen el szavazást). A százalékra váltás a felület dolga.
      tamogatottsagEzrelek: o.tamogatottsagEzrelek,
      ellenzoiEzrelek: o.ellenzoiEzrelek,
      tartozkodoiEzrelek: o.tartozkodoiEzrelek,
      reszveteliEzrelek: o.reszveteliEzrelek,
      bizonyossagiMutato: o.bizonyossagiMutato,

      tamogatok: o.tamogatok,
      ellenzok: o.ellenzok,
      tartozkodok: o.tartozkodok,
      szavazok: o.szavazok,
      nevezo: o.nevezo,
      kesoiSzavazatok: dontes.kesoiSzavazatok,

      // ⭐ SZAVAZHATOK-E? A döntés bemenete az ÉRINTETT entitás tulajdonosainak köre —
      // nem a javaslaté. (Aki a gondolatot tartja, az dönt a sorsáról.)
      //
      // ⛔⛔ TÖBB ÉRINTETTNÉL: ELÉG AZ EGYIKEN BENT LENNI. A döntés ugyanis
      // érintettenként külön dől el (töredék-modell), és a prototípus `szavazatService`-e
      // is így csinálja: végigmegy a töredékeken, a jogosultakra leadja a szavazatot, a
      // többit **átugorja** — hibát csak akkor dob, ha egyikre sem jogosult.
      // ⚠️ A SZEREP nem számít: a prototípus jogosultság-ellenőrzése csak pontot néz, és
      // a szavazás maga billenti aktívvá a szavazót. A passzív figyelő tehát szavazhat.
      // ⚠️ Ez CSAK a felület előzetes jelzése; a valódi szabály a számításban van
      // (`javaslatSzamitas.js`) — a felület a másik gépen nem véd semmitől.
      szavazhatok: (() => {
        if (!en) return false;
        if (resz) return (entitasok.get(resz.entitas)?.hozzajarulok.get(en)?.pont ?? 0) > 0;
        const kik = (dontes.erintettek ?? []).map((r) => r.entitas);
        const lista = kik.length ? kik : [dontes.erintett];
        return lista.some((az) => (entitasok.get(az)?.hozzajarulok.get(en)?.pont ?? 0) > 0);
      })(),

      // ⭐⭐ A RÉSZEK — érintettenként egy döntés, saját küszöbökkel és szavazói körrel.
      // A kártya a fenti összefoglaló számokat mutatja (az ELSŐ részé), a részletek-nézet
      // viszont meg tudja mutatni, hol hogyan áll — és melyik rész buktatja el az egészet.
      reszek: (dontes.reszek ?? []).map((r) => ({
        entitas: r.entitas,
        muvelet: r.muvelet,
        cim: entitasok.get(r.entitas)?.cim ?? null,
        tamogatok: r.tamogatok,
        ellenzok: r.ellenzok,
        tartozkodok: r.tartozkodok,
        szavazok: r.szavazok,
        nevezo: r.nevezo,
        tamogatottsagEzrelek: r.tamogatottsagEzrelek,
        reszveteliEzrelek: r.reszveteliEzrelek,
        kuszobTeljesul: r.kuszobTeljesul,
        lezarasIdeje: r.lezarasIdeje,
        // ⭐ Szavazhatok-e EBBEN a részben? (A felület megmutathatja, mi az, amiben nem.)
        szavazhatok: en ? (entitasok.get(r.entitas)?.hozzajarulok.get(en)?.pont ?? 0) > 0 : false
      })),

      // ⭐⭐ D134 (10.): az ÁLTALÁNOS egyezmény élő állása is (a lezárás utáni szavazatokkal) — a kártya „most:” sora; ha a döntés
      // csak az ellenőrzött összegzésből ismert, a mostani állás nem ismert (`eloAllasIsmert: false`)
      egyezmeny: dontes.egyezmeny ? { megszuletett: dontes.egyezmeny.megszuletett,
        ...(dontes.fajta === 'altalanos' ? { eloAllas: dontes.egyezmeny.eloAllas ?? null,
          eloAllasIsmert: dontes.egyezmeny.eloAllasIsmert ?? null } : {}) } : null
    } : null,

    // ⚠️ Nincs `szoveg` — lásd fent.
    vanSzoveg: entitas.szoveg !== null && entitas.szoveg !== undefined
  };
}

// ===================================
// AZ ÁGAZATI PONT — a fa alulról felfelé
// ===================================

/**
 * Minden entitáshoz: a saját pontja + a leszármazottaié.
 *
 * ⚠️ Az `allapotSzamitas.js` `agMeretSzamitasa` ugyanezt a bejárást csinálja, de a
 * **tárolási vállalásra** (`meret`), nem a pontra. Nem írtam át azt a függvényt, mert a
 * mag viselkedését változtatná; itt a pakli a saját kérdését teszi fel.
 *
 * ⚠️⚠️ ÉS EGY ŐR, AMI NEM DÍSZ: a `szulo`-lánc **körbe mutathat** (a→b→a). Nem szabályos,
 * de egy hibás vagy rosszindulatú esemény előállíthatja, és egy naiv bejárás **végtelen
 * ciklusba** futna. A látogatott halmaz ezt zárja ki.
 */
function agazatiPontok(entitasok, bemondasok = new Map(), tartott = null) {
  // ⭐⭐ D92/5 (2026-10-03): EGY FORRÁS — az össz-pont (`osszPont.js`). Eddig a pakli a saját bejárásával számolta;
  // most ugyanaz a számítás adja, amit a kérelem fejlécei is mondanak (különben a nézet és a kérelem más össz-pontot
  // mutatna). A nem tartott entitásnál a bemondott össz-pont számít (ha a hívó adja) — ⛔ D101 ④: a `tartott`-tal akkor
  // is, ha a saját pontjait ismerjük.
  return new Map([...osszPontokSzamitasa(entitasok, bemondasok, tartott)].map(([az, o]) => [az, o.osszPont]));
}

/** ⛔ D101 ④: a nézet tartott szeleteinek kérdése (null: „mindent” mód — mindent tartok, a bemondás nem kell). */
async function tartottKerdes(nezet) {
  const t = typeof nezet?.tartott === 'function' ? await nezet.tartott() : null;
  return t ? (az) => t.has(az) : null;
}

/**
 * A hierarchikus rendezés kulcsa: a gyökértől idáig vezető út, összefűzve.
 *
 * ⭐ Miért út, és nem mélység? Mert **összehasonlítható**: a szöveges rendezés pontosan a
 * mélységi bejárást adja vissza, tehát a gyerek mindig a szülője után jön, és a testvérek
 * együtt maradnak. És mert **kurzorozható** — a kurzornak összehasonlítható érték kell.
 */
function utvonalak(entitasok) {
  const eredmeny = new Map();
  for (const e of entitasok.values()) {
    const ut = [e.azonosito];
    const latott = new Set([e.azonosito]);
    let szulo = e.szulo;
    while (szulo && entitasok.has(szulo) && !latott.has(szulo)) {
      latott.add(szulo);
      ut.unshift(szulo);
      szulo = entitasok.get(szulo).szulo;
    }
    eredmeny.set(e.azonosito, ut.join('/'));
  }
  return eredmeny;
}

// ===================================
// A SORREND
// ===================================

/**
 * Két elem sorrendje. Negatív, ha `a` előbb jön.
 *
 * ⭐ A HOLTVERSENYT MINDIG az azonosító dönti el, **növekvő irányban, a rendezés irányától
 * függetlenül**. Ez nem részletkérdés: enélkül a sorrend nem szigorú (két azonos pontú
 * kártya sorrendje esetleges lenne), és a kurzor vagy kihagyna, vagy ismételne.
 *
 * ⚠️ És csak EGÉSZ SZÁMOT vagy SZÖVEGET hasonlítunk — tört sosem kerül ide (a kanonikus
 * alak amúgy sem engedné az eseményekbe).
 */
function sorrendben(a, b, irany) {
  if (a.ertek !== b.ertek) {
    const kisebb = a.ertek < b.ertek ? -1 : 1;
    return irany === 'novekvo' ? kisebb : -kisebb;
  }
  if (a.azonosito === b.azonosito) return 0;
  return a.azonosito < b.azonosito ? -1 : 1;
}

// ===================================
// A KURZOR
// ===================================
//
// ⭐ ÁTLÁTSZATLAN SZÖVEG, SZÁNDÉKOSAN. A hívó nem gyárt kurzort, csak visszaadja, amit
// kapott — így a belső alakja később változhat (pl. lemezre írt index pozíciója), anélkül
// hogy a felület változna.

function kurzorKodolas({ horgony, most, ertek, azonosito }) {
  return Buffer.from(JSON.stringify({ h: horgony, t: most, v: ertek, e: azonosito }), 'utf8')
    .toString('base64url');
}

function kurzorDekodolas(kurzor) {
  let adat;
  try {
    adat = JSON.parse(Buffer.from(kurzor, 'base64url').toString('utf8'));
  } catch {
    throw new Error('Értelmezhetetlen kurzor. Kezdd elölről a lapozást.');
  }
  if (!Number.isInteger(adat?.h) || !Number.isInteger(adat?.t) || typeof adat?.e !== 'string'
      || (typeof adat?.v !== 'number' && typeof adat?.v !== 'string')) {
    throw new Error('Hiányos kurzor. Kezdd elölről a lapozást.');
  }
  return { horgony: adat.h, most: adat.t, ertek: adat.v, azonosito: adat.e };
}

// ===================================
// EGY OLDAL
// ===================================

/**
 * Egy oldalnyi kártya a pakliból.
 *
 * @param {Object} tar
 * @param {string} koino
 * @param {Object} [beallitas]
 * @param {string} [beallitas.rendezes] - `RENDEZESEK` egyike
 * @param {string} [beallitas.irany] - 'csokkeno' (alap) | 'novekvo'
 * @param {string} [beallitas.kurzor] - egy korábbi válasz `kovetkezoKurzor`-a
 * @param {number} [beallitas.darab]
 * @param {Object} [beallitas.nezet] - `ujPakliNezet()`, a kép megtartásához
 * @param {string} [beallitas.agazat] - ⭐ D101: csak ennek az ágnak az entitásai (a kártya menüjének Rendezése)
 * @param {Map} [beallitas.fejlecTudas] - ⭐ D102: a fejléc-tudás (a gyerekszám és a levágás határa — `koino.js`)
 * @param {Object} [beallitas.szuro] - ⭐⭐ D137 ④: a nézet-felület szűrői — `{ tipusok, gondolatTipusok, kategoriak }` (listák vagy null)
 *   és `minPont` (az ágazati pont küszöbe); mind ÉS-sel, egy listán belül VAGY
 * @returns {Promise<Object>} { kartyak, kovetkezoKurzor, horgony, ujdonsag, osszes, agazat, nemEldontheto, hianyzik, biztos }
 */
export async function pakliOldal(tar, koino, beallitas = {}) {
  const rendezes = beallitas.rendezes ?? 'sajatPont';
  const irany = beallitas.irany === 'novekvo' ? 'novekvo' : 'csokkeno';
  const nezet = beallitas.nezet ?? ujPakliNezet();

  console.log('pakli.pakliOldal - KEZDÉS', { rendezes, irany, darab: beallitas.darab });

  // ⛔ ISMERETLEN RENDEZÉS: HIBA, NEM CSENDES ALAPÉRTELMEZÉS. Ha elgépelem, tudni akarom —
  // különben a lap más sorrendet mutatna, mint amit kért, és senki nem venné észre.
  if (!RENDEZESEK.includes(rendezes)) {
    throw new Error('Ismeretlen rendezés: ' + rendezes
      + ' — választható: ' + RENDEZESEK.join(', '));
  }

  // A darabszám mindig korlátos (lásd MAX_DARAB).
  const kertDarab = Number.isInteger(beallitas.darab) ? beallitas.darab : ALAP_DARAB;
  const darab = Math.max(1, Math.min(kertDarab, MAX_DARAB));

  const honnan = beallitas.kurzor ? kurzorDekodolas(beallitas.kurzor) : null;

  // ----- A KÉP: a horgonyhoz tartozó állapot -----
  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const teljes = esemenyek.length;

  // Az első lekérés horgonyt VER; a továbbiak a kurzorból hozzák. ⚠️ A `min` azért kell,
  // mert egy régi kurzor nagyobb horgonyt hozhat, mint amennyi eseményünk most van (pl.
  // más adat-mappából indítva) — akkor a mostani a mérvadó.
  const horgony = Math.min(honnan?.horgony ?? teljes, teljes);

  // ⭐⭐ AZ IDŐ IS A HORGONY RÉSZE — és ez a 2026-09-06-i egyezmény-végrehajtás miatt lett
  // szükséges. Az entitás mai alakja nem csak az eseményektől függ, hanem attól is, **mikor
  // kérdezzük**: egy javaslat a lapozás közben járhat le, és az egyezménye átírhatja egy
  // kártya címét — vagyis a rendezési értékét is. ⚠️ Az „első N esemény" önmagában tehát már
  // nem elég befagyasztott bemenet; a pillanat is kell hozzá.
  const most = honnan?.most ?? beallitas.most ?? Date.now();
  const kep = await kepetKerni(nezet, koino, horgony, most, esemenyek, tar.csakAtmeneti?.() ?? null);

  // ----- A RENDEZÉSI ÉRTÉK -----
  const agazati = agazatiPontok(kep.entitasok, beallitas.bemondasok, await tartottKerdes(nezet));
  const utak = rendezes === 'hierarchikus' ? utvonalak(kep.entitasok) : null;

  const ertekhez = (e) => {
    if (rendezes === 'ido') return e.letrehozva ?? 0;
    if (rendezes === 'sajatPont') return e.osszesPont;
    if (rendezes === 'agazatiPont') return agazati.get(e.azonosito) ?? 0;
    return utak.get(e.azonosito) ?? e.azonosito;      // hierarchikus
  };

  // ⭐ D101 (a Rendezés modál): ÁG-SZŰRVE csak az ág alattiak (a közös `agHelyzete` — a felmenő-láncon). ⚠️ Ami nem
  // eldönthető (egy felmenője nincs meg), az kimarad, megszámoljuk, és a hiányzó felmenőt kérendőnek mondjuk (D19). A
  // lista a helyben ismert entitásokból áll (D101/M2 — végleges alak: ami nem monoton, az csak helyből rendezhető).
  const agazat = typeof beallitas.agazat === 'string' && beallitas.agazat ? beallitas.agazat : null;
  // ⭐⭐ D137 ④: a nézet-felület szűrői (a típus, a gondolattípus, a kategória, a pontküszöb) — az ág-szűrés ELŐTT, hogy csak a
  // szűrőn átmenők felmenőit kérjük el
  const sz = beallitas.szuro ?? null;
  const halmaz = (x) => (Array.isArray(x) && x.length ? new Set(x) : null);
  const tipusok = halmaz(sz?.tipusok);
  const gondolatTipusok = halmaz(sz?.gondolatTipusok);
  const kategoriak = halmaz(sz?.kategoriak);
  const minPont = Number.isFinite(sz?.minPont) && sz.minPont > 0 ? sz.minPont : 0;
  const szurve = (e) => (!tipusok || tipusok.has(kartyaTipusa(e, entitasDontese(e, kep.javaslatok))))
    && (!gondolatTipusok || gondolatTipusok.has(e.gondolatTipus))
    && (!kategoriak || (e.kategoriak ?? []).some((k) => kategoriak.has(k)))
    && (!minPont || (agazati.get(e.azonosito) ?? 0) >= minPont);
  let nemEldontheto = 0;
  const hianyzik = [];
  const mind = [];
  for (const e of kep.entitasok.values()) {
    if (sz && !szurve(e)) continue;
    if (agazat) {
      const h = agHelyzete(kep.entitasok, e.azonosito, agazat);
      if (h.alatta === null) {
        nemEldontheto++;
        if (h.hianyzo && hianyzik.length < MAX_DARAB && !hianyzik.some((x) => x.kulcs === h.hianyzo)) {
          hianyzik.push({ fajta: 'szelet', kulcs: h.hianyzo, ok: 'egy felmenőt nem ismerek (az ág-szűréshez)' });
        }
        continue;
      }
      if (!h.alatta) continue;
    }
    mind.push({ azonosito: e.azonosito, ertek: ertekhez(e), entitas: e });
  }

  // ⭐⭐ A JAVASLATOK MÁR NINCSENEK KÜLÖN (2026-09-06): mióta a javaslat is ENTITÁS
  // (llapotSzamitas.js), a fenti ciklus **magától** hozza őket — saját tudatponttal,
  // saját rendezési értékkel, és a szülőjük az érintett entitás.
  //
  // ⚠️ Ez egy KÉNYSZER-MEGOLDÁST szüntetett meg: előtte a javaslat rendezési értékét
  // kézzel az érintettétől kölcsönöztük, mert magának nem volt. Most nem kell — a
  // szerkezet megoldotta. *A javaslat a gondolata GYEREKE, tehát a hierarchikus rendezés
  // amúgy is mellé teszi.*
  mind.sort((a, b) => sorrendben(a, b, irany));

  // ⭐⭐ D102: A BEJÁRÓ — az „ágazati pont szerint csökkenő” sor BIZTOS ELŐTAGJA. Az össz-pont lefelé nem nő, tehát ez a
  // sor a legjobb-először bejárás sorrendje: ameddig a következő elem nagyobb annál, amekkora egy még nem ismert csomópont
  // legfeljebb lehet, a helyi rendezés a VÉGLEGES sorrend; utána hiányozhat valami — azt a bejáró elkéri (a tartó maga jár
  // be — J1). A többi rendezés nem monoton: az a helyben ismert részből megy, kimondva (D101/M2).
  // ⭐ A kurzor UTÁNI rész kezdete (a lenti lapozásé is): a bejáró csak az oldal VÉGÉIG kér (D116 lelete, lent).
  const kezdet = honnan
    ? mind.findIndex((elem) => sorrendben(honnan, elem, irany) < 0)
    : 0;
  const innen = kezdet < 0 ? mind.length : kezdet;

  let biztos = null;
  if (rendezes === 'agazatiPont' && irany === 'csokkeno') {
    const tartottak = typeof nezet.tartott === 'function' ? await nezet.tartott() : null;
    // ⛔ (2026-10-23, Csaba lelete: a telefon „felderítés nélkül” az egész koinot áthozta) — a bejáró eddig a TELJES sor
    // biztosságáig kért, és a lap a `betoltes` miatt percenként újrakérdezett: egy nyitva hagyott lista az egész koinot
    // lehúzta. A lap csak azt kéri, amit MUTAT: az oldal végéig (`szukseges`).
    const b = biztosElotag(mind.map((x) => x.azonosito), kep.entitasok, agazati, {
      tartott: tartottak ? (az) => tartottak.has(az) : () => true,
      gyokerTeljes: !tartottak,
      tudas: beallitas.fejlecTudas ?? new Map(),
      agazat,
      szukseges: innen + darab
    });
    biztos = b.biztos;
    for (const h of b.kerendo) if (hianyzik.length < MAX_DARAB && !hianyzik.some((x) => x.fajta === h.fajta && x.kulcs === h.kulcs)) hianyzik.push(h);
  }

  // ----- A KURZOR UTÁNI RÉSZ -----
  //
  // ⭐ KULCS-ALAPÚ (nem sorszám-alapú) lapozás: „add azt, ami a legutóbbi elem UTÁN jön".
  // Ezért marad az illesztés milliárdos: egy későbbi, indexelt megvalósítás **oda tud
  // ugrani**, míg egy `skip=1000000` mindig végigolvasná az elejét.
  const oldal = mind.slice(innen, innen + darab);
  const utolso = oldal[oldal.length - 1];

  const idok = modositasIdok(kep);   // ⭐⭐ D138 ②: a kártyák dátuma (egyszer a képre)
  const kartyak = oldal.map((elem) => kartya(
    elem.entitas, agazati.get(elem.azonosito) ?? 0, beallitas.szerzo, kep.entitasok,
    entitasDontese(elem.entitas, kep.javaslatok), idok));
  // ⭐ D72: a javaslat-kártyák változásaiban a szöveg-hivatkozás szöveggé.
  for (const k of kartyak) {
    if (!k.javaslat) continue;
    k.javaslat.valtozas = await valtozasFeloldasa(k.javaslat.valtozas, beallitas.darabOlvas);
    for (const r of k.javaslat.erintettek) r.valtozas = await valtozasFeloldasa(r.valtozas, beallitas.darabOlvas);
  }

  const eredmeny = {
    kartyak,
    // Csak akkor van következő oldal, ha maradt még valami.
    kovetkezoKurzor: (utolso && innen + darab < mind.length)
      ? kurzorKodolas({ horgony, most, ertek: utolso.ertek, azonosito: utolso.azonosito })
      : null,
    horgony,
    most,
    // ⭐ Amit a horgony óta kaptunk, azt MEGMONDJUK — nem keverjük bele némán.
    ujdonsag: teljes > horgony,
    ujEsemenyek: teljes - horgony,
    osszes: mind.length,
    rendezes,
    irany,
    // ⭐ D101: az ág-szűrés (null: az egész koino), és ami benne nem volt eldönthető
    agazat,
    nemEldontheto,
    hianyzik,
    // ⭐ D102: az ágazati pont szerint csökkenő sorban hány elem biztos (null: a többi rendezésnél nem értelmezett)
    biztos
  };

  console.log('pakli.pakliOldal - VÉGE',
    { kartyak: eredmeny.kartyak.length, osszes: eredmeny.osszes, ujdonsag: eredmeny.ujdonsag });
  return eredmeny;
}

// ===================================
// ⭐⭐ A KÁRTYA-VÉGPONTOK KÖZÖS ELŐSZAVA
// ===================================
//
// Mind az öt kártya-végpont ugyanazzal kezdi: elkéri azt a KÉPET, amiből a lap listája is
// készült. ⭐ **A lap horgonyát kapja meg**, nem verünk neki újat.
//
// ⛔⛔ MIÉRT EZ A HELYES — ÉS MI VOLT A BAJ A MÁSIKKAL. Eddig minden kártya-végpont a
// **mostani** eseményszámmal számolt (`esemenyek.length`), vagyis **átlépte a lap
// horgonyát**. Két következménye volt, mindkettő mérve (2026-09-12):
//
//   1. ⚠️ **A kártya mást mondhatott, mint a lista, amiből megnyitották.** A lista
//      megjelenik, közben egy csere hoz egy tudatpont-eseményt (5 → 9), és a kártya már
//      9-et mutat. Pontosan az, amit a horgony hivatott megakadályozni — *a közben
//      érkezettet az `ujdonsag` MEGMONDJA, nem keverjük bele némán.*
//   2. ⚠️ **A gyorsítótár élesben soha nem talált.** A kulcs harmadik tagja a `most`, és
//      minden kérés friss `Date.now()`-t hozott, tehát minden kattintás újraszámolta az
//      EGÉSZ koinot. Mérve: 80 kérés → 80 számítás (100% tévesztés), és egy kérés ára
//      10 000 entitásnál 39,1 ms — lineárisan növekvő. *A 9. szabály kérdésére nem volt
//      válasz.*
//
// ⭐ A javítás nem új gépezet: a lap válasza **eddig is hordozta** a `horgony`-t és a
// `most`-ot (`pakliOldal` eredménye), csak senki nem adta vissza. Most visszaadja, és
// ettől a kép ingyen van — a lap már kiszámolta.
//
// ⚠️ HORGONY NÉLKÜL a mostani állapot a válasz. Ez a helyes tartalék annak, aki nem
// lapozásból kérdez (parancssor, másik kliens) — és a próbák **mindkét ágat** mérik, hogy
// ne lehessen észrevétlenül visszacsúszni a régibe.

/**
 * A kártya-végpontok képe: a LAP horgonyához tartozó állapot.
 *
 * @param {Object} tar
 * @param {string} koino
 * @param {Object} beallitas
 * @param {number} [beallitas.horgony] - a lap horgonya (`pakliOldal` válaszából)
 * @param {number} [beallitas.most] - a lap pillanata (`pakliOldal` válaszából)
 * @param {Object} [beallitas.nezet] - `ujPakliNezet()`, a kép megtartásához
 */
// ===================================
// ⭐⭐ A HÁZ (D100, 2026-10-10): A HIERARCHIKUS PAKLI — „láncos-testvéres”, a helyi tudásból
// ===================================
//
// A prototípus pakli-nézete (`pakliService.js`) egy KIVÁLASZTOTT entitás köré épül: fölötte a FELMENŐI a gyökérig, alatta
// a „BOGÁRLOGIKA” (mindig a legerősebb gyerek, lefelé), oldalra a TESTVÉREI. Itt ugyanez a helyi tudásból — a két tár
// állapotából és a bemondott össz-pontokból (D92/5). ⭐ A szigorú (b) alatt a tudás hiányos: ami nem tartott, annak a
// gyerekeit nem ismerjük (a kérelem — `fejlecek` — hozza), a megnyitott kártya szövege hiányozhat (`torzs`). Ezt a
// lekérdezés nem hallgatja el: a `hianyzik` lista megmondja, mit kellene elkérni (H1: az őrjárat függő kérelemként hozza),
// és minden kártya megmondja, honnan tudjuk, amit mutat (H2).
//
// ⛔ 9. szabály: a testvérek korlátosak (`TESTVER_KORLAT` — a kérelem fejléc-korlátja), a bogár is (`BOGAR_KORLAT`), a
// felmenők is (`FELMENO_KORLAT`); a lista nem hordoz szöveget (az a `/api/pakli/szoveg`-en jön).

export const TESTVER_KORLAT = 50;
export const BOGAR_KORLAT = 50;
export const FELMENO_KORLAT = 64;
/** ⭐ D102: a bejáró legfeljebb ennyi kérést javasol egy lekérdezésre (a lap kérés-korlátjával egyezik). */
export const ELORE_KERES = 16;
const GYOKER = '';                                     // a bejáró jelölése a gyökérre (a lap ''-ként kéri — `kerendo`)

/**
 * Egy kártya forrás-jelölése (H2): a szeletet tartom-e, és az össz-pont honnan jön.
 * @returns {{tartom: boolean, osszPontForras: 'szamolt'|'reszleges'|'ellenorzott'|'bemondas'|'ismeretlen'}}
 */
function forrasJelolese(e, o, bemondasok, tartott) {
  const tartom = !!tartott(e.azonosito) && !e.pontokIsmeretlenek;
  // ⭐ Ha a saját pontjait sem láttuk (csak a születését), a kártya saját száma és a hozzájárulók száma is „nem tudom”, nem 0.
  const pontokIsmeretlenek = e.pontokIsmeretlenek === true;
  let osszPontForras = 'szamolt';
  if (o?.forras === 'bemondott') osszPontForras = bemondasok.get(e.azonosito)?.ellenorzott ? 'ellenorzott' : 'bemondas';
  else if (o?.forras === 'osszegzett') osszPontForras = 'ellenorzott';
  else if (o?.forras === 'ismeretlen' && !(o?.osszPont > 0)) osszPontForras = 'ismeretlen';
  else if ((o?.bizonytalan ?? 0) > 0) osszPontForras = 'reszleges';
  return { tartom, osszPontForras, pontokIsmeretlenek };
}

/**
 * ⭐⭐ D116 (Csaba, 2026-10-22: „(B) Gyerekszám + össz-darab”): MI MARADT FELDERÍTETLEN egy csomópont alatt — EGY helyen (a
 * ház, a Struktúra, a Síkidom és a felderítés ugyanezt kérdezi; két másolat csendben szétcsúszna). A tartó szerinti szám (a
 * gyerekszám: amit tartok, azt magam tudom, a többit a fejléc-tudás — `gy`; az alatta: az össz-darab — `osszPont.js`) és amit
 * ebből helyben ismerek (`ismertAlattaSzamitasa`). A gyökér jele a `GYOKER` (''): a gyerekei a legfelső szintűek.
 *
 *   · `gyerek` — hány közvetlen gyereke nem ismert (null: nem tudom — nem tartom, és a tartója nem mondta meg);
 *   · `alatta` — hány entitás nem ismert alatta összesen (ha `legalabb`, alsó korlát: valahol lent nem tudom pontosan).
 *
 * ⚠️ Ami a tartónál kevesebb, mint amit ismerek (egy régebbi bemondás), az 0 — nem negatív. A lap csak megmutatja.
 * @returns {Function} az → null (ha mindent ismerek, és ez biztos) | { gyerek, alatta, legalabb, osszesGyerek, osszesAlatta,
 *   ismertGyerek, ismertAlatta } — és a `.szamok(az)`: ugyanez mindig (a `teljes` jellel; a felderítés „N / összes”-éhez)
 */
function felderitetlenTudas(entitasok, osszPontok, { tartott, gyokerTeljes = false, tudas = new Map(),
  gyerekek = gyerekJegyzek(entitasok) } = {}) {
  const ismertAlatta = ismertAlattaSzamitasa(entitasok, gyerekek);
  // ⭐⭐ D129: a kézikönyv (a program hozza — nincs születése, a tartó bemondásában sincs) nem számít a gyökér ismert részébe — különben
  // a „még nem ismert” szám a kézikönyv méretével kevesebbet mondana
  const gyokerek = [...entitasok.values()].filter((e) => !e.szulo && e.rendszer === undefined).map((e) => e.azonosito);
  const tudasa = (az) => tudas.get(az === GYOKER ? GYOKER_TUDAS_KULCS : az);
  const szamok = (az) => {
    const ismertek = az === GYOKER ? gyokerek : (gyerekek.get(az) ?? []);
    const t = tudasa(az);
    const tartja = az === GYOKER ? gyokerTeljes : tartott(az);
    const osszesGyerek = tartja ? ismertek.length : (Number.isSafeInteger(t?.gy) && t.gy >= 0 ? t.gy : null);
    let osszesAlatta = null;
    let legalabb = true;
    let ismert;
    if (az === GYOKER) {
      ismert = gyokerek.reduce((x, g) => x + 1 + (ismertAlatta.get(g) ?? 0), 0);
      if (gyokerTeljes) {
        osszesAlatta = gyokerek.reduce((x, g) => x + 1 + (osszPontok.get(g)?.alatta ?? 0), 0);
        legalabb = gyokerek.some((g) => (osszPontok.get(g)?.alattaBizonytalan ?? 1) > 0);
      } else if (Number.isSafeInteger(t?.ad) && t.ad >= 0) {
        osszesAlatta = t.ad;
        legalabb = Number.isSafeInteger(t.adb) && t.adb > 0;
      }
    } else {
      ismert = ismertAlatta.get(az) ?? 0;
      const o = osszPontok.get(az);
      if (o) { osszesAlatta = o.alatta; legalabb = o.alattaBizonytalan > 0; }
    }
    const gyerek = osszesGyerek === null ? null : Math.max(0, osszesGyerek - ismertek.length);
    const alatta = osszesAlatta === null ? 0 : Math.max(0, osszesAlatta - ismert);
    return { gyerek, alatta, legalabb, osszesGyerek, osszesAlatta, ismertGyerek: ismertek.length, ismertAlatta: ismert,
      teljes: gyerek === 0 && alatta === 0 && !legalabb };
  };
  const hianya = (az) => {
    const x = szamok(az);
    if (x.teljes) return null;
    const { teljes, ...hiany } = x;
    return hiany;
  };
  hianya.szamok = szamok;
  return hianya;
}

/**
 * ⭐⭐ A HIERARCHIKUS PAKLI egy kiválasztott entitás köré: felmenők + a kiválasztott + a bogár (a `pakli` lista, a
 * gyökértől lefelé, `melysegiSzint`-tel), és a kiválasztott testvérei — a prototípus alakjában, koinos kártyákkal.
 *
 * @param {Object} tar - a két tár nézete (a felületé: `ketTarNezet`)
 * @param {string} koino
 * @param {Object} [beallitas]
 * @param {string|null} [beallitas.entitas] - a kiválasztott (ha nincs, vagy nem ismert: a legerősebb gyökér)
 * @param {string} [beallitas.szerzo] - a néző (a saját pontjához)
 * @param {Map} [beallitas.bemondasok] - a bemondott össz-pontok (D92/5)
 * @param {Function} [beallitas.tartott] - az → tartom-e a szeletét (a vállalás; „mindent” módban mindig igaz)
 * @param {boolean} [beallitas.gyokerTeljes] - a gyökér összes gyerekét ismerem-e („mindent” mód) — ha nem, a gyökér
 *   szintje is kérendő
 * @param {Function} [beallitas.darabOlvas] - a szöveg-darab olvasása (a hiányzó törzs felismeréséhez)
 * @param {Map} [beallitas.fejlecTudas] - ⭐ D116: a fejléc-tudás (a bemondott gyerekszámok) — a felderítetlen rész jeléhez
 * @returns {Promise<{kivalasztott: string|null, pakli: Array<Object>, testverek: Array<Object>,
 *   hianyzik: Array<{fajta: string, kulcs: string, ok: string}>, horgony: number, most: number, testverHiany: Object|null}>}
 *   — ⭐ D116: minden kártyán a `hiany` (null, ha alatta mindent ismerek), és a kiválasztott szülőjéé a `testverHiany`
 *   (hány testvére nem ismert — a testvér-jelzőnek)
 */
export async function pakliHierarchia(tar, koino, beallitas = {}) {
  console.log('pakli.pakliHierarchia - KEZDÉS', { entitas: beallitas.entitas ?? null });
  const nezet = beallitas.nezet ?? ujPakliNezet();
  const bemondasok = beallitas.bemondasok ?? new Map();
  // ⭐ A tartott szeletek: a hívóé, vagy a nézeté (ugyanaz, amivel a kép a D14-et számolja) — „mindent” módban minden.
  const tartottak = typeof nezet.tartott === 'function' ? await nezet.tartott() : null;
  const tartott = typeof beallitas.tartott === 'function' ? beallitas.tartott
    : (tartottak ? (az) => tartottak.has(az) : () => true);
  const gyokerTeljes = typeof beallitas.gyokerTeljes === 'boolean' ? beallitas.gyokerTeljes : !tartottak;

  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const most = beallitas.most ?? Date.now();
  const kep = await kepetKerni(nezet, koino, esemenyek.length, most, esemenyek, tar.csakAtmeneti?.() ?? null);
  const entitasok = kep.entitasok;
  const osszPontok = osszPontokSzamitasa(entitasok, bemondasok, tartott);
  const pontja = (az) => osszPontok.get(az)?.osszPont ?? 0;
  const gyerekek = gyerekJegyzek(entitasok);
  // ⭐ D116: a felderítetlen rész — a kártyák jele és a testvér-jelző
  const hianya = felderitetlenTudas(entitasok, osszPontok, { tartott, gyokerTeljes, tudas: beallitas.fejlecTudas ?? new Map(),
    gyerekek });
  const kartyaSzamai = (az) => leszarmazottEsTestverSzamok(hianya, entitasok, az);
  // ⭐ Az erősebb előbb, holtversenyben az azonosító (mint a kérelem fejléceinél — egy sorrend). ⭐⭐ D129 (Csaba, 2026-11-19:
  // „ugyan úgy kell rendezni a rendszer entitás típusú kártyákat is, mint az többit”): a kézikönyv kártyáira is ugyanez — nincs
  // külön szabály.
  const erosseg = (a, b) => (pontja(b) - pontja(a)) || (a < b ? -1 : a > b ? 1 : 0);
  const gyokerek = [...entitasok.values()].filter((e) => !e.szulo).map((e) => e.azonosito).sort(erosseg);
  const hianyzik = [];
  const kerendo = (fajta, kulcs, ok, extra = {}) => {
    if (!hianyzik.some((h) => h.fajta === fajta && h.kulcs === kulcs)) hianyzik.push({ fajta, kulcs, ok, ...extra });
  };
  // A nem tartott entitás gyerekeit nem ismerjük biztosan (a kérelem hozza); a gyökérét csak „mindent” módban.
  const gyerekeiKerendok = (az) => (az === null ? !gyokerTeljes : !tartott(az));

  // ----- A KIVÁLASZTOTT -----
  const kert = beallitas.entitas ?? null;
  const kivalasztott = kert && entitasok.has(kert) ? kert : (gyokerek[0] ?? null);
  if (kert && !entitasok.has(kert)) kerendo('szelet', kert, 'a kért entitást nem ismerem');
  if (gyerekeiKerendok(null)) kerendo('fejlecek', '', 'a gyökér szintjét csak részben ismerem');
  if (!kivalasztott) {
    console.log('pakli.pakliHierarchia - VÉGE (üres)', { hianyzik: hianyzik.length });
    return { kivalasztott: null, pakli: [], testverek: [], hianyzik, horgony: esemenyek.length, most };
  }

  // ----- A FELMENŐK (a szülő-láncon, körbiztosan, korlátosan) -----
  const felmenok = [];
  {
    const latott = new Set([kivalasztott]);
    let sz = entitasok.get(kivalasztott).szulo;
    while (sz && felmenok.length < FELMENO_KORLAT) {
      if (latott.has(sz)) break;
      if (!entitasok.has(sz)) { kerendo('szelet', sz, 'egy felmenőt nem ismerek'); break; }
      latott.add(sz);
      felmenok.unshift(sz);
      sz = entitasok.get(sz).szulo;
    }
  }

  // ----- A BOGÁR: lefelé mindig a legerősebb ismert gyerek -----
  const bogar = [];
  {
    const latott = new Set([...felmenok, kivalasztott]);
    let az = kivalasztott;
    let kerve = false;
    while (bogar.length < BOGAR_KORLAT) {
      // ⭐ Az ELSŐ bizonytalan pontnál egy MÉLY fejléc-kérés (D102: a tartó maga jár be legjobb-először — a bogár, a
      // legerősebb gyerekek lánca, a válasz elején áll): a bogár többi szintjét ugyanaz a válasz fedi.
      if (!kerve && gyerekeiKerendok(az)) {
        kerendo('fejlecek', az, 'a gyerekeit nem ismerem biztosan', { m: true });
        kerve = true;
      }
      const legjobb = (gyerekek.get(az) ?? []).filter((g) => !latott.has(g)).sort(erosseg)[0];
      if (!legjobb) break;
      latott.add(legjobb);
      bogar.push(legjobb);
      az = legjobb;
    }
  }

  // ----- A TESTVÉREK (a kiválasztott szülőjének többi gyereke; a gyökérnél a többi gyökér) -----
  const szulo = entitasok.get(kivalasztott).szulo ?? null;
  if (szulo && gyerekeiKerendok(szulo)) kerendo('fejlecek', szulo, 'a testvéreit nem ismerem biztosan');
  const testverAz = (szulo ? (gyerekek.get(szulo) ?? []) : gyokerek).filter((x) => x !== kivalasztott).sort(erosseg)
    .slice(0, TESTVER_KORLAT);

  // ----- A KÁRTYÁK -----
  const idok = modositasIdok(kep);   // ⭐⭐ D138 ②: a kártyák dátuma (egyszer a képre)
  const kartyaja = (az, melysegiSzint) => {
    const e = entitasok.get(az);
    const k = kartya(e, pontja(az), beallitas.szerzo, entitasok, entitasDontese(e, kep.javaslatok), idok);
    return { ...k, melysegiSzint, ...forrasJelolese(e, osszPontok.get(az), bemondasok, tartott), hiany: hianya(az),
      szamok: kartyaSzamai(az) };
  };
  const lanc = [...felmenok, kivalasztott, ...bogar];
  const pakli = lanc.map((az, i) => kartyaja(az, i + 1));
  const testverek = testverAz.map((az) => kartyaja(az, felmenok.length + 1));
  // ⭐ D72: a javaslat-kártyák változásaiban a szöveg-hivatkozás szöveggé (mint a lapozó paklinál).
  for (const k of [...pakli, ...testverek]) {
    if (!k.javaslat) continue;
    k.javaslat.valtozas = await valtozasFeloldasa(k.javaslat.valtozas, beallitas.darabOlvas);
    for (const r of k.javaslat.erintettek) r.valtozas = await valtozasFeloldasa(r.valtozas, beallitas.darabOlvas);
  }

  // ----- A MEGNYITOTT KÁRTYA SZÖVEGE: ha hiányzik, kérendő (a vállalótól — D84/1) -----
  const kivEntitas = entitasok.get(kivalasztott);
  if (szovegHivatkozasE(kivEntitas.szoveg) && typeof beallitas.darabOlvas === 'function') {
    const f = await szovegFeloldasa(kivEntitas.szoveg, beallitas.darabOlvas);
    if (f.hianyzik) kerendo('torzs', kivalasztott, 'a szövege még nincs meg');
  }

  console.log('pakli.pakliHierarchia - VÉGE', { pakli: pakli.length, testverek: testverek.length, hianyzik: hianyzik.length });
  // ⭐ D116: a testvérek közül hány nem ismert (a kiválasztott szülőjének — a gyökérnél a gyökér szintjének — hiánya)
  const testverHiany = hianya(szulo ?? GYOKER);
  return { kivalasztott, pakli, testverek, hianyzik, horgony: esemenyek.length, most, testverHiany };
}

async function lapKepe(tar, koino, beallitas) {
  const nezet = beallitas.nezet ?? ujPakliNezet();
  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const teljes = esemenyek.length;

  // ⚠️ Ugyanaz a `min`, mint a `pakliOldal`-ban: egy régi horgony nagyobb lehet, mint
  // amennyi eseményünk MOST van (pl. másik adat-mappából indítva) — olyankor a mostani a
  // mérvadó. A `max(0, …)` a szemetet fogja meg: negatív horgony nincs.
  const kert = Number.isInteger(beallitas.horgony) ? beallitas.horgony : teljes;
  const horgony = Math.max(0, Math.min(kert, teljes));

  const most = Number.isInteger(beallitas.most) ? beallitas.most : Date.now();
  return kepetKerni(nezet, koino, horgony, most, esemenyek, tar.csakAtmeneti?.() ?? null);
}

// ===================================
// EGY ENTITÁS SZÖVEGE
// ===================================

/**
 * Egy entitás szövege — külön kérdésre, mert a lista szándékosan nem hozza.
 *
 * ⭐ AZ ILLESZTÉS ITT IS A LÉNYEG: a lap **EGY entitás** szövegét kéri, nem az összesét.
 * Ettől marad a válasz mérete korlátos, akárhány kártya van a pakliban.
 *
 * ⚠️ MIÉRT A KÉPBŐL, ÉS NEM A NYERS LÉTREHOZÓ ESEMÉNYBŐL? Mert egy elfogadott
 * **egyezmény átírhatta** (`szerkesztesiVegrehajtas.js`). A szeletből olvasva a régi szöveget
 * kapnánk — pontosan az a hiba, amit 2026-09-06-án mértünk a címnél.
 *
 * ⏸️ A megvalósítás a pakli képét használja újra (`lapKepe`) — a lap horgonyával kérve
 * **ingyen van**; ha egyszer kevés lesz, **a hívó változtatása nélkül** cserélhető
 * — 9. szabály.
 *
 * @param {Object} [beallitas] - `horgony` és `most` a lap válaszából; lásd `lapKepe`
 * @returns {Promise<Object|null>} { azonosito, tipus, cim, szoveg } vagy null
 */
export async function entitasSzovege(tar, koino, azonosito, beallitas = {}) {
  console.log('pakli.entitasSzovege - KEZDÉS', { azonosito });

  const kep = await lapKepe(tar, koino, beallitas);

  const entitas = kep.entitasok.get(azonosito);
  if (!entitas) {
    console.log('pakli.entitasSzovege - VÉGE (nincs ilyen entitás)');
    return null;
  }

  // ⭐ D72: ha a szöveg külön darab, a darab-tárból oldjuk fel (`beallitas.darabOlvas`); ha
  // még nem érkezett meg, azt kimondjuk — nem hiba, hanem hiány (D19).
  const f = await szovegFeloldasa(entitas.szoveg ?? null, beallitas.darabOlvas);
  const dontes = entitasDontese(entitas, kep.javaslatok);
  const modositott = await modositottValtozat(entitas, dontes, kep.entitasok, beallitas.darabOlvas);
  const lecserelt = await lecsereltValtozat(entitas, dontes, kep.szerkesztesiAlkalmazasok, beallitas.darabOlvas, kep.entitasok);
  const eredmeny = {
    azonosito: entitas.azonosito,
    tipus: kartyaTipusa(entitas, dontes),
    cim: entitas.cim,
    szoveg: f.szoveg,
    ...(f.hianyzik ? { szovegHianyzik: true, szovegLenyomat: f.lenyomat } : {}),
    ...(modositott ? { modositottGondolat: modositott } : {}),
    ...(lecserelt ? { lecsereltGondolat: lecserelt } : {})
  };
  console.log('pakli.entitasSzovege - VÉGE', { van: eredmeny.szoveg !== null, modositott: !!modositott });
  return eredmeny;
}

/**
 * ⭐ A SZERKESZTÉSI JAVASLAT „MÓDOSÍTOTT GONDOLAT” FÜLE (Csaba, 2026-11-20: „nincsen olyan füle, ami a módosított verziót
 * megmutatná”): az örökölt `JavaslatKartya` a fület a szöveg-válasz `modositottGondolat` mezőjéből (`{ cim, szoveg }`) rajzolja
 * — a prototípus háttere ezt küldte, a koino eddig nem, ezért a fül soha nem jelent meg. A javasolt cím és szöveg a javaslat
 * (töredéknél a saját része) `valtozas`-ából jön; ami nem változik, az a gondolat mostani állapotából (a kártya kommentje szerint:
 * „a backend a jelenlegi gondolattal olvassa össze”). Csak módosításnál, és csak a szerkesztési javaslatnál.
 * @param {Object} entitas - a javaslat (vagy a töredéke)
 * @param {Object|null} dontes - `entitasDontese`
 * @param {Map} entitasok
 * @param {Function} [darabOlvas] - a D72 szöveg-darabok olvasója
 * @returns {Promise<{cim: string|null, szoveg: Array|null}|null>}
 */
async function modositottValtozat(entitas, dontes, entitasok, darabOlvas) {
  if (entitas.tipus !== 'Javaslat' || dontes?.fajta !== 'szerkesztesi') return null;
  const resz = entitas.toredek ? (dontes.reszek?.[entitas.toredek.sorszam - 1] ?? null) : null;
  const o = resz ?? dontes;
  if (o?.muvelet !== 'Modositas' || !o.valtozas || typeof o.valtozas !== 'object') return null;
  const v = await valtozasFeloldasa(o.valtozas, darabOlvas);
  const most = entitasok.get(resz ? resz.entitas : dontes.erintett) ?? null;
  const szoveg = 'szoveg' in v ? { szoveg: v.szoveg, hianyzik: !!v.szovegHianyzik }
    : await szovegFeloldasa(most?.szoveg ?? null, darabOlvas);
  // ⭐⭐ D133 (6.): ha a szerkesztési javaslat a besorolást is változtatja, a fül a javasolt (teljes) besorolást is mutatja
  const besorolasValtozik = 'gondolatTipus' in v || 'kategoriak' in v;
  return { cim: v.cim ?? most?.cim ?? null, szoveg: szoveg.szoveg ?? null, ...(szoveg.hianyzik ? { szovegHianyzik: true } : {}),
    ...(besorolasValtozik ? { besorolas: besorolasNevekkel(entitasok,
      'gondolatTipus' in v ? v.gondolatTipus : (most?.gondolatTipus ?? null),
      'kategoriak' in v ? v.kategoriak : (most?.kategoriak ?? [])) } : {}) };
}

/**
 * ⭐⭐ D133 (6.): a besorolás a fülnek — a típus és a kategóriák nevei (amit már nem ismerünk, annak a rövid azonosítója).
 * @returns {{tipus: string|null, kategoriak: Array<string>}}
 */
function besorolasNevekkel(entitasok, tipus, kategoriak) {
  // ⭐ a már nem létező (törölt, elfelejtett) típus vagy kategória kimondva — nem egy azonosító-töredék
  const neve = (az) => (entitasok?.get(az)?.cim ?? '(már nem létező)');
  return { tipus: typeof tipus === 'string' ? neve(tipus) : null, kategoriak: (Array.isArray(kategoriak) ? kategoriak : []).map(neve) };
}

/**
 * ⭐ A SZERKESZTÉSI EGYEZMÉNY „LECSERÉLT GONDOLAT” FÜLE — a „Módosított gondolat” ikertestvére (2026-11-20, ugyanaz a rés: az
 * örökölt `EgyezmenyKartya` a szöveg-válasz `lecsereltGondolat` mezőjéből rajzolja, a koino nem küldte). A módosítás előtti cím és
 * szöveg a végrehajtásból jön (`szerkesztesiVegrehajtas.js` — a végrehajtott rész `regi`-je), töredéknél a saját részéé.
 * @param {Object} entitas - az egyezmény (a javaslat entitása vagy a töredéke)
 * @param {Object|null} dontes
 * @param {Array<Object>|undefined} alkalmazasok - `allapot.szerkesztesiAlkalmazasok`
 * @param {Function} [darabOlvas]
 * @returns {Promise<{cim: string|null, szoveg: Array|string|null}|null>}
 */
async function lecsereltValtozat(entitas, dontes, alkalmazasok, darabOlvas, entitasok = null) {
  if (entitas.tipus !== 'Javaslat' || dontes?.fajta !== 'szerkesztesi' || dontes.statusz !== 'elfogadva') return null;
  const resz = entitas.toredek ? (dontes.reszek?.[entitas.toredek.sorszam - 1] ?? null) : null;
  const erintett = resz ? resz.entitas : dontes.erintett;
  const javaslat = entitas.toredek?.csoport ?? entitas.azonosito;
  const a = (Array.isArray(alkalmazasok) ? alkalmazasok : [])
    .find((x) => x.javaslat === javaslat && x.erintett === erintett && x.muvelet === 'Modositas' && x.regi);
  if (!a) return null;
  const f = await szovegFeloldasa(a.regi.szoveg ?? null, darabOlvas);
  // ⭐⭐ D133 (6.): ha a végrehajtás a besorolást is átírta, a fül a régit is mutatja (a végrehajtás `regi`-je hordozza)
  const besorolasValtozott = (a.mezok ?? []).some((m) => m === 'gondolatTipus' || m === 'kategoriak');
  return { cim: a.regi.cim ?? null, szoveg: f.szoveg ?? null, ...(f.hianyzik ? { szovegHianyzik: true } : {}),
    ...(besorolasValtozott ? { besorolas: besorolasNevekkel(entitasok, a.regi.gondolatTipus ?? null, a.regi.kategoriak ?? []) } : {}) };
}

/**
 * Egy entitás tudatpont-képe — szintén külön kérdésre.
 *
 * ⚠️ A VÁLASZ ALAKJA `{ data: … }`, és ez SZÁNDÉKOS ELTÉRÉS a többi végponttól. A prototípus
 * `GET /api/tudatpont/entitas/:tipus/:id`-je így válaszolt, és az örökölt `Kartya.js` így
 * olvassa (`valasz?.data?.eemberHozzajarulas`). ⭐ Két rossz és egy jó út volt: átírni a
 * kártyát (elveszne, hogy változatlanul jött), a felületen fordítani (egy mezőért új réteg),
 * vagy **itt megtartani a prototípus alakját** ezen az egy végponton. *A hívó a régi; a
 * válasz alkalmazkodik hozzá, nem fordítva.*
 *
 * @returns {Promise<Object|null>}
 */
/**
 * ⭐⭐ D129 (③): EGY KÉZIKÖNYV-BEJEGYZÉS a lapnak (az ⓘ buborékja): a megjelenítendő cím és szöveg, honnan jön (a program vagy a
 * közösség), az entitás azonosítója (a „📖 A kézikönyvben” gomb ide ugrik), a rajta lévő pontok (az enyém is), és ha a program
 * azóta új szöveget mond (MA5 (A)).
 * @param {Object} tar
 * @param {string} koino
 * @param {Object} beallitas - `{ nev, nezet, szerzo, darabOlvas?, horgony?, most? }`
 * @returns {Promise<Object|null>} null, ha a koinoban nincs kézikönyv, vagy a név ismeretlen
 */
export async function kezikonyvBejegyzese(tar, koino, beallitas = {}) {
  console.log('pakli.kezikonyvBejegyzese - KEZDÉS', { nev: beallitas.nev });
  const kep = await lapKepe(tar, koino, beallitas);
  if (!kezikonyvesE(kep.koino?.szabalyok) || typeof beallitas.nev !== 'string') return null;
  const index = programAlapTartalma();
  const azonosito = index.nevSzerint.get(beallitas.nev)?.azonosito
    ?? [...kep.entitasok.values()].find((e) => e.rendszer === beallitas.nev)?.azonosito;
  const e = azonosito ? kep.entitasok.get(azonosito) : null;
  if (!e) return null;
  const esemenyek = new Map((kep.kezikonyvEsemenyek ?? []).map((x) => [x.azonosito, x]));
  const ajanlat = programJavaslatai({ allapot: kep, javaslatok: kep.javaslatok ?? new Map(), esemenyek, index })
    .find((x) => x.nev === beallitas.nev) ?? null;
  const gyerekek = [...kep.entitasok.values()].filter((x) => x.szulo === e.azonosito && x.rendszer !== undefined)
    .map((x) => ({ nev: x.rendszer, cim: x.cim }));
  // ⭐ D129 (④b): a szöveg a kártyáé — a szerkesztő blokkjai (a sima szöveg is bekezdésenként, `kezikonyvKepbe`); ha a közösség
  // hosszú szövege külön darab, a darab-tárból oldjuk fel (mint a kártya — `entitasSzovege`), és ha még nincs meg, kimondjuk.
  const f = await szovegFeloldasa(e.szoveg ?? null, beallitas.darabOlvas);
  console.log('pakli.kezikonyvBejegyzese - VÉGE', { azonosito: e.azonosito.slice(0, 8), forras: e.kezikonyv?.forras });
  return {
    nev: beallitas.nev, azonosito: e.azonosito, cim: e.cim, szoveg: f.szoveg, ...(f.hianyzik ? { szovegHianyzik: true } : {}),
    forras: e.kezikonyv?.forras ?? 'program', ismert: e.kezikonyv?.ismert ?? true,
    osszesPont: e.osszesPont ?? 0, sajatPont: beallitas.szerzo ? (e.hozzajarulok?.get(beallitas.szerzo)?.pont ?? 0) : 0,
    // ⭐⭐ a koinon pontja külön (a buborék a közösség pontjait mondja — a koinoné mindig 1)
    koinonPont: e.hozzajarulok?.get(KOINON)?.pont ?? 0,
    programJavaslat: ajanlat ? { cim: ajanlat.cim } : null,
    gyerekek
  };
}

export async function entitasTudatpontja(tar, koino, azonosito, beallitas = {}) {
  console.log('pakli.entitasTudatpontja - KEZDÉS', { azonosito });

  const kep = await lapKepe(tar, koino, beallitas);

  const entitas = kep.entitasok.get(azonosito);
  if (!entitas) {
    console.log('pakli.entitasTudatpontja - VÉGE (nincs ilyen entitás)');
    return null;
  }

  const en = beallitas.szerzo;
  const eredmeny = {
    data: {
      // ⭐ A MENÜ EZEN MÚLIK: aki nem tett pontot az entitásra, az nem tehet rá javaslatot
      // sem (domain-szabály) — a kártya ebből tiltja le a tudatpont-függő menüpontokat.
      eemberHozzajarulas: en ? (entitas.hozzajarulok.get(en)?.pont ?? 0) : 0,
      osszesPont: entitas.osszesPont,
      hozzajarulokSzama: entitas.hozzajarulok.size
    }
  };
  console.log('pakli.entitasTudatpontja - VÉGE', eredmeny.data);
  return eredmeny;
}

// ===================================
// A RÉSZLETEK (Szakasz 5.5)
// ===================================

// ⚠️ A KÜSZÖB-NEVEK ELTÉRNEK. A koino a `javaslatSzamitas.js` neveit használja
// (`elfogadasiKuszob`, `reszveteliKuszob`, `minimumDontesiIdo`, `maximumDontesiIdo`), a
// prototípus kártyái és modáljai viszont a régieket olvassák. ⭐ A fordítás ITT történik,
// egy helyen — nem a lapon szétszórva, és nem úgy, hogy a koino átveszi az idegen neveket.
//
// ⛔⛔ D101 (2026-10-11, a Kategória-modál bekötésekor mérve): A PROTOTÍPUSBAN A KÜSZÖBNEK KÉT ALAKJA VAN, és eddig
// csak az egyiket ismertük. A MEDIÁN (az aktuális küszöb, `aktualisErtekek`) az időket `aktualMinimumDontesiIdo` néven
// mondja; egy e-ember SAJÁT javaslata viszont — amit a modálok KÜLDENEK (`kuszobMezokOsszegyujtese`: a `GondolatModal`,
// a `KategoriaModal`, az `ErtekJavaslatModal`), és amit a saját javaslatként VISSZAOLVASNAK (`eemberJavaslat`) —
// `minimumDontesiIdo` néven (a prototípus `ertekJavaslatController`-e is így fogadta és adta). Egy táblával, a medián
// nevein, a lapról jött küszöb soha nem fordult le: a gondolat létrehozásakor némán elveszett, a saját javaslat
// idő-mezői üresen jöttek vissza (az `/api/ertekJavaslat` pedig fordítás nélkül írt — lásd ott). ⭐ Ezért egy tábla,
// KÉT oszloppal: a két alak itt áll egymás mellett, és a kettő különbsége látszik.
const KUSZOB_NEVEK_KINT = {
  //                   a medián (aktuális)          egy e-ember javaslata (be és ki)
  elfogadasiKuszob:  { median: 'javaslatElfogadasiKuszob', javaslat: 'javaslatElfogadasiKuszob' },
  reszveteliKuszob:  { median: 'reszveteliAranyKuszob',    javaslat: 'reszveteliAranyKuszob' },
  minimumDontesiIdo: { median: 'aktualMinimumDontesiIdo',  javaslat: 'minimumDontesiIdo' },
  maximumDontesiIdo: { median: 'aktualMaximumDontesiIdo',  javaslat: 'maximumDontesiIdo' },
  // ⭐⭐ D134 (11–13.): az ÁLTALÁNOS javaslat küszöbei — a lap is a koino neveit használja (a prototípusban nem voltak)
  altalanosElfogadasiKuszob: { median: 'altalanosElfogadasiKuszob', javaslat: 'altalanosElfogadasiKuszob', valaszthato: true },
  altalanosReszveteliKuszob: { median: 'altalanosReszveteliKuszob', javaslat: 'altalanosReszveteliKuszob', valaszthato: true },
  szavazasiIdo:              { median: 'szavazasiIdo',              javaslat: 'szavazasiIdo',              valaszthato: true }
};

/**
 * Küszöb-négyes a prototípus neveivel.
 * @param {Object} kuszobok - a koino nevein
 * @param {'median'|'javaslat'} [alak] - a medián (aktuális) vagy egy e-ember javaslata
 */
export function kuszobokKifele(kuszobok, alak = 'median') {
  const ki = {};
  for (const [belso, nevek] of Object.entries(KUSZOB_NEVEK_KINT)) ki[nevek[alak]] = kuszobok?.[belso];
  return ki;
}

/**
 * ⭐ A MÁSIK IRÁNY (5.7): a prototípus nevei → a koino nevei — egy e-ember JAVASLATÁNAK alakjában, mert a lap azt küldi.
 *
 * ⛔ SZÁNDÉKOSAN UGYANABBÓL AZ EGY TÁBLÁZATBÓL vezetjük le, nem külön listából. Két
 * egymás mellé írt fordítás előbb-utóbb szétcsúszik — és pont az a fajta néma hiba lenne
 * belőle, ami egy küszöböt az ellenkezőjére állít. *(Ugyanaz a tanulság, mint az `ALLASOK`
 * kettős definíciójánál: két lista, két komment, egyik sem igaz.)*
 *
 * @param {Object} kulso - a lap küldte mezők
 * @returns {Object|null} a koino küszöb-négyese, vagy null, ha nincs mind a négy
 */
export function kuszobokBefele(kulso) {
  const be = {};
  let valaszthatok = 0;
  let valaszthatoMegadva = 0;
  for (const [belso, nevek] of Object.entries(KUSZOB_NEVEK_KINT)) {
    const ertek = kulso?.[nevek.javaslat];
    // ⭐⭐ D134: az általános három küszöbe VÁLASZTHATÓ — mind a három, vagy egyik sem (a régi ablak csak a négyet küldi)
    if (nevek.valaszthato) {
      valaszthatok++;
      if (ertek === undefined || ertek === null) continue;
      if (!Number.isInteger(ertek)) return null;
      be[belso] = ertek;
      valaszthatoMegadva++;
      continue;
    }
    // ⚠️ CSAK EGÉSZ SZÁM. A kanonikus alak nem tűr törtet (`kanonikusAlak.js`), és egy
    // fél százalék úgysem jelent semmit — ha bármelyik hiányzik, nem adunk be javaslatot.
    if (!Number.isInteger(ertek)) return null;
    be[belso] = ertek;
  }
  if (valaszthatoMegadva && valaszthatoMegadva !== valaszthatok) return null;   // félig megadott általános készlet
  return be;
}

// ===================================
// ⭐⭐ D140: A JAVASLAT RÉSZLETEI — mit változtat, részenként a küszöbök, a lezárás határai
// ===================================

/** A módosítás mezőinek neve a felületen. */
const MODOSITAS_MEZOK = { cim: 'a címe', szoveg: 'a szövege', gondolatTipus: 'a típusa', kategoriak: 'a kategóriái' };

/**
 * Egy érintett változása röviden (a lapnak): a módosításnál a megnevezett mezők (az új cím is), az áthelyezésnél az új szülő.
 * @returns {string|null}
 */
export function valtozasLeirasa(muvelet, valtozas, entitasok) {
  if (muvelet === 'Modositas' && valtozas && typeof valtozas === 'object') {
    const mezok = Object.keys(MODOSITAS_MEZOK).filter((m) => m in valtozas).map((m) => MODOSITAS_MEZOK[m]);
    if (!mezok.length) return null;
    return 'változik ' + mezok.join(', ') + (typeof valtozas.cim === 'string' ? ' (az új cím: „' + valtozas.cim + '”)' : '');
  }
  if (muvelet === 'Athelyezes') {
    const sz = valtozas?.szulo ?? null;
    if (sz === null) return 'a fa legfelső szintjére kerül';
    const cim = entitasok.get(sz)?.cim ?? null;
    return 'az új szülője: ' + (cim ? '„' + cim + '”' : sz.slice(0, 8) + '… (a készülékeden nem ismert)');
  }
  if (muvelet === 'Torles') return 'törlődik';
  if (muvelet === 'Egyesites') return 'egyesül a többi érintettel';
  return null;
}

/**
 * Részenként a szavazás és a rész SAJÁT küszöbei (a javaslat fajtája szerint — D134), és hogy teljesülnek-e.
 * @param {Object} dontes - a döntés (`javaslatSzamitas.js` — a `reszek` a rész állásával)
 * @param {Map<string, Object>} entitasok
 * @returns {Array<Object>}
 */
function reszekReszletei(dontes, entitasok) {
  const altalanos = dontes?.fajta === 'altalanos';
  return (dontes?.reszek ?? []).map((r) => ({
    entitas: r.entitas,
    cim: entitasok.get(r.entitas)?.cim ?? null,
    muvelet: r.muvelet,
    tamogatok: r.tamogatok ?? 0, ellenzok: r.ellenzok ?? 0, tartozkodok: r.tartozkodok ?? 0,
    szavazok: r.szavazok ?? 0, nevezo: r.nevezo ?? 0,
    tamogatottsagEzrelek: r.tamogatottsagEzrelek ?? null, reszveteliEzrelek: r.reszveteliEzrelek ?? null,
    elfogadasiKuszob: (altalanos ? r.kuszobok?.altalanosElfogadasiKuszob : r.kuszobok?.elfogadasiKuszob) ?? null,
    reszveteliKuszob: (altalanos ? r.kuszobok?.altalanosReszveteliKuszob : r.kuszobok?.reszveteliKuszob) ?? null,
    tamogatottsagTeljesul: r.tamogatottsagTeljesul ?? null, reszvetelTeljesul: r.reszvetelTeljesul ?? null,
    kuszobTeljesul: r.kuszobTeljesul ?? null,
    lezarasIdeje: r.lezarasIdeje ?? null,
    ismert: r.ismert !== false
  }));
}

/**
 * A lezárás határai: a szerkesztési javaslat közös lezárása a részek legkésőbbi lezárása, és egy rész a legrövidebb és a
 * leghosszabb döntési ideje között zárul (a bizonyosság szerint — D4); az általános a szavazási idő végén (korábban, ha a körben
 * mindenki szavazott).
 * @returns {{legkorabban?: number, legkesobben?: number, szavazasiIdo?: number}}
 */
function lezarasHatarai(dontes) {
  const reszek = dontes?.reszek ?? [];
  const ido = dontes?.letrehozva;
  if (!reszek.length || !Number.isFinite(ido)) return {};
  const maxa = (nev) => Math.max(...reszek.map((r) => (Number.isFinite(r.kuszobok?.[nev]) ? r.kuszobok[nev] : -1)));
  if (dontes.fajta === 'altalanos') {
    const sz = maxa('szavazasiIdo');
    return sz >= 0 ? { szavazasiIdo: sz, legkesobben: ido + sz * 1000 } : {};
  }
  const min = maxa('minimumDontesiIdo');
  const max = maxa('maximumDontesiIdo');
  return min >= 0 && max >= 0 ? { legkorabban: ido + min * 1000, legkesobben: ido + max * 1000 } : {};
}

// ===================================
// ⭐⭐ D140: A RÉSZLETES ADATOK INDEXEI — kép-építésenként EGYSZER
// ===================================
//
// ⚠️ 9. szabály: egy megnyitás ne olvassa végig a képet (a `modositasIdok` mintája) — a gyerekek száma és a tulajdonosok érték
// javaslatai a kép első kérdésekor készülnek el, utána minden megnyitás csak kikeresi.

const reszletIndexTara = new WeakMap();

/**
 * Melyik entitásra vonatkozik egy esemény (az utolsó esemény indexéhez): a pont és az érték javaslat a megnevezett entitásra, a
 * szavazat a javaslatra, a többi a saját szeletére (a létrehozás magára az entitásra).
 */
const esemenyCelja = (e) => (typeof e?.adat?.entitas === 'string' ? e.adat.entitas
  : (typeof e?.adat?.javaslat === 'string' ? e.adat.javaslat : (e?.entitas ?? e?.azonosito ?? null)));

/**
 * A kép indexei: szülőnként az ismert gyerekek száma, entitásonként a TULAJDONOSOK érték javaslatai — ugyanaz a bemenet, amiből a
 * medián (`allapotSzamitas.js` KÜSZÖBÖK: szerzőnként az utolsó, és csak akinek pontja van rajta) —, és entitásonként a legutóbbi
 * (számító) esemény (②: „mikor történt rajta utoljára bármi” — pont, szavazat, érték javaslat).
 * @param {Object} kep - a `kepetKerni` eredménye
 * @returns {{gyerekek: Map<string, number>, ertekek: Map<string, Array<Object>>, utolso: Map<string, {ido: number, tipus: string}>}}
 */
function reszletIndexe(kep) {
  let ix = reszletIndexTara.get(kep);
  if (ix) return ix;
  const gyerekek = new Map();
  for (const e of kep.entitasok.values()) if (e.szulo) gyerekek.set(e.szulo, (gyerekek.get(e.szulo) ?? 0) + 1);
  const utolso = new Map();
  for (const e of kep.szamitok ?? []) {
    const cel = esemenyCelja(e);
    if (!cel || !Number.isFinite(e.ido)) continue;
    const eddig = utolso.get(cel);
    if (!eddig || e.ido > eddig.ido) utolso.set(cel, { ido: e.ido, tipus: e.tipus });
  }
  const ertekek = new Map();
  for (const [kulcs, ertek] of kep.ertekJavaslatok ?? []) {
    const i = kulcs.indexOf('|');
    const szerzo = kulcs.slice(0, i);
    const az = kulcs.slice(i + 1);
    if (!kep.entitasok.get(az)?.hozzajarulok?.has(szerzo)) continue;
    if (!ertekek.has(az)) ertekek.set(az, []);
    ertekek.get(az).push(ertek);
  }
  ix = { gyerekek, ertekek, utolso };
  reszletIndexTara.set(kep, ix);
  return ix;
}

/**
 * Egy entitás részletei — a `ReszletekModal` ezt kéri.
 *
 * ⚠️ A VÁLASZ `{ data: … }` alakú, mint a tudatpont-képnél: az örökölt modal így olvassa.
 * *A hívó a régi; a válasz alkalmazkodik hozzá.*
 */
export async function entitasReszletei(tar, koino, azonosito, beallitas = {}) {
  console.log('pakli.entitasReszletei - KEZDÉS', { azonosito });

  const kep = await lapKepe(tar, koino, beallitas);

  const e = kep.entitasok.get(azonosito);
  if (!e) return null;

  const agazati = agazatiPontok(kep.entitasok, beallitas.bemondasok, await tartottKerdes(beallitas.nezet));
  const en = beallitas.szerzo;
  // ⭐ D72: a szöveg feloldása (lásd `entitasSzovege`).
  const reszletSzoveg = await szovegFeloldasa(e.szoveg ?? null, beallitas.darabOlvas);

  // ⭐ (Csaba, 2026-11-20: „a részletes adatok, menüpont, még nem mutatja az adatokat”) — a döntés, a szerkesztők és a módosítás
  // ideje is. A szerkesztési vagy általános javaslat döntése UGYANAZ, mint a kártyáé (`kartya` — egy forrás), és mellé a saját
  // szavazatom (töredéknél a csoporté) és az érintettek típusa.
  const dontes = entitasDontese(e, kep.javaslatok);
  const k = dontes ? kartya(e, agazati.get(e.azonosito) ?? 0, en, kep.entitasok, dontes, modositasIdok(kep)) : null;
  const szavazata = (javaslatAz, ki) => (ki && Array.isArray(kep.szamitok) ? sajatSzavazat(kep.szamitok, javaslatAz, ki) ?? null : null);
  const javaslat = k?.javaslat ? {
    ...k.javaslat,
    letrehozo: dontes.letrehozo ?? null,
    letrehozoEn: !!en && dontes.letrehozo === en,
    // az érintett kártya-típusa (egy egyezmény is lehet érintett — D27/5), és ha javaslat-entitás, a fajtája
    erintettek: k.javaslat.erintettek.map((r) => {
      const x = kep.entitasok.get(r.entitas);
      const xd = x ? entitasDontese(x, kep.javaslatok) : null;
      // ⭐⭐ D140: mit változtat rajta (röviden, a program mondja — a lap csak kiírja)
      return { ...r, tipus: x ? kartyaTipusa(x, xd) : null, fajta: xd?.fajta ?? null,
        leiras: valtozasLeirasa(r.muvelet, r.valtozas, kep.entitasok) };
    }),
    sajatSzavazat: szavazata(e.toredek?.csoport ?? e.azonosito, en),
    // ⭐⭐ D140: részenként (érintettenként) a szavazás, a SAJÁT küszöbei (a fajtáé — D134), és hogy teljesülnek-e — a döntés ebből
    // áll össze (minden résznek teljesítenie kell), és ebből látszik, melyik rész buktatja el az egészet
    reszekReszletei: reszekReszletei(dontes, kep.entitasok),
    // ⭐⭐ D140: a lezárás határai — a szerkesztésinél a bizonyosság dönt a kettő között (D4), az általánosnál a szavazási idő
    // (korábban, ha a körben mindenki szavazott — D134 9.)
    ...lezarasHatarai(dontes)
  } : null;
  // A szerkesztők: akiknek a MÓDOSÍTÁSA erre az entitásra végrehajtódott (a végrehajtás sorrendjében — a legutóbbi elöl), és a
  // létrehozója. Az utolsó módosítás ideje a „Módosítva”. A többiek mellett, hogyan szavaztak az utolsó elfogadott módosításra
  // (a prototípus színezése). ⚠️ Nevet nem mondunk (D6: személyes adat nem megy a láncra) — a kulcsot, és hogy én vagyok-e.
  const modositasok = (kep.szerkesztesiAlkalmazasok ?? []).filter((a) => a.erintett === e.azonosito && a.muvelet === 'Modositas')
    .map((a) => kep.javaslatok?.get(a.javaslat) ?? null).filter((d) => d !== null);
  const utolso = modositasok[modositasok.length - 1] ?? null;
  const szerkesztok = [];
  for (const ki of [...modositasok.map((d) => d.letrehozo).reverse(), e.szerzo]) {
    if (!ki || szerkesztok.some((s) => s.szerzo === ki) || szerkesztok.length >= SZERKESZTO_KORLAT) continue;
    szerkesztok.push({ szerzo: ki, en: ki === en, szavazat: utolso ? szavazata(utolso.azonosito, ki) : null });
  }

  // ⭐⭐ D140 (RA1): a kézikönyv-bejegyzés szerzője a PROGRAM — nincs születési eseménye (`kezikonyv.js` `kezikonyvKepbe`): a lista
  // alján áll (a közösség módosítói fölötte), és a létrehozása a koino születése (a kézikönyv a koinoval együtt jött).
  const kk = e.kezikonyv ?? null;
  if (kk && !e.szerzo && szerkesztok.length < SZERKESZTO_KORLAT) {
    szerkesztok.push({ szerzo: null, program: true, en: false, szavazat: null });
  }
  const koinoSzuletese = kk && !e.letrehozva ? ((await tar.esemeny?.(koino))?.ido ?? null) : null;
  // ⭐⭐ D140: a szülő (a címével, ha ismert a készüléken) és az ismert gyerekek száma — a kép indexéből
  const ix = reszletIndexe(kep);
  const szuloje = e.szulo ? (kep.entitasok.get(e.szulo) ?? null) : null;
  // ⭐⭐ D140 (RA2): a nevek — a profil BECENEVE, ha a darabja nálam van (`eemberNeve.js`); a többinél a lap a kulcsot írja
  const nevek = await eemberekBecenevei(tar, koino,
    [...szerkesztok.map((s) => s.szerzo), javaslat?.letrehozo ?? null], beallitas.darabOlvas);

  console.log('pakli.entitasReszletei - VÉGE');
  return {
    data: {
      entitasId: e.azonosito,
      entitasTipus: e.tipus,
      // ⭐ D85/4: a kártya típusa (az elfogadott javaslat egyezmény) — a felület ebből tudja, melyik alakra fordítson
      kartyaTipus: kartyaTipusa(e, dontes),
      // ⭐⭐ D130 (③e): a kézikönyv-bejegyzés neve (a program ebből tudja, hogy a koinon-darabját kell kérni, ha nem tartom)
      rendszer: e.rendszer ?? null,
      // ⭐⭐ D140 (RA1): a kézikönyv jele (a neve, és hogy a szöveg a programé vagy a közösség módosította — `kezikonyvKepbe`), és a
      // koino születésének ideje (a bejegyzés létrehozása)
      kezikonyv: kk ? { nev: kk.nev, forras: kk.forras, ismert: kk.ismert !== false } : null,
      koinoSzuletese,
      javaslat,
      szerkesztok,
      nevek,
      // ⭐⭐ D140: a szülő (ha a készüléken nem ismert, a címe null) és az ismert gyerekek; a saját szerepem (aktív / passzív)
      szulo: e.szulo ? { azonosito: e.szulo, cim: szuloje?.cim ?? null, tipus: szuloje ? kartyaTipusa(szuloje,
        entitasDontese(szuloje, kep.javaslatok)) : null } : null,
      gyerekekSzama: ix.gyerekek.get(e.azonosito) ?? 0,
      sajatSzerep: en ? (e.hozzajarulok.get(en)?.szerep ?? null) : null,
      // ⭐⭐ D140 (②): az utolsó esemény rajta (a kép eseményeiből — ha nincs ilyen, a lap a létrehozást és a módosítást nézi), és a
      // mérete: a törzse (a szöveg és a fájljai, a kártyánál a kód is — D120), ha a hivatkozás mondja; különben a bemondott mérete
      utolsoEsemeny: ix.utolso.get(e.azonosito) ?? null,
      torzsMeret: torzsMerete(e),
      // ⭐⭐ D138 ②: EGY forrásból a kártya 📅 dátumával (`modositasIdok`) — null, ha tartalmi módosítás még nem volt
      modositva: modositasIdok(kep).get(e.azonosito) ?? null,
      // ⭐ A koinoban a `cim` a név MINDEN típusnál — a modal `nev`-et is olvashat.
      cim: e.cim,
      nev: e.cim,
      szoveg: reszletSzoveg.szoveg,
      ...(reszletSzoveg.hianyzik ? { szovegHianyzik: true, szovegLenyomat: reszletSzoveg.lenyomat } : {}),
      ikon: e.ikon ?? null,
      szuloId: e.szulo ?? null,
      letrehozva: e.letrehozva,
      szerzo: e.szerzo,
      meret: e.meret,
      gondolatTipus: besorolas(kep.entitasok, e.gondolatTipus),
      kategoriak: (e.kategoriak ?? [])
        .map((k) => besorolas(kep.entitasok, k)).filter((k) => k !== null),
      osszesPont: e.osszesPont,
      agazatiPont: agazati.get(e.azonosito) ?? 0,
      hozzajarulokSzama: e.hozzajarulok.size,
      eemberHozzajarulas: en ? (e.hozzajarulok.get(en)?.pont ?? 0) : 0
      // ⭐⭐ D140 (RA3): a hozzájárulók listája KÜLÖN, lapozva (`entitasHozzajarului`) — eddig itt állt egészben (egy sokak által
      // tartott gondolatnál a válasz a tartók számával nőtt volna — 9. szabály), és a `HozzajarulokModal` nem is ezt olvasta.
    }
  };
}

// ===================================
// ⭐⭐ D140 (RA3): A KÉT AL-ABLAK — a hozzájárulók és egy küszöb eloszlása
// ===================================
//
// A Részletes adatok két „részletek” gombja eddig olyan útvonalat kért, amit a program nem szolgált ki („nincs ilyen végpont”).

/** A hozzájárulók egy oldala legfeljebb ennyi (9. szabály — a `HozzajarulokModal` 10, 40, majd 50-esével kér). */
export const HOZZAJARULO_OLDAL_KORLAT = 50;

/**
 * Egy entitás hozzájárulóinak egy oldala — pont szerint csökkenő (holtversenyben a kulcs szerint), a szereppel, és a becenévvel, ha a
 * profilja nálam van. A `HozzajarulokModal` alakjában (`{ eemberId: { eemberNev }, szerep, tudatPontok }`) — a fordítás itt, egy
 * helyen, mint a többi örökölt ablaknál.
 * @param {Object} beallitas - `{ szerzo, limit, skip, darabOlvas, horgony, most, nezet, … }`
 * @returns {Promise<{data: Array<Object>, osszes: number}|null>} null, ha nincs ilyen entitás
 */
export async function entitasHozzajarului(tar, koino, azonosito, beallitas = {}) {
  console.log('pakli.entitasHozzajarului - KEZDÉS', { azonosito, limit: beallitas.limit, skip: beallitas.skip });
  const kep = await lapKepe(tar, koino, beallitas);
  const e = kep.entitasok.get(azonosito);
  if (!e) return null;
  const limit = Math.min(Math.max(Number.isInteger(beallitas.limit) ? beallitas.limit : 10, 1), HOZZAJARULO_OLDAL_KORLAT);
  const skip = Math.max(Number.isInteger(beallitas.skip) ? beallitas.skip : 0, 0);
  const oldal = [...e.hozzajarulok.entries()]
    .sort(([ka, a], [kb, b]) => (b.pont - a.pont) || (ka < kb ? -1 : 1))
    .slice(skip, skip + limit);
  const nevek = await eemberekBecenevei(tar, koino, oldal.map(([ki]) => ki).filter((ki) => ki !== KOINON), beallitas.darabOlvas);
  const en = beallitas.szerzo;
  const data = oldal.map(([ki, h]) => ({
    szerzo: ki,
    en: !!en && ki === en,
    // a lap a nevet írja ki: a becenév, ha megvan; a koinoné (a kézikönyv 1 pontja — D130) kimondva; különben a kulcs rövid alakja
    eemberId: { eemberNev: ki === KOINON ? 'a koino (a kézikönyv pontja)'
      : ((!!en && ki === en ? 'te — ' : '') + (nevek[ki] ?? (ki.slice(0, 8) + '…'))) },
    szerep: h.szerep,
    tudatPontok: h.pont
  }));
  console.log('pakli.entitasHozzajarului - VÉGE', { darab: data.length, osszes: e.hozzajarulok.size });
  return { data, osszes: e.hozzajarulok.size };
}

/** Egy küszöb eloszlásának mezői (az `ErtekEloszlasModal` nevei — egy e-ember javaslatának alakja) → a koino nevei. */
const ELOSZLAS_MEZOK = Object.fromEntries(Object.entries(KUSZOB_NEVEK_KINT).map(([belso, nevek]) => [nevek.javaslat, belso]));

/**
 * Egy entitás küszöbeinek eloszlása: küszöbönként az értékek és hány tulajdonos mondta (érték szerint növekvő) — UGYANAZOKBÓL az érték
 * javaslatokból, amikből a medián (`reszletIndexe`).
 * @returns {Promise<{eloszlasok: Object<string, Array<{ertek: number, darab: number}>>, osszesJavaslat: number}|null>}
 */
export async function entitasErtekEloszlasa(tar, koino, azonosito, beallitas = {}) {
  console.log('pakli.entitasErtekEloszlasa - KEZDÉS', { azonosito });
  const kep = await lapKepe(tar, koino, beallitas);
  if (!kep.entitasok.has(azonosito)) return null;
  const ertekek = reszletIndexe(kep).ertekek.get(azonosito) ?? [];
  const eloszlasok = {};
  for (const [kint, belso] of Object.entries(ELOSZLAS_MEZOK)) {
    const db = new Map();
    for (const x of ertekek) if (typeof x?.[belso] === 'number') db.set(x[belso], (db.get(x[belso]) ?? 0) + 1);
    eloszlasok[kint] = [...db.entries()].sort((a, b) => a[0] - b[0]).map(([ertek, darab]) => ({ ertek, darab }));
  }
  console.log('pakli.entitasErtekEloszlasa - VÉGE', { osszesJavaslat: ertekek.length });
  return { eloszlasok, osszesJavaslat: ertekek.length };
}

/**
 * „Hány felmenőre kell még tudatpont?" — a `TudatpontModal` ezt kéri megnyitáskor.
 *
 * ⭐ MIT JELENT: ha egy gyerekre teszel pontot, a felmenőire is illik — különben az ág
 * összesítése (`agazatiPont`) félrevezető lenne, és a gyerek „lebegne" a fában. A
 * prototípus ugyanezt kérdezte; a modal ebből ajánlja fel, hogy kitöltse őket.
 *
 * ⚠️ EZ NEM SZABÁLY, HANEM SEGÍTSÉG. A koino nem tiltja, hogy csak a gyerekre tegyél
 * pontot — a `szabalyok.js` nem is tud róla. *A program bejelent, nem bíráskodik (D19).*
 *
 * ⚠️⚠️ És a kör-őr itt is kell: a `szulo`-lánc körbe mutathat.
 */
export async function hianyzoFelmenok(tar, koino, azonosito, beallitas = {}) {
  console.log('pakli.hianyzoFelmenok - KEZDÉS', { azonosito });

  const kep = await lapKepe(tar, koino, beallitas);

  const e = kep.entitasok.get(azonosito);
  if (!e) return null;

  const en = beallitas.szerzo;
  const hianyzok = [];
  const latott = new Set([azonosito]);

  let szulo = e.szulo;
  while (szulo && kep.entitasok.has(szulo) && !latott.has(szulo)) {
    latott.add(szulo);
    const felmeno = kep.entitasok.get(szulo);
    const sajat = en ? (felmeno.hozzajarulok.get(en)?.pont ?? 0) : 0;
    if (sajat <= 0) {
      hianyzok.push({
        entitasId: felmeno.azonosito,
        entitasTipus: felmeno.tipus,
        nev: felmeno.cim
      });
    }
    szulo = felmeno.szulo;
  }

  // Mennyi tudatpontom maradt még kiosztatlanul? (A keretből, ami már ki van osztva.)
  // ⚠️ A SAJÁT LÁNCBÓL, nem az élő entitásokból — ugyanaz a szám, amit a szabály-réteg
  // a D42 bemondott összegéhez számol. Ha itt az élő entitásokat összegeznénk, a felület
  // TÖBB szabad pontot mutatna, mint amennyi van (egy törölt gondolatra tett pont ott
  // marad a keretben), és a lap olyan műveletet ajánlana fel, amit a számítás elutasít.
  const kiosztva = en ? szetosztottPontok(kep, en) : 0;

  console.log('pakli.hianyzoFelmenok - VÉGE', { hianyzo: hianyzok.length });
  return {
    data: {
      hianyzoFelmenok: hianyzok,
      hianyzoDb: hianyzok.length,
      eemberEgyenleg: (kep.koino?.szabalyok?.tudatpontKeret ?? TUDATPONT_KERET) - kiosztva   // ⭐ D118/2: a koino kerete
    }
  };
}

// ===================================
// ⭐⭐ D102: A BEJÁRÓ — a biztos előtag és az előre kérés
// ===================================
//
// A legjobb-először bejárás a KÉRŐ oldalán nem külön gépezet: a helyi tudás össz-pont szerint rendezett listája maga a
// bejárás sorrendje — csak azt kell tudni, MEDDIG végleges. Egy csomópont gyerekeit akkor ismerem mind, ha tartom a
// szeletét (a születések oda vannak bejelentve), vagy a fejléc-válasz bemondta a gyerekszámát (J2), és ennyit ismerek is.
// Ha nem, egy még nem ismert gyereke legfeljebb ekkora lehet: az össz-pontja − a saját pontja (legalább 1 — D14) − az
// ismert gyerekei össz-pontja; és ha egy válasz levágta, a levágás határánál sem nagyobb. A lista addig biztos, amíg a
// következő elem e határok legnagyobbjánál NAGYOBB.
//
// ⭐ Az előre kérés: a blokkoló (kiadott, de nem teljes) csomópontok, aztán a biztos rész utáni következők — MÉLY
// fejléc-kéréssel (a tartó maga jár be — J1), és ha egy korábbi válasz levágta, a FOLYTATÁSSAL (`utan`). ⛔ 9. szabály:
// legfeljebb `ELORE_KERES` kérés egy lekérdezésre — a terhe az oldallal arányos, nem a koinoval.

/**
 * @param {Array<string>} lista - az azonosítók az ágazati pont szerint csökkenő sorrendben (az ág-szűrés után)
 * @param {Map} entitasok
 * @param {Map<string, number>} agazati - az ágazati (össz-)pontok
 * @param {Object} b
 * @param {Function} b.tartott - az → tartom-e a szeletét
 * @param {boolean} [b.gyokerTeljes] - a gyökér minden gyerekét ismerem-e („mindent” mód)
 * @param {Map} [b.tudas] - a fejléc-tudás: az (vagy `GYOKER_KULCS`) → { gy?, levag?: 'teljes' | { p, az } }
 * @param {string|null} [b.agazat] - az ág gyökere (null: az egész koino)
 * @param {number} [b.szukseges] - ⭐ hány helynek kell biztosnak lennie (amit a nézet MUTAT: az oldal vége, a Struktúra kerete,
 *   a felderítés K-ja) — ennél tovább nem kér (2026-10-23: egy nyitott lista az egész koinot lehúzta)
 * @returns {{biztos: number, kerendo: Array<Object>}}
 */
/**
 * ⭐ D102, D101 ④: amit egy csomópont gyerekeiről tudok — EGY helyen (a bejáró és a Síkidom közös segédje; két másolat
 * csendben szétcsúszna). A gyökér jele a `GYOKER` ('').
 *
 *   · `teljes(az)` — ismerem-e mind: tartom a szeletét (a gyökérnél: „mindent” mód), vagy a tartó bemondott gyerekszámnyit
 *     ismerek (`fejlectudas.json` — `gy`);
 *   · `maradek(az)` — a még nem ismert gyerekek össz-pontjának ÖSSZEGE legfeljebb: az össz-pont − a saját pont (≥ 1, ha
 *     nem láttam — D14) − az ismert gyerekek össz-pontja (a gyökérnél és ismeretlen össz-pontnál végtelen);
 *   · `hatar(az)` — EGY még nem ismert gyerek legfeljebb: a maradék, és a tartó levágásánál sem nagyobb;
 *   · `keres(az, ok)` — a kérés a gyerekeiért: mély (a tartó maga jár be — D102), és ha a levágás határa ismert, folytatással.
 */
function gyerekTudas(entitasok, agazati, { tartott, gyokerTeljes = false, tudas = new Map() } = {}) {
  const gyerekek = gyerekJegyzek(entitasok);
  const gyokerek = [...entitasok.values()].filter((e) => !e.szulo).map((e) => e.azonosito);
  const ertek = (az) => agazati.get(az) ?? 0;
  const ismertek = (az) => (az === GYOKER ? gyokerek : (gyerekek.get(az) ?? []));
  const tudasa = (az) => tudas.get(az === GYOKER ? GYOKER_TUDAS_KULCS : az);
  const teljes = (az) => {
    if (az === GYOKER ? gyokerTeljes : tartott(az)) return true;
    const t = tudasa(az);
    return Number.isSafeInteger(t?.gy) && ismertek(az).length >= t.gy;
  };
  const maradek = (az) => {
    if (az === GYOKER || !(ertek(az) > 0)) return Infinity;
    const e = entitasok.get(az);
    const sajat = e && !e.pontokIsmeretlenek ? Math.max(1, e.osszesPont) : 1;
    return Math.max(0, ertek(az) - sajat - ismertek(az).reduce((s, g) => s + ertek(g), 0));
  };
  // Egy még nem ismert gyerek legfeljebb ekkora lehet.
  const hatar = (az) => {
    const t = tudasa(az);
    // a gyökérnél a tartó teljes tudása a legjobb, amit tudhatunk (D19)
    let h = az === GYOKER && t?.levag === 'teljes' ? 0 : maradek(az);
    if (t?.levag && typeof t.levag === 'object' && Number.isSafeInteger(t.levag.p)) h = Math.min(h, t.levag.p);
    return h;
  };
  const keres = (az, ok) => {
    const lev = tudasa(az)?.levag;
    return { fajta: 'fejlecek', kulcs: az, ok, m: true,
      ...(lev && typeof lev === 'object' && ismertek(az).length > 0 ? { utan: { p: lev.p, az: lev.az } } : {}) };
  };
  return { ertek, ismertek, tudasa, teljes, maradek, hatar, keres };
}

export function biztosElotag(lista, entitasok, agazati, { tartott, gyokerTeljes = false, tudas = new Map(), agazat = null,
  elore = ELORE_KERES, szukseges = Infinity } = {}) {
  const { ertek, teljes, hatar, keres } = gyerekTudas(entitasok, agazati, { tartott, gyokerTeljes, tudas });
  const kerendo = [];
  const kerj = (az, ok) => {
    if (kerendo.length >= elore || kerendo.some((x) => x.kulcs === az)) return;
    kerendo.push(keres(az, ok));
  };

  // A kiindulás: az egész koinoban a gyökér (a még nem ismert legfelső szintűek), egy ágban maga az ág.
  let korlat = 0;
  if (!agazat) {
    if (!teljes(GYOKER)) { korlat = hatar(GYOKER); kerj(GYOKER, 'a gyökér szintjét csak részben ismerem'); }
  } else if (!entitasok.has(agazat)) {
    korlat = Infinity;
    kerj(agazat, 'az ágat még nem ismerem');
  }
  // ⭐ Egy hely biztosságát csak az ELŐTTE álló nem teljes csomópontok rontják (egy későbbi csomópont gyereke nála kisebb):
  // a `szukseges` helyen túl nincs mit kérni.
  let biztos = 0;
  for (const az of lista) {
    // (⭐⭐ D129: a kézikönyv-bejegyzésnek is van pontja — a koinon 1 pontja —, így rá is ugyanez a szabály vonatkozik.)
    if (!(ertek(az) > korlat)) break;
    biztos++;
    if (!teljes(az)) {
      korlat = Math.max(korlat, hatar(az));
      if (biztos <= szukseges) kerj(az, 'a gyerekeit nem ismerem mind (a sorrend innen bizonytalan)');
    }
  }
  // Előre: a biztos rész utáni következők, amiknek a gyerekei hiányoznak (a sorban ők jönnek legközelebb) — a szükséges
  // helyekig.
  for (let i = biztos; i < Math.min(lista.length, szukseges) && kerendo.length < elore; i++) {
    if (ertek(lista[i]) > 0 && !teljes(lista[i])) kerj(lista[i], 'előre: a sorban a következők közt');
  }
  return { biztos, kerendo };
}

// ===================================
// ⭐⭐ D101 ③: A STRUKTÚRA — a fa a legerősebb ágaktól kifelé, egy keretig
// ===================================
//
// A prototípus Struktúra nézete a TELJES fát töltötte le (`/api/struktura`, 2000 soros lapokban) — a szigorú (b) és a
// 9. szabály alatt a teljes fa sehol nincs meg, és nem is lehet. ⭐ Itt a fa a bejáró sorrendjéből jön (az ágazati pont
// szerint csökkenően — a legerősebb ágaktól kifelé): mivel egy szülő mindig nagyobb a gyerekénél (a saját pontja
// legalább 1 — D14), a sorrend minden előtagja ZÁRT FA (minden csomópont szülője előtte áll — ha ismerjük). A keret
// (`STRUKTURA_KERET`) a megjelenítést korlátozza; a darabszám helyén „ismert N (keret: B)” áll (D101/M2), és a bejáró a
// hiányzót elkéri (M1). Az örökölt `StrukturaModal` sorai (`sorok`) a prototípus alakjában jönnek (`faElrendezes.js`).

/** ⭐ A Struktúra legfeljebb ennyi csomópontot mutat (a legerősebbeket) — a megjelenítés kerete. */
export const STRUKTURA_KERET = 5000;
/** Egy lap legfeljebb ennyi sor (a prototípus `MAX_LAP_MERET`-je). */
export const STRUKTURA_LAP = 2000;
/**
 * ⭐ A Struktúra MAGÁTÓL legfeljebb ennyi helyig kér (Csaba, 2026-10-23: „(B) Az első 200-at”) — annyit, mint egy
 * alapbeállítású felderítés (K); a keretig (5000) azt mutatja, amit a készülék már ismer, és a „+N” jel mondja, hol van még.
 * A tömeges elhozás a felderítés dolga. ⛔ Eddig a keretig kért: egy kis koinoban a Struktúra megnyitása az egészet lehúzta.
 */
export const STRUKTURA_KERES = FELDERITES_ALAP.k;

/** A Struktúra sorrendje a horgonyhoz tartozó képből — az ág (ha van) szerint szűrve, a kerettel. */
async function strukturaSorrend(tar, koino, beallitas = {}) {
  const nezet = beallitas.nezet ?? ujPakliNezet();
  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const horgony = Number.isInteger(beallitas.horgony) ? Math.min(beallitas.horgony, esemenyek.length) : esemenyek.length;
  const most = Number.isInteger(beallitas.most) ? beallitas.most : Date.now();
  const kep = await kepetKerni(nezet, koino, horgony, most, esemenyek, tar.csakAtmeneti?.() ?? null);
  // ⭐ D116: az össz-pontok egyszer (az ágazati pont és a felderítetlen rész is ebből)
  const osszPontok = osszPontokSzamitasa(kep.entitasok, beallitas.bemondasok, await tartottKerdes(nezet));
  const agazati = new Map([...osszPontok].map(([az, o]) => [az, o.osszPont]));
  const agazat = typeof beallitas.agazat === 'string' && beallitas.agazat ? beallitas.agazat : null;
  // ⭐ D112 ③ (F1): a felderítés mélység-korlátja — legfeljebb ennyi szinttel az ág (vagy a gyökér) alatt.
  const maxMelyseg = Number.isInteger(beallitas.maxMelyseg) && beallitas.maxMelyseg >= 0 ? beallitas.maxMelyseg : null;
  const gyokerMelysege = (az) => {
    let x = kep.entitasok.get(az);
    for (let m = 0; m <= FELMENO_KORLAT; m++) { if (!x?.szulo) return m; x = kep.entitasok.get(x.szulo); if (!x) return m + 1; }
    return FELMENO_KORLAT + 1;
  };
  let nemEldontheto = 0;
  const hianyzik = [];
  const lista = [];
  for (const e of kep.entitasok.values()) {
    if (agazat) {
      const h = agHelyzete(kep.entitasok, e.azonosito, agazat);
      if (h.alatta === null) {
        nemEldontheto++;
        if (h.hianyzo && hianyzik.length < MAX_DARAB && !hianyzik.some((x) => x.kulcs === h.hianyzo)) {
          hianyzik.push({ fajta: 'szelet', kulcs: h.hianyzo, ok: 'egy felmenőt nem ismerek (az ág-szűréshez)' });
        }
        continue;
      }
      if (!h.alatta) continue;
      if (maxMelyseg !== null && h.melyseg > maxMelyseg) continue;
    } else if (maxMelyseg !== null && gyokerMelysege(e.azonosito) > maxMelyseg) continue;
    lista.push(e.azonosito);
  }
  const ertek = (az) => agazati.get(az) ?? 0;
  lista.sort((a, b) => ertek(b) - ertek(a) || (a < b ? -1 : a > b ? 1 : 0));
  const tartottak = typeof nezet.tartott === 'function' ? await nezet.tartott() : null;
  const keret = Math.max(1, Math.min(Number.isInteger(beallitas.keret) ? beallitas.keret : STRUKTURA_KERET, STRUKTURA_KERET));
  // ⭐ A bejáró meddig kér (2026-10-23): a felderítés a saját K-jáig (`szukseges`), a Struktúra magától legfeljebb az első
  // `STRUKTURA_KERES`-ig (Csaba: „(B) Az első 200-at”).
  const kerHatar = Number.isInteger(beallitas.szukseges) && beallitas.szukseges > 0 ? Math.min(beallitas.szukseges, keret)
    : Math.min(keret, STRUKTURA_KERES);
  const b = biztosElotag(lista, kep.entitasok, agazati, {
    tartott: tartottak ? (az) => tartottak.has(az) : () => true,
    gyokerTeljes: !tartottak,
    tudas: beallitas.fejlecTudas ?? new Map(),
    agazat,
    szukseges: kerHatar
  });
  for (const h of b.kerendo) if (hianyzik.length < MAX_DARAB && !hianyzik.some((x) => x.kulcs === h.kulcs)) hianyzik.push(h);
  // ⭐ D116: a felderítetlen rész — a sorok jele és a felderítés „N / összes”-e (ugyanaz a segéd, mint a házé)
  const hianya = felderitetlenTudas(kep.entitasok, osszPontok, {
    tartott: tartottak ? (az) => tartottak.has(az) : () => true, gyokerTeljes: !tartottak, tudas: beallitas.fejlecTudas ?? new Map()
  });
  return { kep, agazati, lista, latszik: lista.slice(0, keret), keret, kerHatar, biztos: b.biztos, hianyzik, nemEldontheto,
    horgony, most, agazat, hianya };
}

/**
 * ⭐⭐ D112 ③: A FELDERÍTÉS ÁLLÁSA — a Struktúra sorrendje az ágban (a kerettel és a mélységgel): a látható csomópontok
 * (az ág legjobb K-ja, legjobb-először — mindig összefüggő részfa), meddig biztos a sorrend, és mit kell még elkérni.
 * @param {Object} [beallitas] - { agazat, keret, maxMelyseg, nezet, bemondasok, fejlecTudas }
 * @returns {Promise<{latszik: string[], ismert: number, biztos: number, hianyzik: Array<Object>, agIsmert: boolean}>}
 */
export async function felderitesAllasa(tar, koino, beallitas = {}) {
  // ⭐ A felderítés a saját K-jáig kér (nem a Struktúra magától kért első 200-áig).
  const s = await strukturaSorrend(tar, koino, { ...beallitas, szukseges: beallitas.keret });
  // ⚠️ A gyökér (2026-10-19, a böngészős próba lelete): ha a tartó TELJES választ adott a gyökér szintjére (`levag: 'teljes'`),
  // a sorrend már biztos (a határ 0), de a gyerekszámot a gyökérre nem mondja — a bejáró ezért tovább kérendőnek tartja (a
  // lapnak ez jó: új legfelső szintűek jöhetnek). Egy pillanatképnek a tartó teljes válasza elég — különben az egész koino
  // felderítése soha nem lenne kész.
  const gyokerTeljesValasz = beallitas.fejlecTudas?.get?.(GYOKER_TUDAS_KULCS)?.levag === 'teljes';
  const hianyzik = s.hianyzik.filter((h) => !(gyokerTeljesValasz && h.kulcs === GYOKER));
  // ⭐ D116: az ág teljes mérete a tartó szerint (az ág maga + ami alatta van; a gyökérnél a koino, amennyit a tartó ismer)
  const ag = s.agazat && !s.kep.entitasok.has(s.agazat) ? null : s.hianya.szamok(s.agazat ?? GYOKER);
  const agOsszes = ag?.osszesAlatta === null || !ag ? null : ag.osszesAlatta + (s.agazat ? 1 : 0);
  return { latszik: s.latszik, ismert: s.lista.length, biztos: Math.min(s.biztos, s.latszik.length), hianyzik,
    agIsmert: !s.agazat || s.kep.entitasok.has(s.agazat), agOsszes, agOsszesLegalabb: !ag || ag.legalabb,
    // ⭐ D112 ④: a látható csomópontok maguk (a törzs-fázisnak — a szöveg-darabjuk és a fájljaik).
    entitasok: new Map(s.latszik.map((az) => [az, s.kep.entitasok.get(az)]).filter(([, e]) => e)) };
}

/**
 * ⭐ A Struktúra darabszáma — a prototípus alakjában (`{ osszesDarab, agDarab }`: a modál ennyit vár a folyamatjelzőhöz),
 * és a koinos többlet: hány entitást ismerek az ágban (`ismert`), mennyi látszik (`keret`), meddig biztos a sorrend.
 * @returns {Promise<Object>}
 */
export async function strukturaDarabszam(tar, koino, beallitas = {}) {
  const s = await strukturaSorrend(tar, koino, beallitas);
  return {
    osszesDarab: s.agazat ? s.kep.entitasok.size : s.latszik.length,
    agDarab: s.agazat ? s.latszik.length : null,
    ismert: s.lista.length,
    latszik: s.latszik.length,
    keret: s.keret,
    // ⭐ (2026-10-23) meddig kér magától — a megjegyzés ezen túl a felderítést ajánlja
    kerHatar: s.kerHatar,
    biztos: Math.min(s.biztos, s.latszik.length),
    nemEldontheto: s.nemEldontheto,
    hianyzik: s.hianyzik,
    horgony: s.horgony,
    most: s.most
  };
}

/** Egy entitás Struktúra-sora (a prototípus `strukturaService` alakja — a `faElrendezes.js` ezt olvassa). */
function strukturaSora(e, agazati, entitasok, javaslatok) {
  const dontes = entitasDontese(e, javaslatok);
  const ikonja = (b) => (b ? { nev: b.nev, ikon: b.ikon } : null);
  // A Javaslat/Egyezmény művelet-típusa (a prototípus `javaslatTipus` enumja): több érintettnél „Csomag”.
  const resz = e.toredek ? (dontes?.reszek?.[e.toredek.sorszam - 1] ?? null) : null;
  const muvelet = resz?.muvelet ?? ((dontes?.erintettek?.length ?? 0) > 1 ? 'Csomag' : dontes?.muvelet ?? null);
  return {
    entitasId: e.azonosito,
    entitasTipus: kartyaTipusa(e, dontes),
    szuloId: e.szulo ?? null,
    hierarchikusOsszesPont: agazati.get(e.azonosito) ?? 0,
    letrehozva: e.letrehozva ?? null,
    cim: e.cim ?? null,
    kategoriaIkonok: (e.kategoriak ?? []).map((k) => ikonja(besorolas(entitasok, k))).filter(Boolean),
    tipusIkon: ikonja(besorolas(entitasok, e.gondolatTipus)),
    javaslatTipus: e.tipus === 'Javaslat' ? muvelet : null
  };
}

/**
 * ⭐ A Struktúra egy lapja — a prototípus alakjában (`{ sorok, kovetkezoKurzor }`), a sorrend szerint, a kereten belül. A
 * kurzor a horgonyt is viszi: a lapok ugyanabból a képből jönnek (mint a paklinál).
 * @param {Object} [beallitas] - { agazat, kurzor, lapMeret, nezet, bemondasok, fejlecTudas, keret }
 * @returns {Promise<{sorok: Array<Object>, kovetkezoKurzor: string|null}>}
 */
export async function strukturaLap(tar, koino, beallitas = {}) {
  const honnan = beallitas.kurzor ? kurzorDekodolas(beallitas.kurzor) : null;
  const s = await strukturaSorrend(tar, koino, { ...beallitas,
    ...(honnan ? { horgony: honnan.horgony, most: honnan.most } : {}) });
  const tol = honnan && Number.isInteger(honnan.ertek) ? Math.max(0, honnan.ertek) : 0;
  const meret = Math.max(1, Math.min(Number.isInteger(beallitas.lapMeret) ? beallitas.lapMeret : STRUKTURA_LAP, STRUKTURA_LAP));
  const darab = s.latszik.slice(tol, tol + meret);
  // ⭐ D116: a sor koinos többlete — mi maradt felderítetlen alatta (a lap a csomópontra írja; a `faElrendezes.js` nem olvassa)
  const sorok = darab.map((az) => ({ ...strukturaSora(s.kep.entitasok.get(az), s.agazati, s.kep.entitasok, s.kep.javaslatok),
    koinoHiany: s.hianya(az) }));
  const kov = tol + darab.length;
  return {
    sorok,
    kovetkezoKurzor: kov < s.latszik.length ? kurzorKodolas({ horgony: s.horgony, most: s.most, ertek: kov, azonosito: '' }) : null
  };
}

// ===================================
// ⭐⭐ D101 ④: A SÍKIDOM — egy szülő gyerekei egy küszöb fölött, és az ős-lánc
// ===================================
//
// A prototípus Síkidom nézete képernyő-vezérelten tölt: egy síkidom gyerekeit akkor kéri, amikor elég nagyra nőtt, és csak
// azokat, amelyek elérik a küszöböt (`sikidom/gyerekek` — pont szerint csökkenően, kurzorral); a kártya-menüből indítva az
// ős-láncot is (`sikidom/oslanc`). ⭐ Ez a bejáró sorrendjének EGY szintje: egy csomópont ismert gyerekei az ágazati pont
// szerint (holtversenyben az azonosító — mint a fejléc-kérdésnél, `elobbJon`). A szigorú (b) alatt egy nem tartott
// csomópont gyerekeit nem mind ismerem: a válasz ilyenkor a helyben ismerteket adja (D19 — kimondva), a hiányzót a ház
// útján elkéri (mélyen — a tartó maga jár be, D102), és az `osszesGyerekPont` a még nem ismert gyerekek helyét is
// tartalmazza (a prototípus ebből foglal helyet a később érkezőknek — a pakolási mag). A `vanGyereke` igaz, ha ismerek
// gyereket, ha a tartó gyerekszámot mondott, vagy ha az össz-pontból hely marad egy még nem ismertnek.

/** Egy kérésre legfeljebb ennyi gyerek (a prototípus síkidom-szolgáltatásának `MAX_DARAB`-ja). */
export const SIKIDOM_DARAB = 300;

/** A Síkidom közös alapja: a friss kép (mindig a tár mai vége — a nézet újrakérdez), az ágazati pontok, a gyerek-tudás. */
async function sikidomAlap(tar, koino, beallitas = {}) {
  const nezet = beallitas.nezet ?? ujPakliNezet();
  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const kep = await kepetKerni(nezet, koino, esemenyek.length, Date.now(), esemenyek, tar.csakAtmeneti?.() ?? null);
  const tartottak = typeof nezet.tartott === 'function' ? await nezet.tartott() : null;
  // ⭐ D116: az össz-pontok egyszer (az ágazati pont és a felderítetlen rész is ebből)
  const osszPontok = osszPontokSzamitasa(kep.entitasok, beallitas.bemondasok, tartottak ? (az) => tartottak.has(az) : null);
  const agazati = new Map([...osszPontok].map(([az, o]) => [az, o.osszPont]));
  const t = gyerekTudas(kep.entitasok, agazati, {
    tartott: tartottak ? (az) => tartottak.has(az) : () => true,
    gyokerTeljes: !tartottak,
    tudas: beallitas.fejlecTudas ?? new Map()
  });
  // ⭐ D116: a felderítetlen rész (a síkidomok jele)
  const hianya = felderitetlenTudas(kep.entitasok, osszPontok, {
    tartott: tartottak ? (az) => tartottak.has(az) : () => true, gyokerTeljes: !tartottak, tudas: beallitas.fejlecTudas ?? new Map()
  });
  return { kep, agazati, t, mindentTart: !tartottak, hianya };
}

/**
 * ⭐ (Csaba, 2026-10-23): a leszármazottak és a testvérek ismert száma, és mellette, ami még nincs meg — nem csak a hiány. A
 * testvérek a szülő gyerekei (a gyökér-szintűeké a gyökér szintje) önmaga nélkül; ha a szülő nem ismert, a testvérekről nem
 * tudunk (null). EGY forrás a kártya fejlécének és (Csaba, 2026-11-20: „síkidom nézetben is mutatni kéne a leszármazottak
 * számát, akárcsak a kártyák fejlécében, ugyanazzal az ikonnal. a testvérek számát is”) a síkidomnak.
 * @param {Function} hianya - `felderitetlenTudas` (a `.szamok`-kal)
 * @param {Map} entitasok
 * @param {string} az
 */
function leszarmazottEsTestverSzamok(hianya, entitasok, az) {
  const sz = hianya.szamok(az);
  const szulo = entitasok.get(az)?.szulo ?? null;
  const p = szulo && !entitasok.has(szulo) ? null : hianya.szamok(szulo ?? GYOKER);
  return {
    leszarmazott: sz.ismertAlatta, leszarmazottHiany: sz.alatta, leszarmazottOsszes: sz.osszesAlatta,
    leszarmazottLegalabb: sz.legalabb,
    testver: p ? Math.max(0, p.ismertGyerek - 1) : null, testverHiany: p ? p.gyerek : null,
    testverOsszes: p ? p.osszesGyerek : null
  };
}

/** Egy entitás Síkidom-sora (a prototípus `sikidomService` alakja): a Struktúra sora + van-e gyereke + a számok. */
function sikidomSora(e, s) {
  const { szuloId, ...sor } = strukturaSora(e, s.agazati, s.kep.entitasok, s.kep.javaslatok);
  const az = e.azonosito;
  const gy = s.t.tudasa(az)?.gy;
  return { ...sor, vanGyereke: s.t.ismertek(az).length > 0 || (Number.isSafeInteger(gy) && gy > 0)
    || (!s.t.teljes(az) && s.t.hatar(az) > 0), koinoHiany: s.hianya(az),
    koinoSzamok: leszarmazottEsTestverSzamok(s.hianya, s.kep.entitasok, az) };
}

/**
 * ⭐ Egy szülő gyerekei a küszöb fölött — a prototípus alakjában (`{ gyerekek, osszesGyerekPont, kurzor, vanTovabb }`),
 * és a koinos többlet: ismerem-e mind (`teljes`), hányat ismerek, és mit kell elkérni (`hianyzik`).
 * @param {Object} [beallitas] - { szulo (null: a gyökér szintje), minPont, kurzor: {pont, id}, darab, osszesKell, nezet,
 *   bemondasok, fejlecTudas, ⭐ D137 ④ kartyaval + szerzo (a pakli kártyái is — a nézet-felületnek) }
 * @returns {Promise<Object>}
 */
export async function sikidomGyerekek(tar, koino, beallitas = {}) {
  const s = await sikidomAlap(tar, koino, beallitas);
  const { t } = s;
  const szulo = typeof beallitas.szulo === 'string' && beallitas.szulo ? beallitas.szulo : null;
  const kulcs = szulo ?? GYOKER;
  const hianyzik = [];
  if (szulo && !s.kep.entitasok.has(szulo)) {
    hianyzik.push({ fajta: 'szelet', kulcs: szulo, ok: 'a síkidomot még nem ismerem' });
    return { gyerekek: [], osszesGyerekPont: beallitas.osszesKell === false ? null : 0, kurzor: null, vanTovabb: false,
      teljes: false, ismert: 0, hianyzik, mindentTart: s.mindentTart };
  }
  const rendezett = [...t.ismertek(kulcs)].sort((a, b) => t.ertek(b) - t.ertek(a) || (a < b ? -1 : a > b ? 1 : 0));
  const k = beallitas.kurzor;
  const utana = k && Number.isFinite(k.pont) && typeof k.id === 'string'
    ? rendezett.filter((az) => t.ertek(az) < k.pont || (t.ertek(az) === k.pont && az > k.id)) : rendezett;
  const minPont = Number.isFinite(beallitas.minPont) && beallitas.minPont > 0 ? beallitas.minPont : 0;
  const kuszobFolott = [];
  for (const az of utana) { if (t.ertek(az) < minPont) break; kuszobFolott.push(az); }
  const darab = Math.max(1, Math.min(Number.isInteger(beallitas.darab) ? beallitas.darab : SIKIDOM_DARAB, SIKIDOM_DARAB));
  const adag = kuszobFolott.slice(0, darab);
  const teljes = t.teljes(kulcs);
  if (!teljes) hianyzik.push(t.keres(kulcs, szulo ? 'a gyerekeit nem ismerem mind' : 'a gyökér szintjét csak részben ismerem'));
  // ⭐ Az összes gyerek pontja: az ismertek, és ha nem ismerem mind, a még nem ismertek helye (az össz-pontból — a gyökérnél
  // nincs ilyen szám, ott az ismertek).
  const ismertOsszeg = rendezett.reduce((x, az) => x + t.ertek(az), 0);
  const maradek = teljes ? 0 : t.maradek(kulcs);
  const utolso = adag[adag.length - 1];
  return {
    gyerekek: adag.map((az) => sikidomSora(s.kep.entitasok.get(az), s)),
    // ⭐⭐ D137 ④: a nézet-felület kérdése (`gyerekek`) a pakli kártyáinak alakjában is kéri — a `nezetEntitasa` ebből formál
    ...(beallitas.kartyaval ? { kartyak: adag.map((az) => {
      const e = s.kep.entitasok.get(az);
      return kartya(e, s.agazati.get(az) ?? 0, beallitas.szerzo ?? null, s.kep.entitasok, entitasDontese(e, s.kep.javaslatok),
        modositasIdok(s.kep));
    }) } : {}),
    osszesGyerekPont: beallitas.osszesKell === false ? null : ismertOsszeg + (Number.isFinite(maradek) ? maradek : 0),
    kurzor: utolso ? { pont: t.ertek(utolso), id: utolso } : null,
    vanTovabb: kuszobFolott.length > adag.length,
    teljes,
    ismert: rendezett.length,
    hianyzik,
    mindentTart: s.mindentTart
  };
}

/**
 * ⭐ Egy entitás ős-lánca (elöl maga, a végén a legfelső ismert felmenő) — a prototípus alakjában
 * (`{ oslanc, legerosebbGyokerPont }`). Ha egy felmenő nincs meg, a lánc ott véget ér (`teljesLanc: false`), és a hiányzót
 * elkéri; a legerősebb gyökér pontja ilyenkor a legfelső ismert felmenőét is figyelembe veszi (a nézet a VILÁG alá fűzi).
 * @param {Object} [beallitas] - { entitas, nezet, bemondasok, fejlecTudas }
 * @returns {Promise<Object>}
 */
export async function sikidomOslanc(tar, koino, beallitas = {}) {
  const s = await sikidomAlap(tar, koino, beallitas);
  const { t } = s;
  const lanc = [];
  const hianyzik = [];
  const latott = new Set();
  let az = typeof beallitas.entitas === 'string' && beallitas.entitas ? beallitas.entitas : null;
  let teljesLanc = false;
  while (az && lanc.length < FELMENO_KORLAT && !latott.has(az)) {
    const e = s.kep.entitasok.get(az);
    if (!e) {
      hianyzik.push({ fajta: 'szelet', kulcs: az, ok: lanc.length ? 'egy felmenőjét nem ismerem' : 'még nem ismerem' });
      break;
    }
    latott.add(az);
    lanc.push(e);
    az = e.szulo ?? null;
    if (!az) teljesLanc = true;
  }
  let legerosebb = 0;
  for (const g of t.ismertek(GYOKER)) legerosebb = Math.max(legerosebb, t.ertek(g));
  if (lanc.length) legerosebb = Math.max(legerosebb, t.ertek(lanc[lanc.length - 1].azonosito));
  return {
    oslanc: lanc.map((e) => sikidomSora(e, s)),
    legerosebbGyokerPont: legerosebb,
    teljesLanc,
    hianyzik,
    mindentTart: s.mindentTart
  };
}

// ===================================
// ⭐⭐ D101 ⑤: A KERESÉS — a helyi alja (M4): a készüléken ismert entitások címében, ág-szűrve
// ===================================
//
// A prototípus keresője (`keresesService`) a TELJES adatbázisban keresett, típusonként `limit` találattal (alapból 10,
// legfeljebb 50), és ág-szűrve csak az ág alattiakat adta. ⭐ Itt a helyi alja (D101/M4): a készüléken ismert entitások
// címében (a két tárból), ugyanazokkal a szabályokkal — a hálózati MEGTALÁLÁS a kereső-réteg (⑦, skálázási terv II.), ami még
// nincs, és a válasz ezt kimondja (D19, M2). Egy készülék terhe itt a saját szeletein múlik (amit tart és látott), nem a koino
// méretén. A sorrend típusonként az ágazati pont szerint csökkenő (holtversenyben az azonosító — a bejáró sorrendje): a
// prototípusé az adatbázisé volt, a koinoban a legerősebb elöl.

/** A kereső típusai (a cím-viselők — a prototípus `TAMOGATOTT_TIPUSOK`-ja). */
export const KERESES_TIPUSOK = ['Gondolat', 'Kategoria', 'GondolatTipus'];
/** Típusonként alapból ennyi találat, és legfeljebb ennyi (a prototípus `keresesController`-e). */
export const KERESES_ALAP = 10;
export const KERESES_MAX = 50;

/**
 * ⭐ A helyi keresés — a prototípus alakjában (`{ talalatok: [{ entitasId, entitasTipus, cim }] }`), és a koinos többlet:
 * hány entitás közt kerestem (`ismert`), és ág-szűrésnél hányról nem tudom eldönteni, hogy az ágban van-e.
 * @param {Object} [beallitas] - { q, tipusok, limit, agazat, nezet, bemondasok }
 * @returns {Promise<Object>}
 */
export async function keresesHelyben(tar, koino, beallitas = {}) {
  const q = String(beallitas.q ?? '').trim().normalize('NFC').toLowerCase();
  const kertTipusok = Array.isArray(beallitas.tipusok) && beallitas.tipusok.length
    ? beallitas.tipusok.filter((t) => KERESES_TIPUSOK.includes(t)) : KERESES_TIPUSOK;
  const limit = Number.isInteger(beallitas.limit) && beallitas.limit >= 1 ? Math.min(beallitas.limit, KERESES_MAX) : KERESES_ALAP;
  const agazat = typeof beallitas.agazat === 'string' && beallitas.agazat ? beallitas.agazat : null;
  if (!q) return { talalatok: [], ismert: 0, nemEldontheto: 0, hianyzik: [], agazat };
  const nezet = beallitas.nezet ?? ujPakliNezet();
  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const kep = await kepetKerni(nezet, koino, esemenyek.length, Date.now(), esemenyek, tar.csakAtmeneti?.() ?? null);
  const agazati = agazatiPontok(kep.entitasok, beallitas.bemondasok, await tartottKerdes(nezet));
  const ertek = (az) => agazati.get(az) ?? 0;
  const tipusonkent = new Map(kertTipusok.map((t) => [t, []]));
  const hianyzik = [];
  let nemEldontheto = 0;
  for (const e of kep.entitasok.values()) {
    const lista = tipusonkent.get(e.tipus);
    if (!lista) continue;
    if (!String(e.cim ?? '').normalize('NFC').toLowerCase().includes(q)) continue;
    if (agazat) {
      const h = agHelyzete(kep.entitasok, e.azonosito, agazat);
      if (h.alatta === null) {
        nemEldontheto++;
        if (h.hianyzo && hianyzik.length < MAX_DARAB && !hianyzik.some((x) => x.kulcs === h.hianyzo)) {
          hianyzik.push({ fajta: 'szelet', kulcs: h.hianyzo, ok: 'egy felmenőt nem ismerek (az ág-szűréshez)' });
        }
        continue;
      }
      if (!h.alatta) continue;
    }
    lista.push(e);
  }
  const talalatok = [];
  for (const [tipus, lista] of tipusonkent) {
    lista.sort((a, b) => ertek(b.azonosito) - ertek(a.azonosito) || (a.azonosito < b.azonosito ? -1 : a.azonosito > b.azonosito ? 1 : 0));
    for (const e of lista.slice(0, limit)) {
      talalatok.push({ entitasId: e.azonosito, entitasTipus: tipus,
        cim: e.cim ?? (tipus === 'Gondolat' ? '(cím nélkül)' : '(név nélkül)') });
    }
  }
  return { talalatok, ismert: kep.entitasok.size, nemEldontheto, hianyzik, agazat };
}

// ===================================
// ⭐⭐ D101 ⑥: AZ ÉRTESÍTÉSEK KÉPE — a pillanatkép a postafiókhoz (`ertesites.js`)
// ===================================

/**
 * ⭐ A postafiók pillanatképe a tár mai végéből — a tartott entitások és a javaslataik (`ertesites.js` `pillanatkep`), a
 * kép-gyorsítótárral (ugyanaz a kép, mint a lapé). A küszöbök a modál neveivel (`kuszobokKifele` — a javaslat alakja).
 * @param {Object} [beallitas] - { szerzo, nezet, bemondasok, most }
 * @returns {Promise<{kep: Object, entitasok: Map}>}
 */
export async function ertesitesiKep(tar, koino, beallitas = {}) {
  const nezet = beallitas.nezet ?? ujPakliNezet();
  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const most = Number.isFinite(beallitas.most) ? beallitas.most : Date.now();
  const kep = await kepetKerni(nezet, koino, esemenyek.length, most, esemenyek, tar.csakAtmeneti?.() ?? null);
  const tartottak = typeof nezet.tartott === 'function' ? await nezet.tartott() : null;
  const tartott = tartottak ? (az) => tartottak.has(az) : () => true;
  const agazati = agazatiPontok(kep.entitasok, beallitas.bemondasok, tartottak ? tartott : null);
  const szavazatok = new Map();
  for (const e of kep.szamitok ?? []) {
    if (e.tipus !== 'Szavazat' || typeof e.adat?.javaslat !== 'string') continue;
    if (!szavazatok.has(e.adat.javaslat)) szavazatok.set(e.adat.javaslat, new Set());
    szavazatok.get(e.adat.javaslat).add(e.szerzo);
  }
  return {
    kep: pillanatkep({ entitasok: kep.entitasok, javaslatok: kep.javaslatok, agazati, tartott, en: beallitas.szerzo ?? null,
      szavazatok, kuszobKi: (k) => kuszobokKifele(k, 'javaslat'), most }),
    entitasok: kep.entitasok
  };
}

// ===================================
// ⭐ AZ ALSÓ SÁV SZÁMAI (Csaba, 2026-10-15) — a KÉSZÜLÉKEN ismert rész
// ===================================
//
// A prototípus alsó sávja a platform számait mutatta (`platform/statisztika`: hány e-ember, gondolat, kategória,
// gondolattípus, javaslat, egyezmény). ⛔ A koino egészét senki nem számolja meg (9. szabály) — ez a lap képe: a kártyák
// száma típusonként (ugyanazzal a típussal, amit a kártya mutat — az elfogadott javaslat egyezmény, D85/4), és az
// e-emberek, akiknek eseménye a két táramban van. A kép ugyanaz, mint a lapé (a horgony gyorsítótárából).

/**
 * ⭐ A lap horgonyával (`horgony`, `most`) ugyanaz a kép, mint a paklié — a számok azt mondják, amit a kártyák mutatnak,
 * és a kép-gyorsítótár sem cserélődik a kettő között.
 * @param {Object} [beallitas] - { nezet, horgony, most }
 * @returns {Promise<{eemberekSzama: number, gondolatokSzama: number, kategoriakSzama: number, gondolatTipusokSzama: number,
 *   javaslatokSzama: number, egyezmenyekSzama: number}>}
 */
export async function helyiStatisztika(tar, koino, beallitas = {}) {
  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const kep = await lapKepe(tar, koino, beallitas);
  // ⭐ (Csaba, 2026-10-23: „az alsósávon is jelezni kéne az ismeretlen entitások darabszámát, ha nem túl drága”): a gyökér
  // szintjének felderítetlen része (D116 — a tartó bemondott darabja, mínusz amit ismerek). Ugyanaz a kör a képen, mint a
  // többi szám (nem drágább — a 9. szabály szerint is a készülék tudásával arányos).
  const nezet = beallitas.nezet ?? ujPakliNezet();
  const tartottak = typeof nezet.tartott === 'function' ? await nezet.tartott() : null;
  const tartottFn = tartottak ? (az) => tartottak.has(az) : null;
  const gyoker = felderitetlenTudas(kep.entitasok, osszPontokSzamitasa(kep.entitasok, beallitas.bemondasok ?? new Map(), tartottFn), {
    tartott: tartottFn ?? (() => true), gyokerTeljes: !tartottak, tudas: beallitas.fejlecTudas ?? new Map()
  }).szamok(GYOKER);
  const db = { Gondolat: 0, Kategoria: 0, GondolatTipus: 0, Javaslat: 0, Egyezmeny: 0 };
  for (const e of kep.entitasok.values()) {
    if (e.rendszer !== undefined) continue;   // ⭐⭐ D129: a kézikönyv nem a közösség gondolata — a számokba nem számít
    const tipus = kartyaTipusa(e, entitasDontese(e, kep.javaslatok));
    if (tipus in db) db[tipus]++;
  }
  // Az e-emberek ugyanabból a bemenetből, amiből a kép (az első `horgony` esemény — `lapKepe`).
  const horgony = Number.isInteger(beallitas.horgony) ? Math.max(0, Math.min(beallitas.horgony, esemenyek.length)) : esemenyek.length;
  const szerzok = new Set();
  for (let i = 0; i < horgony; i++) szerzok.add(esemenyek[i].szerzo);
  return {
    eemberekSzama: szerzok.size,
    gondolatokSzama: db.Gondolat,
    kategoriakSzama: db.Kategoria,
    gondolatTipusokSzama: db.GondolatTipus,
    javaslatokSzama: db.Javaslat,
    egyezmenyekSzama: db.Egyezmeny,
    // ⭐ (2026-10-23) hány entitás van még a koinoban, amit nem ismerek (a tartó szerint; null: nem tudom), alsó korlát-e
    ismeretlenSzama: gyoker.osszesAlatta === null ? null : gyoker.alatta,
    ismeretlenLegalabb: gyoker.legalabb
  };
}

// ===================================
// ⭐ D101: „X ÁGA ALATT VAN-E?” — EGY HELYEN
// ===================================
//
// A Tudatpontok, a Keresés, a Rendezés helyi módjai és az értesítések részfa-szűrése mind ezt kérdezi (D101). A
// felmenő-láncon dől el — a szülő-mutatókon, körbiztosan, legfeljebb `FELMENO_KORLAT` lépés (mint a ház felmenői); az
// entitás maga is az ágához tartozik (a prototípus ág-szűrése is így számolt).
//
// ⚠️ A HIÁNY NEM TÉNY (D19): ha a lánc egy ismeretlen felmenőnél megszakad, a válasz „nem eldönthető” (`null`), és a
// hiányzó felmenő megnevezve — a hívó elkérheti (a ház útján, `szelet`). Ha a lánc a korlát után is folytatódna,
// ugyanígy nem eldönthető (a 64 mélységet a tagsági lánc is korlátnak veszi — D59).

/**
 * Az `az` entitás az `ag` ága alatt van-e.
 * @param {Map} entitasok - a kép entitásai
 * @param {string} az - a vizsgált entitás
 * @param {string} ag - az ág gyökere
 * @returns {{alatta: boolean|null, hianyzo: string|null}} `alatta`: igen · nem · null = nem eldönthető
 */
export function agHelyzete(entitasok, az, ag) {
  const latott = new Set();
  let x = az;
  for (let lepes = 0; lepes <= FELMENO_KORLAT; lepes++) {
    if (!x) return { alatta: false, hianyzo: null };               // a gyökérig értünk, az ág nem jött
    if (x === ag) return { alatta: true, hianyzo: null, melyseg: lepes };   // ⭐ D112 ③: hány szinttel az ág alatt
    // ⚠️ Kör a szülő-láncon: minden felmenő a körön van, és az ág nem volt köztük — tehát nem alatta.
    if (latott.has(x)) return { alatta: false, hianyzo: null };
    latott.add(x);
    const e = entitasok.get(x);
    if (!e) return { alatta: null, hianyzo: x };
    x = e.szulo ?? null;
  }
  return { alatta: null, hianyzo: null };
}

// ===================================
// ⭐ D101 (az I. csoport): A SAJÁT AKTÍV PONT-HOZZÁRENDELÉSEIM — a Tudatpontok modál listája
// ===================================

/** Egy lista legfeljebb ennyi tételt ad (a prototípus `LISTA_LIMIT`-je és a vezérlője is 100-at enged). */
export const HOZZARENDELES_KORLAT = 100;

/**
 * A saját aktív pont-hozzárendeléseim — a prototípus `GET /api/tudatpont/aktiv-hozzarendelesek` alakjában
 * (`{ entitasId, entitasTipus, entitasCim, tudatPontok }`, a `szerep` többletként).
 *
 * ⭐ A FORRÁS A SAJÁT LÁNCOM: a kép kiosztási főkönyve (ugyanaz, amiből a szabad pont jön — `szetosztottPontok`), nem az
 * élő entitások. A pont akkor is az enyém, ha az entitást nem látom (a cím helyén ilyenkor null, a típus „ismeretlen” —
 * D19); a szigorú (b) alatt amúgy minden pozitív pontú szeletemet tartom (B/1). 🔍 *Egymilliárdnál?* A lista a saját
 * tevékenységemmel nő (legfeljebb a keret), nem a koinoval.
 *
 * A sorrend a prototípusé (a legutóbb rendezett elöl) — de a SAJÁT láncom sorszáma szerint, nem az óra szerint. Ág-szűrve
 * (`ag`): csak ami az ág alatt van (`agHelyzete`); ami nem eldönthető, azt kihagyjuk, megszámoljuk (`nemEldontheto`), és
 * a hiányzó felmenőt kérendőnek mondjuk (`hianyzik` — a ház útja hozza el).
 *
 * @param {Object} tar
 * @param {string} koino
 * ⭐ (Csaba, 2026-10-23): LAPOZVA — egy oldal legfeljebb `HOZZARENDELES_KORLAT`, a következőt a `kurzor` kéri (kulcs-alapú: a
 * legutolsó tétel saját sorszáma és azonosítója — 5.2); a válasz `kovetkezoKurzor`-a null, ha nincs több.
 * @param {Object} [beallitas] - { szerzo, ag, limit, kurzor, nezet, horgony, most }
 * @returns {Promise<{data: Array<Object>, count: number, osszes: number, nemEldontheto: number, szabad: number,
 *   hianyzik: Array<{fajta: string, kulcs: string, ok: string}>, kovetkezoKurzor: string|null}>}
 */
export async function sajatHozzarendelesek(tar, koino, beallitas = {}) {
  console.log('pakli.sajatHozzarendelesek - KEZDÉS', { ag: beallitas.ag ?? null });
  const en = beallitas.szerzo ?? null;
  const ag = typeof beallitas.ag === 'string' && beallitas.ag ? beallitas.ag : null;
  const kertLimit = Number.isInteger(beallitas.limit) ? beallitas.limit : HOZZARENDELES_KORLAT;
  const limit = Math.max(1, Math.min(kertLimit, HOZZARENDELES_KORLAT));

  const esemenyek = await koinoBemenete(tar, koino);   // ⭐ D118 (③): a koino-szabály szerint
  const kep = await lapKepe(tar, koino, beallitas);
  const keret = kep.koino?.szabalyok?.tudatpontKeret ?? TUDATPONT_KERET;   // ⭐ D118/2: a koino kerete
  if (!en) return { data: [], count: 0, osszes: 0, nemEldontheto: 0, szabad: keret, hianyzik: [], kovetkezoKurzor: null };

  // A nyertes pont-esemény sorszáma (a saját láncomban) — ez a „legutóbb rendezett” mércéje.
  const sajatSorszam = new Map();
  for (const e of esemenyek) if (e.szerzo === en) sajatSorszam.set(e.azonosito, e.sorszam);

  const tetelek = [];
  let nemEldontheto = 0;
  const hianyzik = [];
  for (const [kulcs, pont] of kep.kiosztasok ?? []) {
    const hatar = kulcs.lastIndexOf('|');
    if (kulcs.slice(0, hatar) !== en || !(pont > 0)) continue;
    const az = kulcs.slice(hatar + 1);
    if (ag) {
      const h = agHelyzete(kep.entitasok, az, ag);
      if (h.alatta === null) {
        nemEldontheto++;
        if (h.hianyzo && !hianyzik.some((x) => x.kulcs === h.hianyzo)) {
          hianyzik.push({ fajta: 'szelet', kulcs: h.hianyzo, ok: 'egy felmenőt nem ismerek (az ág-szűréshez)' });
        }
        continue;
      }
      if (!h.alatta) continue;
    }
    const e = kep.entitasok.get(az);
    const dontes = e ? entitasDontese(e, kep.javaslatok) : null;
    tetelek.push({
      entitasId: az,
      entitasTipus: e ? kartyaTipusa(e, dontes) : 'ismeretlen',
      entitasCim: e?.cim ?? null,
      tudatPontok: pont,
      szerep: e?.hozzajarulok.get(en)?.szerep ?? null,
      // ⭐⭐ D128 (①b (3)): több készülékről a láncok pont-eseményei — a legutóbbi (a legnagyobb sorszámú) számít.
      sorszam: Math.max(-1, ...[kep.pontEsemenyek?.get(kulcs)].flat().map((x) => sajatSorszam.get(x) ?? -1))
    });
  }
  tetelek.sort((a, b) => (b.sorszam - a.sorszam) || (a.entitasId < b.entitasId ? -1 : a.entitasId > b.entitasId ? 1 : 0));
  // ⭐ A kurzor után (a sorrendben): kisebb sorszám, vagy azonos sorszámnál nagyobb azonosító.
  const k = typeof beallitas.kurzor === 'string' ? /^(-?\d+):([A-Za-z0-9_-]{1,64})$/.exec(beallitas.kurzor) : null;
  const tol = k ? tetelek.findIndex((t) => t.sorszam < Number(k[1]) || (t.sorszam === Number(k[1]) && t.entitasId > k[2])) : 0;
  const oldal = tol < 0 ? [] : tetelek.slice(tol, tol + limit);
  const utolso = oldal.at(-1);
  const tobb = tol >= 0 && tol + limit < tetelek.length;
  const data = oldal.map(({ sorszam, ...t }) => t);

  console.log('pakli.sajatHozzarendelesek - VÉGE', { darab: data.length, osszes: tetelek.length, nemEldontheto });
  return {
    data,
    count: data.length,               // a prototípusé: a visszaadott tételek száma
    osszes: tetelek.length,           // ⭐ és hány van összesen (a lista felülről korlátos)
    nemEldontheto,
    szabad: keret - szetosztottPontok(kep, en),
    hianyzik: hianyzik.slice(0, HOZZARENDELES_KORLAT),
    kovetkezoKurzor: tobb && utolso ? utolso.sorszam + ':' + utolso.entitasId : null
  };
}

/**
 * Egy entitás küszöbei — az `ErtekJavaslatModal` és a `ReszletekModal` kéri.
 *
 * ⭐ A küszöb a tulajdonosok érték javaslatainak MEDIÁNJA (D4) — ez számítás, tehát a
 * programé. A saját javaslatomat külön adjuk vissza, hogy a modal ki tudja tölteni a mezőket.
 */
export async function entitasKuszobei(tar, koino, azonosito, beallitas = {}) {
  console.log('pakli.entitasKuszobei - KEZDÉS', { azonosito });

  const kep = await lapKepe(tar, koino, beallitas);

  const e = kep.entitasok.get(azonosito);
  if (!e) return null;

  // A saját érték javaslatom — a szabály-réteg által elfogadott események közül az utolsó.
  let sajat = null;
  if (beallitas.szerzo) {
    for (const esemeny of kep.szamitok ?? []) {
      if (esemeny.tipus !== 'ErtekJavaslat') continue;
      if (esemeny.szerzo !== beallitas.szerzo) continue;
      if (esemeny.adat?.entitas !== azonosito) continue;
      sajat = esemeny.adat.ertekek;      // az utolsó nyer
    }
  }

  console.log('pakli.entitasKuszobei - VÉGE', { vanSajat: sajat !== null });
  return {
    // ⭐ D118/2 — ⭐⭐ D134: a koino alapjával kiegészítve (ahol senki nem mondott számot — a régi, négyes érték javaslatoknál az
    // általános három — a koino alapja érvényes, ahogy a döntésben is: `javaslatSzamitas.js` `kuszobokItt`)
    // ⭐⭐ D140 (lelet): a kézikönyv-bejegyzésen a kézikönyv óvatosabb alap-küszöbe (D129 MA8 (B)) — ahogy a döntés is számol
    // (`kuszobokItt`); eddig itt a koino általános alapja állt (a legrövidebb döntési idő 1 mp a 3 nap helyett)
    aktualisErtekek: kuszobokKifele({ ...(kep.koino?.szabalyok?.alapKuszobok ?? ALAP_KUSZOBOK),
      ...(e.kezikonyv ? (kep.koino?.szabalyok?.kezikonyv?.alapKuszobok ?? {}) : {}), ...(e.kuszobok ?? {}) }),
    // ⭐ D101: a saját javaslat a JAVASLAT alakjában (az `ErtekJavaslatModal` ezekkel a nevekkel tölti ki a mezőit).
    eemberJavaslat: sajat ? kuszobokKifele(sajat, 'javaslat') : null
  };
}

/**
 * A horgonyhoz tartozó kép — gyorsítótárból, vagy kiszámolva.
 *
 * ⚠️ ITT ÜL MA A NEM-SKÁLÁZÓ RÉSZ, és tudatosan: a koino képe (`koinoKepe`) az első `horgony`
 * darab eseményt kapja.
 *
 * ⭐ **Egy lapozás alatt EGYSZER fut le** — a további oldalak ÉS a hozzájuk tartozó
 * kártya-kérések (szöveg, tudatpont, részletek, küszöbök, felmenők) mind ugyanabból a
 * képből jönnek, mert mind ugyanazt a `horgony`-t és `most`-ot hozzák.
 *
 * ⚠️⚠️ **A `most` a kulcs harmadik tagja, és ez érzékeny hely.** Aki friss `Date.now()`-val
 * hívja, az minden kéréssel ÚJRASZÁMOLTATJA az egész koinot — 2026-09-12-ig pontosan ez
 * történt az öt kártya-végponton. Ezért megy mind az öt a `lapKepe`-n keresztül; ha új
 * kártya-végpont születik, **azt is oda kösd**, ne ide közvetlenül.
 */
async function kepetKerni(nezet, koino, horgony, most, esemenyek, csakAtmeneti = null) {
  // ⭐ A szigorú (b) alatt: amit nem tartok, annak a pontjai ismeretlenek — a D14 nem tüntetheti el (`koino.js`
  // `kepetKeszit` párja; 72. mérés).
  const tartottak = typeof nezet.tartott === 'function' ? await nezet.tartott() : null;
  const kulcs = koino + '|' + horgony + '|' + most + '|' + (csakAtmeneti?.size ?? 0) + '|' + (tartottak ? tartottak.size : 'm');
  if (nezet.horgony === kulcs && nezet.kep) return nezet.kep;

  // ⭐ „Az első N esemény" — és ez azért stabil halmaz, mert a tár HOZZÁFŰZHETŐ: ami egyszer
  // beírt, az ott marad, azon a helyen.
  const bemenet = horgony >= esemenyek.length ? esemenyek : esemenyek.slice(0, horgony);
  // ⭐⭐ A HÁROM FÁZIS — D118 (③) óta a koino képe (`ketReteg.js`): szülőre épülő koinonál két rétegben. ⚠️ A harmadik
  // fázis (az elfogadott szerkesztési egyezmények rávezetése) nélkül a pakli elfogadott egyezmény után is a régi címet
  // mutatná — pontosan az a hiba, amit a Szakasz 5.3 első órájában mértünk. ⭐ B/2: ha a tár a két tár nézete, a D14
  // kivételéhez megmondja, mi van csak az átmenetiben.
  const osszegzesek = typeof nezet.osszegzesek === 'function' ? await nezet.osszegzesek() : new Map();
  // ⭐⭐ D134 (K5–K6): a koino létszáma a koinonra kerüléshez — ugyanabból az egy helyből, mint a parancssoré (ma ismeretlen)
  const koinoLetszam = koinoLetszama();
  const { allapot: kep, javaslatok } = await koinoKepe(bemenet, { koino, most, osszegzesek, csakAtmeneti,
    ...(tartottak ? { nemTartott: (az) => !tartottak.has(az) } : {}), ...(koinoLetszam !== null ? { koinoLetszam } : {}) });
  // ⭐⭐ D132 (④d — KV7): a programfrissítés-kártyákra a kódjuk (a koino-verzió alakjában — a mag nem ismeri)
  programFrissitesekRaTetele(kep, bemenet);

  // ⭐ A javaslatok is kártyák (5.5) — a képpel együtt tartjuk, hogy ne kelljen kétszer
  // kiszámolni őket.
  kep.javaslatok = javaslatok;

  // ⭐⭐ D129 (③, MA6 (A)): a kézikönyv a pakliban — a meg nem érintett bejegyzések a program alap-tartalmából, a megérintettek a
  // megjelenítendő szöveggel (a közösségé, ha módosította). Csak a kézikönyves koinoban; a mag állapota nem változik (a kép a
  // pakli saját példánya).
  if (kezikonyvesE(kep.koino?.szabalyok)) {
    kezikonyvKepbe(kep.entitasok);
    kep.kezikonyvEsemenyek = bemenet;   // a program-javaslatokhoz (az elfogadott módosítás `alapLenyomatok`-ja)
  }

  nezet.horgony = kulcs;
  nezet.kep = kep;
  nezet.szamitasok++;
  return kep;
}
