// js/telepites/telepitesFeljegyzes.js
/**
 * ⭐⭐ D136 (①): A TELEPÍTÉS FELJEGYZÉSE — mit tett fel a koino a készülékre.
 *
 * Felelősség: a telepítők (`windows/telepit.ps1`, `termux/telepit.sh`) minden futáskor feljegyzik az adat-mappába
 * (`telepitesi-feljegyzes.json` — ⛔ NEM a `telepites.json`: az a D125 cseréjének eredménye, a csere felülírná), mit tettek a
 * gépre: melyik rendszeren, mikor először és utoljára, hova (a program, az adat, az asztali ikon), és ⭐ hogy a Node.js-t (Termuxon a `nodejs`, `git`, `procps` csomagot) a koino tette-e fel. A törlés (D136 ②) ebből tudja, mit
 * vegyen le, és mit mondjon a Node.js-ről — a Node.js-t SOHA nem törli magától, mindig megkérdezi (Csaba, 2026-12-10: „mivel más
 * program is használhatja a node.js-t”); a feljegyzés csak azt mondja meg a kérdésben, hogy a koino tette-e fel.
 *
 * Három érték csomagonként: true (a koino tette fel), false (már a gépen volt), null (nem tudni — pl. a feljegyzés előtti
 * telepítéseken). ⭐ Az új TÉNY (true/false) felülírja a régit (pl. a Node.js-t azóta törölték, és most a koino tette fel újra), a
 * „nem tudni” (null) soha: a frissítéskor a Node.js már a gépen van — ez nem tény, nem írhatja át a „koino tette fel”-t.
 *
 * Honnan tudjuk:
 *   · Windows: a telepítő `winget`-ága tudja (a Node.js-t most ő tette fel) — különben „elotte”: ez csak a LEGELSŐ telepítéskor
 *     igaz állítás (nincs még feljegyzés, se azonosság); egy régebbi telepítésen, feljegyzés nélkül, nem tudni.
 *   · Termux: a csomagokat a meghívó egysoros parancsa teszi fel, a telepítő ELŐTT — a csomagkezelő naplója mondja meg
 *     (`$PREFIX/var/log/apt/history.log`): a csomagot az a parancs hozta-e, amelyik a koino hármasát (`nodejs git procps`) telepíti.
 *
 * Használják: `koino.js` (`telepites` parancs — a kulcs létrejötte ELŐTT fut), a `meres/telepitesFeljegyzesProba.js`.
 */

import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// ===== ÁLLANDÓK =====

/** A feljegyzés fájlja az adat-mappában (a program mappáján KÍVÜL — a frissítés nem viszi el). */
export const FELJEGYZES_FAJL = 'telepitesi-feljegyzes.json';

/** A koino Termux-csomagjai — a meghívó egysoros parancsa ezt a hármat telepíti (`js/csere/meghivo.js` `TELEPITO_SOR`). */
export const KOINO_CSOMAGOK = Object.freeze(['nodejs', 'git', 'procps']);

const RENDSZEREK = ['windows', 'termux'];

// ===== A CSOMAGKEZELŐ NAPLÓJA (Termux) =====

/**
 * Az apt naplójából (`history.log`) csomagonként: a koino hozta-e. Egy bejegyzés-blokk: `Commandline:` (a parancs) és `Install:`
 * (az újonnan telepített csomagok). A csomag LEGUTÓBBI telepítése számít; ha a naplóban nincs nyoma, null (nem tudni).
 * @param {string|null} szoveg - a napló szövege (null, ha nincs)
 * @param {ReadonlyArray<string>} [csomagok]
 * @returns {Object<string, boolean|null>}
 */
export function aptNaplobolCsomagok(szoveg, csomagok = KOINO_CSOMAGOK) {
  console.log('aptNaplobolCsomagok - KEZDÉS', { hossz: typeof szoveg === 'string' ? szoveg.length : null });
  const ki = Object.fromEntries(csomagok.map((c) => [c, null]));
  if (typeof szoveg !== 'string') return ki;
  for (const blokk of szoveg.split(/\r?\n[ \t]*\r?\n/)) {
    const parancs = /^Commandline:[ \t]*(.*)$/m.exec(blokk)?.[1] ?? '';
    const telepitett = /^Install:[ \t]*(.*)$/m.exec(blokk)?.[1] ?? '';
    if (!telepitett) continue;
    const szavak = parancs.trim().split(/\s+/);
    const koinoE = szavak.includes('install') && KOINO_CSOMAGOK.every((c) => szavak.includes(c));
    for (const c of csomagok) {
      if (new RegExp('(^|,\\s*)' + c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ':').test(telepitett)) ki[c] = koinoE;
    }
  }
  console.log('aptNaplobolCsomagok - VÉGE', ki);
  return ki;
}

// ===== AZ ÖSSZEFÉSÜLÉS =====

/**
 * A régi feljegyzés és a mostani telepítés adatai → az új feljegyzés (tiszta függvény).
 * @param {Object|null} regi - a meglévő feljegyzés (null, ha nincs)
 * @param {{rendszer?: string, node?: 'koino'|'elotte', csomagok?: Object<string, boolean|null>, program?: string,
 *          adat?: string, ikon?: string, engedelyezett?: string}} adatok - a telepítő mostani mondása
 * @param {{most: number, friss: boolean}} k - `friss`: a legelső telepítés (nincs feljegyzés, és azonosság sincs még)
 * @returns {Object} az új feljegyzés
 */
