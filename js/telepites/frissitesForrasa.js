// js/telepites/frissitesForrasa.js

// Felelősség: ⭐⭐ D139 (a program frissítése a lapról, 2026-12-14) — A FRISSÍTÉS FORRÁSA: a GitHub fő ágának csomagja (`.tar.gz`)
// letöltve és egy mappába bontva — új függőség nélkül: a gzipet a Node beépített `zlib`-je bontja, a tar-t ez a fájl olvassa.
//
// ⭐ FR1 (Csaba, 2026-12-14): a forrás a GitHub — ugyanaz a tár, mint a telepítő soroké (`js/csere/meghivo.js` `TELEPITO_SOR`,
// `WINDOWS_TELEPITO_SOR`); a GitHub itt csak SZÁLLÍT (a kód kormányzása nem rá épül — D12, „A git mint minta”).
// ⭐ FR2 (Csaba: „Csak ha megnyitom”): csak akkor kérdez, ha az e-ember a menüpontot megnyitja — ezt a hívó dönti el; ez a fájl
// magától soha nem hív ki.
//
// ⛔ A KIBONTÁS VÉDELME: csak a csomag első mappáján BELÜLI utakat írja (`..`, `.`, üres tag, abszolút út, meghajtó, visszaper nem
// mehet át), csak sima fájlt és mappát (a link, az eszköz és a többi kimarad), korlátos letöltéssel, kibontott mérettel és
// darabszámmal. A fejlécek ellenőrző összegét is nézi (egy sérült csomag nem bomlik ki félig-meddig értelmesen).
//
// A GitHub csomagja a tar elején egy „pax” fejlécben a COMMITOT is kimondja (`comment=<sha>`) — a lap ezt mutatja.
// A próbák a forrást átállítják: `KOINO_FRISSITES_FORRAS` (egy helyi kiszolgáló címe).
//
// Használja: koino.js (`frissitesElonezete`, `frissites` — a `telepit frissites` parancs és a lap `/api/frissites`-e), a próbák.

import { gunzipSync } from 'node:zlib';
import { mkdir, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

// ===================================
// A FORRÁS ÉS A KORLÁTOK
// ===================================

/** A GitHub fő ágának csomagja — ugyanaz a tár, mint a telepítő soroké. */
export const FRISSITES_FORRAS = 'https://github.com/Biszt/koino/archive/refs/heads/main.tar.gz';

/** A tömörített csomag legfeljebb ennyi bájt (a mai ~4,5 MB sokszorosa). */
export const LETOLTES_KORLAT = 64 * 1024 * 1024;
/** A kibontott tar legfeljebb ennyi bájt. */
export const KIBONTOTT_KORLAT = 256 * 1024 * 1024;
/** Legfeljebb ennyi bejegyzés (fájl és mappa) a csomagban. */
export const BEJEGYZES_KORLAT = 20000;
/** A letöltés időkorlátja. */
const IDOKORLAT = 120 * 1000;

/** A forrás címe — a próbák átállíthatják (`KOINO_FRISSITES_FORRAS`). */
export function frissitesForrasa() {
  return process.env.KOINO_FRISSITES_FORRAS || FRISSITES_FORRAS;
}

// ===================================
// A LETÖLTÉS
// ===================================

/**
 * A csomag letöltése (az átirányítást követi), a korlátig.
 * @param {string} url
 * @returns {Promise<Buffer>} a tömörített csomag
 */
export async function csomagLetoltese(url) {
  console.log('csomagLetoltese - KEZDÉS', { url });
  let valasz;
  try {
    valasz = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(IDOKORLAT) });
  } catch (hiba) {
    const ok = hiba?.cause?.code ?? (hiba?.name === 'TimeoutError' ? 'időtúllépés' : hiba?.message ?? String(hiba));
    throw new Error('A GitHub most nem érhető el (' + ok + ') — nézd meg a hálózatot, és próbáld újra.');
  }
  if (!valasz.ok) throw new Error('A GitHub nem adta ki a program csomagját (HTTP ' + valasz.status + ') — próbáld újra később.');
  const hossz = Number(valasz.headers.get('content-length') ?? 0);
  if (hossz > LETOLTES_KORLAT) throw new Error('A csomag túl nagy (' + hossz + ' bájt) — nem töltöm le.');
  const darabok = [];
  let osszes = 0;
  for await (const d of valasz.body) {
    osszes += d.length;
    if (osszes > LETOLTES_KORLAT) throw new Error('A csomag túl nagy (több mint ' + LETOLTES_KORLAT + ' bájt) — a letöltést leállítottam.');
    darabok.push(d);
  }
  const csomag = Buffer.concat(darabok.map((d) => Buffer.from(d)));
  console.log('csomagLetoltese - VÉGE', { bajt: csomag.length });
  return csomag;
}

