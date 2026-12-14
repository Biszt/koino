// meres/engedelyProba.js
/**
 * ⭐⭐ D136 (④): AZ ENGEDÉLY A TELEPÍTÉS ELŐTT — próba.
 *
 * Felelősség: Csaba (2026-12-10): „a meghívó bemásolása, és a telepítés közé, is szeretném ha egy ablakban megmutatná a teljes
 * programot(mappák fájlok) és elmondja hogy telepítés után hogyan és mennyire fogja használni az eszközt, és csak engedéllyel
 * telepűlne.” A próba azt nézi, hogy
 *   · a szöveg EGY forrásból jön, és a program valódi számait mondja (a keret, a kapuk, az őrjárat, a lap menüpontja);
 *   · a Windows-ablak (PowerShell) és a Termux-kérdés (JS) ugyanazt a szöveget rakja össze — a teljes képet és a változást is;
 *   · a Windows-telepítő a csere ELŐTT kérdez: nemmel az első telepítésnél nem marad semmi, frissítéskor a mostani indul; ha semmi
 *     nem változott, nem kérdez; egy kézzel letöltött program első futása is kérdez (és a „nem” semmit nem töröl);
 *   · az ablak felépül (a fa, a két gomb) — megmutatni a próba nem tudja;
 *   · a Termux-telepítő (sh, egy próba-git-tárban): a friss letöltést nemmel törli, a frissítést nemmel visszaállítja és a mostanival
 *     folytat, igennel a változatot feljegyzi, és ugyanarra a változatra nem kérdez újra.
 * ⚠️ Élőben (egy valódi letöltéssel, a Termuxban, a valódi ablakra kattintva) a próba nem fut.
 *
 * Használja: `meres/mind.js`.
 */

import { mkdtemp, mkdir, writeFile, readFile, rm, copyFile, appendFile } from 'node:fs/promises';
import { existsSync, realpathSync } from 'node:fs';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import * as E from '../js/telepites/engedely.js';
import { FELJEGYZES_FAJL } from '../js/telepites/telepitesFeljegyzes.js';
import { KERET_ALAP, KERET_ABLAK } from '../js/csere/kiszolgalasiKeret.js';
import { KOINON_KERET_ALAP_MB } from '../js/csere/cimjegyzek.js';
import { probaGyujtemeny } from './probaFuttato.js';

const { proba, futtatas } = probaGyujtemeny('Az engedély a telepítés előtt (D136 ④)');

const GYOKER = join(dirname(fileURLToPath(import.meta.url)), '..');
const WINDOWS = process.platform === 'win32';
const mappak = [];

async function ujMappa(elotag) {
  const m = realpathSync.native(await mkdtemp(join(tmpdir(), elotag)));
  mappak.push(m);
  return m;
}

