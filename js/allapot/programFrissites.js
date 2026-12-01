// js/allapot/programFrissites.js

// Felelősség: ⭐⭐ D132 (④d — KV7 (A), Csaba, 2026-11-30 / 12-01) — A PROGRAMFRISSÍTÉS-KÁRTYA A KÉPEN: egy program terjesztése GYERMEK
// NÉLKÜL, ha a számítás magja ugyanaz (a csak felületi — és a protokoll, a helyi viselkedés — változás): a koino-verzió kártya
// mintájára egy legfelső szintű gondolat a saját típusával (`tipus: 'ProgramFrissites'`), a kód-csomag hivatkozásával (`kod`).
//
// ⭐ A MAG NEM VÁLTOZIK: a mag a gondolat típusát megőrzi, a kód hivatkozását nem ismeri (a koino-verzióét igen — `allapotSzamitas.js`
// `koinoVerzio`). A program a kép kiszámolása UTÁN (a két helyen: `koino.js` `kepetKeszit`, `pakli.js`) a programfrissítés-kártyákra
// ugyanabban az alakban teszi rá a kódot, mint a mag a koino-verzióra — `koinoVerzio: { gyermek: null, kod, frissites: true }` —, így
// a kód elkérése (`fajlIgeny.js`, `kerelem.js`), a lap „🧬 Kód” füle és a telepítés (D125) változatlanul működik; ami gyermeket vár
// (a születés, a bekapcsolódás, a tér családfája), az a `gyermek`-et nézi, és kihagyja.
//
// ⛔ A mag-fájlok ezt a modult NEM importálhatják (különben a mag része lenne). Használják: `koino.js`, `js/allapot/pakli.js`,
// `js/muveletek.js` (a típus neve).

import { szovegHivatkozasE } from '../esemeny/szovegDarab.js';

/** A programfrissítés-kártya típusa (a gondolat `tipus`-a). */
export const PROGRAM_FRISSITES = 'ProgramFrissites';

/** Programfrissítés-kártya létrehozó eseménye-e (egy ép kód-hivatkozással)? */
export function programFrissitesE(e) {
  return !!e && typeof e === 'object' && e.tipus === 'GondolatLetrehozas' && e.adat?.tipus === PROGRAM_FRISSITES
    && szovegHivatkozasE(e.adat?.kod);
}

/**
 * A kép entitásaira a programfrissítés-kártyák kódja — a koino-verzió alakjában (`koinoVerzio: { gyermek: null, kod, frissites }`).
 * Helyben módosítja a kép entitásait (amelyiknek már van `koinoVerzio`-ja, azt nem bántja).
 * @param {{entitasok: Map}} allapot - a kép (a mag eredménye)
 * @param {Array<Object>} esemenyek - a kép bemenete (a kártyák létrehozó eseményei benne)
 * @returns {number} hány kártyára tette rá
 */
export function programFrissitesekRaTetele(allapot, esemenyek) {
  if (!allapot?.entitasok || !Array.isArray(esemenyek)) return 0;
  let db = 0;
  for (const e of esemenyek) {
    if (!programFrissitesE(e)) continue;
    const ent = allapot.entitasok.get(e.azonosito);
    if (!ent || ent.koinoVerzio) continue;
    ent.koinoVerzio = { gyermek: null, kod: { ...e.adat.kod }, frissites: true };
    db++;
  }
  return db;
}
