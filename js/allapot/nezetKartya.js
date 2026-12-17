// js/allapot/nezetKartya.js

// Felelősség: ⭐⭐ A NÉZET-KÁRTYA (D126 — a D123 PR4-e, NZ1–NZ3) szabályai, egy helyen — a program és a próba ugyanezt hívja:
//   · a KÁRTYA SZÖVEGE: a leírás és EGY csatolt HTML-fájl (a nézet kódja) — a mai szöveg-alak (blokk-tömb), mint egy kép vagy egy
//     csatolmány; a mag nem változik (NZ1 (A): a kép a típust megőrzi, a szöveget a mai szállítás viszi — 92. mérés (a));
//   · a KÓD: a szöveg ELSŐ fájl-blokkja (a lenyomata, a neve) — ha egy szerkesztési egyezmény a szöveget módosítja, a kód is
//     változhat; a bekapcsolás ezért a LENYOMATHOZ kötött (NZ1);
//   · a BEKAPCSOLÁS: ⭐⭐ D137 ② óta MODULONKÉNT (a modul a kód lenyomata, a készülék KÖNYVTÁRÁBAN — lent), koinonként, bármelyik
//     koinoban — a helyi jegyzék (`<adat>/nezetek.json`) alakja; és egy kártya állása (be / újabb kód van rajta / ki);
//   · ⭐⭐ D137 ② A KÖNYVTÁR (Csaba, 2026-12-12: „én most már a nézetekre egyfajta modul szerüen gondolok”): a modulok jegyzéke
//     (`<adat>/nezet-konyvtar.json` — cím, név, méret, forrás: egy kártya vagy egy fájl), korlátosan; ⭐ D137 ③: és a modul
//     NYILATKOZATA (a neve, a felület-változata, a kérdései — `nezetNyilatkozat.js`): nyilatkozat nélkül egy fájl nem kerül be;
//   · ⭐⭐ D135 (Csaba, 2026-12-07: „nem vólna fő nézet, hanem csak alap értelmezett”): a PROGRAMMAL JÖTT nézetek (`BEEPITETT_NEZETEK`
//     — a pakli, a síkidom, a világtérkép) és az ALAPÉRTELMEZETT nézet koinonként ezen a készüléken (a jegyzék `alap` mezője —
//     alapból a pakli). ⭐ Ez a fájl NINCS a számítás magjában: egy programfrissítés azonos maggal is hozhat új beépített nézetet (2.).
//   · ⭐⭐ D137 5. (Csaba, 2026-12-12: „Igen, csak azok”): alapértelmezett CSAK a programmal jött nézet lehet — egy kártyáról jött
//     nézetet senki nem nézett át a programmal együtt (a rajza nem bizonyíték), ezért csak akkor nyílik meg, ha az e-ember megnyitja.
//
// ⭐ Helyi viselkedés (R3), nem számítás: a koino képe ettől semmiben nem más (a kártya egy legfelső szintű entitás, mint a
// koino-verzió kártya — D119). A bekapcsolás nem esemény, nem terjed: a te készülékedé (D123 PR4 (B): „te kapcsolod be a saját
// készülékeden”).
//
// Használják: koino.js (a `nezet` parancs, a lap útjai), meres/nezetProba.js.

import { lenyomatUrlbol } from './fajlIgeny.js';
import { nyilatkozatAlakja } from './nezetNyilatkozat.js';   // ⭐ D137 ③: a modul nyilatkozata

/** A nézet-kártya típusa (a létrehozó esemény `adat.tipus`-a — a koino képe ezt megőrzi). */
export const NEZET_TIPUS = 'Nezet';

/** Ennyi nézet-kártyát nézünk egy koinoban (a legtöbb pontút) — 9. szabály: a lista korlátos, a pont a közösség jelzése. */
export const NEZET_LISTA_KORLAT = 64;

/** Egy koinoban legfeljebb ennyi bekapcsolt nézet (a helyi jegyzék korlátja). */
export const NEZET_BEKAPCSOLT_KORLAT = 64;

/** A helyi jegyzékben legfeljebb ennyi koino (a legutóbb érintettek maradnak). */
export const NEZET_KOINO_KORLAT = 256;

