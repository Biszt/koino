// js/allapot/nezetKartya.js

// Felelősség: ⭐⭐ A NÉZET-KÁRTYA (D126 — a D123 PR4-e, NZ1–NZ3) szabályai, egy helyen — a program és a próba ugyanezt hívja:
//   · a KÁRTYA SZÖVEGE: a leírás és EGY csatolt HTML-fájl (a nézet kódja) — a mai szöveg-alak (blokk-tömb), mint egy kép vagy egy
//     csatolmány; a mag nem változik (NZ1 (A): a kép a típust megőrzi, a szöveget a mai szállítás viszi — 92. mérés (a));
//   · a KÓD: a szöveg ELSŐ fájl-blokkja (a lenyomata, a neve) — ha egy szerkesztési egyezmény a szöveget módosítja, a kód is
//     változhat; a bekapcsolás ezért a LENYOMATHOZ kötött (NZ1);
//   · a BEKAPCSOLÁS: koinonként (NZ2 (A) — a nézet csak a saját koinojában fut) és a kód lenyomatához kötve — a helyi jegyzék
//     (`<adat>/nezetek.json`) alakja, és hogy egy kártya most be van-e kapcsolva, ki, vagy a kódja azóta változott;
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
 * A programmal jött nézetek (D135 1.–2.: egyenrangúak a kártyáról bekapcsoltakkal; a programmal jönnek, nem a koino születésével).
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
  + ') — egy kártyáról jött nézetet senki nem nézett át a programmal együtt, ezért csak akkor nyílik meg, ha te nyitod meg '
  + '(a „🧩 Nézetek” ablakból).';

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
//   { koinok: { <koino>: { ido, nezetek: { <kártya>: { lenyomat, ido, cim } } } } }

/** Üres jegyzék. */
export function uresNezetJegyzek() {
  return { koinok: {} };
}

/**
 * A jegyzék ellenőrzött alakja — a hibás részt eldobja, korlátosan (a legutóbb érintett koinok és nézetek maradnak).
 * @param {*} nyers
 * @returns {{koinok: Object}}
 */
export function nezetJegyzekAlakja(nyers) {
  const ki = uresNezetJegyzek();
  const koinok = nyers && typeof nyers === 'object' && nyers.koinok && typeof nyers.koinok === 'object' ? nyers.koinok : {};
  const jok = [];
  for (const [k, v] of Object.entries(koinok)) {
    if (!k || k.length > 200 || !v || typeof v !== 'object' || !v.nezetek || typeof v.nezetek !== 'object') continue;
    const nezetek = Object.entries(v.nezetek)
      .filter(([az, n]) => LENYOMAT.test(az) && LENYOMAT.test(n?.lenyomat ?? '') && Number.isFinite(n?.ido))
      .sort((a, b) => b[1].ido - a[1].ido).slice(0, NEZET_BEKAPCSOLT_KORLAT)
      .map(([az, n]) => [az, { lenyomat: n.lenyomat, ido: n.ido, cim: typeof n.cim === 'string' ? n.cim.slice(0, 200) : null }]);
    // ⭐ D135: az alapértelmezett — ⭐ D137 5.: csak egy kész beépített (egy régi jegyzék kártyás alapértelmezettje elmarad: a pakli lesz)
    const alap = typeof v.alap === 'string' && v.alap !== ALAP_NEZET && keszBeepitett(v.alap) ? v.alap : null;
    if (!nezetek.length && !alap) continue;
    const ido = Number.isFinite(v.ido) ? v.ido : (nezetek.length ? Math.max(...nezetek.map(([, n]) => n.ido)) : 0);
    jok.push([k, { ido, nezetek: Object.fromEntries(nezetek), ...(alap ? { alap } : {}) }]);
  }
  jok.sort((a, b) => b[1].ido - a[1].ido);
  ki.koinok = Object.fromEntries(jok.slice(0, NEZET_KOINO_KORLAT));
  return ki;
}

/**
 * Egy nézet bekapcsolása egy koinoban, a kód lenyomatához kötve (az új jegyzék — a régi változatlan).
 * @param {Object} j - a mostani jegyzék
 * @param {{koino: string, kartya: string, lenyomat: string, cim?: string|null, most?: number}} b
 */
