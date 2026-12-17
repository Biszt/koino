// meres/eltavolitasProba.js — A KOINO TÖRLÉSE A KÉSZÜLÉKRŐL önpróbája (D136 ②)

// Mit bizonyít ez a lap?
//
// ⭐ Hogy a törlés (`js/telepites/eltavolitas.js`, az `eltavolitas` parancs, a lap `/api/eltavolitas`-a, a két szkript) a döntés
// szerint jár:
//   · A TERV (TE1 (B)): az egész programnál a program mappája és a szomszédai, a letöltés maradéka, az adat, az asztali ikon (csak ha a
//     koino indítóját hívja), a Termux indítója (csak ha a koino mappájára mutat) és a `termux.properties` koino-sora; egy koinónál a
//     mappája és az őrjárata naplója — és a helyi jegyzékekből (becenevek, tér, nézetek, a lap utolsó koinoja) csak ő kerül ki;
//   · ⛔ a csomagok (TE3): csak a nem „már a gépen volt”-ak kínálódnak, és csak a KÉRTEK kerülnek a szkript tervébe — alapból egy sem;
//   · ⛔ a csere-kulcs (TE2 (A)): ha ezen a készüléken van az azonosság kulcsa, nyugtázás nélkül nem indul (a parancs és a lap sem);
//   · ⛔ amit soha: egy git-tár (Windowson — egy fejlesztő munkakönyvtára), az otthon mappa, egy meghajtó gyökere;
//   · a parancs a kulcs létrejötte ELŐTT fut: egy friss adat-mappában nem jön létre azonosság;
//   · ⭐ D136 (③): a Windows „Alkalmazások” bejegyzése — a telepítő írja (a név, a hely, az Eltávolítás parancsa), a törlés csak
//     akkor veszi ki, ha EZT a programot mondja, és csak hibátlan törlés után (különben onnan újra próbálható); az Eltávolítás gombja
//     ugyanazt a törlést futtatja, ugyanabban az ablakban;
//   · ÉLESBEN (Windowson): a lapról indított törlés leállítja a futó felületet, mindent töröl, és a szkript magát is; egy koino törlése
//     után a program újraindul, a koino nélkül; a Termux szkriptje (ahol van `sh`) töröl, és a beállítás-fájlból csak a koino sorát
//     veszi ki.
// Viselkedést mérünk (a fájlokat, a folyamatokat, a kimenetet), nem feliratot.

import { mkdtemp, mkdir, writeFile, readFile, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connect } from 'node:net';
import {
  egeszTerve, koinoTerve, valaszEllenorzese, tervSzovege, koinoJegyzekeibolKi, biztonsagosUt, TERMUX_SOR_JEL
} from '../js/telepites/eltavolitas.js';
import { FELJEGYZES_FAJL } from '../js/telepites/telepitesFeljegyzes.js';
import { probaGyujtemeny } from './probaFuttato.js';

const { proba, futtatas } = probaGyujtemeny('A koino törlése a készülékről (D136 ②)');

const GYOKER = join(dirname(fileURLToPath(import.meta.url)), '..');
const WINDOWS = process.platform === 'win32';
const varj = (ms) => new Promise((kesz) => setTimeout(kesz, ms));
const K = 'K'.repeat(43);
const L = 'L'.repeat(43);

// ===== SEGÉDEK =====

async function ujMappa(elotag) {
  return mkdtemp(join(tmpdir(), elotag));
}

/** Egy fájl (a mappájával). */
async function fajl(ut, tartalom = 'x') {
  await mkdir(dirname(ut), { recursive: true });
  await writeFile(ut, tartalom);
}

/** Egy kezelő azonosság fájljai (csak az alakjuk számít: a `mi` nem a kezelő nélküli, és van titkos kulcs). */
async function kezeloAzonossag(adat, { csereKulcs = true, keszulekek = 0 } = {}) {
  await fajl(join(adat, 'kulcs.json'), JSON.stringify({ mi: 'koino-kulcs', privatKulcs: { d: 'x' } }));
  if (csereKulcs) await fajl(join(adat, 'csere-kulcs.json'), '{}');
  const lista = {};
  for (let i = 0; i < keszulekek; i++) lista['k' + i] = { nev: 'telefon', koinok: [] };
  await fajl(join(adat, 'sajatkeszulekek.json'), JSON.stringify(lista));
}

/** A program (a követett és a még nem követett, de nem kizárt fájlok — a dokumentáció nélkül) egy mappába másolva. */
async function programMasolata(hova) {
  const lista = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: GYOKER, maxBuffer: 16 << 20 })
    .toString().split('\0').filter(Boolean);
  for (const ut of lista) {
    if (/^(docs|\.claude)\//.test(ut) || ['CLAUDE.md', 'LICENSE', '.gitignore'].includes(ut)) continue;
    try { await fajl(join(hova, ...ut.split('/')), await readFile(join(GYOKER, ut))); } catch { /* a lemezről hiányzik */ }
  }
}