// ===================================
// A TAR OLVASÁSA
// ===================================

/** Egy fejléc-mező szövege (a NUL-ig). */
const mezo = (b, kezd, hossz) => {
  const r = b.subarray(kezd, kezd + hossz);
  const vege = r.indexOf(0);
  return r.subarray(0, vege === -1 ? r.length : vege).toString('utf8');
};

/** Egy oktális szám-mező. */
const oktalis = (b, kezd, hossz) => {
  const s = mezo(b, kezd, hossz).trim();
  if (!s) return 0;
  if (!/^[0-7]+$/.test(s)) throw new Error('Hibás csomag: nem szám egy fejléc-mezőben (' + JSON.stringify(s) + ').');
  return parseInt(s, 8);
};

/** A fejléc ellenőrző összege: a 512 bájt összege, az összeg mezőjét szóközöknek véve. */
function osszegJo(fej) {
  let s = 0;
  for (let i = 0; i < 512; i++) s += i >= 148 && i < 156 ? 32 : fej[i];
  return s === oktalis(fej, 148, 8);
}

/**
 * Egy pax-fejléc rekordjai („<hossz> <kulcs>=<érték>\n”).
 * @param {Buffer} adat
 * @returns {Object<string,string>}
 */
export function paxOlvasasa(adat) {
  const ki = {};
  let i = 0;
  while (i < adat.length) {
    const szokoz = adat.indexOf(0x20, i);
    if (szokoz === -1) break;
    const hossz = Number(adat.subarray(i, szokoz).toString('utf8'));
    if (!Number.isSafeInteger(hossz) || hossz <= 0 || i + hossz > adat.length) break;
    const rekord = adat.subarray(szokoz + 1, i + hossz).toString('utf8').replace(/\n$/, '');
    const egyenlo = rekord.indexOf('=');
    if (egyenlo > 0) ki[rekord.slice(0, egyenlo)] = rekord.slice(egyenlo + 1);
    i += hossz;
  }
  return ki;
}

/**
 * Egy út a csomagban biztonságos-e (relatív, `/` elválasztóval, `..`/`.`/üres tag, meghajtó és visszaper nélkül).
 * @param {string} ut
 */
export function biztonsagosUtE(ut) {
  if (typeof ut !== 'string' || !ut || ut.length > 1024) return false;
  if (ut.startsWith('/') || ut.includes('\\') || ut.includes(':') || ut.includes('\0')) return false;
  return ut.split('/').every((t) => t !== '' && t !== '.' && t !== '..');
}

/**
 * ⭐ A TAR BONTÁSA (a memóriában): a sima fájlok és a mappák, az első mappa nélkül (a GitHub csomagja egy `<tár>-<ág>/` mappát tesz
 * mindennek az elejére), és a commit (a pax globális fejlécéből). A link és a többi fajta kimarad (`kimaradt`).
 * @param {Buffer} tar
 * @returns {{fajlok: Array<{ut: string, tartalom: Buffer}>, mappak: Array<string>, commit: string|null, kimaradt: number}}
 */
