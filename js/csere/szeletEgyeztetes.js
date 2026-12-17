// js/csere/szeletEgyeztetes.js

// Felelősség: MIT EGYEZTETÜNK SZELETENKÉNT (a C 7–8. pontja — a szeletelési terv 4.5) — hálózat
// nélkül. A párbeszéd (`vonal.js`) ezt kérdezi; a tartomány-egyeztetés (`tartomany.js`) ezeken a
// halmazokon fut.
//
// ===== AZ EGYEZTETETT HALMAZ =====
//
// Egy szelet halmaza = a szelet ALAKILAG ÉRVÉNYES eseményei (a 40. mérés tanulsága: amit a kapu
// nem enged be, azt nem hirdetjük — különben a társ minden körben elkérné és eldobná) + ⭐ a
// KÖZVETLEN HAJTÁSAI LÉTREJÖTTE (a C 7. pontja, a hajtás-bejelentés): így a tő köre megtudja,
// hogy új gondolat létrejött — a szövege nélkül (D72). A legfelső szintű gondolatok létrejötte a
// GYÖKÉRBEN hangzik el (a tárban a '' tő; a vonalon a `GYOKER_KULCS`).
//
// ===== AZ ELSŐ SZINT: „szelet:lenyomat" PÁROK =====
//
// ⭐ A pár a szelet kulcsa ÉS a halmazának lenyomata. Aki egy tartomány listáját feldolgozza,
// a párokból MINDKÉT fél eltérő szeleteit megtudja (a kulcs benne van) — nem csak a sajátjait.
// ⚠️ A pár a kulcs szerint rendeződik (a kulcsok különböznek), tehát egy szelet két fél-beli párja
// mindig ugyanabba a tartományba esik: a feldolgozó mindkettőt látja.
//
// ⭐ A párokat gyorsítótárban tartjuk, a tár olcsó változat-jele szerint (`szeletValtozata`): egy
// szelet halmaza csak akkor számolódik újra, ha a szelet vagy a hajtásai létrejötte bővült.
//
// ===== ⭐ D95/4: A GYÖKÉR DARABJAI =====
//
// A gyökér darabjai „szeletként” mennek a vonalon (a kulcsuk felismerhető — `cimjegyzek.js` `gyokerDarabKulcsa`): a
// halmazuk a gyökérhez bejelentett létrejöttek közül a darabba esők. Itt a halmaz, a változat-jel és a fogadó szűrője.
//
// ===== ⭐⭐ D130 (③c): A KOINON DARABJAI =====
//
// Ugyanígy a koinon darabjai (`cimjegyzek.js` `koinonDarabKulcsa`): a halmazuk a koinon kulcsához (`KOINON_KULCS`) bejelentett
// események (a döntés tömör alakja, az állásfoglalások) közül azok, amelyeknek az EGYEZMÉNYE (a szelet-kulcsuk — a javaslat
// azonosítója) a darabba esik. Egy egyezmény minden koinon-eseménye így ugyanabba a darabba kerül. ⭐⭐ D130 (③e): a kézikönyv-
// esemény is — a bejegyzése (a neve azonosítója) szerint; mindkettőt az `esemeny.js` `koinonHelyei` mondja (egy helyen).
//
// Használja: csere/vonal.js (a párbeszéd), a próbák.

import { alakiHiba, szelet, bejelentesHelyei, azonositoAlaku, esemenyKoinoja, KOINON_KULCS, koinonHelyei } from '../esemeny/esemeny.js';
import { koinoNezete } from '../allapot/koinoLanc.js';   // ⭐ D118 (②b): a koino-szabály
import { rendezettHalmaz, halmazLenyomata } from '../esemeny/halmaz.js';
import { gyokerDarabBol, gyokerLenyomata, darabbaEsik, koinonDarabBol, koinonLenyomata } from './cimjegyzek.js';

/**
 * A gyökér kulcsa a vonalon (a tárban: ''). ⭐ Egy érvényes alakú, 43 jeles szöveg, amit egyetlen
 * esemény azonosítója sem vehet fel (az azonosító egy lenyomat).
 */
export const GYOKER_KULCS = '0'.repeat(43);

/**
 * ⭐ D96: A KOINO LÉTREJÖTTE MINT ESEMÉNY a vonalon — egy virtuális kulcs (mint a gyökéré és a gyökér-darabé), amelynek
 * halmaza egyedül a `KoinoLetrehozas` (a bejelentései nélkül). Mindenki részt vesz benne (a zárt koino nem tagja is):
 * így az esemény mindenkihez eljut, az alapító állításai (a valódi szelete bejelentései) viszont nem. A halmazát a vonal
 * a hívótól kapott eseményből számolja.
 */