// Egy parancs futtatása (a kimenet együtt) — ⛔ egy időkorláttal: ha a kód rossz, egy ablak vagy egy kérdés várna örökké.
function futtat(parancs, ervek, { env = process.env, cwd, ido = 90000 } = {}) {
  return new Promise((kesz) => {
    const p = spawn(parancs, ervek, { env, cwd, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let ki = '';
    const ora = setTimeout(() => {
      ki += '\n[IDŐTÚLLÉPÉS]';
      if (WINDOWS) execFile('taskkill', ['/PID', String(p.pid), '/T', '/F'], { windowsHide: true }, () => {});
      else p.kill('SIGKILL');
    }, ido);
    p.stdout.on('data', (d) => { ki += d; });
    p.stderr.on('data', (d) => { ki += d; });
    p.on('close', (kod) => { clearTimeout(ora); kesz({ kod, ki }); });
  });
}

const sorai = (ki) => ki.replace(/\r/g, '').split('\n');
const ps = (szkript, ervek, env) => futtat('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File',
  szkript, ...ervek], { env: { ...process.env, ...env } });
const ENGEDELY_PS = join(GYOKER, 'windows', 'engedely.ps1');

// Egy próba-program: a közös szöveg és néhány fájl (a megadott tartalommal).
async function probaProgram(hely, fajlok) {
  await mkdir(join(hely, 'js', 'telepites'), { recursive: true });
  await copyFile(join(GYOKER, 'js', 'telepites', 'engedelySzoveg.json'), join(hely, 'js', 'telepites', 'engedelySzoveg.json'));
  for (const [ut, tartalom] of Object.entries(fajlok)) {
    await mkdir(dirname(join(hely, ut)), { recursive: true });
    await writeFile(join(hely, ut), tartalom);
  }
}

// A JS fájl-listája a lenyomatokkal (a PowerShell a tartalmat hasonlítja — itt a lenyomat ugyanazt méri).
async function lenyomatos(hely) {
  const l = await E.programFajljai(hely);
  for (const f of l) f.lenyomat = createHash('sha256').update(await readFile(join(hely, f.ut))).digest('hex');
  return l;
}

// ===== 1. AZ EGY FORRÁS ÉS A SZÁMAI =====

// Rontás: (a) a szövegben más keret / kapu / őrjárat / tár-keret szám, mint a programban → bukik; (b) egy {hely}, amit egyik
// rendszer sem tölt ki → bukik (kitoltve); (c) a menüpont neve eltér a lapétól → bukik.
proba('az EGY forrás: a szöveg a program állandóit mondja (a keret, a kapuk, az őrjárat, a tár-keret), a lap menüpontját, és minden {hely} kitöltődik — mindkét rendszeren', async () => {
  const sz = await E.engedelySzovegBetoltese();
  const koino = await readFile(join(GYOKER, 'koino.js'), 'utf8');
  const menu = await readFile(join(GYOKER, 'felulet', 'js', 'terMenu.js'), 'utf8');   // ⭐⭐ D138 ④: a tér ☰-ja
  const mind = JSON.stringify(sz);
  const MB = 1024 * 1024;
  const port = /const ALAP_PORT = (\d+);/.exec(koino)?.[1];
  const lapPort = /KOINO_FELULET_PORT \?\? (\d+)\)/.exec(koino)?.[1];
  const perc = /const perc = parseFloat\(ervek\[0\]\) \|\| (\d+);/.exec(koino)?.[1];
  const menupont = /felirat: '(A program törlése erről a készülékről…)'/.exec(menu)?.[1];
  const jo = {
    keret: KERET_ABLAK === 3600 * 1000 && mind.includes('óránként legfeljebb ' + KERET_ALAP.bajt / MB + ' MB-ot és ' + KERET_ALAP.keres + ' kérést'),
    tar: mind.includes('legfeljebb ' + KOINON_KERET_ALAP_MB + ' MB-ot'),
    kapu: !!port && (mind.match(new RegExp(port + '-as kapu', 'g')) ?? []).length === 3 && !/\b\d{4}-as kapu/.test(mind.replaceAll(port + '-as kapu', '')),
    lap: !!lapPort && (mind.match(new RegExp('a lap \\(' + lapPort + '\\)', 'g')) ?? []).length === 2,
    orjarat: !!perc && mind.includes(perc + ' percenként egy őrjárat-kör'),
    menu: !!menupont && (mind.match(new RegExp('„🗑 ' + menupont + '”', 'g')) ?? []).length === 2
  };
  const ertekek = { hely: 'H', program: 'P', adat: 'A', prefix: 'X', node: 'N' };
  const ossz = E.mappakOsszesitese([{ ut: 'a/b', meret: 5 }, { ut: 'c', meret: 7 }]);
  const v = E.valtozas([{ ut: 'x', meret: 1 }, { ut: 'y', meret: 2 }, { ut: 'w', meret: 2 }], [{ ut: 'x', meret: 3 }, { ut: 'z', meret: 1 }, { ut: 'w', meret: 1 }]);
  for (const r of ['windows', 'termux']) {
    const t = [...E.telepitesSzovege(sz, r, ertekek, ossz), ...E.telepitesSzovege(sz, r, ertekek, ossz, { helyben: true }),
      ...E.frissitesSzovege(sz, r, ertekek, v, { regi: 3, uj: 4 })].join('\n');
    jo['kitoltve_' + r] = !/\{[a-zA-Z]+\}/.test(t) && t.includes(sz.telepites.cim) && t.includes(sz.frissites.cim);
  }
  // a Node.js sorai: csak a {verzio} helyük van (a Windows-telepítő tölti ki)
  jo.node = !/\{(?!verzio\})[a-zA-Z]+\}/.test(JSON.stringify(sz.telepites.node));
  // a változás: x nagyobb, w kisebb (más), z új, y törlődik
  jo.valtozas = v.uj.map((f) => f.ut).join() === 'z' && v.nagyobb.map((f) => f.ut).join() === 'x' && v.mas.map((f) => f.ut).join() === 'w'
    && v.torolt.map((f) => f.ut).join() === 'y';
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, port, lapPort, perc, menupont }) + ')\n');
  return ok;
});