/** A koino.js egy parancsa — { kod, ki } (színek nélkül). */
function fut(program, env, ...ervek) {
  return new Promise((kesz) => {
    execFile(process.execPath, [join(program, 'koino.js'), ...ervek], {
      env: { ...process.env, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', ...env },
      timeout: 120000, windowsHide: true, cwd: tmpdir()
    }, (hiba, ki, hk) => kesz({ kod: hiba ? (hiba.code ?? 1) : 0, ki: (String(ki) + String(hk)).replace(/\x1b\[[0-9;]*m/g, '') }));
  });
}

/** Felel-e egy port (a felület). */
function felel(port) {
  return new Promise((kesz) => {
    const s = connect(port, '127.0.0.1');
    s.on('connect', () => { s.destroy(); kesz(true); });
    s.on('error', () => kesz(false));
  });
}

/** Vár, amíg a feltétel igaz (vagy lejár az idő). */
async function amig(feltetel, mp = 40) {
  for (let i = 0; i < mp * 2; i++) {
    if (await feltetel()) return true;
    await varj(500);
  }
  return false;
}

/** Windows: a program mappájából futó folyamatok leállítása (a próba végén — mint a szkripteké). */
function programFolyamataiLe(program) {
  if (!WINDOWS) return;
  const minta = program.replace(/'/g, "''") + '\\';
  try {
    execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine"
      + " -and $_.CommandLine.IndexOf('" + minta + "', [StringComparison]::OrdinalIgnoreCase) -ge 0 } | ForEach-Object { Stop-Process"
      + ' -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }'], { windowsHide: true, timeout: 30000 });
  } catch { /* nincs mit */ }
}

// ===== ⭐ A TERV — az egész program =====

// Rontás: a szomszédok kimaradnak → a `-regi` és a fejlesztési másolat megmarad → bukik; az ikon tartalmát nem nézi → az idegen „koino”
// ikon is törlődne → bukik; a „már a gépen volt” Node.js is felkínálva → bukik; a kezelőnél nem kér nyugtát → bukik.
proba('⭐ az egész program terve (Windows): a program és a szomszédai, a letöltés, az adat, a koino ikonja — az idegen ikon nem; a Node.js felkínálva, ha a koino tette fel; a kezelőnél nyugta kell', async () => {
  const otthon = await ujMappa('koino-elt-');
  try {
    const program = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    const asztal = join(otthon, 'asztal');
    await fajl(join(program, 'koino.js'));
    await fajl(join(program + '-regi', 'koino.js'));
    await fajl(join(program + '-fejlesztes', 'koino.js'));
    await fajl(program + '.zip');
    await kezeloAzonossag(adat, { keszulekek: 2 });
    const ikon = join(asztal, 'koino.lnk');
    await fajl(ikon, Buffer.from('xx' + join(program, 'windows', 'indit.ps1') + 'yy', 'utf16le'));
    await fajl(join(adat, FELJEGYZES_FAJL), JSON.stringify({ ikon, csomagok: { nodejs: true } }));
    const t = await egeszTerve({ program, adat, rendszer: 'windows', otthon, asztal, nodeUt: 'C:\\node.exe' });
    const utak = t.torlendo.map((x) => x.ut);
    // az idegen ikon (más mappa indítóját hívja) — a feljegyzés nélkül az asztalról keresné
    const idegen = join(otthon, 'asztal2');
    await fajl(join(idegen, 'koino.lnk'), Buffer.from('C:\\mas\\windows\\indit.ps1', 'utf16le'));
    await rm(join(adat, FELJEGYZES_FAJL));
    const t2 = await egeszTerve({ program, adat, rendszer: 'windows', otthon, asztal: idegen });
    // a „már a gépen volt” Node.js: nem kínálja, a „megmarad”-ban mondja
    await fajl(join(adat, FELJEGYZES_FAJL), JSON.stringify({ csomagok: { nodejs: false } }));
    const t3 = await egeszTerve({ program, adat, rendszer: 'windows', otthon, asztal: idegen });
    const jo = {
      lehet: t.lehet,
      mind: [program, program + '-regi', program + '-fejlesztes', program + '.zip', adat, ikon].every((u) => utak.includes(u)),
      csakEzek: utak.length === 6,
      node: t.csomagok.length === 1 && t.csomagok[0].nev === 'node' && t.csomagok[0].eredet === true && t.csomagok[0].ut === 'C:\\node.exe',
      nyugta: t.nyugtaKell === true && t.azonossag.csereKulcsGepen === true,
      tobbiKeszulek: t.megmarad.some((m) => m.includes('többi készüléked (2)')),
      idegenIkonNem: !t2.torlendo.some((x) => x.ut.endsWith('koino.lnk')),
      ismeretlenNode: t2.csomagok.length === 1 && t2.csomagok[0].eredet === null,
      elotteNem: t3.csomagok.length === 0 && t3.megmarad.some((m) => m.includes('Node.js') && m.includes('már a gépen volt'))
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, utak }) + ')\n');
    return ok;
  } finally {
    await rm(otthon, { recursive: true, force: true });
  }
});

