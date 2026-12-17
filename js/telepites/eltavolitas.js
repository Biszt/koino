// js/telepites/eltavolitas.js
/**
 * ⭐⭐ D136 (②): A KOINO TÖRLÉSE A KÉSZÜLÉKRŐL — mi törlődik, mi marad, és a törlő szkript terve.
 *
 * Felelősség: Csaba (2026-12-10): „legyen olyan menüpont, ahól törőlni lehet a koino-t teljessen az eszközről, úgy hogy mindent
 * letöről amit fel rakott” — két kör (TE1 (B)):
 *   · AZ EGÉSZ PROGRAM (`egesz`): a program mappája és a szomszédai (az előző program, a félbemaradt letöltés, a kipróbált változat,
 *     a fejlesztési másolat), az adat-mappa (az azonosság kulcsai, a koinok), az asztali ikon (Windows), a `koino` indító és a
 *     `termux.properties` két sora (Termux);
 *   · EGY KOINO (`koino`): a koino mappája az adat-mappában, a becenevei, az őrjárata naplói és a helyi feljegyzései (a tér, a
 *     nézetek, a lap utolsó koinoja). Az azonosság a készüléké — ettől nem vész el.
 * ⭐ A Node.js-t (Termuxon a `nodejs`, `git`, `procps` csomagot) SOHA nem törli magától (TE3 — Csaba: „mivel más program is
 * használhatja a node.js-t”): csak ha a kérdésre igent mondasz — a terv felkínálja, a telepítés feljegyzése (D136 ①) szerint
 * megmondva, hogy a koino tette-e fel. Ami már a gépen volt (false), azt fel sem kínálja.
 * ⭐ A csere-kulcs (TE2 (A)): ha ezen a készüléken van az azonosság kulcsa (ez a kezelő), az egész program törlése nyugtázás nélkül
 * nem indul.
 *
 * ⛔ A futó program a saját fájljait nem törölheti (Windowson a használt fájl zárolt) — a törlést egy SZKRIPT végzi
 * (`windows/eltavolitas.ps1`, `termux/eltavolitas.sh`) a program és az adat mappáján KÍVÜLRŐL (az átmeneti mappából): leállítja a
 * koinot, töröl, kimondja, mi történt, és magát is törli. A terv egy szöveg-fájl, soronként `<mi>\t<érték>` — a PowerShell és a
 * POSIX sh is egyszerűen olvassa.
 *
 * Használják: `koino.js` (az `eltavolitas` parancs — a kulcs létrejötte ELŐTT fut —, és a lap `/api/eltavolitas`-a),
 * `meres/eltavolitasProba.js`.
 */

import { readFile, writeFile, readdir, lstat, mkdir, rename, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve, sep, parse as utBontasa } from 'node:path';

import { FELJEGYZES_FAJL, KOINO_CSOMAGOK, csomagEredete } from './telepitesFeljegyzes.js';

// ===== ÁLLANDÓK =====

/** A program mappájának szomszédai (`<program><utótag>`) — a frissítés, a csere és a fejlesztés hagyja őket. */
export const PROGRAM_SZOMSZEDOK = Object.freeze([
  ['-regi', 'az előző program (a visszaúthoz)'],
  ['-uj', 'egy letöltés vagy kiírás maradéka'],
  ['-probalt', 'egy kipróbált programváltozat'],
  ['-hibas', 'egy nem induló programváltozat'],
  ['-csere', 'egy félbemaradt csere maradéka'],
  ['-fejlesztes', 'a fejlesztési másolatod — ⚠ a benne lévő változtatásaid is']
]);

/** A `termux.properties` sora, amit a telepítő (`termux/telepit.sh`) a beállítás elé ír — ez azonosítja a koino sorát. */
export const TERMUX_SOR_JEL = '# koino (2026-11-09): a kiírt címek koppintásra megnyílnak';

/** A Windows csomag-neve (a terv `csomag` sorában). */
export const WINDOWS_NODE = 'node';