// ===== 2. A POWERSHELL ÉS A JS UGYANAZT MONDJA =====

// A Windows-ablak szövegét a PowerShell rakja össze (Node.js nélkül) — itt a JS-ével vetjük össze, betűre. Rontás: (a) a PowerShell
// egy sort más szöveggel / más sorrendben ír → bukik; (b) a méret más alakban → bukik; (c) a változás csoportjai mást mondanak → bukik.
proba('⭐ (Windowson) a Windows-ablak (PowerShell) és a Termux-kérdés (JS) ugyanazt a szöveget rakja össze — a teljes képet és a változást is, betűre', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const m = await ujMappa('koino-engedely-szoveg-');
  const uj = join(m, 'uj');
  const regi = join(m, 'regi');
  await probaProgram(uj, { 'koino.js': 'console.log(1)', 'js/a.js': 'a'.repeat(2500), 'js/b.js': 'új', 'windows/indit.ps1': 'x'.repeat(1500000) });
  await probaProgram(regi, { 'koino.js': 'console.log(2)', 'js/a.js': 'a'.repeat(1000), 'regi.txt': 'régi', 'windows/indit.ps1': 'y'.repeat(1500000) });
  const sz = await E.engedelySzovegBetoltese();
  // a teljes kép
  const t = await ps(ENGEDELY_PS, ['-Program', uj, '-Cel', 'C:\\Cel\\koino', '-Adat', 'C:\\Cel\\koino-adat'], { KOINO_ENGEDELY: 'igen' });
  const node = E.kitoltes(sz.telepites.node.van, { verzio: process.version });
  const vart = ['', ...E.telepitesSzovege(sz, 'windows', { hely: uj, program: 'C:\\Cel\\koino', adat: 'C:\\Cel\\koino-adat', node },
    E.mappakOsszesitese(await E.programFajljai(uj))), '', sz.telepites.kerdes, '(KOINO_ENGEDELY=igen)'];
  // a változás
  const f = await ps(ENGEDELY_PS, ['-Program', uj, '-Regi', regi], { KOINO_ENGEDELY: 'igen' });
  const rl = await lenyomatos(regi);
  const ul = await lenyomatos(uj);
  const osszeg = (l) => l.reduce((a, x) => a + x.meret, 0);
  const vartF = ['', ...E.frissitesSzovege(sz, 'windows', { hely: uj }, E.valtozas(rl, ul), { regi: osszeg(rl), uj: osszeg(ul) }), '',
    sz.frissites.kerdes, '(KOINO_ENGEDELY=igen)'];
  const vege = (l) => { const x = [...l]; while (x.length && x[x.length - 1] === '') x.pop(); return x; };
  const kapott = vege(sorai(t.ki));
  const kapottF = vege(sorai(f.ki));
  const jo = {
    teljes: t.kod === 0 && JSON.stringify(kapott) === JSON.stringify(vart),
    valtozas: f.kod === 0 && JSON.stringify(kapottF) === JSON.stringify(vartF),
    // (a próba maga is érjen valamit: mind a négy csoport benne van, és a méret MB-ban is)
    csoportok: [sz.frissites.ujCim, sz.frissites.nagyobbCim, sz.frissites.masCim, sz.frissites.toroltCim].every((c) => kapottF.some((s) => s.startsWith(c + ' ('))),
    mb: kapott.some((s) => / MB\b/.test(s)) && !kapott.some((s) => /\{[a-zA-Z]+\}/.test(s))
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) {
    const elso = (a, b) => a.findIndex((s, i) => s !== b[i]);
    const i = elso(kapott, vart);
    const j = elso(kapottF, vartF);
    process.stderr.write('    (' + JSON.stringify({ jo, i, kapott: kapott[i], vart: vart[i], j, kapottF: kapottF[j], vartF: vartF[j] }) + ')\n');
  }
  return ok;
});