const LENYOMAT = /^[A-Za-z0-9_-]{43}$/;

// ===================================
// ⭐⭐ D135: A PROGRAMMAL JÖTT NÉZETEK ÉS AZ ALAPÉRTELMEZETT
// ===================================

/**
 * A programmal jött nézetek (D135 1.–2.: egyenrangúak a kártyáról bekapcsoltakkal; a programmal jönnek, nem a koino létrejöttével).
 * `kesz: false` — a lista megmutatja, de még nem nyitható és nem lehet alapértelmezett (a világtérkép: az első szélesebb körben
 * terjesztett koino előtt — 6.).
 */
export const BEEPITETT_NEZETEK = Object.freeze([
  Object.freeze({ azonosito: 'pakli', ikon: '📇', cim: 'Pakli', kesz: true }),
  Object.freeze({ azonosito: 'sikidom', ikon: '🔷', cim: 'Síkidom', kesz: true }),
  Object.freeze({ azonosito: 'vilagterkep', ikon: '🌍', cim: 'Világtérkép', kesz: false })
]);

/** Az alapértelmezett nézet, ha nem választottál mást (D135 3.). */
export const ALAP_NEZET = 'pakli';

/** ⭐⭐ D137 5.: miért nem lehet egy kártyáról jött nézet alapértelmezett (a parancs és a lap ugyanezt mondja). */
export const KARTYA_NEM_ALAP = 'Alapértelmezett csak a programmal jött nézet lehet ('
  + BEEPITETT_NEZETEK.filter((n) => n.kesz).map((n) => 'a ' + n.cim.toLocaleLowerCase('hu')).join(', ')
  + ') — egy kártyáról jött vagy saját nézetet senki nem nézett át a programmal együtt, ezért csak akkor nyílik meg, ha te nyitod meg '
  + '(a „👁️ Nézetek” ablakból).';

/** Egy KÉSZ beépített nézet neve-e. */
export const keszBeepitett = (az) => BEEPITETT_NEZETEK.some((n) => n.azonosito === az && n.kesz);

// ===================================
// A KÁRTYA SZÖVEGE ÉS A KÓDJA
// ===================================

/**
 * A nézet-kártya szövege: a leírás (ha van) és a kód fájl-blokkja — a szerkesztő blokk-alakjában, hogy a lap a szöveget
 * fordítás nélkül rajzolja (a fájl letölthető, mint egy csatolmány).
 * @param {{leiras?: string|null, kod: {lenyomat: string, nev: string}}} b
 * @returns {Array<Object>}
 */
export function nezetSzovegBlokkjai({ leiras = null, kod }) {
  if (!kod || !LENYOMAT.test(kod.lenyomat ?? '')) throw new Error('A nézet kódjának lenyomata hiányzik.');
  const blokkok = [];
  const l = typeof leiras === 'string' ? leiras.trim() : '';
  if (l) {
    // ⚠️ A szöveg-blokk tartalma a szerkesztőben HTML (a megjelenítő tisztítja) — a sima leírást itt jelek nélkül tesszük bele.
    const tiszta = l.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
      .replace(/\r?\n/g, '<br>');
    blokkok.push({ id: 'nezet-leiras', tipus: 'szoveg', tartalom: tiszta });
  }
  blokkok.push({ id: 'nezet-kod', tipus: 'fajl', url: '/api/fajl/' + kod.lenyomat, nev: kodNeve(kod.nev) });
  return blokkok;
}

/** A kód fájl-neve: a megadott, ha értelmes, különben `nezet.html` (a lap ezt mutatja; a lenyomat a név). */
export function kodNeve(nev) {
  const n = typeof nev === 'string' ? nev.trim().split(/[\\/]/).pop() : '';
  return n && n.length <= 200 ? n : 'nezet.html';
}

/**
 * ⭐ A NÉZET KÓDJA a (feloldott) szövegből: az ELSŐ fájl-blokk — a lenyomata és a neve. Sima szövegben (a régi alakban) nincs fájl.
 * @param {string|Array|null} szoveg - a kártya feloldott szövege (`szovegFeloldasa`)
 * @returns {{lenyomat: string, nev: string}|null}
 */