// Rontás: az indító tartalmát nem nézi → egy idegen `koino` parancs is törlődne → bukik; a beállítás-sort nem ismeri fel → marad → bukik;
// a „már a gépen volt” git is felkínálva → bukik. ⭐ (2026-12-15) a kezdőképernyő „koino” gombja (Termux:Widget — `~/.shortcuts/koino`)
// is, de csak ha EZ a program írta (a második sora nevezi meg); rontás: a tartalmát nem nézi → egy idegen gomb is törlődne → bukik.
proba('⭐ az egész program terve (Termux): a `koino` indító csak ha a koino mappájára mutat, a kezdőképernyő gombja csak ha a miénk, a `termux.properties` sora a jeléről; a csomagok közül a „már a gépen volt” nem', async () => {
  const otthon = await ujMappa('koino-elt-t-');
  try {
    const program = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    const prefix = join(otthon, 'usr');
    await fajl(join(program, 'koino.js'));
    await fajl(join(adat, FELJEGYZES_FAJL), JSON.stringify({ csomagok: { nodejs: true, git: false, procps: null } }));
    await fajl(join(prefix, 'bin', 'koino'), '#!/bin/sh\nexec sh "' + program + '/termux/indit.sh" "$@"\n');
    await fajl(join(otthon, '.termux', 'termux.properties'), 'extra-keys = []\n\n' + TERMUX_SOR_JEL + '\nterminal-onclick-url-open = true\n');
    const GOMB = join(otthon, '.shortcuts', 'koino');
    await fajl(GOMB, '#!/bin/sh\n# koino — a kezdőképernyő gombja (a telepítő írta: ' + program + '/termux/telepit.sh)\nkoino lap || exec koino\n');
    const t = await egeszTerve({ program, adat, rendszer: 'termux', otthon, prefix });
    await fajl(join(prefix, 'bin', 'koino'), '#!/bin/sh\necho mas program\n');
    await fajl(GOMB, '#!/bin/sh\n# egy másik program gombja\necho mas\n');
    await fajl(join(otthon, '.termux', 'termux.properties'), 'terminal-onclick-url-open = true\n');
    const t2 = await egeszTerve({ program, adat, rendszer: 'termux', otthon, prefix });
    const jo = {
      indito: t.torlendo.some((x) => x.ut === join(prefix, 'bin', 'koino')),
      gomb: t.torlendo.some((x) => x.ut === GOMB) && !t2.torlendo.some((x) => x.ut === GOMB),
      sor: t.termuxSor?.ut === join(otthon, '.termux', 'termux.properties'),
      csomagok: t.csomagok.map((c) => c.nev).join(',') === 'nodejs,procps',
      gitMarad: t.megmarad.some((m) => m.includes('git') && m.includes('már a gépen volt')),
      nincsNyugta: t.nyugtaKell === false,
      idegenNem: !t2.torlendo.some((x) => x.ut === join(prefix, 'bin', 'koino')) && t2.termuxSor === null,
      termuxApp: t.megmarad.some((m) => m.includes('Termux app'))
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, t: t.torlendo.map((x) => x.ut), cs: t.csomagok }) + ')\n');
    return ok;
  } finally {
    await rm(otthon, { recursive: true, force: true });
  }
});

// ===== ⛔ AMIT SOHA — és a válasz =====

// Rontás: a git-tár vizsgája elmarad → egy fejlesztő munkakönyvtára törlődne → bukik; az otthon-vizsga elmarad → bukik; a nyugta
// vizsgája elmarad → bukik; a nem felkínált csomag átmegy → bukik; a kéretlen csomag a tervbe kerül → bukik.
proba('⛔ amit soha: a git-tár (Windows), az otthon, egy gyökér; ⛔ nyugta nélkül nem indul (TE2); csak a felkínált és KÉRT csomag kerül a szkript tervébe (TE3)', async () => {
  const otthon = await ujMappa('koino-elt-v-');
  try {
    const program = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    await fajl(join(program, '.git', 'HEAD'), 'ref: x');
    const git = await egeszTerve({ program, adat, rendszer: 'windows', otthon });
    await rm(join(program, '.git'), { recursive: true });
    await fajl(join(program, 'koino.js'));
    const otthonAdat = await egeszTerve({ program, adat: otthon, rendszer: 'windows', otthon });
    await kezeloAzonossag(adat);
    await fajl(join(adat, FELJEGYZES_FAJL), JSON.stringify({ csomagok: { nodejs: true } }));
    const t = await egeszTerve({ program, adat, rendszer: 'windows', otthon, nodeUt: 'C:\\n\\node.exe' });
    const dob = (f) => { try { f(); return false; } catch { return true; } };
    const alap = tervSzovege(t, { csomagok: valaszEllenorzese(t, { nyugta: true }).csomagok });
    const kert = tervSzovege(t, { csomagok: valaszEllenorzese(t, { nyugta: true, csomagok: ['node'] }).csomagok });
    const jo = {
      gitNem: git.lehet === false && /git-tár/.test(git.ok),
      otthonNem: otthonAdat.lehet === false,
      gyokerNem: !biztonsagosUt(WINDOWS ? 'C:\\' : '/', otthon) && !biztonsagosUt(otthon, otthon) && !biztonsagosUt(dirname(otthon), otthon),
      nyugtaKell: dob(() => valaszEllenorzese(t, {})),
      idegenCsomag: dob(() => valaszEllenorzese(t, { nyugta: true, csomagok: ['git'] })),
      alapbanNincs: !/^csomag\t/m.test(alap) && /^leallit\t/m.test(alap) && /^mappa\t/m.test(alap),
      kertBenne: kert.includes('csomag\tnode\tC:\\n\\node.exe'),
      egeszNemIndul: !/^inditas\t/m.test(alap)
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, alap }) + ')\n');
    return ok;
  } finally {
    await rm(otthon, { recursive: true, force: true });
  }
});

