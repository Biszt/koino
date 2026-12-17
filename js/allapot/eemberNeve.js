// js/allapot/eemberNeve.js

// Felelősség: ⭐⭐ D140 (RA2) — EGY E-EMBER NEVE A FELÜLETNEK: a profilja BECENEVE, ha a profil darabja megvan a készüléken.
//
// Csaba (2026-12-14): „jelenleg, még a szerkesztőt sem írja ki.” — a Részletes adatok eddig név helyett a kulcs rövid alakját mutatta
// („te — NyYkqEMK…”). A koinoban nincs fiók (D15), és személyes adat nem megy a láncra (D6): a profil (D28, a D88 alakjában — D93/5)
// KÜLÖN DARAB, az eseménye (az azonosság-szeletben) csak a lenyomatát hordozza. Ha a darab nálam van, a becenév kiírható; ha nincs,
// a kulcs rövid alakja marad (a hívó dönt) — kitalált nevet nem mondunk (D19).
//
// ⭐ Csak a BECENEV: a profil teljes neve (és a többi mezője) nem jelenik meg a kártyák mellett (az alsó sáv is a becenevet mutatja —
// D122).
//
// ⚠️ A lánc: a szerző (az azonosság kulcsa) → a horgonya ebben a koinoban (`azonossagHorgonya` mintája — a legkorábbi belépés, a
// bekapcsolódás, a létrejötte) → a horgony szeletében a SAJÁT legutóbbi Profil eseménye (más nem írhat a nevében — a szerzőre szűrünk) →
// a darab. Egy kérésben sok szerző lehet (a hozzájárulók egy oldala): a gyorsítótár folyamatonként tartja a választ (korlátosan —
// 9. szabály), a meg nem talált nevet rövidebb ideig (a darab a cserével később jöhet meg).
//
// Használják: `pakli.js` (`entitasReszletei`, `entitasHozzajarului`), meres/pakliProba.js.

import { azonossagEsemenyei, entitasEsemenyei } from '../tar/esemenyTar.js';
import { esemenyKoinoja } from '../esemeny/esemeny.js';

// ===================================
// A KORLÁTOK
// ===================================

/** A becenév leghosszabb kiírt alakja (a profil-űrlap 32 jelet enged — egy hosszabb, kézzel írt darab se nyújtsa szét a lapot). */
export const BECENEV_HOSSZ = 32;

/** Ennyi szerző nevét tartja a gyorsítótár (a legrégebben kért esik ki — 9. szabály: nem a koino méretével nő). */
const TAR_KORLAT = 1000;
/** Egy megtalált név ennyi ideig érvényes (ms) — ha a profilját megváltoztatja, legfeljebb ennyi késéssel látszik. */
const TALALT_ERVENYES = 5 * 60 * 1000;
/** Egy meg nem talált név ennyi idő múlva újra kereshető (ms) — a profil darabja a cserével később jöhet meg. */
const HIANY_ERVENYES = 60 * 1000;

const gyorsitotar = new Map();   // "koino|szerző" → { nev, ido }

// ===================================
// A FELOLDÁS
// ===================================

/**
 * Egy szerző horgonya ebben a koinoban — a `muveletek.js` `azonossagHorgonya` szabálya (itt, hogy a pakli ne függjön a műveletektől).
 * @returns {Promise<string|null>}
 */
async function horgonya(tar, koino, szerzo) {
  const lanc = (await azonossagEsemenyei(tar, szerzo)).filter((e) => esemenyKoinoja(e) === koino)
    .sort((a, b) => (a.ido - b.ido) || (a.azonosito < b.azonosito ? -1 : 1));
  return lanc.find((e) => e.tipus === 'Belepes')?.azonosito
    ?? lanc.find((e) => e.tipus === 'Bekapcsolodas')?.azonosito
    ?? lanc.find((e) => e.tipus === 'KoinoLetrehozas')?.azonosito ?? null;
}

/**
 * Egy szerző beceneve a profilja darabjából — null, ha nincs horgonya, profilja, a darab nincs meg, vagy nincs benne becenév.
 * @param {Object} tar - a tár (olvasó nézet)
 * @param {string} koino
 * @param {string} szerzo - az azonosság kulcsa
 * @param {Function} darabOlvas - lenyomat → bájtok (a fájl-tárból; ha nincs meg, dob vagy null)
 * @returns {Promise<string|null>}
 */
export async function eemberBeceneve(tar, koino, szerzo, darabOlvas) {
  if (typeof szerzo !== 'string' || !szerzo || typeof darabOlvas !== 'function') return null;
  const kulcs = koino + '|' + szerzo;
  const most = Date.now();
  const tarolt = gyorsitotar.get(kulcs);
  if (tarolt && most - tarolt.ido < (tarolt.nev ? TALALT_ERVENYES : HIANY_ERVENYES)) return tarolt.nev;

  let nev = null;
  try {
    const h = await horgonya(tar, koino, szerzo);
    if (h) {
      const profil = (await entitasEsemenyei(tar, koino, h)).filter((y) => y.tipus === 'Profil' && y.szerzo === szerzo)
        .sort((a, b) => b.sorszam - a.sorszam)[0];
      if (profil?.adat?.lenyomat) {
        const bajtok = await darabOlvas(profil.adat.lenyomat);
        if (bajtok) {
          const b = JSON.parse(new TextDecoder().decode(bajtok))?.mezok?.becenev;
          if (typeof b === 'string' && b.trim()) nev = b.trim().slice(0, BECENEV_HOSSZ);
        }
      }
    }
  } catch {
    nev = null;   // a darab még nincs nálam, vagy nem olvasható — a kulcs marad
  }

  gyorsitotar.delete(kulcs);
  gyorsitotar.set(kulcs, { nev, ido: most });
  if (gyorsitotar.size > TAR_KORLAT) gyorsitotar.delete(gyorsitotar.keys().next().value);
  return nev;
}

/**
 * Több szerző beceneve egyszerre — csak a megtaláltak kerülnek bele.
 * @param {Iterable<string>} szerzok
 * @returns {Promise<Object<string, string>>} szerző → becenév
 */
export async function eemberekBecenevei(tar, koino, szerzok, darabOlvas) {
  const lista = [...new Set([...szerzok].filter((x) => typeof x === 'string' && x))];
  console.log('eemberNeve.eemberekBecenevei - KEZDÉS', { szerzok: lista.length });
  const ki = {};
  for (const s of lista) {
    const nev = await eemberBeceneve(tar, koino, s, darabOlvas);
    if (nev) ki[s] = nev;
  }
  console.log('eemberNeve.eemberekBecenevei - VÉGE', { talalt: Object.keys(ki).length });
  return ki;
}

/** A próbáknak: a gyorsítótár ürítése (egy profil-változás azonnal látsszon). */
export function becenevTarUritese() {
  gyorsitotar.clear();
}