export function feljegyzesOsszefesulese(regi, adatok, { most, friss }) {
  const r = regi && typeof regi === 'object' && !Array.isArray(regi) ? regi : null;
  const a = adatok ?? {};
  const rendszer = RENDSZEREK.includes(a.rendszer) ? a.rendszer : (RENDSZEREK.includes(r?.rendszer) ? r.rendszer : null);

  // a mostani mondás csomagonként: a Windows-telepítő a Node.js-ről szól (`node`), a Termux a naplóból (`csomagok`)
  const most_ = {};
  if (a.node === 'koino') most_.nodejs = true;
  else if (a.node === 'elotte') most_.nodejs = friss ? false : null;   // feljegyzés nélküli régi telepítésen nem tudni
  for (const [c, v] of Object.entries(a.csomagok ?? {})) {
    if (typeof v === 'boolean' || v === null) most_[c] = v;
  }
  // ⭐ az új tény (true/false) felülírja a régit; a „nem tudni” (null) soha — a frissítés „elotte”-je nem tény
  const regiCs = r?.csomagok && typeof r.csomagok === 'object' ? r.csomagok : {};
  const csomagok = {};
  for (const c of new Set([...Object.keys(regiCs), ...Object.keys(most_)])) {
    csomagok[c] = typeof most_[c] === 'boolean' ? most_[c] : (typeof regiCs[c] === 'boolean' ? regiCs[c] : null);
  }

  const szoveg = (x) => (typeof x === 'string' && x.length > 0 && x.length < 1024 ? x : null);
  const git = (x) => (typeof x === 'string' && /^[0-9a-f]{7,64}$/.test(x) ? x : null);
  return {
    valtozat: 1,
    rendszer,
    elso: Number.isFinite(r?.elso) ? r.elso : most,
    utolso: most,
    program: szoveg(a.program) ?? szoveg(r?.program),
    adat: szoveg(a.adat) ?? szoveg(r?.adat),
    ikon: szoveg(a.ikon) ?? szoveg(r?.ikon),
    // ⭐ D136 (④): Termuxon a legutóbb engedélyezett változat (a git HEAD) — a következő telepítő sor ehhez méri a változást
    engedelyezett: git(a.engedelyezett) ?? git(r?.engedelyezett),
    csomagok
  };
}

// ===== A FÁJL =====

/**
 * A feljegyzés olvasása az adat-mappából (null, ha nincs vagy olvashatatlan).
 * @param {string} adatHely
 */
export async function telepitesFeljegyzesOlvasasa(adatHely) {
  try {
    const j = JSON.parse(await readFile(join(adatHely, FELJEGYZES_FAJL), 'utf8'));
    return j && typeof j === 'object' && !Array.isArray(j) ? j : null;
  } catch { return null; }
}

/**
 * A telepítés feljegyzése: a régivel összefésülve írja (átmeneti fájlon át — egy félbeszakadt írás nem rontja el a régit).
 * ⭐ „Friss” (a legelső telepítés): még nincs feljegyzés, és azonosság (`kulcs.json`) sincs az adat-mappában.
 * Termuxon a csomagkezelő naplóját maga olvassa (`aptNaplo` — a hely; a próba adja meg).
 * @param {string} adatHely - az adat-mappa (`KOINO_ADAT`)
 * @param {Object} adatok - lásd `feljegyzesOsszefesulese`
 * @param {{most?: number, aptNaplo?: string|null}} [b]
 * @returns {Promise<Object>} az új feljegyzés
 */
export async function telepitesFeljegyzese(adatHely, adatok, { most = Date.now(), aptNaplo = null } = {}) {
  console.log('telepitesFeljegyzese - KEZDÉS', { adatHely, rendszer: adatok?.rendszer, node: adatok?.node });
  const regi = await telepitesFeljegyzesOlvasasa(adatHely);
  const friss = !regi && !existsSync(join(adatHely, 'kulcs.json'));
  let csomagok = adatok?.csomagok;
  if (adatok?.rendszer === 'termux' && aptNaplo) {
    let szoveg = null;
    try { szoveg = await readFile(aptNaplo, 'utf8'); } catch { /* nincs napló — nem tudni */ }
    csomagok = aptNaplobolCsomagok(szoveg);
  }
  const uj = feljegyzesOsszefesulese(regi, { ...adatok, ...(csomagok ? { csomagok } : {}) }, { most, friss });
  await mkdir(adatHely, { recursive: true });
  const ideiglenes = join(adatHely, FELJEGYZES_FAJL + '.uj');
  await writeFile(ideiglenes, JSON.stringify(uj, null, 2), 'utf8');
  await rename(ideiglenes, join(adatHely, FELJEGYZES_FAJL));
  console.log('telepitesFeljegyzese - VÉGE', { friss, csomagok: uj.csomagok });
  return uj;
}

/**
 * Egy csomag eredetének szövege (a parancs kiírásához és a törlés kérdéséhez).
 * @param {boolean|null|undefined} v
 */
export function csomagEredete(v) {
  return v === true ? 'a koino tette fel' : v === false ? 'már a gépen volt' : 'nem tudni, ki tette fel';
}