export function nezetKodja(szoveg) {
  if (!Array.isArray(szoveg)) return null;
  for (const b of szoveg) {
    if (b?.tipus !== 'fajl') continue;
    const lenyomat = lenyomatUrlbol(b.url);
    if (lenyomat) return { lenyomat, nev: kodNeve(b.nev) };
  }
  return null;
}

/**
 * A kód bájtjai szövegként (UTF-8, hibátlanul) — a nézet egy HTML-fájl; a hibás kódolású vagy üres fájlt nem tesszük fel.
 * @param {Uint8Array} bajtok
 * @returns {string}
 */
export function kodSzovege(bajtok) {
  if (!bajtok?.length) throw new Error('A nézet fájlja üres.');
  let s;
  try {
    s = new TextDecoder('utf-8', { fatal: true }).decode(bajtok);
  } catch {
    throw new Error('A nézet fájlja nem UTF-8 szöveg — egy HTML-fájl kell (a szkript és a stílus benne).');
  }
  return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s;
}

// ===================================
// A BEKAPCSOLÁS — a helyi jegyzék (`<adat>/nezetek.json`)
// ===================================
//
//   { koinok: { <koino>: { ido, modulok: { <modul>: { ido } }, alap? } } }
//
// ⭐⭐ D137 ② (Csaba, 2026-12-12: „igen, így képzeltem el”): a bekapcsolás MODULONKÉNT — a modul a kód lenyomata (a könyvtárban él,
// lent). Egy modul bármelyik koinoban bekapcsolható (a D126 NZ2 (A) „a saját koinojában” helyett), koinonként. ⚠️ A D126 kártyánkénti
// alakja (`nezetek: { <kártya>: { lenyomat, … } }`) elmarad: a kód akkor még nem volt a készülék könyvtárában — újra kell bekapcsolni
// (a 2026-12-16-i teljes újrakezdés úgyis tiszta lappal indul).

/** Üres jegyzék. */
export function uresNezetJegyzek() {
  return { koinok: {} };
}

/**
 * A jegyzék ellenőrzött alakja — a hibás részt eldobja, korlátosan (a legutóbb érintett koinok és modulok maradnak).
 * @param {*} nyers
 * @returns {{koinok: Object}}
 */
export function nezetJegyzekAlakja(nyers) {
  const ki = uresNezetJegyzek();
  const koinok = nyers && typeof nyers === 'object' && nyers.koinok && typeof nyers.koinok === 'object' ? nyers.koinok : {};
  const jok = [];
  for (const [k, v] of Object.entries(koinok)) {
    if (!k || k.length > 200 || !v || typeof v !== 'object') continue;
    const modulok = Object.entries(v.modulok && typeof v.modulok === 'object' ? v.modulok : {})
      .filter(([az, m]) => LENYOMAT.test(az) && Number.isFinite(m?.ido))
      .sort((a, b) => b[1].ido - a[1].ido).slice(0, NEZET_BEKAPCSOLT_KORLAT)
      .map(([az, m]) => [az, { ido: m.ido }]);
    // ⭐ D135: az alapértelmezett — ⭐ D137 5.: csak egy kész beépített (egy régi jegyzék kártyás alapértelmezettje elmarad: a pakli lesz)
    const alap = typeof v.alap === 'string' && v.alap !== ALAP_NEZET && keszBeepitett(v.alap) ? v.alap : null;
    if (!modulok.length && !alap) continue;
    const ido = Number.isFinite(v.ido) ? v.ido : (modulok.length ? Math.max(...modulok.map(([, m]) => m.ido)) : 0);
    jok.push([k, { ido, modulok: Object.fromEntries(modulok), ...(alap ? { alap } : {}) }]);
  }
  jok.sort((a, b) => b[1].ido - a[1].ido);
  ki.koinok = Object.fromEntries(jok.slice(0, NEZET_KOINO_KORLAT));
  return ki;
}