export function tarBontasa(tar) {
  console.log('tarBontasa - KEZDÉS', { bajt: tar.length });
  const fajlok = [];
  const mappak = [];
  let commit = null;
  let kimaradt = 0;
  let kovetkezoPax = null;   // egy „x” fejléc a következő bejegyzésre
  let hosszuNev = null;      // egy GNU „L” fejléc a következő bejegyzésre
  let elso = null;           // a közös első mappa
  let darab = 0;
  let off = 0;
  while (off + 512 <= tar.length) {
    const fej = tar.subarray(off, off + 512);
    if (fej.every((x) => x === 0)) break;   // a vége (két üres blokk)
    if (!osszegJo(fej)) throw new Error('Hibás csomag: egy fejléc ellenőrző összege nem egyezik.');
    const tipus = fej[156] === 0 ? '0' : String.fromCharCode(fej[156]);
    const meret = kovetkezoPax?.size !== undefined && tipus !== 'x' && tipus !== 'g' ? Number(kovetkezoPax.size) : oktalis(fej, 124, 12);
    if (!Number.isSafeInteger(meret) || meret < 0) throw new Error('Hibás csomag: érvénytelen méret.');
    const adatKezd = off + 512;
    if (adatKezd + meret > tar.length) throw new Error('Hibás csomag: egy fájl túllóg a csomag végén.');
    const adat = tar.subarray(adatKezd, adatKezd + meret);
    off = adatKezd + Math.ceil(meret / 512) * 512;
    if (tipus === 'g') { const p = paxOlvasasa(adat); if (/^[0-9a-f]{7,64}$/.test(p.comment ?? '')) commit = p.comment; continue; }
    if (tipus === 'x') { kovetkezoPax = paxOlvasasa(adat); continue; }
    if (tipus === 'L') { hosszuNev = mezo(adat, 0, adat.length); continue; }
    if (++darab > BEJEGYZES_KORLAT) throw new Error('A csomag túl sok bejegyzésből áll (több mint ' + BEJEGYZES_KORLAT + ').');
    const ustar = mezo(fej, 257, 6) === 'ustar';
    const elotag = ustar ? mezo(fej, 345, 155) : '';
    let ut = kovetkezoPax?.path ?? hosszuNev ?? ((elotag ? elotag + '/' : '') + mezo(fej, 0, 100));
    kovetkezoPax = null;
    hosszuNev = null;
    ut = ut.replace(/\/+$/, '');
    // az első mappa: mindennek az elején ugyanaz
    const [fo, ...tobbi] = ut.split('/');
    if (elso === null) elso = fo;
    if (fo !== elso) throw new Error('Hibás csomag: nem minden egy mappában van (' + JSON.stringify(ut) + ').');
    const relativ = tobbi.join('/');
    if (!relativ) continue;   // maga az első mappa
    if (!biztonsagosUtE(relativ)) throw new Error('Hibás csomag: tiltott út (' + JSON.stringify(ut) + ').');
    if (tipus === '0' || tipus === '7') fajlok.push({ ut: relativ, tartalom: Buffer.from(adat) });
    else if (tipus === '5') mappak.push(relativ);
    else kimaradt++;   // link, eszköz, egyéb — nem írjuk ki
  }
  console.log('tarBontasa - VÉGE', { fajl: fajlok.length, mappa: mappak.length, commit, kimaradt });
  return { fajlok, mappak, commit, kimaradt };
}

// ===================================
// A KIBONTÁS ÉS AZ EGÉSZ
// ===================================

/**
 * A tömörített csomag kibontása egy mappába.
 * @param {Buffer} csomag - a `.tar.gz`
 * @param {string} hova - egy (üres) mappa
 * @returns {Promise<{fajl: number, bajt: number, commit: string|null, kimaradt: number}>}
 */
export async function csomagKibontasa(csomag, hova) {
  console.log('csomagKibontasa - KEZDÉS', { hova, bajt: csomag.length });
  let tar;
  try {
    tar = gunzipSync(csomag, { maxOutputLength: KIBONTOTT_KORLAT });
  } catch (hiba) {
    throw new Error('A csomag nem bontható ki (' + (hiba?.code ?? hiba?.message ?? hiba) + ').');
  }
  const t = tarBontasa(tar);
  if (!t.fajlok.length) throw new Error('A csomag üres.');
  for (const m of t.mappak) await mkdir(join(hova, ...m.split('/')), { recursive: true });
  let bajt = 0;
  for (const f of t.fajlok) {
    const cel = join(hova, ...f.ut.split('/'));
    await mkdir(dirname(cel), { recursive: true });
    await writeFile(cel, f.tartalom);
    bajt += f.tartalom.length;
  }
  console.log('csomagKibontasa - VÉGE', { fajl: t.fajlok.length, bajt, commit: t.commit });
  return { fajl: t.fajlok.length, bajt, commit: t.commit, kimaradt: t.kimaradt };
}

/**
 * ⭐⭐ A FRISSÍTÉS LETÖLTÉSE: a forrás csomagja egy új, átmeneti mappába bontva. A mappát a hívó takarítja (`rm`).
 * @param {{url?: string}} [b]
 * @returns {Promise<{mappa: string, url: string, commit: string|null, fajl: number, bajt: number, letoltve: number}>}
 */
export async function frissitesLetoltese({ url = frissitesForrasa() } = {}) {
  console.log('frissitesLetoltese - KEZDÉS', { url });
  const csomag = await csomagLetoltese(url);
  const mappa = await mkdtemp(join(tmpdir(), 'koino-frissites-'));
  try {
    const k = await csomagKibontasa(csomag, mappa);
    console.log('frissitesLetoltese - VÉGE', { mappa, commit: k.commit, fajl: k.fajl });
    return { mappa, url, commit: k.commit, fajl: k.fajl, bajt: k.bajt, letoltve: csomag.length };
  } catch (hiba) {
    await rm(mappa, { recursive: true, force: true }).catch(() => {});
    throw hiba;
  }
}