export function nezetBekapcsolasa(j, { koino, kartya, lenyomat, cim = null, most = Date.now() }) {
  if (!koino) throw new Error('Melyik koinoban?');
  if (!LENYOMAT.test(kartya ?? '') || !LENYOMAT.test(lenyomat ?? '')) throw new Error('A kártya és a kód lenyomata kell.');
  const a = nezetJegyzekAlakja(j);
  const regi = a.koinok[koino]?.nezetek ?? {};
  if (!regi[kartya] && Object.keys(regi).length >= NEZET_BEKAPCSOLT_KORLAT) {
    throw new Error('Ebben a koinoban már ' + NEZET_BEKAPCSOLT_KORLAT + ' nézet van bekapcsolva — előbb kapcsolj ki egyet.');
  }
  // ⛔ (D137 ① lelete) a koino többi mezője (az `alap`) marad — eddig egy bekapcsolás a koino alapértelmezett nézetét a paklira állította
  a.koinok[koino] = { ...(a.koinok[koino] ?? {}), ido: most, nezetek: { ...regi, [kartya]: { lenyomat, ido: most, cim: cim ?? null } } };
  return nezetJegyzekAlakja(a);
}

/** Egy nézet kikapcsolása (az új jegyzék; ha nem volt bekapcsolva, ugyanazt adja vissza). */
export function nezetKikapcsolasa(j, { koino, kartya }) {
  const regi = j?.koinok?.[koino]?.nezetek;
  if (!regi?.[kartya]) return j;
  const a = nezetJegyzekAlakja(j);
  const { [kartya]: _el, ...marad } = a.koinok[koino].nezetek;
  // (egy beépített alapértelmezett a kártyák nélkül is marad)
  a.koinok[koino] = { ...a.koinok[koino], nezetek: marad };
  return nezetJegyzekAlakja(a);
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
 * ⭐⭐ D137 5.: egy kártyáról jött nézet nem lehet alapértelmezett — megnevezve.
 * @param {Object} j
 * @param {{koino: string, nezet: string, most?: number}} b
 */
export function alapNezetBeallitasa(j, { koino, nezet, most = Date.now() }) {
  if (!koino) throw new Error('Melyik koinoban?');
  const a = nezetJegyzekAlakja(j);
  const regi = a.koinok[koino] ?? { ido: most, nezetek: {} };
  if (nezet !== ALAP_NEZET && !keszBeepitett(nezet)) {
    if (BEEPITETT_NEZETEK.some((n) => n.azonosito === nezet)) throw new Error('Ez a nézet még készül — még nem lehet alapértelmezett.');
    if (LENYOMAT.test(nezet ?? '')) throw new Error(KARTYA_NEM_ALAP);
    throw new Error('Ismeretlen nézet: ' + String(nezet).slice(0, 60));
  }
  const { alap: _el, ...marad } = regi;
  a.koinok[koino] = { ...marad, ido: most, ...(nezet === ALAP_NEZET ? {} : { alap: nezet }) };
  return nezetJegyzekAlakja(a);
}

/**
 * ⭐ Egy kártya állása ezen a készüléken: `be` (bekapcsolva, és a kódja az, amit bekapcsoltál), `valtozott` (bekapcsoltad, de
 * azóta más a kódja — egy egyezmény módosította a szövegét: újra kell bekapcsolni), `ki`.
 * @param {Object} j - a jegyzék
 * @param {string} koino
 * @param {string} kartya
 * @param {string|null} lenyomat - a kártya MOSTANI kódjának lenyomata (null: nincs kódja)
 * @returns {{allas: 'be'|'ki'|'valtozott', bekapcsolva: Object|null}}
 */
export function nezetAllasa(j, koino, kartya, lenyomat) {
  const b = j?.koinok?.[koino]?.nezetek?.[kartya] ?? null;
  if (!b) return { allas: 'ki', bekapcsolva: null };
  return { allas: lenyomat && b.lenyomat === lenyomat ? 'be' : 'valtozott', bekapcsolva: b };
}