/**
 * ⭐⭐ D137 ②: egy modul bekapcsolása egy koinoban (az új jegyzék — a régi változatlan). A modulnak a könyvtárban kell lennie — ezt a
 * hívó nézi (a jegyzék a könyvtárat nem ismeri).
 * @param {Object} j - a mostani jegyzék
 * @param {{koino: string, modul: string, most?: number}} b
 */
export function modulBekapcsolasa(j, { koino, modul, most = Date.now() }) {
  if (!koino) throw new Error('Melyik koinoban?');
  if (!LENYOMAT.test(modul ?? '')) throw new Error('A modul (a kód lenyomata) kell.');
  const a = nezetJegyzekAlakja(j);
  const regi = a.koinok[koino]?.modulok ?? {};
  if (!regi[modul] && Object.keys(regi).length >= NEZET_BEKAPCSOLT_KORLAT) {
    throw new Error('Ebben a koinoban már ' + NEZET_BEKAPCSOLT_KORLAT + ' nézet van bekapcsolva — előbb kapcsolj ki egyet.');
  }
  // ⛔ (D137 ① lelete) a koino többi mezője (az `alap`) marad — egy bekapcsolás a koino alapértelmezett nézetét nem állíthatja át
  a.koinok[koino] = { ...(a.koinok[koino] ?? {}), ido: most, modulok: { ...regi, [modul]: { ido: most } } };
  return nezetJegyzekAlakja(a);
}

/** ⭐⭐ D137 ②: modulok kikapcsolása egy koinoban (az új jegyzék; ha egyik sem volt bekapcsolva, ugyanazt adja vissza). */
export function modulKikapcsolasa(j, { koino, modulok }) {
  const regi = j?.koinok?.[koino]?.modulok;
  const ki = (modulok ?? []).filter((m) => regi?.[m]);
  if (!ki.length) return j;
  const a = nezetJegyzekAlakja(j);
  const marad = Object.fromEntries(Object.entries(a.koinok[koino].modulok).filter(([m]) => !ki.includes(m)));
  // (egy beépített alapértelmezett a modulok nélkül is marad)
  a.koinok[koino] = { ...a.koinok[koino], modulok: marad };
  return nezetJegyzekAlakja(a);
}

/** ⭐⭐ D137 ②: egy modul kikapcsolása MINDEN koinoban (ha a könyvtárból törlöd). */
export function modulMindenholKi(j, modul) {
  const a = nezetJegyzekAlakja(j);
  let volt = false;
  for (const [k, v] of Object.entries(a.koinok)) {
    if (!v.modulok[modul]) continue;
    volt = true;
    const { [modul]: _el, ...marad } = v.modulok;
    a.koinok[k] = { ...v, modulok: marad };
  }
  return volt ? nezetJegyzekAlakja(a) : j;
}

/** ⭐⭐ D137 ②: be van-e kapcsolva a modul ebben a koinoban. */
export function bekapcsoltModul(j, koino, modul) {
  return !!j?.koinok?.[koino]?.modulok?.[modul];
}

/**
 * ⭐⭐ D135 (3.): az alapértelmezett nézet egy koinoban ezen a készüléken — egy kész beépített neve (⭐ D137 5.: kártya nem lehet);
 * ha nincs, a pakli.
 * @param {Object} j - a jegyzék
 * @param {string} koino
 * @returns {string}
 */
export function alapNezet(j, koino) {
  return nezetJegyzekAlakja(j).koinok[koino]?.alap ?? ALAP_NEZET;
}

/**
 * ⭐⭐ D135 (3.): az alapértelmezett beállítása (az új jegyzék). A pakli: a bejegyzés elmarad (az az alap); egy beépített: csak ha kész.
 * ⭐⭐ D137 5.: egy kártyáról jött (vagy a könyvtárban élő) nézet nem lehet alapértelmezett — megnevezve.
 * @param {Object} j
 * @param {{koino: string, nezet: string, most?: number}} b
 */