const BECENEV_FAJL = 'becenevek.json';
const LENYOMAT_ALAK = /^[A-Za-z0-9_-]{43}$/;
const KEZELO_NELKULI = 'koino-azonossag-keszulek';   // `js/kulcs/kulcsTar.js` KEZELO_NELKULI

// ===== A MÉRET =====

/**
 * Egy mappa (vagy fájl) mérete: a fájlok száma és a bájtjai — a hivatkozásokat (link) nem követi. Ami nincs: null.
 * @param {string} ut
 * @returns {Promise<{fajl: number, bajt: number}|null>}
 */
export async function meret(ut) {
  let a;
  try { a = await lstat(ut); } catch { return null; }
  if (!a.isDirectory()) return { fajl: 1, bajt: a.size };
  const ki = { fajl: 0, bajt: 0 };
  const sor = [ut];
  while (sor.length) {
    const m = sor.pop();
    let lista = [];
    try { lista = await readdir(m, { withFileTypes: true }); } catch { continue; }
    for (const b of lista) {
      const u = join(m, b.name);
      if (b.isDirectory()) { sor.push(u); continue; }
      try { ki.bajt += (await lstat(u)).size; ki.fajl++; } catch { /* közben eltűnt */ }
    }
  }
  return ki;
}

/** Egy méret emberi alakban (KB/MB, magyar tizedesvesszővel). */
export function meretSzovege(bajt) {
  if (bajt < 1024) return bajt + ' bájt';
  if (bajt < 1024 * 1024) return (bajt / 1024).toFixed(1).replace('.', ',') + ' KB';
  return (bajt / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
}

// ===== AZ AZONOSSÁG ÁLLÁSA (TE2) =====

/**
 * Az azonosság ezen a készüléken — a kulcs létrejötte ELŐTT is olvasható (a fájlokból): itt van-e a kulcsa (ez a kezelő), a
 * csere-kulcs fájlja a gépen van-e még, és hány MÁSIK saját készüléket ismer.
 * @param {string} adat - az adat-mappa
 * @returns {Promise<{van: boolean, kezelo: boolean, csereKulcsGepen: boolean, tobbiKeszulek: number}>}
 */
export async function azonossagAllasa(adat) {
  let kulcs = null;
  try { kulcs = JSON.parse(await readFile(join(adat, 'kulcs.json'), 'utf8')); } catch { /* nincs azonosság */ }
  let tobbi = 0;
  try { tobbi = Object.keys(JSON.parse(await readFile(join(adat, 'sajatkeszulekek.json'), 'utf8')) ?? {}).length; } catch { /* nincs */ }
  return {
    van: !!kulcs,
    kezelo: !!kulcs && kulcs.mi !== KEZELO_NELKULI && !!kulcs.privatKulcs,
    csereKulcsGepen: existsSync(join(adat, 'csere-kulcs.json')),
    tobbiKeszulek: tobbi
  };
}

// ===== A BIZTONSÁG — mit nem törlünk soha =====

/**
 * ⛔ Egy törlendő út ép-e: abszolút, nem egy meghajtó gyökere, nem az otthon (vagy annak töve), és nem a rendszer mappája.
 * A hibás beállítás (pl. `KOINO_ADAT` = az otthon) így nem törölhet el mindent.
 */
export function biztonsagosUt(ut, otthon) {
  const u = resolve(ut);
  const o = resolve(otthon);
  if (u === utBontasa(u).root) return false;
  if (u === o || o.startsWith(u + sep)) return false;
  return u.split(sep).filter(Boolean).length >= 2;
}

// ===== A TERV =====

/**
 * ⭐⭐ AZ EGÉSZ PROGRAM TÖRLÉSÉNEK TERVE.
 * @param {Object} b
 * @param {string} b.program - a program mappája (a `koino.js`-é)
 * @param {string} b.adat - az adat-mappa
 * @param {'windows'|'termux'|string} b.rendszer
 * @param {string} b.otthon - az otthon mappa
 * @param {string} [b.prefix] - Termux: a `$PREFIX`
 * @param {string} [b.asztal] - Windows: az asztal mappája (az ikon, ha a feljegyzés nem mondja)
 * @param {string} [b.nodeUt] - Windows: a Node.js futtatható fájlja (a tűzfal engedélyeihez)
 * @param {{kulcs: string, helye: string|null}} [b.alkalmazas] - Windows: az „Alkalmazások” bejegyzés (D136 ③) — a kulcsa és a
 *   program helye, amit mond (`InstallLocation`); csak ha EZT a programot mondja, kerül a tervbe
 * @returns {Promise<Object>} { kor, lehet, ok, torlendo, termuxSor, bejegyzes, csomagok, megmarad, azonossag, nyugtaKell, osszes }
 */
export async function egeszTerve({ program, adat, rendszer, otthon, prefix = null, asztal = null, nodeUt = null, alkalmazas = null }) {
  const p = resolve(program);
  const a = resolve(adat);
  const ki = { kor: 'egesz', rendszer, program: p, adat: a, lehet: true, ok: null, torlendo: [], termuxSor: null, bejegyzes: null,
    csomagok: [], megmarad: [] };
  if (rendszer !== 'windows' && rendszer !== 'termux') {
    return { ...ki, lehet: false, ok: 'ezen a rendszeren (' + rendszer + ') a törlés nincs megépítve — a program mappája: ' + p
      + ', az adat: ' + a + ' (kézzel törölhetők)' };
  }
  // ⛔ Windowson egy git-tár egy fejlesztő munkakönyvtára (a telepítő sor zip-et tölt) — azt nem töröljük (mint a csere: D125)
  if (rendszer === 'windows' && existsSync(join(p, '.git'))) {
    return { ...ki, lehet: false, ok: 'a program mappája egy git-tár (' + p + ') — egy fejlesztő munkakönyvtárát nem törlöm' };
  }
  for (const [ut, leiras] of [[p, 'a program'], [a, 'az adat — az azonosságod kulcsai, a koinoid eseményei és fájljai']]) {
    if (!biztonsagosUt(ut, otthon)) return { ...ki, lehet: false, ok: 'nem törlök ilyen helyet: ' + ut + ' (' + leiras + ')' };
  }

  const feljegyzes = await readFile(join(a, FELJEGYZES_FAJL), 'utf8').then(JSON.parse, () => null);
  const mappa = async (ut, leiras) => {
    const m = await meret(ut);
    if (m) ki.torlendo.push({ mi: 'mappa', ut, leiras, ...m });
  };
  const fajl = async (ut, leiras) => {
    const m = await meret(ut);
    if (m) ki.torlendo.push({ mi: 'fajl', ut, leiras, ...m });
  };

  await mappa(p, 'a program');
  for (const [utotag, leiras] of PROGRAM_SZOMSZEDOK) await mappa(p + utotag, leiras);
  await fajl(p + '.zip', 'egy letöltés maradéka');
  // az adat a program mappáján belül is lehet (a kézi futtatás `koino-adat`-ja) — akkor a programmal megy
  if (!(a === p || a.startsWith(p + sep))) await mappa(a, 'az adat — az azonosságod kulcsai, a koinoid eseményei és fájljai');

  if (rendszer === 'windows') {
    const ikon = feljegyzes?.ikon ?? (asztal ? join(asztal, 'koino.lnk') : null);
    if (ikon && (await ikonAKoinoE(ikon, p))) await fajl(ikon, 'az asztali „koino” ikon');
    // ⭐ D136 (③): az „Alkalmazások” bejegyzés — csak ha EZT a programot mondja (egy másik telepítését nem vesszük ki)
    if (alkalmazas?.kulcs && alkalmazas.helye && resolve(alkalmazas.helye).toLowerCase() === p.toLowerCase()) {
      ki.bejegyzes = { ut: alkalmazas.kulcs, leiras: 'a koino a Windows „Alkalmazások” listájában' };
    }
    ki.csomagok.push({ nev: WINDOWS_NODE, felirat: 'Node.js', eredet: feljegyzes?.csomagok?.nodejs ?? null, ut: nodeUt });
  } else {
    const indito = join(prefix ?? '', 'bin', 'koino');
    const tartalom = prefix ? await readFile(indito, 'utf8').catch(() => '') : '';
    if (tartalom.includes(p + '/termux/indit.sh')) await fajl(indito, 'a „koino” parancs (a Termux indítója)');
    // ⭐ (2026-12-15): a kezdőképernyő „koino” gombja (Termux:Widget) — csak ha EZ a program írta (a második sora nevezi meg)
    const gomb = join(otthon, '.shortcuts', 'koino');
    if ((await readFile(gomb, 'utf8').catch(() => '')).includes(p + '/termux/telepit.sh')) {
      await fajl(gomb, 'a kezdőképernyő „koino” gombja (Termux:Widget)');
    }
    const tul = join(otthon, '.termux', 'termux.properties');
    if ((await readFile(tul, 'utf8').catch(() => '')).split('\n').some((s) => s.trim() === TERMUX_SOR_JEL)) {
      ki.termuxSor = { ut: tul, leiras: 'a Termux beállításában a koino sora (a kiírt címek koppintásra nyílnak)' };
    }
    for (const c of KOINO_CSOMAGOK) ki.csomagok.push({ nev: c, felirat: c, eredet: feljegyzes?.csomagok?.[c] ?? null });
  }
  // ⭐ TE3: ami már a gépen volt, azt fel sem kínáljuk — marad
  for (const c of ki.csomagok.filter((x) => x.eredet === false)) {
    ki.megmarad.push('a ' + c.felirat + ' — már a gépen volt, amikor a koino települt');
  }
  ki.csomagok = ki.csomagok.filter((x) => x.eredet !== false).map((x) => ({ ...x, eredetSzoveg: csomagEredete(x.eredet) }));

  ki.azonossag = await azonossagAllasa(a);
  ki.nyugtaKell = ki.azonossag.kezelo;
  ki.megmarad.push('amit a koinoidba írtál — a többiek készülékein megvan (a P2P-ben nem hívható vissza)');
  ki.megmarad.push('a tagságod a koinoidban — attól nem szűnik meg, hogy ez a készülék eltűnik');
  if (ki.azonossag.tobbiKeszulek) {
    ki.megmarad.push('a többi készüléked (' + ki.azonossag.tobbiKeszulek + ') — azokon a koino tovább fut');
  }
  if (rendszer === 'termux') {
    ki.megmarad.push('a Termux app — a telefon beállításaiban (Alkalmazások) távolíthatod el');
    ki.megmarad.push('a Termux többi csomagjának frissítése (a telepítő sor `pkg upgrade`-je) — nem visszafordítható');
  }
  ki.osszes = ki.torlendo.reduce((s, x) => ({ fajl: s.fajl + x.fajl, bajt: s.bajt + x.bajt }), { fajl: 0, bajt: 0 });
  return ki;
}

/** Windows: a `.lnk` a koino indítóját hívja-e (a cél-argumentumban UTF-16-ban áll az út) — egy idegen „koino” ikont nem törlünk. */
async function ikonAKoinoE(ikon, program) {
  try {
    const t = (await readFile(ikon)).toString('utf16le').toLowerCase();
    return t.includes(join(program, 'windows', 'indit.ps1').toLowerCase());
  } catch { return false; }
}

/**
 * ⭐⭐ EGY KOINO TÖRLÉSÉNEK TERVE — a koino mappája, a becenevei, az őrjárata naplói. Az azonosság a készüléké: ettől nem vész el.
 * @param {{adat: string, koino: string, rendszer: string, otthon: string, program: string}} b
 */
export async function koinoTerve({ adat, koino, rendszer, otthon, program }) {
  const a = resolve(adat);
  const ki = { kor: 'koino', rendszer, program: resolve(program), adat: a, koino, lehet: true, ok: null, torlendo: [], becenevek: [],
    csomagok: [], termuxSor: null, megmarad: [], nyugtaKell: false };
  if (rendszer !== 'windows' && rendszer !== 'termux') {
    return { ...ki, lehet: false, ok: 'ezen a rendszeren (' + rendszer + ') a törlés nincs megépítve — a koino mappája: ' + join(a, koino) };
  }
  if (!LENYOMAT_ALAK.test(koino ?? '')) return { ...ki, lehet: false, ok: 'a koino neve egy lenyomat (43 jel)' };
  const m = await meret(join(a, koino));
  if (!m) return { ...ki, lehet: false, ok: 'ez a koino nincs ezen a készüléken (' + join(a, koino) + ')' };
  if (!biztonsagosUt(join(a, koino), otthon)) return { ...ki, lehet: false, ok: 'nem törlök ilyen helyet: ' + join(a, koino) };
  ki.torlendo.push({ mi: 'mappa', ut: join(a, koino), leiras: 'a koino az adat-mappában — az eseményei, a fájljai, a feljegyzései', ...m });
  let j = {};
  try { j = JSON.parse(await readFile(join(a, BECENEV_FAJL), 'utf8')) ?? {}; } catch { /* nincs jegyzék */ }
  ki.becenevek = Object.keys(j).filter((b) => j[b] === koino).sort();
  for (const b of ki.becenevek) {
    const nev = 'orjarat-' + String(b).replace(/[^\p{L}\p{N}_-]/gu, '_');
    for (const f of [nev + '.log', nev + '.hiba.log']) {
      const fm = await meret(join(a, f));
      if (fm) ki.torlendo.push({ mi: 'fajl', ut: join(a, f), leiras: 'az őrjárata naplója', ...fm });
    }
  }
  ki.megmarad.push('az azonosságod és a többi koinod ezen a készüléken');
  ki.megmarad.push('amit ebbe a koinoba írtál — a többiek készülékein megvan (a P2P-ben nem hívható vissza)');
  ki.megmarad.push('a tagságod ebben a koinoban — attól nem szűnik meg, hogy ez a készülék nem viszi tovább');
  ki.osszes = ki.torlendo.reduce((s, x) => ({ fajl: s.fajl + x.fajl, bajt: s.bajt + x.bajt }), { fajl: 0, bajt: 0 });
  return ki;
}

// ===== A VÁLASZ ELLENŐRZÉSE =====

/**
 * ⛔ A válasz a tervre: a csere-kulcs nyugtázása (ha kell — TE2), és a törlendő csomagok CSAK a felkínáltak közül (TE3).
 * @param {Object} terv
 * @param {{nyugta?: boolean, csomagok?: Array<string>}} valasz
 * @returns {{csomagok: Array<string>}} a törlendő csomagok
 */
export function valaszEllenorzese(terv, { nyugta = false, csomagok = [] } = {}) {
  if (!terv.lehet) throw new Error('A törlés itt nem indítható: ' + terv.ok);
  if (terv.nyugtaKell && nyugta !== true) {
    throw new Error('Ezen a készüléken van az azonosságod kulcsa: a törlés előtt nyugtázd, hogy a csere-kulcsod el van mentve'
      + ' (vagy hogy a segítőid állítják helyre — D128 17. pont).');
  }
  const felkinalt = new Set(terv.csomagok.map((c) => c.nev));
  const kert = [...new Set(Array.isArray(csomagok) ? csomagok : [])];
  const idegen = kert.filter((c) => !felkinalt.has(c));
  if (idegen.length) throw new Error('Ezt nem kínáltam fel törlésre: ' + idegen.join(', '));
  return { csomagok: kert };
}

// ===== A SZKRIPT TERVE =====

/**
 * ⭐ A törlő szkript terve (soronként `<mi>\t<érték>`): a leállítandó program, a törlendő mappák és fájlok, a Termux beállítás-sora,
 * a csomagok (csak a kértek), és egy koino törlése után az újraindítás.
 * @param {Object} terv - az `egeszTerve` / `koinoTerve` eredménye
 * @param {{csomagok?: Array<string>, kivetel?: number|null, inditas?: boolean}} [b]
 * @returns {string}
 */
export function tervSzovege(terv, { csomagok = [], kivetel = null, inditas = terv.kor === 'koino' } = {}) {
  const sorok = [['kor', terv.kor], ['leallit', terv.program]];
  if (kivetel) sorok.push(['kivetel', String(kivetel)]);
  for (const x of terv.torlendo) sorok.push([x.mi, x.ut]);
  if (terv.termuxSor) sorok.push(['termux-sor', terv.termuxSor.ut + '\t' + TERMUX_SOR_JEL]);   // a szkript a jelről ismeri fel
  if (terv.bejegyzes) sorok.push(['bejegyzes', terv.bejegyzes.ut]);   // ⭐ D136 (③): a szkript csak hibátlan törlés után veszi ki
  for (const c of terv.csomagok.filter((x) => csomagok.includes(x.nev))) {
    sorok.push(['csomag', c.nev + (c.ut ? '\t' + c.ut : '')]);
  }
  if (inditas) sorok.push(['inditas', terv.program]);
  for (const [, ertek] of sorok) {
    if (/[\r\n]/.test(ertek)) throw new Error('Sortörés egy útban — a tervbe nem írom: ' + JSON.stringify(ertek));
  }
  return sorok.map((s) => s.join('\t')).join('\n') + '\n';
}

// ===== EGY KOINO HELYI FELJEGYZÉSEI =====

/**
 * Egy koino törlésekor a készülék helyi jegyzékeiből is kikerül (a szkript előtt — ezek kis JSON-fájlok, a sh nem olvasná): a
 * becenevei (`becenevek.json`), az első látása (`ter.json`), a nézetei (`nezetek.json`), és ha a lap utoljára őt mutatta
 * (`felulet-koino.json`), az is — különben az újrainduló lap egy üres mappát nyitna a nevén.
 * @returns {Promise<Array<string>>} mely jegyzékekből vettük ki
 */
export async function koinoJegyzekeibolKi(adat, koino) {
  const ki = [];
  const modosit = async (nev, f) => {
    const ut = join(adat, nev);
    let j;
    try { j = JSON.parse(await readFile(ut, 'utf8')); } catch { return; }
    const uj = f(j);
    if (uj === undefined) return;
    if (uj === null) {
      await rm(ut, { force: true });
    } else {
      const ideiglenes = ut + '.' + process.pid + '.uj';
      await writeFile(ideiglenes, JSON.stringify(uj, null, 1), 'utf8');
      await rename(ideiglenes, ut);
    }
    ki.push(nev);
  };
  await modosit(BECENEV_FAJL, (j) => {
    const bent = Object.keys(j ?? {}).filter((b) => j[b] === koino);
    if (!bent.length) return undefined;
    for (const b of bent) delete j[b];
    return j;
  });
  await modosit('ter.json', (j) => (j && Object.hasOwn(j, koino) ? (delete j[koino], j) : undefined));
  await modosit('nezetek.json', (j) => (j?.koinok && Object.hasOwn(j.koinok, koino) ? (delete j.koinok[koino], j) : undefined));
  await modosit('felulet-koino.json', (j) => (j?.koino === koino ? null : undefined));
  return ki;
}

// ===== A SZKRIPT HELYE =====

/**
 * A szkript és a terve az átmeneti mappába (a program és az adat mappáján KÍVÜL) — egyedi néven.
 * @param {{tmp: string, program: string, rendszer: string, tervSzoveg: string}} b
 * @returns {Promise<{szkript: string, terv: string}>}
 */
export async function szkriptKiirasa({ tmp, program, rendszer, tervSzoveg }) {
  const windows = rendszer === 'windows';
  const jel = 'koino-eltavolitas-' + Date.now().toString(36) + '-' + process.pid;
  await mkdir(tmp, { recursive: true });
  const szkript = join(tmp, jel + (windows ? '.ps1' : '.sh'));
  const terv = join(tmp, jel + '.txt');
  await writeFile(szkript, await readFile(join(program, windows ? 'windows' : 'termux', windows ? 'eltavolitas.ps1' : 'eltavolitas.sh')));
  await writeFile(terv, tervSzoveg, 'utf8');
  return { szkript, terv };
}

// ===== A TERV SZÖVEGE (a parancs és a lap ugyanazt mondja) =====

/** A terv emberi szövege soronként — a parancs kiírja; a lap ugyanezekből az adatokból rajzol. */
export function tervSorai(terv) {
  const s = [];
  s.push(terv.kor === 'egesz' ? 'A KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL (D136) — az egész program' : 'EGY KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL (D136)');
  if (!terv.lehet) {
    s.push('⚠ ' + terv.ok);
    return s;
  }
  s.push('Törlődik (' + terv.osszes.fajl + ' fájl, ' + meretSzovege(terv.osszes.bajt) + '):');
  for (const x of terv.torlendo) {
    s.push('  · ' + x.leiras + ': ' + x.ut + (x.mi === 'mappa' ? ' (' + x.fajl + ' fájl, ' + meretSzovege(x.bajt) + ')' : ''));
  }
  if (terv.termuxSor) s.push('  · ' + terv.termuxSor.leiras + ': ' + terv.termuxSor.ut);
  if (terv.bejegyzes) s.push('  · ' + terv.bejegyzes.leiras);
  if (terv.kor === 'koino' && terv.becenevek.length) s.push('  · a becenevei ezen a készüléken: ' + terv.becenevek.join(', '));
  if (terv.csomagok.length) {
    s.push('Csak ha kéred (alapból marad — más program is használhatja):');
    for (const c of terv.csomagok) s.push('  · a ' + c.felirat + ' — ' + c.eredetSzoveg);
  }
  s.push('Megmarad:');
  for (const m of terv.megmarad) s.push('  · ' + m);
  if (terv.nyugtaKell) s.push(...csereKulcsSorai(terv.azonossag));
  return s;
}

/** ⭐ TE2: a csere-kulcs mondatai — ha ezen a készüléken van az azonosság kulcsa. */
export function csereKulcsSorai(az) {
  const s = ['⚠ Ezen a készüléken van az azonosságod kulcsa — a törléssel innen végleg eltűnik.'];
  if (az.csereKulcsGepen) {
    s.push('  A csere-kulcsod is még itt van (nincs papíron): előbb írd le — node koino.js papir —, különben vele együtt elvész.');
  } else {
    s.push('  A csere-kulcsod nincs a gépen: ha papíron megvan, azzal visszaszerezheted (node koino.js kulcscsere <a kód>).');
  }
  s.push('  Ha minden elveszett, a segítőid állíthatják helyre (D128 17. pont): a meghívód vagy egy tanúsítód és két élő tanúsító,'
    + ' vagy legalább 10 bemutatkozó — 7 (illetve 30) nap várakozással.');
  return s;
}

// ===== AZ INDÍTÁS =====

/**
 * ⭐⭐ A TÖRLÉS INDÍTÁSA — a válasz ellenőrzése (TE2, TE3), egy koino helyi jegyzékei, a szkript és a terve az átmeneti mappába, és
 * az indítása:
 *   · Windows: egy SAJÁT ablakban (a `-NoExit` nyitva tartja: ott látod, mi történt) — a hívó (a parancs vagy a felület) kiléphet,
 *     a szkript megvárja; a próbáknak rejtve (`rejtett`);
 *   · Termux, a parancsból (`eloter`): az előtérben, ebben a terminálban — a hívót (`kivetel`) a szkript nem állítja le, és a Linux
 *     a futó program fájljait is törli;
 *   · Termux, a lapról: a háttérben — a kimenete a Termux-ablakba (`kimenet` — az indító `KOINO_TTY`-ja), vagy ha az nincs, egy
 *     fájlba az átmeneti mappában.
 * @param {Object} terv - az `egeszTerve` / `koinoTerve` eredménye
 * @param {{nyugta?: boolean, csomagok?: Array<string>}} valasz
 * ⭐ D136 (③): Windowson az `atadas` (egy fájl útja — az „Alkalmazások” Eltávolítás gombjának indítója, `windows/eltavolito.ps1`
 * adja): a szkriptet NEM indítja, csak a helyét és a tervét írja oda (`<szkript>`TAB`<terv>`) — az indító a program kilépése után
 * UGYANABBAN az ablakban futtatja (egy ablak, és a program nem fogja a mappáját).
 * @param {{tmp: string, eloter?: boolean, kivetel?: number|null, kimenet?: string|null, rejtett?: boolean, atadas?: string|null}} b
 * @returns {Promise<{mondat: string, kilepes?: number}>}
 */
export async function eltavolitasInditasa(terv, valasz, { tmp, eloter = false, kivetel = null, kimenet = null, rejtett = false,
  atadas = null }) {
  const { csomagok } = valaszEllenorzese(terv, valasz);
  if (terv.kor === 'koino') await koinoJegyzekeibolKi(terv.adat, terv.koino);
  const tervSzoveg = tervSzovege(terv, { csomagok, kivetel: eloter ? kivetel : null });
  const { szkript, terv: tervFajl } = await szkriptKiirasa({ tmp, program: terv.program, rendszer: terv.rendszer, tervSzoveg });
  const { spawn } = await import('node:child_process');

  if (terv.rendszer === 'windows' && atadas) {
    await writeFile(atadas, szkript + '\t' + tervFajl + '\n', 'utf8');
    return { mondat: '' };
  }
  if (terv.rendszer === 'windows') {
    // ⛔ (a D125 mérése): a leválasztott PowerShell konzol nélkül azonnal kilép — egy rövid PowerShell a `Start-Process`-szel indítja
    // a szkriptet a saját ablakában, a hívótól függetlenül (túléli, hogy a szkript a hívót leállítja).
    const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
    const ervek = ['-NoProfile', '-ExecutionPolicy', 'Bypass', ...(rejtett ? [] : ['-NoExit']), '-File', szkript, '-Terv', tervFajl,
      ...(rejtett ? ['-Rejtett'] : [])];
    const parancs = 'Start-Process -FilePath powershell.exe' + (rejtett ? ' -WindowStyle Hidden' : '') + ' -WorkingDirectory ' + q(tmp)
      + ' -ArgumentList @(' + ervek.map((a) => q('"' + a + '"')).join(',') + ')';
    const kilepes = await new Promise((kesz) => {
      const p = spawn('powershell', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(parancs, 'utf16le').toString('base64')],
        { stdio: 'ignore', windowsHide: true, cwd: tmp });
      p.on('error', () => kesz(-1));
      p.on('exit', (k) => kesz(k));
    });
    if (kilepes !== 0) throw new Error('A törlő szkript nem indult el (a PowerShell kilépési kódja: ' + kilepes + ').');
    return { mondat: 'A törlés egy új ablakban fut: a koino leáll, és az ablak kimondja, mi történt.' };
  }

  if (eloter) {
    const kilepes = await new Promise((kesz) => {
      const p = spawn('sh', [szkript, tervFajl], { stdio: 'inherit', cwd: tmp });
      p.on('error', () => kesz(1));
      p.on('exit', (k) => kesz(k ?? 1));
    });
    return { mondat: '', kilepes };
  }

  const { openSync, closeSync } = await import('node:fs');
  let fd = null;
  let hova = 'a Termux-ablakban, ahol a koino futott';
  if (kimenet) { try { fd = openSync(kimenet, 'w'); } catch { fd = null; } }
  if (fd === null) {
    const f = join(tmp, 'koino-eltavolitas.txt');
    fd = openSync(f, 'w');
    hova = 'a Termuxban: cat ' + f;
  }
  try {
    spawn('sh', [szkript, tervFajl], { detached: true, stdio: ['ignore', fd, fd], cwd: tmp }).unref();
  } finally {
    closeSync(fd);
  }
  return { mondat: 'A törlés a háttérben fut: a koino leáll, és az eredményt ' + hova + ' látod.' };
}