// ===== 3. A WINDOWS-TELEPÍTŐ: A CSERE ELŐTT KÉRDEZ =====

// Egy otthon: a letöltött új program (`koino-uj\koino-main` — a VALÓDI telepítő, engedély-szkript és szöveg, a lényeges fájlok
// helyettesei), és ha kell, a mostani program (egy helyettes telepítővel, ami feljegyzi, hogy futott, és mit kapott).
const helyettesTelepito = "[IO.File]::WriteAllText((Join-Path (Get-Location).Path 'kapott.json'), (ConvertTo-Json -Compress "
  + "@{ ervek = @($args) }))\r\n";
const LENYEGES = { 'koino.js': '', 'js/esemeny/esemeny.js': '', 'felulet/index.html': '', 'windows/indit.ps1': '' };
async function ujProgram(hely, extra = {}) {
  await probaProgram(hely, { ...LENYEGES, ...extra });
  for (const f of ['telepit.ps1', 'engedely.ps1']) await copyFile(join(GYOKER, 'windows', f), join(hely, 'windows', f));
}
async function windowsOtthon({ regi = null } = {}) {
  const otthon = await ujMappa('koino-engedely-win-');
  await ujProgram(join(otthon, 'koino-uj', 'koino-main'), { 'uj.txt': 'új' });
  if (regi === 'helyettes') {
    await probaProgram(join(otthon, 'koino'), { ...LENYEGES, 'regi.txt': 'régi', 'windows/telepit.ps1': '\uFEFF' + helyettesTelepito });
  } else if (regi === 'ugyanaz') {
    await ujProgram(join(otthon, 'koino'), { 'uj.txt': 'új' });
  }
  return otthon;
}
const telepitoFuttatasa = (otthon, telepito, valasz, extra = {}) => futtat('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass',
  '-File', telepito, 'koino-meghivo:2:PROBA'], { env: { ...process.env, KOINO_INDITAS: 'nem', KOINO_ADAT: join(otthon, 'koino-adat'),
  ...(valasz ? { KOINO_ENGEDELY: valasz } : {}), ...extra }, cwd: otthon });
const kapottOlvasasa = async (otthon) => {
  try { return JSON.parse((await readFile(join(otthon, 'kapott.json'), 'utf8')).replace(/^\uFEFF/, '')); } catch { return null; }
};