export function alapNezetBeallitasa(j, { koino, nezet, most = Date.now() }) {
  if (!koino) throw new Error('Melyik koinoban?');
  const a = nezetJegyzekAlakja(j);
  const regi = a.koinok[koino] ?? { ido: most, modulok: {} };
  if (nezet !== ALAP_NEZET && !keszBeepitett(nezet)) {
    if (BEEPITETT_NEZETEK.some((n) => n.azonosito === nezet)) throw new Error('Ez a nézet még készül — még nem lehet alapértelmezett.');
    if (LENYOMAT.test(nezet ?? '')) throw new Error(KARTYA_NEM_ALAP);
    throw new Error('Ismeretlen nézet: ' + String(nezet).slice(0, 60));
  }
  const { alap: _el, ...marad } = regi;
  a.koinok[koino] = { ...marad, ido: most, ...(nezet === ALAP_NEZET ? {} : { alap: nezet }) };
  return nezetJegyzekAlakja(a);
}

// ===================================
// ⭐⭐ D137 ②: A NÉZETEK KÖNYVTÁRA A KÉSZÜLÉKEN (`<adat>/nezet-konyvtar.json` + a fájlok a `nezet-konyvtar/` mappában)
// ===================================
//
//   { modulok: { <modul>: { cim, nev, bajt, ido, forras: { fajta: 'kartya', koino, kartya, szerzo } | { fajta: 'fajl' } } } }
//
// A modul a kód LENYOMATA (ugyanaz a kód két forrásból is egy modul — az első forrás marad). Három forrás (D137 2.): a programmal
// jöttek (azok a programban élnek, nem itt), egy nézet-kártya (a bekapcsoláskor a kód MÁSOLATA kerül ide — a kártya kódjának későbbi
// cseréje nálad semmit nem változtat), és egy fájl (a saját, akár AI-val írt nézet — senki nem nézte át). Koinótól független: a koino
// fájl-tárával ellentétben ezt semmi nem szorítja ki. Helyi viselkedés (R3), nem esemény, nem terjed.

/** A könyvtárban legfeljebb ennyi modul. */
export const KONYVTAR_KORLAT = 64;

/** A könyvtár fájljai együtt legfeljebb ennyi bájt (egy modul legfeljebb a fájl-tár határa — `FAJL_KORLAT`). */
export const KONYVTAR_MERET = 64 * 1024 * 1024;

/** Üres könyvtár-jegyzék. */
export function uresKonyvtar() {
  return { modulok: {} };
}

/** Egy forrás ellenőrzött alakja (null: hibás). */
function forrasAlakja(f) {
  if (f?.fajta === 'fajl') return { fajta: 'fajl' };
  if (f?.fajta === 'kartya' && typeof f.koino === 'string' && f.koino && f.koino.length <= 200 && LENYOMAT.test(f.kartya ?? '')) {
    return { fajta: 'kartya', koino: f.koino, kartya: f.kartya, szerzo: typeof f.szerzo === 'string' ? f.szerzo.slice(0, 200) : null };
  }
  return null;
}

/**
 * A könyvtár-jegyzék ellenőrzött alakja — a hibás bejegyzést eldobja, korlátosan (a legutóbb felvettek maradnak).
 * @param {*} nyers
 * @returns {{modulok: Object}}
 */
export function konyvtarAlakja(nyers) {
  const ki = uresKonyvtar();
  const m = nyers && typeof nyers === 'object' && nyers.modulok && typeof nyers.modulok === 'object' ? nyers.modulok : {};
  // ⭐ D137 ③: nyilatkozat nélkül nincs modul (egy ② előtti bejegyzés is elmarad — a 2026-12-16-i újrakezdés úgyis tiszta lappal indul)
  const jok = Object.entries(m)
    .map(([az, b]) => [az, b, forrasAlakja(b?.forras), nyilatkozatAlakja(b?.nyilatkozat).nyilatkozat])
    .filter(([az, b, f, ny]) => LENYOMAT.test(az) && f && ny && Number.isFinite(b?.ido) && Number.isSafeInteger(b?.bajt) && b.bajt >= 0)
    .sort((a, b) => b[1].ido - a[1].ido).slice(0, KONYVTAR_KORLAT)
    .map(([az, b, f, ny]) => [az, { cim: typeof b.cim === 'string' && b.cim.trim() ? b.cim.slice(0, 200) : 'Névtelen nézet', nev: kodNeve(b.nev),
      bajt: b.bajt, ido: b.ido, forras: f, nyilatkozat: ny }]);
  ki.modulok = Object.fromEntries(jok);
  return ki;
}