export const KOINO_LETREJOTTE_KULCS = '0'.repeat(34) + 's' + '0'.repeat(8);

/** A vonal kulcsa → a tár kulcsa. */
export const tarKulcsa = (kulcs) => (kulcs === GYOKER_KULCS ? '' : kulcs);
/** A tár kulcsa → a vonal kulcsa. */
export const vonalKulcsa = (s) => (s === '' ? GYOKER_KULCS : s);

/**
 * Érvényes szelet-kulcs-e (a vonalról jött listák ellenőrzéséhez)? ⭐ D77: ugyanaz a minta, mint a
 * kapué (`azonositoAlaku`) — így ami a kapun átjut, annak a kulcsa a vonalon is kimondható.
 */
export const ervenyesKulcs = azonositoAlaku;

/**
 * Egy szelet egyeztetett halmazának ESEMÉNYEI: a szelet érvényes eseményei + a hozzá bejelentettek (a
 * hajtásai létrejötte, a javaslatai, a rá szóló szavazatok — D85/1, D85/3, `bejelentesHelyei`).
 * @param {Object} tar
 * @param {string} koino
 * @param {string} kulcs - a vonal kulcsa (a gyökéré: `GYOKER_KULCS`)
 * @returns {Promise<Array<Object>>}
 */
export async function egyeztetettEsemenyek(tar, koino, kulcs) {
  // ⭐ D95/4: egy gyökér-darab halmaza — a gyökérhez bejelentett létrejöttek közül a darabba esők.
  const darab = gyokerDarabBol(kulcs);
  if (darab) {
    return (await egyeztetettEsemenyek(tar, koino, GYOKER_KULCS))
      .filter((e) => darabbaEsik(gyokerLenyomata(e.azonosito), darab.melyseg, darab.darab));
  }
  // ⭐⭐ D130 (③c): egy koinon-darab halmaza — a koinon kulcsához bejelentettek közül, amelyeknek az egyezménye a darabba esik.
  const kd = koinonDarabBol(kulcs);
  if (kd) {
    return (await egyeztetettEsemenyek(tar, koino, KOINON_KULCS))
      .filter((e) => koinonHelyei(e).some((x) => darabbaEsik(koinonLenyomata(x), kd.melyseg, kd.darab)));
  }
  const s = tarKulcsa(kulcs);
  const sajat = s === '' ? [] : await tar.szeletEsemenyei(s);
  const bejelentettek = await tar.bejelentesek(s);
  // ⭐⭐ D118 (②b): a koino-szabály — UGYANAZ, mint a kapué (`beolvasztas`): a tő vágás előtti eseményei is a halmazban
  // (a csere két névvel egy szeletben). ⚠️ Ha a kettő eltérne, két készülék minden cserében újraküldené, amit a másik elvet.
  const tartozik = azonositoAlaku(koino) ? (await koinoNezete(tar, koino)).tartozik : (e) => esemenyKoinoja(e) === koino;
  const lattuk = new Set();
  const ki = [];
  for (const e of [...sajat, ...bejelentettek]) {
    if (lattuk.has(e.azonosito) || !tartozik(e) || alakiHiba(e) !== null) continue;
    lattuk.add(e.azonosito);
    ki.push(e);
  }
  return ki;
}

/**
 * Egy szelet egyeztetett halmaza: a rendezett azonosítók.
 * @returns {Promise<Array<string>>}
 */
export async function egyeztetesiHalmaz(tar, koino, kulcs) {
  return rendezettHalmaz((await egyeztetettEsemenyek(tar, koino, kulcs)).map((e) => e.azonosito));
}

// tár → (kulcs → { valtozat, par })
const gyorsitotar = new WeakMap();

/**
 * Egy szelet párja: `kulcs:lenyomat` — vagy null, ha a halmaza üres (azt nem hirdetjük).
 * @returns {Promise<string|null>}
 */
export async function szeletPar(tar, koino, kulcs) {
  let tarbeli = gyorsitotar.get(tar);
  if (!tarbeli) { tarbeli = new Map(); gyorsitotar.set(tar, tarbeli); }
  // ⭐ D95/4: a gyökér-darab a gyökér változásával változik. ⭐ D130 (③c): a koinon-darab a koinon kulcsáéval.
  const valtozat = koino + '|' + tar.szeletValtozata(gyokerDarabBol(kulcs) ? '' : koinonDarabBol(kulcs) ? KOINON_KULCS
    : tarKulcsa(kulcs));
  const kesz = tarbeli.get(kulcs);
  if (kesz && kesz.valtozat === valtozat) return kesz.par;
  const halmaz = await egyeztetesiHalmaz(tar, koino, kulcs);
  const par = halmaz.length ? kulcs + ':' + await halmazLenyomata(halmaz) : null;
  tarbeli.set(kulcs, { valtozat, par });
  return par;
}