// Rontás: (a) a telepítő nem kérdez (a csere a kérdés nélkül) → az első telepítés „nem”-mel is a helyére kerül → bukik (elsoNem);
// (b) a „nem” után a régi telepítő nem fut / a letöltés megmarad → bukik (frissitesNem); (c) a változatlannál is kérdez → a „nem”
// miatt nem cserél → bukik (valtozatlan); (d) a kézi első futás nem kérdez → továbbmegy → bukik (helybenNem); (e) egy meglévő
// telepítésen (feljegyzés) is kérdez → bukik (helybenMeglevo).
proba('⭐⭐ (Windowson) a letöltött telepítő a csere ELŐTT kérdez: „nem” — az első telepítésnél nem marad semmi, frissítéskor a mostani indul (a meghívóval); „igen” — csere, a változással; változatlannál nem kérdez; a kézi első futás is kérdez (és nem töröl)', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const sz = await E.engedelySzovegBetoltese();
  const eredmeny = {};
  // (1) az első telepítés — nem
  {
    const o = await windowsOtthon();
    const r = await telepitoFuttatasa(o, join(o, 'koino-uj', 'koino-main', 'windows', 'telepit.ps1'), 'nem');
    eredmeny.elsoNem = r.kod === 0 && !existsSync(join(o, 'koino')) && !existsSync(join(o, 'koino-uj')) && !existsSync(join(o, 'koino-adat'))
      && r.ki.includes(sz.telepites.cim) && r.ki.includes(sz.telepites.elutasitva) && !r.ki.includes('[IDŐTÚLLÉPÉS]');
    if (!eredmeny.elsoNem) process.stderr.write('    (elsoNem: ' + r.ki.slice(-600) + ')\n');
  }
  // (2) a frissítés — nem: a mostani marad, a régi telepítő fut a meghívóval
  {
    const o = await windowsOtthon({ regi: 'helyettes' });
    const r = await telepitoFuttatasa(o, join(o, 'koino-uj', 'koino-main', 'windows', 'telepit.ps1'), 'nem');
    const k = await kapottOlvasasa(o);
    eredmeny.frissitesNem = r.kod === 0 && existsSync(join(o, 'koino', 'regi.txt')) && !existsSync(join(o, 'koino', 'uj.txt'))
      && !existsSync(join(o, 'koino-uj')) && [].concat(k?.ervek ?? []).join() === 'koino-meghivo:2:PROBA'
      && r.ki.includes(sz.frissites.cim) && /Nem frissítettem/.test(r.ki) && /uj\.txt/.test(r.ki);
    if (!eredmeny.frissitesNem) process.stderr.write('    (frissitesNem: ' + JSON.stringify(k) + ' ' + r.ki.slice(-600) + ')\n');
  }
  // (3) a frissítés — igen: csere (a régi a koino-regi-be)
  {
    const o = await windowsOtthon({ regi: 'helyettes' });
    const r = await telepitoFuttatasa(o, join(o, 'koino-uj', 'koino-main', 'windows', 'telepit.ps1'), 'igen');
    eredmeny.frissitesIgen = r.kod === 0 && existsSync(join(o, 'koino', 'uj.txt')) && existsSync(join(o, 'koino-regi', 'regi.txt'))
      && !existsSync(join(o, 'koino-uj')) && (await kapottOlvasasa(o)) === null && r.ki.includes(sz.frissites.cim) && /frissült/.test(r.ki);
    if (!eredmeny.frissitesIgen) process.stderr.write('    (frissitesIgen: ' + r.ki.slice(-600) + ')\n');
  }
  // (4) változatlan: nem kérdez (a „nem” válasz sem állítja meg) — csere
  {
    const o = await windowsOtthon({ regi: 'ugyanaz' });
    const r = await telepitoFuttatasa(o, join(o, 'koino-uj', 'koino-main', 'windows', 'telepit.ps1'), 'nem');
    eredmeny.valtozatlan = r.kod === 0 && existsSync(join(o, 'koino-regi', 'uj.txt')) && existsSync(join(o, 'koino', 'uj.txt'))
      && r.ki.includes(sz.frissites.valtozatlan) && !r.ki.includes(sz.frissites.cim);
    if (!eredmeny.valtozatlan) process.stderr.write('    (valtozatlan: ' + r.ki.slice(-600) + ')\n');
  }
  // (5) egy kézzel letöltött program első futása — nem: semmi nem törlődik, semmi nem keletkezik
  {
    const o = await ujMappa('koino-engedely-kezi-');
    const prog = join(o, 'letoltesek', 'koino-main');
    await ujProgram(prog);
    const r = await telepitoFuttatasa(o, join(prog, 'windows', 'telepit.ps1'), 'nem');
    eredmeny.helybenNem = r.kod === 0 && existsSync(join(prog, 'koino.js')) && !existsSync(join(o, 'koino-adat'))
      && r.ki.includes(sz.telepites.bevezetesHelyben.split('{hely}')[0]) && /nem a telepítő sor töltötte le: nem törlöm/.test(r.ki);
    if (!eredmeny.helybenNem) process.stderr.write('    (helybenNem: ' + r.ki.slice(-600) + ')\n');
    // ugyanez egy meglévő telepítésen (van feljegyzés): nem kérdez
    await mkdir(join(o, 'koino-adat'), { recursive: true });
    await writeFile(join(o, 'koino-adat', FELJEGYZES_FAJL), '{}');
    const r2 = await telepitoFuttatasa(o, join(prog, 'windows', 'telepit.ps1'), 'nem');
    eredmeny.helybenMeglevo = r2.kod === 0 && !r2.ki.includes(sz.telepites.cim) && /A program a helyén/.test(r2.ki);
    if (!eredmeny.helybenMeglevo) process.stderr.write('    (helybenMeglevo: ' + r2.ki.slice(-600) + ')\n');
  }
  const ok = Object.values(eredmeny).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify(eredmeny) + ')\n');
  return ok;
});

// ===== 4. AZ ABLAK FELÉPÜL =====