// ===== ⭐ EGY KOINO =====

// Rontás: a jegyzékekből a MÁSIK koino is kikerül → bukik; a lap utolsó koinoja marad → bukik; a napló kimarad → bukik; az újraindítás
// kimarad → bukik.
proba('⭐ egy koino terve: a mappája és az őrjárata naplója; a jegyzékekből (becenevek, tér, nézetek, a lap utolsó koinoja) csak ő kerül ki; utána a program újraindul', async () => {
  const otthon = await ujMappa('koino-elt-k-');
  try {
    const adat = join(otthon, 'koino-adat');
    const program = join(otthon, 'koino');
    await fajl(join(adat, K, 'esemenyek.jsonl'), '');
    await fajl(join(adat, L, 'esemenyek.jsonl'), '');
    await fajl(join(adat, 'becenevek.json'), JSON.stringify({ sajat: K, proba: K, masik: L }));
    await fajl(join(adat, 'orjarat-proba.log'), 'n');
    await fajl(join(adat, 'orjarat-masik.log'), 'n');
    await fajl(join(adat, 'ter.json'), JSON.stringify({ [K]: 1, [L]: 2 }));
    await fajl(join(adat, 'nezetek.json'), JSON.stringify({ koinok: { [K]: {}, [L]: {} } }));
    await fajl(join(adat, 'felulet-koino.json'), JSON.stringify({ koino: K }));
    const t = await koinoTerve({ adat, koino: K, rendszer: 'windows', otthon, program });
    const nincs = await koinoTerve({ adat, koino: 'M'.repeat(43), rendszer: 'windows', otthon, program });
    const ki = await koinoJegyzekeibolKi(adat, K);
    const j = async (f) => JSON.parse(await readFile(join(adat, f), 'utf8'));
    const szoveg = tervSzovege(t);
    const jo = {
      mappa: t.torlendo.some((x) => x.ut === join(adat, K) && x.mi === 'mappa'),
      naplo: t.torlendo.some((x) => x.ut === join(adat, 'orjarat-proba.log')) && !t.torlendo.some((x) => x.ut.includes('masik')),
      becenevek: t.becenevek.join(',') === 'proba,sajat',
      nincsNyugta: t.nyugtaKell === false && t.csomagok.length === 0,
      ismeretlen: nincs.lehet === false,
      jegyzekek: ki.length === 4,
      becenevMarad: JSON.stringify(await j('becenevek.json')) === JSON.stringify({ masik: L }),
      ter: JSON.stringify(await j('ter.json')) === JSON.stringify({ [L]: 2 }),
      nezetek: Object.keys((await j('nezetek.json')).koinok).join() === L,
      utolsoKi: !existsSync(join(adat, 'felulet-koino.json')),
      ujraindul: /^inditas\t/m.test(szoveg)
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, ki }) + ')\n');
    return ok;
  } finally {
    await rm(otthon, { recursive: true, force: true });
  }
});

// ===== ⭐⭐ ÉLESBEN, WINDOWSON — a lapról és a parancsból =====