/**
 * Az első szint halmaza: a résztvevő szeletek párjai, rendezve.
 * @param {Object} tar
 * @param {string} koino
 * @param {Function} [reszvesz] - (vonal-kulcs) → részt veszek-e ebben a szeletben. ⭐ (a): mind;
 *        a 9. ponttól (b): a saját érdeklődés.
 * @returns {Promise<Array<string>>}
 */
export async function szeletParok(tar, koino, reszvesz = () => true) {
  const parok = [];
  for (const { szelet: s } of await tar.szeletek()) {
    const kulcs = vonalKulcsa(s);
    // ⛔⛔ A KI NEM MONDHATÓ SZELET (2026-09-27, átnézés — mérve): egy kapun átjutott, nem 43 jeles
    // `entitas` vagy létrejötte-`tove` a társsal folytatott MINDEN cserét megakasztotta
    // (HIBAS-EGYEZTETES / „Hibás ELTERO”). ⭐ A szabály a KAPUBAN él (D77, `alakiHiba`), és innen
    // a 40. mérés elve tartja távol: egy régebbi programmal tárolt ilyen esemény alakilag hibás,
    // tehát a halmazába nem kerül be (`egyeztetettEsemenyek`) — az üres halmazú szeletet pedig nem
    // hirdetjük. *Egy szabály, egy helyen — egy második őr itt egy nap némán elcsúszna tőle.*
    if (!reszvesz(kulcs)) continue;
    const par = await szeletPar(tar, koino, kulcs);
    if (par) parok.push(par);
  }
  return rendezettHalmaz(parok);
}

/**
 * ⭐ A lista-feldolgozó lelete szeletekre fordítva: melyik szelet tér el MINDKÉT félnél (ott a
 * második szint dönt), melyik van CSAK NÁLAM, és melyik CSAK NÁLA (ott az egész szelet megy).
 *
 * @param {Array<string>} kellNekem - az ő párjai, amik nálam nincsenek
 * @param {Array<string>} kellNeki - az én párjaim, amik nála nincsenek
 * @returns {{mindketten: Array<string>, nalam: Array<string>, nalad: Array<string>}}
 */
export function elteresekSzeletei(kellNekem, kellNeki) {
  const nala = new Set(kellNekem.map((p) => p.slice(0, 43)));
  const nalam = new Set(kellNeki.map((p) => p.slice(0, 43)));
  return {
    mindketten: [...nalam].filter((k) => nala.has(k)).sort(),
    nalam: [...nalam].filter((k) => !nala.has(k)).sort(),
    nalad: [...nala].filter((k) => !nalam.has(k)).sort()
  };
}

/**
 * Egy beérkezett esemény a megengedett szeletek egyikébe tartozik-e — a saját szelete, vagy egy olyan
 * szelet szerint, ahová be van jelentve (létrejötte, javaslat, szavazat — D85)? ⛔ Amit nem kértünk és nem
 * is közös szeletből jön, azt nem vesszük át (a (b)-ben ez tartja távol a mások érdeklődését a tárunktól).
 * @param {Object} e
 * @param {Set<string>} kulcsok - vonal-kulcsok
 */
export function szeletbeTartozik(e, kulcsok) {
  if (kulcsok.has(vonalKulcsa(szelet(e)))) return true;
  const helyek = bejelentesHelyei(e);
  if (helyek.some((k) => kulcsok.has(vonalKulcsa(k)))) return true;
  // ⭐ D95/4: a gyökérhez bejelentett létrejötte abba a gyökér-darabba is tartozik, amelyikbe esik.
  if (helyek.includes('')) {
    const h = gyokerLenyomata(e.azonosito);
    for (const k of kulcsok) {
      const d = gyokerDarabBol(k);
      if (d && darabbaEsik(h, d.melyseg, d.darab)) return true;
    }
  }
  // ⭐⭐ D130 (③c, ③e): a koinon kulcsához bejelentett esemény abba a koinon-darabba is tartozik, amelyikbe az egyezménye (a
  // kézikönyv-esemény: valamelyik bejegyzése) esik.
  if (helyek.includes(KOINON_KULCS)) {
    const hk = koinonHelyei(e).map(koinonLenyomata);
    for (const k of kulcsok) {
      const d = koinonDarabBol(k);
      if (d && hk.some((h) => darabbaEsik(h, d.melyseg, d.darab))) return true;
    }
  }
  return false;
}