// Rontás: (a) a fa egy szintje kimarad → más a csomópontok száma → bukik; (b) a gombok felirata nem a szövegé → bukik; (c) a fájl
// nem a mappája alá kerül (a szám ugyanaz!) → bukik (faTeljes); (d) a változás fájlja más csoportba → bukik (faValtozas).
proba('(Windowson) az ablak felépül — a fa (a teljes képnél a mappák és a fájlok, a változásnál a csoportok) és a két gomb a közös szöveg feliratával', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const m = await ujMappa('koino-engedely-ablak-');
  const uj = join(m, 'koino');
  await probaProgram(uj, { 'koino.js': '1', 'js/a/b.js': '22', 'windows/indit.ps1': '333' });
  await probaProgram(join(m, 'regi'), { 'koino.js': '1', 'js/a/b.js': '2', 'regi.txt': 'r' });
  const sz = await E.engedelySzovegBetoltese();
  const t = await ps(ENGEDELY_PS, ['-Program', uj], { KOINO_ENGEDELY: 'ablakproba' });
  const f = await ps(ENGEDELY_PS, ['-Program', uj, '-Regi', join(m, 'regi')], { KOINO_ENGEDELY: 'ablakproba' });
  const fajlok = await E.programFajljai(uj);   // 4 fájl: koino.js, js/a/b.js, js/telepites/engedelySzoveg.json, windows/indit.ps1
  const osszMeret = fajlok.reduce((a, x) => a + x.meret, 0);
  // a teljes kép fája: a gyökér + 4 mappa (js, js/a, js/telepites, windows) + 4 fájl
  const vartT = 'ablakproba: [' + sz.telepites.cim + '] [' + sz.telepites.igen + '|' + sz.telepites.nem + '] fa=9 elso=[koino — 4 fájl, '
    + (await import('../js/telepites/eltavolitas.js')).meretSzovege(osszMeret) + ']';
  // a változás fája: Új (windows/indit.ps1), Nagyobb lett (js/a/b.js), Törlődik (regi.txt) — 3 csoport + 3 fájl
  const vartF = 'ablakproba: [' + sz.frissites.cim + '] [' + sz.frissites.igen + '|' + sz.frissites.nem + '] fa=6 elso=[' + sz.frissites.ujCim + ' (1)]';
  // a fa szerkezete: a fájl a saját mappája alatt (a gyökér → js → a → b.js), a változás a csoportja alatt
  const csomopontok = (ki) => sorai(ki).filter((x) => x.startsWith('ablakproba-csomopont: ')).map((x) => x.slice(22));
  const ct = csomopontok(t.ki);
  const cf = csomopontok(f.ki);
  const jo = {
    teljes: t.kod === 0 && t.ki.includes(vartT),
    valtozas: f.kod === 0 && f.ki.includes(vartF),
    faTeljes: ct.some((u) => /^koino — 4 fájl, [^\\]+\\js — 2 fájl, [^\\]+\\a — 1 fájl, 2 bájt\\b\.js — 2 bájt$/.test(u))
      && ct.some((u) => /^koino — [^\\]+\\koino\.js — 1 bájt$/.test(u)),
    faValtozas: cf.includes(sz.frissites.ujCim + ' (1)\\windows\\indit.ps1 — 3 bájt')
      && cf.includes(sz.frissites.nagyobbCim + ' (1)\\js\\a\\b.js — 2 bájt (+1 bájt)') && cf.includes(sz.frissites.toroltCim + ' (1)\\regi.txt')
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, vartT, t: t.ki.slice(-300), vartF, f: f.ki.slice(-300) }) + ')\n');
  return ok;
});

// ===== 5. A TERMUX-TELEPÍTŐ (sh) — egy próba-git-tárban =====