// Rontás: a parancs a kulcs létrejötte után fut → egy friss mappában azonosság létrejön → bukik; a lap nyugta nélkül is indít → bukik;
// a szkript nem állítja le a felületet → a mappa foglalt, megmarad → bukik; a szkript magát nem törli → bukik.
proba('⭐⭐ ÉLESBEN (Windows): a parancs nem szül azonosságot; nyugta nélkül sem a parancs, sem a lap nem indít; a lapról indított törlés leállítja a felületet, a program, a szomszédja és az adat eltűnik, és a szkript is', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-elt-e-');
  const program = join(otthon, 'koino');
  const adat = join(otthon, 'koino-adat');
  const tmp = join(otthon, 'tmp');
  const PORT = 7871;
  let felulet = null;
  try {
    await programMasolata(program);
    await fajl(join(program + '-regi', 'koino.js'));
    await mkdir(tmp, { recursive: true });
    const env = { KOINO_ADAT: adat, TEMP: tmp, TMP: tmp, KOINO_ELTAVOLITAS_REJTETT: 'igen', KOINO_ELTAVOLITAS_VARAKOZAS: '1' };
    // 1. a parancs egy friss mappában: a terv, de azonosság nem jön létre
    const friss = await fut(program, env, 'eltavolitas');
    const nemLetrejott = !existsSync(join(adat, 'kulcs.json'));
    // 2. a felület (ez szül kezelő azonosságot) — a lap a menüt és az ablakot kiszolgálja
    felulet = spawn(process.execPath, [join(program, 'koino.js'), 'felulet', String(PORT)],
      { env: { ...process.env, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', ...env }, cwd: tmp, windowsHide: true });
    let ki = '';
    felulet.stdout.on('data', (d) => { ki += d; });
    await amig(() => /kulcs=[A-Za-z0-9_-]+/.test(ki), 60);
    const kulcs = ki.match(/kulcs=([A-Za-z0-9_-]+)/)?.[1] ?? '';
    const alap = 'http://127.0.0.1:' + PORT;
    const menu = await fetch(alap + '/js/terMenu.js').then((v) => v.text());   // ⭐⭐ D138 ④: a tér ☰-ja (előtte a fő menü)
    const ablak = await fetch(alap + '/js/koinoEltavolitas.js').then((v) => v.status);
    const css = await fetch(alap + '/css/components/koinoEltavolitas.css').then((v) => v.status);
    const fej = { 'X-Koino-Kulcs': kulcs, 'Content-Type': 'application/json' };
    const terv = await fetch(alap + '/api/eltavolitas', { headers: fej }).then((v) => v.json());
    // 3. nyugta nélkül: a parancs és a lap is elutasítja — semmi nem törlődik
    const parancsNyugtaNelkul = await fut(program, env, 'eltavolitas', 'igen');
    const lapNyugtaNelkul = await fetch(alap + '/api/eltavolitas', { method: 'POST', headers: fej, body: JSON.stringify({}) });
    const lapHiba = (await lapNyugtaNelkul.json()).hiba ?? '';
    const megvan = existsSync(join(program, 'koino.js')) && existsSync(join(adat, 'kulcs.json'));
    // 4. a lapról, nyugtával
    const indit = await fetch(alap + '/api/eltavolitas', { method: 'POST', headers: fej, body: JSON.stringify({ nyugta: true }) })
      .then((v) => v.json());
    const eltunt = await amig(() => !existsSync(program) && !existsSync(program + '-regi') && !existsSync(adat), 60);
    const feluletLeallt = await amig(() => felulet.exitCode !== null || felulet.signalCode !== null, 10);
    const szkriptEltunt = await amig(async () => !(await readdir(tmp)).some((f) => f.startsWith('koino-eltavolitas-')), 10);
    const jo = {
      frissTerv: friss.kod === 0 && friss.ki.includes('az egész program') && friss.ki.includes('eltavolitas igen'),
      nemLetrejott,
      lap: menu.includes("felirat: 'A program törlése erről a készülékről…'") && ablak === 200 && css === 200,
      terv: terv.lehet === true && terv.nyugtaKell === true && terv.torlendo?.some((x) => x.ut === program + '-regi')
        && terv.csereKulcsSorai?.length > 0,
      parancsNyugtaNelkul: parancsNyugtaNelkul.kod !== 0 && parancsNyugtaNelkul.ki.includes('nyugtázd'),
      lapNyugtaNelkul: lapNyugtaNelkul.status === 400 && lapHiba.includes('nyugtázd'),
      megvan,
      indult: indit.success === true && /új ablakban/.test(indit.mondat ?? ''),
      eltunt,
      feluletLeallt,
      szkriptEltunt
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, friss: friss.ki.slice(-300), p: parancsNyugtaNelkul.ki.slice(-200) }) + ')\n');
    return ok;
  } finally {
    try { felulet?.kill(); } catch { /* — */ }
    programFolyamataiLe(program);
    await varj(500);
    await rm(otthon, { recursive: true, force: true }).catch(() => {});
  }
});

