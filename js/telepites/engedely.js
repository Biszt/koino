// js/telepites/engedely.js
/**
 * ⭐⭐ D136 (④): AZ ENGEDÉLY A TELEPÍTÉS ELŐTT — a szöveg, a program mappái és a frissítés változása.
 *
 * Felelősség: Csaba (2026-12-10): „a meghívó bemásolása, és a telepítés közé, is szeretném ha egy ablakban megmutatná a teljes
 * programot(mappák fájlok) és elmondja hogy telepítés után hogyan és mennyire fogja használni az eszközt, és csak engedéllyel
 * telepűlne.” Ez a modul a TERMUX-kérdés oldala (TE4 (A): ott a terminálban — nincs ablak), és a közös számítás:
 *   · A SZÖVEG EGY forrásból jön (`engedelySzoveg.json`) — a Windows-ablak (`windows/engedely.ps1`) ugyanezt olvassa: ott a kérdés
 *     idején még nincs Node.js, ezért a szöveg nem JS-ben él;
 *   · a program mappái (mappánként a fájlok száma és mérete; kérésre a teljes lista);
 *   · ⭐ TE5 (B): frissítéskor csak a változás (mi új, mi lett nagyobb, mi kisebb vagy más, mi törlődik) — Termuxon a git két
 *     változatából (`git ls-tree`: a fájlok mérete és lenyomata), Windowson a két mappából (a PowerShell-szkript);
 *   · Termuxon: mihez képest (`termuxDontese`) — a legutóbb engedélyezett változathoz (a telepítés feljegyzése, D136 ①), egy régi
 *     telepítésen a git `ORIG_HEAD`-jéhez (a telepítő sor `git reset`-je előtti változat).
 * ⚠️ Termuxon a telepítő sor a csomagokat (nodejs, git, procps) és a programot a kérdés ELŐTT teszi fel (a sor nem változik — a régi
 * meghívókban is ez van); a kérdés a telepítő minden további lépése előtt jön, és nemmel a program törlődik (frissítésnél a mostani
 * áll vissza), a csomagokra a telepítő rákérdez (TE3 — más is használhatja őket).
 *
 * Használják: `koino.js` (a `telepites engedely` és `telepites elutasitas` — a kulcs létrejötte ELŐTT, a `termux/telepit.sh` hívja),
 * `meres/engedelyProba.js`.
 */