// A program egy git-tárban, két változattal (A, B — B-ben egy új fájl és egy nagyobb). Ahogy a telepítő sor teszi: a friss letöltés
// `git clone`, a frissítés `git reset --hard` (az `ORIG_HEAD` a régi). Az otthon, a PREFIX és a Windows otthona (USERPROFILE — a
// Node ebből tudja) a próba mappája. ⚠️ Git Bash-ben a telepítő a `koino` indítóba a saját útalakját írja (`/c/…`), a Node a másikat
// (`C:/…`) — a Termuxban a kettő ugyanaz; a próba az indítót a Termux alakjára írja át.
// Rontás: (a) a friss letöltés „nem”-je nem törli → bukik (frissNem); (b) a frissítés „nem”-je nem állítja vissza / nem folytat →
// bukik (frissitesNem); (c) az engedélyezett változat nincs feljegyezve → a következő futás újra kérdez → bukik (ujraNem); (d) a régi
// telepítésen (feljegyzés nélkül) nem az ORIG_HEAD-hez mér → bukik (regiTelepites); (e) az elutasítás a `~/koino`-n kívül is töröl → bukik (masHelyen).
proba('⭐⭐ a TERMUX-telepítő (sh): a friss letöltést „nem”-mel törli; a frissítésnél csak a változást mutatja, „nem”-mel a mostanit állítja vissza és azzal folytat; „igen”-nel a változatot feljegyzi, és arra nem kérdez újra; a ~/koino-n kívül semmit nem töröl', async () => {
  let shVan = false;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (!shVan) { process.stdout.write('    (nincs sh — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-engedely-termux-');
  const g = (hely, ...ervek) => execFileSync('git', ['-C', hely, ...ervek], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  // a forrás-tár: a program mostani fájljai (a követettek és az újak), A és B változat
  const forras = join(otthon, 'forras');
  for (const f of g(GYOKER, 'ls-files', '-co', '--exclude-standard').split('\n').filter(Boolean)) {
    if (f.startsWith('docs/') || f.startsWith('meres/')) continue;
    if (!existsSync(join(GYOKER, f))) continue;
    await mkdir(dirname(join(forras, f)), { recursive: true });
    await copyFile(join(GYOKER, f), join(forras, f));
  }
  const gitAzonossag = ['-c', 'user.name=proba', '-c', 'user.email=proba@proba', '-c', 'core.autocrlf=false'];
  g(forras, 'init', '-q');
  g(forras, 'add', '-A');
  g(forras, ...gitAzonossag, 'commit', '-q', '-m', 'A');
  const A = g(forras, 'rev-parse', 'HEAD');
  await writeFile(join(forras, 'proba-uj.txt'), 'új fájl a B-ben');
  await appendFile(join(forras, 'LICENSE'), '\n(B)\n');
  g(forras, 'add', '-A');
  g(forras, ...gitAzonossag, 'commit', '-q', '-m', 'B');
  const B = g(forras, 'rev-parse', 'HEAD');
  const prog = join(otthon, 'koino');
  const prefix = join(otthon, 'prefix');
  await mkdir(join(prefix, 'bin'), { recursive: true });
  const adat = join(otthon, 'koino-adat');
  const env = (valasz) => ({ ...process.env, HOME: otthon.replace(/\\/g, '/'), USERPROFILE: otthon, PREFIX: prefix.replace(/\\/g, '/'),
    KOINO_ADAT: adat, KOINO_INDITAS: 'nem', KOINO_NAPLO: '', ...(valasz ? { KOINO_ENGEDELY: valasz } : { KOINO_ENGEDELY: '' }) });
  const telepit = (valasz, hely = prog) => futtat('sh', [join(hely, 'termux', 'telepit.sh').replace(/\\/g, '/')], { env: env(valasz), ido: 120000 });
  const inditoAtirasa = async () => {
    if (WINDOWS) await writeFile(join(prefix, 'bin', 'koino'), '#!/bin/sh\nexec sh "' + prog.replace(/\\/g, '/') + '/termux/indit.sh" "$@"\n');
  };
  const feljegyzes = async () => { try { return JSON.parse(await readFile(join(adat, FELJEGYZES_FAJL), 'utf8')); } catch { return null; } };
  const sz = await E.engedelySzovegBetoltese();
  const e = {};

  // (1) a friss letöltés — nem: a program törlődik, semmi nem marad
  g(otthon, 'clone', '-q', forras, prog);
  const r1 = await telepit('nem');
  e.frissNem = r1.kod === 0 && r1.ki.includes(sz.telepites.cim) && r1.ki.includes(sz.telepites.elutasitva) && !existsSync(prog)
    && !existsSync(join(prefix, 'bin', 'koino')) && !existsSync(join(adat, FELJEGYZES_FAJL));
  // (2) a friss letöltés — igen (az A változat): a változat feljegyezve
  g(otthon, 'clone', '-q', forras, prog);
  g(prog, 'reset', '-q', '--hard', A);
  const r2 = await telepit('igen');
  e.frissIgen = r2.kod === 0 && r2.ki.includes(sz.telepites.cim) && existsSync(join(prefix, 'bin', 'koino')) && (await feljegyzes())?.engedelyezett === A;
  await inditoAtirasa();
  // (3) a frissítés B-re — nem: csak a változás, a mostani (A) áll vissza, és azzal folytat
  g(prog, 'reset', '-q', '--hard', B);
  const r3 = await telepit('nem');
  e.frissitesNem = r3.kod === 0 && r3.ki.includes(sz.frissites.cim) && r3.ki.includes('proba-uj.txt') && !r3.ki.includes(sz.telepites.mitCim)
    && r3.ki.includes(sz.frissites.elutasitva) && g(prog, 'rev-parse', 'HEAD') === A && !existsSync(join(prog, 'proba-uj.txt'))
    && /Telepítve/.test(r3.ki.split(sz.frissites.elutasitva)[1] ?? '') && (await feljegyzes())?.engedelyezett === A;
  await inditoAtirasa();
  // (4) a frissítés B-re — igen; (5) újra ugyanaz (kérdés nélkül — a válasz üres, nincs terminál: egy kérdés „nem” lenne)
  g(prog, 'reset', '-q', '--hard', B);
  const r4 = await telepit('igen');
  e.frissitesIgen = r4.kod === 0 && r4.ki.includes(sz.frissites.cim) && g(prog, 'rev-parse', 'HEAD') === B && (await feljegyzes())?.engedelyezett === B;
  await inditoAtirasa();
  const r5 = await telepit(null);
  e.ujraNem = r5.kod === 0 && !r5.ki.includes(sz.frissites.cim) && !r5.ki.includes(sz.telepites.cim) && g(prog, 'rev-parse', 'HEAD') === B;
  await inditoAtirasa();
  // (6) egy régi telepítés (a feljegyzésben nincs változat): az ORIG_HEAD-hez mér
  const f6 = await feljegyzes();
  delete f6.engedelyezett;
  await writeFile(join(adat, FELJEGYZES_FAJL), JSON.stringify(f6));
  g(prog, 'reset', '-q', '--hard', A);
  g(prog, 'reset', '-q', '--hard', B);
  const r6 = await telepit('nem');
  e.regiTelepites = r6.kod === 0 && r6.ki.includes(sz.frissites.cim) && g(prog, 'rev-parse', 'HEAD') === A;
  // (7) a ~/koino-n kívül (egy kézi mappa): a „nem” semmit nem töröl
  const mas = join(otthon, 'mas', 'koino');
  g(otthon, 'clone', '-q', forras, mas);
  const r7 = await telepit('nem', mas);
  e.masHelyen = r7.kod === 0 && existsSync(join(mas, 'koino.js')) && /nem a telepítő sor töltötte le: nem törlöm/.test(r7.ki);
  // (8) a csomagok: amit a koino sora tett fel (a csomagkezelő naplójából)
  await mkdir(join(prefix, 'var', 'log', 'apt'), { recursive: true });
  await writeFile(join(prefix, 'var', 'log', 'apt', 'history.log'), 'Start-Date: 2026-12-11  09:00:00\nCommandline: apt install git\n'
    + 'Install: git:aarch64 (2.47)\nEnd-Date: 2026-12-11  09:00:10\n\nStart-Date: 2026-12-11  10:00:00\n'
    + 'Commandline: apt install -y nodejs git procps\nInstall: nodejs:aarch64 (24.1.0), procps:aarch64 (3.3)\nEnd-Date: 2026-12-11  10:00:30\n');
  const r8 = await futtat(process.execPath, [join(prog, 'koino.js'), 'telepites', 'csomagok'], { env: env(null) });
  e.csomagok = r8.kod === 0 && r8.ki.trim() === 'nodejs procps';
  const ok = Object.values(e).every(Boolean);
  if (!ok) {
    process.stderr.write('    (' + JSON.stringify({ e, r1: r1.ki.slice(-400), r3: r3.ki.slice(-500), r5: r5.ki.slice(-300), r6: r6.ki.slice(-300),
      r7: r7.ki.slice(-300), r8: r8.ki }) + ')\n');
  }
  return ok;
});

export default async function (csendes) {
  const eredmeny = await futtatas(csendes);
  for (const m of mappak) await rm(m, { recursive: true, force: true }).catch(() => {});
  return eredmeny;
}