// Rontás: a szkript a koino mappáját nem törli → bukik; a másik koino is eltűnik → bukik; az újraindítás elmarad → a port nem felel →
// bukik.
proba('⭐⭐ ÉLESBEN (Windows): egy koino törlése a parancsból — a mappája és a becenevei eltűnnek, a másik koino marad, és a program újraindul', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-elt-ek-');
  const program = join(otthon, 'koino');
  const adat = join(otthon, 'koino-adat');
  const tmp = join(otthon, 'tmp');
  const PORT = 7873;
  try {
    await programMasolata(program);
    await mkdir(tmp, { recursive: true });
    await fajl(join(adat, K, 'esemenyek.jsonl'), '');
    await fajl(join(adat, L, 'esemenyek.jsonl'), '');
    await fajl(join(adat, 'becenevek.json'), JSON.stringify({ proba: K, masik: L }));
    await fajl(join(adat, 'orjarat-proba.log'), 'n');
    const env = { KOINO_ADAT: adat, TEMP: tmp, TMP: tmp, KOINO_ELTAVOLITAS_REJTETT: 'igen', KOINO_ELTAVOLITAS_VARAKOZAS: '1',
      KOINO_FELULET_PORT: String(PORT), KOINO_ORJARAT_PORT: '7875', KOINO_BONGESZO: 'nem', KOINO_ORJARAT_KESES: '600000' };
    const r = await fut(program, env, 'eltavolitas', 'koino', 'proba', 'igen');
    const eltunt = await amig(() => !existsSync(join(adat, K)) && !existsSync(join(adat, 'orjarat-proba.log')), 60);
    const ujraindult = await amig(() => felel(PORT), 60);
    const becenevek = JSON.parse(await readFile(join(adat, 'becenevek.json'), 'utf8'));
    const jo = {
      indult: r.kod === 0 && r.ki.includes('EGY KOINO') && /új ablakban/.test(r.ki),
      eltunt,
      masikMarad: existsSync(join(adat, L, 'esemenyek.jsonl')),
      becenevek: JSON.stringify(becenevek) === JSON.stringify({ masik: L }),
      programMarad: existsSync(join(program, 'koino.js')),
      ujraindult
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, ki: r.ki.slice(-300) }) + ')\n');
    return ok;
  } finally {
    programFolyamataiLe(program);
    await varj(1000);
    await rm(otthon, { recursive: true, force: true }).catch(() => {});
  }
});

// ===== ⭐⭐ A TELEFON SZKRIPTJE (`termux/eltavolitas.sh`) — ahol van `sh` (Windowson a Git Bash-sel) =====

// Rontás: a beállítás-fájlból más sor is kikerül → bukik; a koino sora marad → bukik; a szkript magát nem törli → bukik; a kért mappa
// megmarad → bukik.
proba('⭐⭐ a telefon szkriptje (`termux/eltavolitas.sh`): töröl, a `termux.properties`-ből CSAK a koino sorát veszi ki (a megjegyzést, a beállítást és az előttük álló üres sort), és magát is törli', async () => {
  let shVan;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (!shVan) { process.stdout.write('    (nincs sh — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-elt-sh-');
  try {
    const ut = (u) => u.replace(/\\/g, '/');
    const program = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    const tul = join(otthon, '.termux', 'termux.properties');
    await fajl(join(program, 'koino.js'));
    await fajl(join(adat, 'kulcs.json'));
    await fajl(join(otthon, 'usr', 'bin', 'koino'), 'x');
    const elotte = 'extra-keys = [[ESC]]\n\nbell-character = ignore\n';
    await fajl(tul, elotte + '\n' + TERMUX_SOR_JEL + '\nterminal-onclick-url-open = true\n');
    const szkript = join(otthon, 'tmp', 'koino-eltavolitas-x.sh');
    const tervFajl = join(otthon, 'tmp', 'koino-eltavolitas-x.txt');
    await fajl(szkript, await readFile(join(GYOKER, 'termux', 'eltavolitas.sh')));
    await fajl(tervFajl, ['kor\tegesz', 'leallit\t' + ut(program), 'mappa\t' + ut(program), 'mappa\t' + ut(adat),
      'fajl\t' + ut(join(otthon, 'usr', 'bin', 'koino')), 'termux-sor\t' + ut(tul) + '\t' + TERMUX_SOR_JEL].join('\n') + '\n');
    const ki = await new Promise((kesz) => {
      const p = spawn('sh', [ut(szkript), ut(tervFajl)], { env: { ...process.env, KOINO_ELTAVOLITAS_VARAKOZAS: '0' }, windowsHide: true });
      let s = '';
      p.stdout.on('data', (d) => { s += d; });
      p.stderr.on('data', (d) => { s += d; });
      p.on('exit', (k) => kesz({ k, s }));
    });
    const utana = await readFile(tul, 'utf8').catch(() => null);
    const jo = {
      kilepes: ki.k === 0,
      program: !existsSync(program),
      adat: !existsSync(adat),
      indito: !existsSync(join(otthon, 'usr', 'bin', 'koino')),
      beallitas: utana === elotte,
      onmaga: !existsSync(szkript) && !existsSync(tervFajl),
      kimondja: ki.s.includes('✓ Törölve') && ki.s.includes('koino sora kivéve')
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, utana, s: ki.s.slice(-400) }) + ')\n');
    return ok;
  } finally {
    await rm(otthon, { recursive: true, force: true });
  }
});