/**
 * ⭐⭐ D137 ②: egy modul felvétele a könyvtárba (az új jegyzék). Ha a kód már bent van (ugyanaz a lenyomat), ugyanazt adja vissza — az
 * első forrás és cím marad. A korlátok (a darab és az együttes méret) megnevezve. ⭐ D137 ③: a nyilatkozatával (a kódból olvasva —
 * `nezetNyilatkozata`); nélküle megnevezett hiba.
 * @param {Object} k - a mostani könyvtár-jegyzék
 * @param {{modul: string, cim: string, nev?: string|null, bajt: number, forras: Object, nyilatkozat: Object, most?: number}} b
 */
export function modulFelvetele(k, { modul, cim, nev = null, bajt, forras, nyilatkozat, most = Date.now() }) {
  if (!LENYOMAT.test(modul ?? '')) throw new Error('A modul (a kód lenyomata) kell.');
  const f = forrasAlakja(forras);
  if (!f) throw new Error('A modul forrása hibás.');
  const ny = nyilatkozatAlakja(nyilatkozat);
  if (ny.hiba) throw new Error(ny.hiba);
  const a = konyvtarAlakja(k);
  if (a.modulok[modul]) return k;
  const modulok = Object.values(a.modulok);
  if (modulok.length >= KONYVTAR_KORLAT) throw new Error('A könyvtáradban már ' + KONYVTAR_KORLAT + ' nézet van — előbb törölj egyet.');
  const egyutt = modulok.reduce((s, m) => s + m.bajt, 0);
  if (egyutt + bajt > KONYVTAR_MERET) {
    throw new Error('A könyvtárad megtelt (' + Math.round(egyutt / 1024 / 1024) + ' MB a ' + Math.round(KONYVTAR_MERET / 1024 / 1024)
      + ' MB-ból) — előbb törölj egy nézetet.');
  }
  a.modulok[modul] = { cim: typeof cim === 'string' && cim.trim() ? cim.trim().slice(0, 200) : ny.nyilatkozat.nev, nev: kodNeve(nev), bajt, ido: most,
    forras: f, nyilatkozat: ny.nyilatkozat };
  return konyvtarAlakja(a);
}

/** ⭐⭐ D137 ②: egy modul törlése a könyvtár-jegyzékből (ha nem volt bent, ugyanazt adja vissza). */
export function modulTorlese(k, modul) {
  if (!k?.modulok?.[modul]) return k;
  const a = konyvtarAlakja(k);
  const { [modul]: _el, ...marad } = a.modulok;
  return { modulok: marad };
}

/**
 * ⭐⭐ D137 ②: egy nézet-kártya állása ezen a készüléken, ebben a koinoban: `be` (a kártya MOSTANI kódja a könyvtáradban van, és itt be
 * van kapcsolva), `ujabb` (a kártya egy korábbi kódja fut itt — a kártyán azóta újabb van; a régi nálad változatlanul fut, D137 2.), `ki`.
 * @param {{jegyzek: Object, konyvtar: Object, koino: string, kartya: string, lenyomat: string|null}} b
 * @returns {{allas: 'be'|'ujabb'|'ki', modulok: Array<string>}} a kártyáról bekapcsolt modulok ebben a koinoban
 */
export function kartyaAllasa({ jegyzek, konyvtar, koino, kartya, lenyomat }) {
  const be = Object.keys(jegyzek?.koinok?.[koino]?.modulok ?? {});
  const kartyarol = be.filter((m) => {
    const f = konyvtar?.modulok?.[m]?.forras;
    return m === lenyomat || (f?.fajta === 'kartya' && f.kartya === kartya);
  });
  if (lenyomat && be.includes(lenyomat) && konyvtar?.modulok?.[lenyomat]) return { allas: 'be', modulok: kartyarol };
  return { allas: kartyarol.some((m) => konyvtar?.modulok?.[m]) ? 'ujabb' : 'ki', modulok: kartyarol };
}