import { readFile, readdir, lstat, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

import { meretSzovege } from './eltavolitas.js';

// ===== A SZÖVEG =====

/** A közös szöveg fájlja (a program gyökeréhez képest — a PowerShell-szkript is innen olvassa). */
export const ENGEDELY_SZOVEG_UT = 'js/telepites/engedelySzoveg.json';

/** A közös szöveg betöltése. */
export async function engedelySzovegBetoltese() {
  return JSON.parse(await readFile(new URL('./engedelySzoveg.json', import.meta.url), 'utf8'));
}

/** Egy sor a rendszernek: a szöveg maga (mindkettőé), vagy a `{windows, termux}` közül az övé (null: kimarad). */
export function rendszerSora(x, rendszer) {
  if (typeof x === 'string') return x;
  if (x && typeof x === 'object') return typeof x[rendszer] === 'string' ? x[rendszer] : null;
  return null;
}

/** A {kapcsos} helyek kitöltése (ami nincs megadva, marad — a próba ebből látja, ha egy hely kimaradt). */
export function kitoltes(s, ertekek) {
  return s.replace(/\{([a-zA-Z]+)\}/g, (m, k) => (ertekek[k] !== undefined && ertekek[k] !== null ? String(ertekek[k]) : m));
}

// ===== A PROGRAM FÁJLJAI =====

/**
 * A program fájljai (a hivatkozásokat nem követi): az útjuk `/`-rel, a gyökérhez képest, és a méretük — út szerint rendezve.
 * @param {string} gyoker
 * @returns {Promise<{ut: string, meret: number}[]>}
 */
export async function programFajljai(gyoker) {
  const ki = [];
  const sor = [''];
  while (sor.length) {
    const rel = sor.pop();
    let lista = [];
    try { lista = await readdir(join(gyoker, rel), { withFileTypes: true }); } catch { continue; }
    for (const b of lista) {
      const r = rel ? rel + '/' + b.name : b.name;
      if (b.isDirectory()) { sor.push(r); continue; }
      try { ki.push({ ut: r, meret: (await lstat(join(gyoker, r))).size }); } catch { /* közben eltűnt */ }
    }
  }
  return ki.sort((a, b) => (a.ut < b.ut ? -1 : a.ut > b.ut ? 1 : 0));
}

/**
 * A felső szintű mappák összesítése (a gyökér fájljai a '' név alatt).
 * @param {{ut: string, meret: number}[]} lista
 * @returns {{fajlok: number, bajt: number, mappak: {nev: string, fajlok: number, bajt: number}[]}}
 */
export function mappakOsszesitese(lista) {
  const m = new Map();
  let bajt = 0;
  for (const f of lista) {
    const i = f.ut.indexOf('/');
    const nev = i < 0 ? '' : f.ut.slice(0, i);
    const x = m.get(nev) ?? { nev, fajlok: 0, bajt: 0 };
    x.fajlok++;
    x.bajt += f.meret;
    m.set(nev, x);
    bajt += f.meret;
  }
  return { fajlok: lista.length, bajt, mappak: [...m.values()].sort((a, b) => (a.nev < b.nev ? -1 : a.nev > b.nev ? 1 : 0)) };
}

// ===== A VÁLTOZÁS (TE5 (B)) =====

/**
 * Két változat fájljainak különbsége. A „más”: ugyanakkora, de a lenyomata más (ha mindkettőnek van), vagy kisebb lett.
 * @param {{ut: string, meret: number, lenyomat?: string}[]} regi
 * @param {{ut: string, meret: number, lenyomat?: string}[]} uj
 * @returns {{uj: Object[], nagyobb: Object[], mas: Object[], torolt: Object[]}}
 */
export function valtozas(regi, uj) {
  const r = new Map(regi.map((f) => [f.ut, f]));
  const ki = { uj: [], nagyobb: [], mas: [], torolt: [] };
  for (const f of uj) {
    const e = r.get(f.ut);
    r.delete(f.ut);
    if (!e) ki.uj.push({ ut: f.ut, utana: f.meret });
    else if (f.meret > e.meret) ki.nagyobb.push({ ut: f.ut, elotte: e.meret, utana: f.meret });
    else if (f.meret < e.meret || (f.lenyomat && e.lenyomat && f.lenyomat !== e.lenyomat)) ki.mas.push({ ut: f.ut, elotte: e.meret, utana: f.meret });
  }
  for (const e of r.values()) ki.torolt.push({ ut: e.ut, elotte: e.meret });
  return ki;
}

/** Van-e változás egyáltalán. */
export const vanValtozas = (v) => v.uj.length + v.nagyobb.length + v.mas.length + v.torolt.length > 0;

/**
 * Egy git-változat fájljai (`git ls-tree -r -l`): az útjuk, a méretük és a lenyomatuk. A git-almodulok és hivatkozások mérete 0.
 * @param {string} program - a git-tár mappája
 * @param {string} commit
 */
export function gitFajljai(program, commit) {
  const ki = execFileSync('git', ['-C', program, 'ls-tree', '-r', '-l', '-z', commit], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const lista = [];
  for (const sor of ki.split('\0')) {
    // <mód> SP <típus> SP <lenyomat> SP+ <méret> TAB <út>
    const m = /^\S+ (\S+) (\S+)\s+(\S+)\t(.+)$/.exec(sor);
    if (!m || m[1] !== 'blob') continue;
    lista.push({ ut: m[4], meret: Number.parseInt(m[3], 10) || 0, lenyomat: m[2] });
  }
  return lista.sort((a, b) => (a.ut < b.ut ? -1 : a.ut > b.ut ? 1 : 0));
}

/** Egy git-parancs egy sora (null, ha nem sikerült). */
function gitSor(program, ervek) {
  try {
    return execFileSync('git', ['-C', program, ...ervek], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null;
  } catch { return null; }
}

/** A program git-változata (a HEAD — null, ha nem git-tár). */
export const gitValtozata = (program) => gitSor(program, ['rev-parse', '--verify', '-q', 'HEAD']);

// ===== A SZÖVEG ÖSSZEÁLLÍTÁSA =====

/**
 * A telepítés szövege (a teljes kép): a bevezetés, mi kerül a gépre, hogyan használja a készüléket, a mappák — és a kérdés.
 * @param {Object} sz - a közös szöveg (`engedelySzoveg.json`)
 * @param {string} rendszer - `windows` | `termux`
 * @param {Object} ertekek - a {kapcsos} helyek (hely, program, adat, prefix, node…)
 * @param {{fajlok: number, bajt: number, mappak: Object[]}} ossz - `mappakOsszesitese`
 * @param {{helyben?: boolean}} [b] - `helyben`: a programot nem a telepítő sor töltötte le (a bevezetés más; a „nem” nem törli)
 * @returns {string[]} a sorok
 */
export function telepitesSzovege(sz, rendszer, ertekek, ossz, { helyben = false } = {}) {
  const t = sz.telepites;
  const e = { ...ertekek, fajlok: ossz.fajlok, meret: meretSzovege(ossz.bajt) };
  const bevezetes = helyben ? rendszerSora(t.bevezetesHelyben, rendszer) : rendszerSora(t.bevezetes, rendszer);
  const sorok = [t.cim, '', kitoltes(bevezetes ?? '', e), '', t.mitCim + ':'];
  for (const x of t.mit) {
    const s = rendszerSora(x, rendszer);
    if (s !== null) sorok.push('  · ' + kitoltes(s, e));
  }
  sorok.push('', t.hasznalatCim + ':');
  for (const x of t.hasznalat) {
    const s = rendszerSora(x, rendszer);
    if (s !== null) sorok.push('  · ' + kitoltes(s, e));
  }
  sorok.push('', t.mappakCim + ':');
  for (const m of ossz.mappak) {
    sorok.push('  ' + (m.nev ? m.nev + '/' : t.gyoker) + ' — ' + m.fajlok + ' fájl, ' + meretSzovege(m.bajt));
  }
  return sorok;
}

/** A teljes lista (Termuxon kérésre — „l”): mappánként a fájlok és a méretük. */
export function teljesLista(lista) {
  return lista.map((f) => '  ' + f.ut + ' — ' + meretSzovege(f.meret));
}

/** Egy méret-változás jele (+1,2 KB / −3 bájt). */
function kulonbseg(elotte, utana) {
  const d = utana - elotte;
  return (d >= 0 ? '+' : '−') + meretSzovege(Math.abs(d));
}

/**
 * A frissítés szövege: csak a változás (TE5 (B)) — az összegzés, az új és a nagyobb lett fájlok (a többi a számával), a kérdés.
 * @param {Object} sz - a közös szöveg
 * @param {string} rendszer
 * @param {Object} ertekek - a {kapcsos} helyek (hely)
 * @param {Object} v - `valtozas`
 * @param {{regi: number, uj: number}} bajt - a két változat mérete
 */
export function frissitesSzovege(sz, rendszer, ertekek, v, bajt) {
  const t = sz.frissites;
  const e = { ...ertekek, uj: v.uj.length, nagyobb: v.nagyobb.length, mas: v.mas.length, torolt: v.torolt.length,
    regiMeret: meretSzovege(bajt.regi), ujMeret: meretSzovege(bajt.uj) };
  const sorok = [t.cim, '', kitoltes(rendszerSora(t.bevezetes, rendszer) ?? '', e), '', kitoltes(t.osszegzes, e)];
  const csoport = (cim, lista, sor) => {
    if (!lista.length) return;
    sorok.push('', cim + ' (' + lista.length + '):');
    for (const f of lista) sorok.push('  ' + sor(f));
  };
  csoport(t.ujCim, v.uj, (f) => f.ut + ' — ' + meretSzovege(f.utana));
  csoport(t.nagyobbCim, v.nagyobb, (f) => f.ut + ' — ' + meretSzovege(f.utana) + ' (' + kulonbseg(f.elotte, f.utana) + ')');
  csoport(t.masCim, v.mas, (f) => f.ut + ' — ' + meretSzovege(f.utana) + (f.utana !== f.elotte ? ' (' + kulonbseg(f.elotte, f.utana) + ')' : ''));
  csoport(t.toroltCim, v.torolt, (f) => f.ut);
  return sorok;
}

// ===== TERMUX: MIHEZ KÉPEST? =====

/**
 * A Termux-telepítő döntése: kell-e kérdezni, és mit (a teljes képet vagy a változást).
 *   · `sajat`: a `$PREFIX/bin/koino` erre a programra mutat (a koino már telepítve van innen) — enélkül ez egy friss letöltés:
 *     a teljes kép;
 *   · az alap: a legutóbb engedélyezett változat (a feljegyzés `engedelyezett`-je), egy régi telepítésen az `ORIG_HEAD` (a sor
 *     `git reset`-je előtti); ha nincs (egy régi telepítés, amit a sor nem frissített), a mostani a régi — nincs mit kérdezni;
 *   · ha az alap = a mostani: nincs változás; ha az alap már nincs meg a tárban: a teljes kép (vissza nem állítható).
 * @param {{program: string, prefix: string|null, engedelyezett: string|null}} b
 * @returns {{kor: 'nincs'|'teljes'|'frissites', alap: string|null, fej: string|null}}
 */
export async function termuxDontese({ program, prefix, engedelyezett }) {
  let sajat = false;
  if (prefix) {
    try { sajat = (await readFile(join(prefix, 'bin', 'koino'), 'utf8')).includes(program.replace(/\\/g, '/') + '/termux/indit.sh'); } catch { sajat = false; }
  }
  const fej = gitValtozata(program);
  if (!sajat) return { kor: 'teljes', alap: null, fej };
  const alap = (typeof engedelyezett === 'string' && /^[0-9a-f]{7,64}$/.test(engedelyezett) ? engedelyezett : null)
    ?? gitSor(program, ['rev-parse', '--verify', '-q', 'ORIG_HEAD']);
  if (!alap || !fej || alap === fej) return { kor: 'nincs', alap, fej };
  if (!gitSor(program, ['rev-parse', '--verify', '-q', alap + '^{commit}'])) return { kor: 'teljes', alap: null, fej };
  return { kor: 'frissites', alap, fej };
}

/**
 * A Termux „nem” válasza: egy friss letöltésnél a program törlése, egy frissítésnél a mostani változat visszaállítása. ⛔ Csak a
 * telepítő sor helyén (`~/koino` — a sor oda tölt): máshol (egy kézi mappa, egy fejlesztő tára) semmihez nem nyúl.
 * @param {{program: string, otthon: string, dontes: Object}} b
 * @returns {Promise<{tett: 'torolve'|'visszaallitva'|'semmi'}>}
 */
export async function termuxElutasitas({ program, otthon, dontes }) {
  console.log('termuxElutasitas - KEZDÉS', { program, kor: dontes.kor });
  const helyen = resolve(program) === resolve(join(otthon, 'koino'));
  let tett = 'semmi';
  if (helyen && dontes.kor === 'frissites' && dontes.alap) {
    execFileSync('git', ['-C', program, 'reset', '-q', '--hard', dontes.alap], { stdio: 'ignore' });
    tett = 'visszaallitva';
  } else if (helyen && dontes.kor === 'teljes' && existsSync(join(program, 'koino.js'))) {
    await rm(program, { recursive: true, force: true });
    tett = 'torolve';
  }
  console.log('termuxElutasitas - VÉGE', { tett });
  return { tett };
}