// ===== ⭐⭐ D136 (③): A WINDOWS „ALKALMAZÁSOK” BEJEGYZÉSE =====

/** Egy próba-kulcs a felhasználó ágán (a valódi `Uninstall\koino`-hoz nem nyúlunk). */
const probaKulcs = () => 'HKCU:\\Software\\koino-proba\\eltavolitas-' + process.pid + '-' + Math.random().toString(36).slice(2, 8);

/** PowerShell-parancs — a kimenete (UTF-8). */
function ps(parancs, env = {}) {
  return execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', '[Console]::OutputEncoding = [Text.Encoding]::UTF8; '
    + parancs], { encoding: 'utf8', windowsHide: true, timeout: 120000, env: { ...process.env, ...env } }).trim();
}

/** A próba-kulcs törlése — és a töve, ha már üres (a próbák után ne maradjon `koino-proba` ág). */
const kulcsTorlese = (k) => {
  try {
    ps("Remove-Item -LiteralPath '" + k + "' -Recurse -Force -ErrorAction SilentlyContinue; $sz = 'HKCU:\\Software\\koino-proba'; "
      + 'if ((Test-Path $sz) -and -not (Get-ChildItem $sz)) { Remove-Item $sz }');
  } catch { /* — */ }
};

// Rontás: a bejegyzés helyét nem nézi → egy MÁSIK telepítés bejegyzése is kikerülne → bukik; a tervbe nem kerül → marad → bukik.
proba('⭐ D136 (③): az „Alkalmazások” bejegyzés a tervben — csak ha EZT a programot mondja; a szkript tervében is', async () => {
  const otthon = await ujMappa('koino-elt-a-');
  try {
    const program = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    await fajl(join(program, 'koino.js'));
    const kulcs = 'HKCU:\\Software\\x\\koino';
    const ez = await egeszTerve({ program, adat, rendszer: 'windows', otthon, alkalmazas: { kulcs, helye: program.toUpperCase() } });
    const mas = await egeszTerve({ program, adat, rendszer: 'windows', otthon, alkalmazas: { kulcs, helye: join(otthon, 'masik') } });
    const nincs = await egeszTerve({ program, adat, rendszer: 'windows', otthon, alkalmazas: { kulcs, helye: null } });
    const jo = {
      ez: ez.bejegyzes?.ut === kulcs && tervSzovege(ez).includes('bejegyzes\t' + kulcs),
      masNem: mas.bejegyzes === null && !tervSzovege(mas).includes('bejegyzes'),
      nincsNem: nincs.bejegyzes === null
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify(jo) + ')\n');
    return ok;
  } finally {
    await rm(otthon, { recursive: true, force: true });
  }
});

// Rontás: a BOM kimarad (a PowerShell 5.1 ANSI-ként olvasná a magyar betűket) → bukik; egy szintaktikai hiba → bukik.
proba('⭐ D136 (②–③): a három új PowerShell-szkript (a törlő, a bejegyzés írója, az Eltávolítás indítója) UTF-8 BOM-mal, és a PowerShell hibátlanul értelmezi őket', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const fajlok = ['eltavolitas.ps1', 'alkalmazas.ps1', 'eltavolito.ps1'].map((f) => join(GYOKER, 'windows', f));
  const bom = await Promise.all(fajlok.map(async (f) => (await readFile(f)).subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))));
  const hibak = fajlok.map((f) => Number(ps("$h = $null; [void][System.Management.Automation.Language.Parser]::ParseFile('" + f + "', [ref]$null, [ref]$h); $h.Count")));
  const ok = bom.every(Boolean) && hibak.every((h) => h === 0);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ bom, hibak }) + ')\n');
  return ok;
});

// Rontás: a bejegyzés írója rossz helyet ír → a törlés nem ismeri fel → bukik; az indító nem adja át a szkriptet (vagy a paramétereket)
// → semmi nem törlődik → bukik; a szkript a bejegyzést nem veszi ki → bukik.
proba('⭐⭐ D136 (③) ÉLESBEN (Windows): a telepítő bejegyzése (a név, a hely, az Eltávolítás parancsa, a méret), és az Eltávolítás gombjának útja — ugyanabban az ablakban töröl, a bejegyzéssel együtt', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-elt-al-');
  const program = join(otthon, 'koino');
  const adat = join(otthon, 'koino-adat');
  const tmp = join(otthon, 'tmp');
  const kulcs = probaKulcs();
  try {
    await programMasolata(program);
    await mkdir(tmp, { recursive: true });
    await kezeloAzonossag(adat);
    ps("& '" + join(program, 'windows', 'alkalmazas.ps1') + "' -Program '" + program + "' -Kulcs '" + kulcs + "' | Out-Null");
    const b = JSON.parse(ps("Get-ItemProperty -LiteralPath '" + kulcs + "' | Select-Object DisplayName, InstallLocation, UninstallString,"
      + ' EstimatedSize, NoModify, DisplayIcon | ConvertTo-Json -Compress'));
    const env = { KOINO_ADAT: adat, TEMP: tmp, TMP: tmp, KOINO_ALKALMAZAS_KULCS: kulcs, KOINO_ELTAVOLITAS_VARAKOZAS: '1', KOINO_NAPLO: '',
      KOINO_ELTAVOLITAS_REJTETT: 'igen',   // ha egy hiba miatt mégis külön ablakba menne, az se ugorjon fel
      KOINO_DHT_BELEPOK: 'nincs' };
    // a gomb: paraméter nélkül (a terminál nélkül csak a terv) — majd a válaszokkal
    const csakTerv = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(program, 'windows', 'eltavolito.ps1')],
      { encoding: 'utf8', windowsHide: true, timeout: 120000, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    const megvan = existsSync(join(program, 'koino.js'));
    let ki = '';
    try {
      ki = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(program, 'windows', 'eltavolito.ps1'), 'igen',
        'nyugtazom'], { encoding: 'utf8', windowsHide: true, timeout: 180000, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (h) { ki = String(h.stdout ?? '') + String(h.stderr ?? ''); }
    const kulcsMaradt = ps("Test-Path -LiteralPath '" + kulcs + "'") === 'True';
    const jo = {
      nev: b.DisplayName === 'koino',
      hely: b.InstallLocation === program,
      parancs: String(b.UninstallString).includes(join(program, 'windows', 'eltavolito.ps1')),
      meret: b.EstimatedSize > 1000 && b.NoModify === 1,
      ikon: String(b.DisplayIcon).endsWith('koino.ico'),
      tervben: csakTerv.includes('Alkalmazások') && csakTerv.includes('eltavolitas igen nyugtazom'),
      megvan,
      egyAblakban: ki.includes('A KOINO TÖRLÉSE ERRŐL A KÉSZÜLÉKRŐL') && ki.includes('✓ Kivéve a Windows'),
      eltunt: !existsSync(program) && !existsSync(adat),
      kulcsEltunt: !kulcsMaradt,
      tiszta: !(await readdir(tmp)).some((f) => f.startsWith('koino-'))
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, b, ki: ki.slice(-500) }) + ')\n');
    return ok;
  } finally {
    kulcsTorlese(kulcs);
    programFolyamataiLe(program);
    await rm(otthon, { recursive: true, force: true }).catch(() => {});
  }
});

// Rontás: a bejegyzést a hiba mellett is kiveszi → a félig törölt program eltűnik a listából (onnan nem próbálható újra) → bukik.
proba('⛔ D136 (③): ha valami nem törlődött (egy foglalt fájl), az „Alkalmazások” bejegyzés MARAD — onnan újra próbálható', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-elt-f-');
  const kulcs = probaKulcs();
  let fogo = null;
  try {
    const mappa = join(otthon, 'koino');
    const foglalt = join(mappa, 'foglalt.txt');
    await fajl(foglalt, 'x');
    ps("New-Item -Path '" + kulcs + "' -Force | Out-Null");
    // egy másik folyamat kizárólagosan fogja a fájlt (a törlés 5 mp-ig próbálkozik)
    fogo = spawn('powershell', ['-NoProfile', '-Command', "$f = [IO.File]::Open('" + foglalt + "', 'Open', 'Read', 'None'); 'fogom'; Start-Sleep 60"],
      { windowsHide: true });
    await new Promise((kesz) => fogo.stdout.once('data', kesz));
    const szkript = join(otthon, 'koino-eltavolitas-x.ps1');
    const tervFajl = join(otthon, 'koino-eltavolitas-x.txt');
    await fajl(szkript, await readFile(join(GYOKER, 'windows', 'eltavolitas.ps1')));
    await fajl(tervFajl, ['kor\tegesz', 'mappa\t' + mappa, 'bejegyzes\t' + kulcs].join('\n') + '\n');
    let ki = '';
    let kod = 0;
    try {
      ki = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', szkript, '-Terv', tervFajl, '-Rejtett'],
        { encoding: 'utf8', windowsHide: true, timeout: 120000, env: { ...process.env, KOINO_ELTAVOLITAS_VARAKOZAS: '0' } });
    } catch (h) { ki = String(h.stdout ?? ''); kod = h.status ?? 1; }
    const jo = {
      kod: kod === 1,
      kimondja: ki.includes('Nem sikerült törölni') && ki.includes('marad'),
      kulcsMarad: ps("Test-Path -LiteralPath '" + kulcs + "'") === 'True'
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ...jo, ki: ki.slice(-400) }) + ')\n');
    return ok;
  } finally {
    try { fogo?.kill(); } catch { /* — */ }
    kulcsTorlese(kulcs);
    await varj(500);
    await rm(otthon, { recursive: true, force: true }).catch(() => {});
  }
});

export default async function (csendes) {
  return futtatas(csendes);
}
