// meres/telepitesProba.js

// Felelősség: ⭐⭐ A TELEPÍTÉS A KÁRTYÁRÓL PRÓBÁJA (D125 — a D123 PR5-je; `js/tar/programTelepites.js`, `windows/csere.ps1`,
// `termux/csere.sh`, a `telepit` parancs):
//   · a KIÍRÁS: csak a teljes, ellenőrzött kóddal (egy hiányzó vagy hamis fájl semmit nem ír), a tiltott út megnevezve, és a kiírt mappa
//     a kártya kódját nevezi meg (ha nem, törlődik);
//   · a CSERE HELYE: a `-uj` és a `-regi` a program mellett; Windowson a git-tárat nem cseréljük, a telefonon a `.git` az új programmal megy;
//   · az előnézet RÉTEGEI (a mag, a felület, a többi);
//   · ⭐⭐ az ÉLES ÚT két programmal egy készüléken (valódi folyamatok): B (más felülettel) feltölt egy koino-verzió kártyát, A a `telepit`
//     paranccsal előnézi (más a kód, ugyanaz a mag, a felület változott), kiírja (a kiírt mappa a kártya kódját nevezi meg), és ⭐ Windowson
//     a valódi csere: A helyén B kódja fut (a felület felel), az előző a `-regi`-ben; a `telepit vissza` visszaállít; és egy nem induló
//     program (TK5) után a régi kerül vissza, kimondva;
//   · a telefon cseréje (`termux/csere.sh`) — ahol van `sh` (Windowson a Git Bash-sel): a mappák, a `.git` átvitele, az indítás és a
//     visszafordítás.
//
// Használja: meres/mind.js (`telepites` — a `parancssor` csoportban).

import { mkdtemp, mkdir, writeFile, readFile, rm, stat, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile, execFileSync, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { connect } from 'node:net';

import { kodKiirasa, telepitesHelye, valtozasRetegei, kiirhatoUt } from '../js/tar/programTelepites.js';
import { kodCsomagKeszitese } from '../js/tar/kodCsomag.js';
import { probaGyujtemeny } from './probaFuttato.js';

const { proba, futtatas } = probaGyujtemeny('A telepítés a kártyáról (D125 — PR5)');

const futtat = promisify(execFile);
const GYOKER = join(dirname(fileURLToPath(import.meta.url)), '..');
const mappak = [];
const varj = (ms) => new Promise((kesz) => setTimeout(kesz, ms));
const WINDOWS = process.platform === 'win32';

async function ujMappa(elotag) {
  const m = await mkdtemp(join(tmpdir(), elotag));
  mappak.push(m);
  return m;
}

/** Egy memóriabeli fájl-tár a kód-csomag tartalmaiból (a lenyomat → a bájtok). */
const memoriaOlvaso = (tartalmak) => async (l) => tartalmak.get(l) ?? null;

// ===== ⭐ A KIÍRÁS =====

// Rontás: (a) a kiírás a hiányzó fájlt átlépi → félkész mappa → bukik; (b) a lenyomatot nem nézi → a hamis fájl kiíródik → bukik; (c) a
// vizsga elmarad → a más kódot nevező mappa megmarad → bukik; (d) a tiltott út kiíródik → bukik.
proba('⭐ a KIÍRÁS: a teljes, ellenőrzött kód a kártya kódját nevező mappát adja; a hiányzó vagy a hamis fájl SEMMIT nem ír; a tiltott út és a más kódot nevező mappa megnevezve', async () => {
  const forras = await ujMappa('koino-tel-forras-');
  await mkdir(join(forras, 'js'), { recursive: true });
  await mkdir(join(forras, 'termux'), { recursive: true });
  await writeFile(join(forras, 'koino.js'), 'console.log(1)\r\n');
  await writeFile(join(forras, 'js', 'a.js'), 'export const a = 1;\n');
  await writeFile(join(forras, 'termux', 'indit.sh'), 'echo\n');
  const cs = await kodCsomagKeszitese(forras);
  const olvas = memoriaOlvaso(cs.tartalmak);
  const nev = async (fn) => { try { await fn(); return null; } catch (h) { return h.kod ?? h.message; } };
  const van = (ut) => stat(ut).then(() => true, () => false);
  const hova = join(await ujMappa('koino-tel-hova-'), 'koino-uj');
  const k = await kodKiirasa(cs.hivatkozas, cs.jegyzek, olvas, hova);
  const ujra = await kodCsomagKeszitese(hova);
  // a hiányzó: egy fájl nincs a tárban
  const hova2 = join(dirname(hova), 'hianyos');
  const hianyzo = await nev(() => kodKiirasa(cs.hivatkozas, cs.jegyzek, async (l) => (l === cs.jegyzek.fajlok[1][1] ? null : olvas(l)), hova2));
  // a hamis: egy fájl más bájtokkal
  const hova3 = join(dirname(hova), 'hamis');
  const hamis = await nev(() => kodKiirasa(cs.hivatkozas, cs.jegyzek,
    async (l) => (l === cs.jegyzek.fajlok[0][1] ? new TextEncoder().encode('mas') : olvas(l)), hova3));
  // a tiltott út, és a más kódot nevező mappa (egy fájl, amit a bejárás nem lát — a kiírt mappa neve más lenne)
  const tiltott = await nev(() => kodKiirasa(cs.hivatkozas, { fajlok: [['a/CON.js', cs.jegyzek.fajlok[0][1], 1]] }, olvas,
    join(dirname(hova), 'tiltott')));
  const binJegyzek = { fajta: cs.jegyzek.fajta, fajlok: [...cs.jegyzek.fajlok, ['x.bin', cs.jegyzek.fajlok[0][1], cs.jegyzek.fajlok[0][2]]]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1)) };
  const hova4 = join(dirname(hova), 'masnev');
  const masNev = await nev(() => kodKiirasa({ lenyomat: 'X'.repeat(43), bajt: 1 }, binJegyzek, olvas, hova4));
  const jo = {
    kiirva: k.fajl === 3 && ujra.hivatkozas.lenyomat === cs.hivatkozas.lenyomat && (await readFile(join(hova, 'koino.js'), 'utf8')) === 'console.log(1)\n',
    hianyzo: hianyzo === 'HIANYZO-FAJL' && !(await van(hova2)),
    hamis: hamis === 'ROSSZ-FAJL' && !(await van(hova3)),
    tiltott: tiltott === 'TILTOTT-UT' && !kiirhatoUt('a/b:c.js') && !kiirhatoUt('a/x.') && kiirhatoUt('felulet/js/a.b-c.js'),
    masNev: masNev === 'KIIRT-MAS' && !(await van(hova4))
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, hianyzo, hamis, tiltott, masNev }) + ')\n');
  return ok;
});

// Rontás: (a) Windowson a git-tár is cserélhető → bukik; (b) a telefonon a `.git` nem megy az új programmal → bukik; (c) más rendszeren
// „lehet” → bukik.
proba('⭐ a CSERE HELYE: a `-uj` és a `-regi` a program mellett; Windowson a git-tárat nem cseréljük, a telefonon a `.git` az új programmal megy; más rendszeren nincs csere (kimondva)', async () => {
  const m = join(tmpdir(), 'valahol', 'koino');
  const w = await telepitesHelye(m, { platform: 'win32', termux: false, gitVan: false });
  const wGit = await telepitesHelye(m, { platform: 'win32', termux: false, gitVan: true });
  const t = await telepitesHelye(m, { platform: 'android', termux: true, gitVan: true });
  const l = await telepitesHelye(m, { platform: 'linux', termux: false, gitVan: false });
  const jo = {
    windows: w.lehet && w.platform === 'windows' && w.uj === m + '-uj' && w.regi === m + '-regi' && !w.gitVele,
    windowsGit: !wGit.lehet && /git-tár/.test(wGit.ok ?? ''),
    termux: t.lehet && t.platform === 'termux' && t.gitVele,
    mas: !l.lehet && /nincs megépítve/.test(l.ok ?? '')
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, w, wGit, t, l }) + ')\n');
  return ok;
});

// Rontás: a felület fájlja a „többi” közé kerül → bukik; a mag fájlja nem a magba → bukik.
proba('⭐ az ELŐNÉZET rétegei: a mag fájljai (bármelyik mag-jegyzékből), a felület (`felulet/`), a többi — az új, az eltűnt és a más fájl; a változatlan csak megszámolva', () => {
  const L = (c) => c.repeat(43);
  const kartya = { fajlok: [['felulet/a.js', L('A'), 1], ['js/allapot/ketReteg.js', L('M'), 1], ['js/csere/uj.js', L('U'), 1], ['koino.js', L('K'), 1]] };
  const sajat = { fajlok: [['felulet/a.js', L('B'), 1], ['js/allapot/ketReteg.js', L('N'), 1], ['js/csere/regi.js', L('R'), 1], ['koino.js', L('K'), 1]] };
  const r = valtozasRetegei(kartya, sajat, ['js/allapot/ketReteg.js']);
  const ok = r.mag.length === 1 && r.mag[0].ut === 'js/allapot/ketReteg.js' && r.mag[0].mi === 'mas'
    && r.felulet.length === 1 && r.felulet[0].mi === 'mas'
    && r.tobbi.length === 2 && r.tobbi.some((x) => x.ut === 'js/csere/uj.js' && x.mi === 'uj') && r.tobbi.some((x) => x.ut === 'js/csere/regi.js' && x.mi === 'eltunt')
    && r.ugyanaz === 1;
  if (!ok) process.stderr.write('    (' + JSON.stringify(r) + ')\n');
  return ok;
});

// ===== ⭐⭐ AZ ÉLES ÚT — két program egy készüléken =====

/** A program (a követett és a még nem követett, de nem kizárt fájlok — a dokumentáció nélkül) egy mappába másolva. */
async function programMasolata(hova) {
  const { stdout } = await futtat('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: GYOKER, maxBuffer: 16 * 1024 * 1024 });
  for (const ut of stdout.split('\0').filter(Boolean)) {
    if (/^(docs|\.claude)\//.test(ut) || ['CLAUDE.md', 'LICENSE', '.gitignore'].includes(ut)) continue;
    const cel = join(hova, ...ut.split('/'));
    await mkdir(dirname(cel), { recursive: true });
    try { await writeFile(cel, await readFile(join(GYOKER, ut))); } catch { /* a lemezről hiányzik */ }
  }
}

/** Egy program parancsa (a program mappájából), egy adat-mappával: a kimenet (színek nélkül). */
async function parancs(program, adat, ervek, env = {}) {
  try {
    const { stdout, stderr } = await futtat(process.execPath, [join(program, 'koino.js'), ...ervek], {
      env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', ...env },
      timeout: 120000, maxBuffer: 16 * 1024 * 1024, windowsHide: true, cwd: dirname(program)
    });
    return (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
  } catch (h) {
    return (String(h.stdout ?? '') + String(h.stderr ?? '') + h.message).replace(/\x1b\[[0-9;]*m/g, '');
  }
}

// ===== ⭐⭐ D132 (④a — KV6 (A)): A FEJLESZTÉSI MÁSOLAT =====
//
// A program lemásolja magát a mellé (`<program>-fejlesztes`): ugyanazzal a kóddal (a kiírt mappa ugyanazt a kód-nevet adja), a próbák
// is benne, és a mondat az AI-nak. ④ (A): másodszor NEM írja felül (a másolatban az AI munkája van), csak az `uj` szóra.
// Rontás: a meglévőt is felülírja → az „AI munkája” eltűnik → bukik; a próbák kimaradnak (`meres/`) → bukik.
proba('⭐⭐ D132 (④a — KV6 (A)): a fejlesztési másolat — a program mellé, ugyanazzal a kóddal, a próbákkal; a meglévőt csak kifejezett kérésre írja felül',
  async () => {
    const otthon = await ujMappa('koino-fejl-');
    const program = join(otthon, 'koino');
    await programMasolata(program);
    const adat = join(otthon, 'koino-adat');
    const hova = join(otthon, 'koino-fejlesztes');
    const van = (x) => stat(x).then(() => true, () => false);
    const ki1 = await parancs(program, adat, ['telepit', 'masolat']);
    const kodFejl = (await kodCsomagKeszitese(hova)).hivatkozas.lenyomat;
    const kodProg = (await kodCsomagKeszitese(program)).hivatkozas.lenyomat;
    const probak = await van(join(hova, 'meres', 'mind.js'));
    // az AI munkája a másolatban — a második (uj nélküli) nem írja felül
    await writeFile(join(hova, 'felulet', 'AI-MUNKA.txt'), 'az AI munkája');
    const ki2 = await parancs(program, adat, ['telepit', 'masolat']);
    const megmaradt = await van(join(hova, 'felulet', 'AI-MUNKA.txt'));
    const ki3 = await parancs(program, adat, ['telepit', 'masolat', 'uj']);
    const eltunt = !(await van(join(hova, 'felulet', 'AI-MUNKA.txt')));
    const jo = {
      elso: /fejlesztési másolat elkészült/.test(ki1) && /Az AI-nak/.test(ki1) && ki1.includes(hova),
      ugyanaz: kodFejl === kodProg, probak,
      masodik: /már megvan/.test(ki2) && megmaradt,
      uj: /fejlesztési másolat elkészült/.test(ki3) && eltunt
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, ki1: ki1.slice(0, 300), ki2: ki2.slice(0, 200) }) + ')\n');
    return ok;
  });

/** Felel-e egy port (a felület). */
const felel = (port) => new Promise((kesz) => {
  const s = connect(port, '127.0.0.1');
  s.on('connect', () => { s.destroy(); kesz(true); });
  s.on('error', () => kesz(false));
});

/** A mappából futó node- és powershell-folyamatok leállítása (a próba takarítása — Windowson). */
function folyamatokLeallitasa(mappa) {
  if (!WINDOWS) return;
  try {
    execFileSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and "
      + "$_.CommandLine.IndexOf('" + mappa.replace(/'/g, "''") + "', [StringComparison]::OrdinalIgnoreCase) -ge 0 -and $_.ProcessId -ne $PID }"
      + " | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"], { stdio: 'ignore', timeout: 60000 });
  } catch { /* takarítás */ }
}

/** Vár, amíg a `telepites.json` egy végső állapotot mond (vagy lejár az idő). */
async function telepitesEredmenye(adat, ms) {
  const hatar = Date.now() + ms;
  while (Date.now() < hatar) {
    try {
      const e = JSON.parse(await readFile(join(adat, 'telepites.json'), 'utf8'));
      if (e.allapot && e.allapot !== 'folyamatban') return e;
    } catch { /* még nincs */ }
    await varj(500);
  }
  return null;
}

/**
 * Két program egy készüléken: A (ez a program) a `<otthon>/koino`-ban, B egy másolat más felülettel (és ha `bTorzs`, más
 * `koino.js`-szel) a `<masik>/koino`-ban; B alapít egy koinot és feltölt egy koino-verzió kártyát (a kódja B-é).
 */
async function ketProgram({ bValtozas = null } = {}) {
  const otthon = await ujMappa('koino-tel-otthon-');
  const masik = await ujMappa('koino-tel-masik-');
  const A = join(otthon, 'koino'), B = join(masik, 'koino'), adat = join(otthon, 'koino-adat');
  await programMasolata(A);
  await cp(A, B, { recursive: true });
  await writeFile(join(B, 'felulet', 'css', 'kartyarol.css'), '/* felulet/css/kartyarol.css — a próba B programja */\n');
  if (bValtozas) await bValtozas(B);
  const szul = await parancs(B, adat, ['koino', 'Telepítés-próba']);
  const kv = await parancs(B, adat, ['koinoverzio', 'A B program', 'pont=10']);
  const kartya = (kv.match(/kártyával \(([A-Za-z0-9_-]+)/) ?? [])[1] ?? null;
  return { otthon, A, B, adat, kartya, szul, kv };
}

// Rontás: (a) az előnézet a futó programot nem veti össze → „ugyanaz” → bukik; (b) a felület változása nem a felületnél → bukik; (c) a
// kiírás a kártya helyett a futó programot írja → a kiírt mappa neve más → bukik.
proba('⭐⭐ az ÉLES ÚT: B (más felülettel) feltölt egy kártyát; A a `telepit` paranccsal előnézi (más kód, ugyanaz a mag, a felület változott, minden fájl megvan) és kiírja a régi mellé — a kiírt mappa a kártya kódját nevezi meg, A maga változatlan', async () => {
  const k = await ketProgram();
  if (!k.kartya) { process.stderr.write('    (nincs kártya: ' + k.kv.replace(/\s+/g, ' ').slice(-400) + ')\n'); return false; }
  const elo = await parancs(k.A, k.adat, ['telepit', k.kartya]);
  const kiir = await parancs(k.A, k.adat, ['telepit', k.kartya, 'kiir']);
  const uj = join(k.otthon, 'koino-uj');
  const ujNev = await kodCsomagKeszitese(uj).then((c) => c.hivatkozas.lenyomat, () => null);
  const bNev = (await kodCsomagKeszitese(k.B)).hivatkozas.lenyomat;
  const aNev = (await kodCsomagKeszitese(k.A)).hivatkozas.lenyomat;
  const allapot = await parancs(k.A, k.adat, ['telepit']);
  const jo = {
    elonezet: /TELEPÍTÉS A KÁRTYÁRÓL — előnézet/.test(elo) && /a futó: /.test(elo) && /mind megvan/.test(elo)
      && /a mag ugyanaz/.test(elo) && /a felületen 1 fájl \(felulet\/css\/kartyarol\.css \+\)/.test(elo) && /kulcsaiddal/.test(elo),
    kiirva: /A kártya kódja kiírva/.test(kiir) && ujNev === bNev,
    aValtozatlan: aNev !== bNev && !(await stat(join(k.A, 'felulet', 'css', 'kartyarol.css')).then(() => true, () => false)),
    allapot: /A PROGRAM ezen a készüléken/.test(allapot) && /előző program nincs/.test(allapot)
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify(jo) + ')\n    (előnézet: ' + elo.replace(/\s+/g, ' ').slice(0, 900)
    + ')\n    (kiírás: ' + kiir.replace(/\s+/g, ' ').slice(-400) + ')\n');
  return ok;
});

/** A program felülete egy porton (a kulcsot a kiírt címből olvassuk — ahogy egy ember) és egy hívó. */
async function felulete(program, adat, port, env = {}) {
  // ⚠️ ha egy rontás miatt mégis cserét indítana, az se nyisson látható ablakot és böngészőt
  const folyamat = spawn(process.execPath, [join(program, 'koino.js'), 'felulet', String(port)], {
    env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '', KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9',
      KOINO_FELULET_PORT: String(port), KOINO_CSERE_REJTETT: 'igen', KOINO_BONGESZO: 'nem', KOINO_CSERE_VARAKOZAS: '5', ...env },
    stdio: ['ignore', 'pipe', 'pipe'], cwd: dirname(program), windowsHide: true
  });
  let kimenet = '';
  const kulcs = await new Promise((kesz, baj) => {
    const ido = setTimeout(() => baj(new Error('a felület nem indult el: ' + kimenet.slice(-300))), 20000);
    folyamat.stdout.on('data', (d) => {
      kimenet += d;
      const t = kimenet.match(/kulcs=([A-Za-z0-9_-]+)/);
      if (t) { clearTimeout(ido); kesz(t[1]); }
    });
  });
  const hiv = async (ut, b = {}) => {
    const v = await fetch('http://127.0.0.1:' + port + ut, { ...b, headers: { 'Content-Type': 'application/json', 'X-Koino-Kulcs': kulcs } });
    return { allapot: v.status, adat: await v.json().catch(() => null) };
  };
  return { folyamat, hiv };
}

// Rontás: (a) a GET nem az előnézetet adja → bukik; (b) a POST a hiányos kártyát is telepítené → bukik; (c) a visszaút előző program
// nélkül is indulna → bukik.
proba('⭐⭐ a LAP útjai (`/api/telepites`): az előnézet a kártyára (a rétegek, a fájlok, a visszaút állása), a program állapota kártya nélkül; a visszaút előző program nélkül megnevezve áll meg; a már futó program nem telepíthető', async () => {
  const k = await ketProgram();
  if (!k.kartya) return false;
  const f = await felulete(k.A, k.adat, 8067);
  try {
    const { allapot } = await f.hiv('/api/pakli').catch(() => ({ allapot: 0 }));
    // a kártya teljes azonosítója (a lap ezt adja) — a koino esemény-fájljából
    const { readdir } = await import('node:fs/promises');
    let teljes = null;
    for (const m of await readdir(k.adat)) {
      const sorok = await readFile(join(k.adat, m, 'esemenyek.jsonl'), 'utf8').catch(() => '');
      for (const s of sorok.split('\n').filter(Boolean)) {
        const e = JSON.parse(s);
        if (e.adat?.tipus === 'KoinoVerzio' && String(e.azonosito).startsWith(k.kartya.replace(/…$/, ''))) teljes = e.azonosito;
      }
    }
    const el = await f.hiv('/api/telepites?kartya=' + encodeURIComponent(teljes ?? k.kartya));
    const ures = await f.hiv('/api/telepites');
    const vissza = await f.hiv('/api/telepites/vissza', { method: 'POST', body: '{}' });
    // A saját programja egy kártyán (a kódja az, ami fut) — nem telepíthető
    const kv = await parancs(k.A, k.adat, ['koinoverzio', 'Az A program', 'pont=10']);
    const rovidA = (kv.match(/kártyával \(([A-Za-z0-9_-]+)/) ?? [])[1] ?? '';
    let sajatKartya = null;
    for (const m of await readdir(k.adat)) {
      const sorok = await readFile(join(k.adat, m, 'esemenyek.jsonl'), 'utf8').catch(() => '');
      for (const s of sorok.split('\n').filter(Boolean)) {
        const e = JSON.parse(s);
        if (e.adat?.tipus === 'KoinoVerzio' && rovidA && String(e.azonosito).startsWith(rovidA)) sajatKartya = e.azonosito;
      }
    }
    const sajat = await f.hiv('/api/telepites', { method: 'POST', body: JSON.stringify({ kartya: sajatKartya }) });
    const jo = {
      felulet: allapot !== 0,
      elonezet: el.allapot === 200 && el.adat?.ugyanaz === false && el.adat?.teljes === true && el.adat?.mag?.egyezik === true
        && el.adat?.retegek?.felulet?.some((x) => x.ut === 'felulet/css/kartyarol.css' && x.mi === 'uj') && el.adat?.regiVan === false
        && /kulcsaiddal/.test(el.adat?.figyelmeztetes ?? ''),
      allapot: ures.allapot === 200 && !!ures.adat?.sajat?.lenyomat && ures.adat?.regiVan === false && 'utolso' in (ures.adat ?? {}),
      vissza: vissza.allapot === 400 && /Nincs előző program/.test(vissza.adat?.hiba ?? ''),
      sajat: !!sajatKartya && sajat.allapot === 400 && /már ez a program fut/.test(sajat.adat?.hiba ?? '')
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, el: el.adat?.hiba ?? null, vissza: vissza.adat }) + ')\n');
    return ok;
  } finally {
    f.folyamat.kill();
    await varj(500);
    folyamatokLeallitasa(k.otthon);   // ha egy rontás miatt mégis csere indult
  }
});

// ⭐⭐ WINDOWSON A VALÓDI CSERE (`windows/csere.ps1`): A fut (a felülete egy próba-porton), a `telepit <kártya> igen` után A helyén B kódja
// fut, az előző a `-regi`-ben; a `telepit vissza` visszaállít. Rontás: (a) a szkript nem cserél → A helyén A → bukik; (b) a régit nem
// teszi a `-regi`-be → a visszaút nincs → bukik; (c) nem indít → a felület nem felel → (a TK5 visszafordít) → bukik.
proba('⭐⭐⭐ WINDOWSON A CSERE: a futó A helyén a kártya programja indul (a felület felel), az előző a `-regi`-ben; a `telepit vissza` visszaállít — mindkétszer az eredmény kimondva', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — a csere.ps1 próbája kihagyva)\n'); return true; }
  const k = await ketProgram();
  if (!k.kartya) return false;
  const PORT = 8061;
  const env = { KOINO_FELULET_PORT: String(PORT), KOINO_BONGESZO: 'nem', KOINO_CSERE_REJTETT: 'igen', KOINO_CSERE_VARAKOZAS: '30' };
  const futo = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(k.A, 'windows', 'indit.ps1')],
    { env: { ...process.env, KOINO_ADAT: k.adat, ...env }, stdio: 'ignore', windowsHide: true, cwd: k.otthon });
  try {
    for (let i = 0; i < 60 && !(await felel(PORT)); i++) await varj(500);
    const elotte = await felel(PORT);
    const igen = await parancs(k.A, k.adat, ['telepit', k.kartya, 'igen'], env);
    const e1 = await telepitesEredmenye(k.adat, 90000);
    const bNev = (await kodCsomagKeszitese(k.B)).hivatkozas.lenyomat;
    const helyenNev = await kodCsomagKeszitese(k.A).then((c) => c.hivatkozas.lenyomat, () => null);
    const regiVan = await stat(join(k.otthon, 'koino-regi', 'koino.js')).then(() => true, () => false);
    const utana = await felel(PORT);
    await writeFile(join(k.adat, 'telepites.json'), '{}');
    const vissza = await parancs(k.A, k.adat, ['telepit', 'vissza'], env);
    const e2 = await telepitesEredmenye(k.adat, 90000);
    const visszaNev = await kodCsomagKeszitese(k.A).then((c) => c.hivatkozas.lenyomat, () => null);
    const regiNev = await kodCsomagKeszitese(join(k.otthon, 'koino-regi')).then((c) => c.hivatkozas.lenyomat, () => null);
    const jo = {
      elotte,
      indult: /A csere elindult/.test(igen),
      kesz: e1?.allapot === 'kesz' && /kártyáról telepített program fut/.test(e1?.mondat ?? ''),
      helyen: helyenNev === bNev && regiVan && utana,
      vissza: /A visszaút elindult/.test(vissza) && e2?.allapot === 'kesz' && visszaNev !== bNev && regiNev === bNev && (await felel(PORT))
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, e1, e2 }) + ')\n    (igen: ' + igen.replace(/\s+/g, ' ').slice(-300) + ')\n');
    return ok;
  } finally {
    futo.kill();
    folyamatokLeallitasa(k.otthon);
    await varj(1000);
  }
});

// ⭐⭐ TK5 WINDOWSON: a kártya programja nem indul (a felülete azonnal kilép) — a szkript a régit teszi vissza, a nem induló a `-hibas`-ba,
// és kimondja (`visszafordult`). Rontás: a vizsga elmarad (mindig „kész”) → bukik; a visszatevés elmarad → A helyén a nem induló → bukik.
proba('⭐⭐⭐ TK5 WINDOWSON: ha a kártya programja nem indul, a régi kerül vissza (a nem induló a `-hibas`-ba), és fut — kimondva', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const k = await ketProgram({
    bValtozas: async (B) => {
      const f = join(B, 'koino.js');
      const s = await readFile(f, 'utf8');
      // ⚠️ a próba hibás programja: a felülete azonnal kilép (a többi parancsa — a kártya feltöltése — megy)
      await writeFile(f, s.replace("// koino.js", "// koino.js\nif (process.argv[2] === 'felulet') process.exit(3);"));
    }
  });
  if (!k.kartya) { process.stderr.write('    (nincs kártya: ' + k.kv.replace(/\s+/g, ' ').slice(-300) + ')\n'); return false; }
  const PORT = 8063;
  const env = { KOINO_FELULET_PORT: String(PORT), KOINO_BONGESZO: 'nem', KOINO_CSERE_REJTETT: 'igen', KOINO_CSERE_VARAKOZAS: '8' };
  try {
    const aNev = (await kodCsomagKeszitese(k.A)).hivatkozas.lenyomat;
    await parancs(k.A, k.adat, ['telepit', k.kartya, 'igen'], env);
    const e = await telepitesEredmenye(k.adat, 90000);
    const helyenNev = await kodCsomagKeszitese(k.A).then((c) => c.hivatkozas.lenyomat, () => null);
    const hibas = await stat(join(k.otthon, 'koino-hibas', 'koino.js')).then(() => true, () => false);
    const allapot = await parancs(k.A, k.adat, ['telepit'], env);
    const jo = {
      visszafordult: e?.allapot === 'visszafordult' && /nem felelt — a régi fut újra/.test(e?.mondat ?? ''),
      helyen: helyenNev === aNev && hibas && (await felel(PORT)),
      parancs: /az utolsó telepítés: ⚠ Az új program 8 mp alatt nem felelt/.test(allapot)
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, e }) + ')\n    (állapot: ' + allapot.replace(/\s+/g, ' ').slice(0, 400) + ')\n');
    return ok;
  } finally {
    folyamatokLeallitasa(k.otthon);
    await varj(1000);
  }
});

// ===== ⭐⭐ D132 (④c — KV6 (A)): A KIPRÓBÁLÁS =====
//
// (1) WINDOWSON a valódi programmal (a `windows/indit.ps1`-gyel, rejtve): A fut; `telepit masolat`, a másolatban egy felületi változás,
// `telepit kiprobal igen` → A helyén a változat fut (a jelölővel), az eredeti a `-regi`-ben; egy második próba → az eredeti marad a
// `-regi`-ben, az első a `-probalt`-ban; `telepit vissza` → az eredeti a helyén, a második a `-probalt`-ban. Rontás: a jelölő nem íródik
// → a második próba után a `-regi`-ben az első próba → bukik.
proba('⭐⭐⭐ D132 (④c — KV6 (A)) WINDOWSON A KIPRÓBÁLÁS: a változat a futó helyén indul, az eredeti a `-regi`-ben — egy második próba után is; a visszaút az eredetire', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-kipr-');
  const A = join(otthon, 'koino');
  const adat = join(otthon, 'koino-adat');
  const fejl = join(otthon, 'koino-fejlesztes');
  await programMasolata(A);
  await parancs(A, adat, ['koino', 'Kipróbálás-próba']);
  const PORT = 8069;
  const env = { KOINO_FELULET_PORT: String(PORT), KOINO_BONGESZO: 'nem', KOINO_CSERE_REJTETT: 'igen', KOINO_CSERE_VARAKOZAS: '30',
    KOINO_ORJARAT_INDITAS: 'ki' };
  const futo = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(A, 'windows', 'indit.ps1')],
    { env: { ...process.env, KOINO_ADAT: adat, ...env }, stdio: 'ignore', windowsHide: true, cwd: otthon });
  const nev = async (x) => kodCsomagKeszitese(x).then((c) => c.hivatkozas.lenyomat, () => null);
  const van = (x) => stat(x).then(() => true, () => false);
  try {
    for (let i = 0; i < 60 && !(await felel(PORT)); i++) await varj(500);
    const eredeti = await nev(A);
    await parancs(A, adat, ['telepit', 'masolat'], env);
    await writeFile(join(fejl, 'felulet', 'css', 'proba1.css'), '/* felulet/css/proba1.css — az első próba */\n');
    const elonezet = await parancs(A, adat, ['telepit', 'kiprobal'], env);
    const k1 = await parancs(A, adat, ['telepit', 'kiprobal', 'igen'], env);
    const e1 = await telepitesEredmenye(adat, 90000);
    const proba1 = await nev(A);
    const s1 = { jel: await van(join(A, '.koino-proba')), regi: (await nev(join(otthon, 'koino-regi'))) === eredeti, felel: await felel(PORT) };
    // a második próba
    await writeFile(join(fejl, 'felulet', 'css', 'proba2.css'), '/* felulet/css/proba2.css — a második próba */\n');
    await writeFile(join(adat, 'telepites.json'), '{}');
    const k2 = await parancs(A, adat, ['telepit', 'kiprobal', 'igen'], env);
    const e2 = await telepitesEredmenye(adat, 90000);
    const proba2 = await nev(A);
    const s2 = { regi: (await nev(join(otthon, 'koino-regi'))) === eredeti, probalt: (await nev(join(otthon, 'koino-probalt'))) === proba1 };
    // vissza az eredetire
    await writeFile(join(adat, 'telepites.json'), '{}');
    const v = await parancs(A, adat, ['telepit', 'vissza'], env);
    const e3 = await telepitesEredmenye(adat, 90000);
    const s3 = { helyen: (await nev(A)) === eredeti, probalt: (await nev(join(otthon, 'koino-probalt'))) === proba2,
      jel: !(await van(join(A, '.koino-proba'))), felel: await felel(PORT) };
    const jo = {
      elonezet: /a felület 1/.test(elonezet) && /a mag: ugyanaz/.test(elonezet),
      elso: /A csere elindult/.test(k1) && e1?.allapot === 'kesz' && /kipróbált program fut — az eredeti megmaradt/.test(e1?.mondat ?? '')
        && proba1 !== eredeti && s1.jel && s1.regi && s1.felel,
      masodik: /A csere elindult/.test(k2) && e2?.allapot === 'kesz' && proba2 !== proba1 && s2.regi && s2.probalt,
      vissza: e3?.allapot === 'kesz' && /eredeti programra/.test(e3?.mondat ?? '') && s3.helyen && s3.probalt && s3.jel && s3.felel
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, s1, s2, s3, e1, e2, e3 }) + ')\n    (k1: ' + k1.replace(/\s+/g, ' ').slice(-300)
      + ')\n    (előnézet: ' + elonezet.replace(/\s+/g, ' ').slice(0, 300) + ')\n');
    return ok;
  } finally {
    futo.kill();
    folyamatokLeallitasa(otthon);
    await varj(1000);
  }
});

// ===== ⭐⭐ D139: A PROGRAM FRISSÍTÉSE A GITHUBRÓL — a forrás bontása, a csere Windowson, és a lap =====
//
// Csaba (2026-12-14): „kéne a frissítésre is egy menüpont.” — FR1 (A) a forrás a GitHub, FR2 (A) csak ha megnyitod, FR3 (A) a más mag
// kimondva, a megerősítéssel. A próbák a GitHub helyett egy helyi kiszolgálót kérdeznek (`KOINO_FRISSITES_FORRAS`), a csomagot a próba
// rakja össze (mint a GitHubé: egy első mappa, előtte egy pax-fejléc a commit-tal).

/**
 * ⭐ D139: egy tar a próbáknak — bejegyzések: { ut, tartalom?, tipus? ('0' fájl, '5' mappa, '2' link, 'g' és 'x' pax), pax? }.
 * A hosszú utat (99 jel fölött) egy pax „path” fejléc viszi (mint a GitHubé).
 */
function tarKeszitese(bejegyzesek) {
  const blokkok = [];
  const fejlec = (nev, meret, tipus) => {
    const f = Buffer.alloc(512);
    f.write(nev.slice(0, 99), 0, 'utf8');
    f.write('0000644\0', 100);
    f.write('0000000\0', 108);
    f.write('0000000\0', 116);
    f.write(meret.toString(8).padStart(11, '0') + '\0', 124);
    f.write('00000000000\0', 136);
    f.write('        ', 148);
    f.write(tipus, 156);
    f.write('ustar\0', 257);
    f.write('00', 263);
    let s = 0;
    for (const b of f) s += b;
    f.write(s.toString(8).padStart(6, '0') + '\0 ', 148);
    return f;
  };
  const paxAdat = (o) => Buffer.from(Object.entries(o).map(([k, v]) => {
    const alap = Buffer.byteLength(' ' + k + '=' + v + '\n');
    let n = alap + 1;
    while (alap + String(n).length !== n) n = alap + String(n).length;
    return n + ' ' + k + '=' + v + '\n';
  }).join(''));
  const tegyel = (ut, adat, tipus) => {
    const ures = tipus === '5' || tipus === '2';
    blokkok.push(fejlec(ut, ures ? 0 : adat.length, tipus));
    if (!ures && adat.length) blokkok.push(adat, Buffer.alloc((512 - (adat.length % 512)) % 512));
  };
  for (const e of bejegyzesek) {
    const tipus = e.tipus ?? '0';
    if (tipus === 'g' || tipus === 'x') { tegyel('pax_global_header', paxAdat(e.pax), tipus); continue; }
    if (e.ut.length > 99) tegyel('PaxHeader', paxAdat({ path: e.ut }), 'x');
    tegyel(e.ut, Buffer.from(e.tartalom ?? ''), tipus);
  }
  blokkok.push(Buffer.alloc(1024));
  return Buffer.concat(blokkok);
}

/** ⭐ D139: egy mappa tar-ja a GitHub alakjában — a pax-fejléc a commit-tal, minden egy `<elotag>/` mappában. */
async function mappaTarja(mappa, elotag, commit) {
  const { readdir } = await import('node:fs/promises');
  const bejegyzesek = [{ tipus: 'g', pax: { comment: commit } }, { ut: elotag + '/', tipus: '5' }];
  const jar = async (m, rel) => {
    for (const e of await readdir(m, { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) { bejegyzesek.push({ ut: elotag + '/' + r + '/', tipus: '5' }); await jar(join(m, e.name), r); }
      else if (e.isFile()) bejegyzesek.push({ ut: elotag + '/' + r, tartalom: await readFile(join(m, e.name)) });
    }
  };
  await jar(mappa, '');
  return tarKeszitese(bejegyzesek);
}

/** ⭐ D139: egy helyi „GitHub” — a `/main.tar.gz` a `csomag()` mostani bájtjai (null: 404). */
async function helyiForras(csomag) {
  const { createServer } = await import('node:http');
  const srv = createServer((q, r) => {
    const b = q.url === '/main.tar.gz' ? csomag() : null;
    if (!b) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': 'application/gzip', 'content-length': b.length });
    r.end(b);
  });
  await new Promise((kesz) => srv.listen(0, '127.0.0.1', kesz));
  return { url: 'http://127.0.0.1:' + srv.address().port + '/main.tar.gz', zar: () => srv.close() };
}

// (1) A FORRÁS BONTÁSA: a commit a pax-fejlécből, az első mappa nélkül, a hosszú út (pax), a mappa; a link kimarad (nem íródik ki); a
// tiltott út (`..`), a más első mappa és a sérült fejléc hibát ad, és SEMMIT nem ír; a helyi kiszolgálóról letöltve ugyanez; a 404
// kimondva. Rontás: a `..` átmegy → bukik; a link kiíródik → bukik.
proba('⭐⭐ D139: a FRISSÍTÉS FORRÁSA — a GitHub alakú csomag bontása (a commit, az első mappa, a hosszú út; a link kimarad), a tiltott út, a más mappa és a sérült fejléc hibát ad és semmit nem ír; a letöltés egy helyi kiszolgálóról, a 404 kimondva', async () => {
  const { gzipSync } = await import('node:zlib');
  const { csomagKibontasa, frissitesLetoltese, tarBontasa } = await import('../js/telepites/frissitesForrasa.js');
  const hosszu = 'koino-main/' + 'a'.repeat(60) + '/' + 'b'.repeat(60) + '.js';
  const jo1 = tarKeszitese([{ tipus: 'g', pax: { comment: '0123456789abcdef0123456789abcdef01234567' } }, { ut: 'koino-main/', tipus: '5' },
    { ut: 'koino-main/koino.js', tartalom: '// koino.js\n' }, { ut: 'koino-main/felulet/', tipus: '5' },
    { ut: 'koino-main/felulet/index.html', tartalom: '<p>x</p>\n' }, { ut: hosszu, tartalom: '// hosszú\n' },
    { ut: 'koino-main/link', tipus: '2' }]);
  const m1 = await ujMappa('koino-forras-');
  const k1 = await csomagKibontasa(gzipSync(jo1), m1);
  const van = (x) => stat(x).then(() => true, () => false);
  const s1 = { koino: (await readFile(join(m1, 'koino.js'), 'utf8')) === '// koino.js\n',
    hosszu: await van(join(m1, ...hosszu.split('/').slice(1))), link: !(await van(join(m1, 'link'))) };
  // a tiltottak: semmit nem írnak
  const hiba = async (tar) => { const m = await ujMappa('koino-forras-'); let h = null;
    try { await csomagKibontasa(gzipSync(tar), m); } catch (e) { h = e.message; }
    const { readdir } = await import('node:fs/promises');
    return { h, ures: (await readdir(m)).length === 0 }; };
  const kitores = await hiba(tarKeszitese([{ ut: 'koino-main/', tipus: '5' }, { ut: 'koino-main/../kint.js', tartalom: 'x' }]));
  const masMappa = await hiba(tarKeszitese([{ ut: 'koino-main/a.js', tartalom: 'a' }, { ut: 'mas/b.js', tartalom: 'b' }]));
  const serult = tarKeszitese([{ ut: 'koino-main/a.js', tartalom: 'a' }]);
  serult[10] ^= 0x01;
  const serultH = await hiba(serult);
  let bontasHiba = null;
  try { tarBontasa(tarKeszitese([{ ut: 'koino-main/', tipus: '5' }, { ut: 'koino-main/C:x', tartalom: 'x' }])); } catch (e) { bontasHiba = e.message; }
  // a letöltés: egy helyi kiszolgálóról — és a 404
  let kinal = gzipSync(jo1);
  const f = await helyiForras(() => kinal);
  let l = null;
  let nincs = null;
  try {
    l = await frissitesLetoltese({ url: f.url });
    kinal = null;
    try { await frissitesLetoltese({ url: f.url }); } catch (e) { nincs = e.message; }
  } finally {
    f.zar();
  }
  const letoltott = l ? (await readFile(join(l.mappa, 'felulet', 'index.html'), 'utf8')) === '<p>x</p>\n' : false;
  if (l) await rm(l.mappa, { recursive: true, force: true });
  const jo = {
    bontas: k1.commit === '0123456789abcdef0123456789abcdef01234567' && k1.fajl === 3 && k1.kimaradt === 1 && s1.koino && s1.hosszu && s1.link,
    kitores: /tiltott út/.test(kitores.h ?? '') && kitores.ures,
    masMappa: /nem minden egy mappában/.test(masMappa.h ?? '') && masMappa.ures,
    serult: /ellenőrző összege/.test(serultH.h ?? '') && serultH.ures,
    meghajto: /tiltott út/.test(bontasHiba ?? ''),
    letoltes: !!l && l.commit === '0123456789abcdef0123456789abcdef01234567' && letoltott,
    nincs: /HTTP 404/.test(nincs ?? '')
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, k1, s1, kitores, masMappa, serultH, bontasHiba, nincs }) + ')\n');
  return ok;
});

// (2) WINDOWSON A FRISSÍTÉS (a valódi indítóval, mint a kipróbálás): a „GitHub” (egy helyi kiszolgáló) egy felületében más programot ad →
// a `telepit frissites` előnézete (a commit, a felület 1 fájl, a mag ugyanaz); az „igen” után az új fut a helyén, az előző a `-regi`-ben,
// a felület felel; újra megnézve „a legfrissebb fut”; egy más magú csomagot a „mag” nélkül NEM telepít (a program a helyén marad), és
// megnevezi a koinot; a visszaút az előzőre. Rontás: a mag-ellenőrzés kimarad → a más magú települ → bukik.
proba('⭐⭐⭐ D139 WINDOWSON A FRISSÍTÉS A GITHUBRÓL (egy helyi kiszolgálóról): az előnézet, az „igen” után az új fut, az előző a `-regi`-ben; utána „a legfrissebb fut”; a más magú a „mag” nélkül nem települ; a visszaút', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const { gzipSync } = await import('node:zlib');
  const otthon = await ujMappa('koino-friss-');
  const A = join(otthon, 'koino');
  const adat = join(otthon, 'koino-adat');
  await programMasolata(A);
  await parancs(A, adat, ['koino', 'Frissítés-próba']);
  const UJ = join(otthon, 'github-uj');
  await programMasolata(UJ);
  await writeFile(join(UJ, 'felulet', 'css', 'frissitesproba.css'), '/* felulet/css/frissitesproba.css — a D139 próbája */\n');
  const MAS = join(otthon, 'github-mas');
  await programMasolata(MAS);
  const magFajl = join(MAS, 'js', 'esemeny', 'esemeny.js');
  await writeFile(magFajl, (await readFile(magFajl, 'utf8')) + '\n// D139 próba: más mag\n');
  const csomagok = { uj: gzipSync(await mappaTarja(UJ, 'koino-main', 'abcdef1234567890abcdef1234567890abcdef12')),
    mas: gzipSync(await mappaTarja(MAS, 'koino-main', 'fedcba0987654321fedcba0987654321fedcba09')) };
  let kinal = 'uj';
  const forras = await helyiForras(() => csomagok[kinal]);
  const PORT = 8139;
  const env = { KOINO_FELULET_PORT: String(PORT), KOINO_BONGESZO: 'nem', KOINO_CSERE_REJTETT: 'igen', KOINO_CSERE_VARAKOZAS: '30',
    KOINO_ORJARAT_INDITAS: 'ki', KOINO_FRISSITES_FORRAS: forras.url,
    // ⚠️ az indító az őrjáratot is elindítja — a saját portján (az alapértelmezettet egy futó koino foglalhatja: akkor az őrjárat leáll,
    // és az indító vele a felületet is — mérve, 2026-12-14)
    KOINO_ORJARAT_PORT: '8140' };
  const futo = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(A, 'windows', 'indit.ps1')],
    { env: { ...process.env, KOINO_ADAT: adat, ...env }, stdio: 'ignore', windowsHide: true, cwd: otthon });
  const nev = async (x) => kodCsomagKeszitese(x).then((c) => c.hivatkozas.lenyomat, () => null);
  try {
    for (let i = 0; i < 60 && !(await felel(PORT)); i++) await varj(500);
    const eredeti = await nev(A);
    const ujNev = await nev(UJ);
    const el1 = await parancs(A, adat, ['telepit', 'frissites'], env);
    const k1 = await parancs(A, adat, ['telepit', 'frissites', 'igen'], env);
    const e1 = await telepitesEredmenye(adat, 90000);
    const s1 = { helyen: (await nev(A)) === ujNev, regi: (await nev(join(otthon, 'koino-regi'))) === eredeti, felel: await felel(PORT) };
    const el2 = await parancs(A, adat, ['telepit', 'frissites'], env);
    // a más magú csomag — a „mag” nélkül nem
    kinal = 'mas';
    await writeFile(join(adat, 'telepites.json'), '{}');
    const k3 = await parancs(A, adat, ['telepit', 'frissites', 'igen'], env);
    await varj(1500);
    const s3 = { helyen: (await nev(A)) === ujNev, felel: await felel(PORT) };
    // vissza az előzőre
    const v = await parancs(A, adat, ['telepit', 'vissza'], env);
    const e4 = await telepitesEredmenye(adat, 90000);
    const s4 = { helyen: (await nev(A)) === eredeti, felel: await felel(PORT) };
    const jo = {
      elonezet: /abcdef1/.test(el1) && /a felület 1/.test(el1) && /a mag: ugyanaz/.test(el1) && /telepit frissites igen/.test(el1),
      csere: /A csere elindult/.test(k1) && e1?.allapot === 'kesz' && /A frissített program fut/.test(e1?.mondat ?? '') && s1.helyen && s1.regi
        && s1.felel,
      legfrissebb: /A legfrissebb program fut/.test(el2),
      masMag: /MAGJÁT/.test(k3) && /Frissítés-próba/.test(k3) && /más számítással/.test(k3) && !/A csere elindult/.test(k3) && s3.helyen && s3.felel,
      vissza: e4?.allapot === 'kesz' && s4.helyen && s4.felel
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, s1, s3, s4, e1, e4 }) + ')\n    (előnézet: ' + el1.replace(/\s+/g, ' ').slice(-400)
      + ')\n    (k1: ' + k1.replace(/\s+/g, ' ').slice(-300) + ')\n    (k3: ' + k3.replace(/\s+/g, ' ').slice(-400) + ')\n    (v: '
      + v.replace(/\s+/g, ' ').slice(-200) + ')\n');
    return ok;
  } finally {
    forras.zar();
    futo.kill();
    folyamatokLeallitasa(otthon);
    await varj(1000);
  }
});

// (3) A LAP (fej nélküli Chrome, egy git nélküli programmal): a tér ☰-jában a „🔄 A program frissítése…” (ⓘ-vel); az ablak a megnyitáskor
// kérdez — egy más magú csomagnál a mag dobozában a koino neve, a jelölő, a „🔄 Frissítem” letiltva (az ⓘ utána), a jelölőre nyomható;
// a lap útja (`/api/frissites`) a más lenyomatra és a „mag” nélkül nemet mond (nem cserél); a „↻ Újra megnézem” egy ugyanolyan csomagra
// „a legfrissebb fut”; egy 404-re a hiba kimondva; minden választás mellett ⓘ. Rontás: a jelölő nélkül is nyomható → bukik; a menüpont
// hiányzik → bukik.
proba('⭐⭐ D139 a valódi lapon: a tér ☰ „🔄 A program frissítése…” — a megnyitáskor kérdez; a más mag pirosan, a koino nevével, a jelölővel (nélküle a gomb letiltva, a lap útja nemet mond); ↻ „a legfrissebb fut”; a hiba kimondva; minden választás mellett ⓘ',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const { gzipSync } = await import('node:zlib');
    const otthon = await ujMappa('koino-friss-lap-');
    const A = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    await programMasolata(A);
    await parancs(A, adat, ['koino', 'Lapfrissítés-próba']);
    const MAS = join(otthon, 'github-mas');
    await programMasolata(MAS);
    const magFajl = join(MAS, 'js', 'esemeny', 'esemeny.js');
    await writeFile(magFajl, (await readFile(magFajl, 'utf8')) + '\n// D139 próba: más mag\n');
    const csomagok = { mas: gzipSync(await mappaTarja(MAS, 'koino-main', 'fedcba0987654321fedcba0987654321fedcba09')),
      ugyanaz: gzipSync(await mappaTarja(A, 'koino-main', '1111111222222233333334444444555555566666')), nincs: null };
    let kinal = 'mas';
    const forras = await helyiForras(() => csomagok[kinal]);
    const PORT = 8141;
    const f = spawn(process.execPath, [join(A, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_FRISSITES_FORRAS: forras.url },
    stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      const eredeti = (await kodCsomagKeszitese(A)).hivatkozas.lenyomat;
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const fedetlenGyujto = new Set();
      const hianyzik = [];
      const P = 'kezikonyv/ter/menu/frissites';
      const jelBenne = (hely, nev) => varVmire('!!((e, s) => e && (e.querySelector(s) || (e.nextElementSibling?.matches(s) ? e.nextElementSibling : null)))(document.querySelector(' + JSON.stringify(hely) + '), '
        + JSON.stringify('.koino-magyarazat__jel[data-nev="' + nev + '"]') + ')', 20);
      const jelUtana = (hely, nev) => varVmire('document.querySelector(' + JSON.stringify(hely) + ')?.nextElementSibling?.dataset?.nev === '
        + JSON.stringify(nev), 20);
      // (1) a tér ☰-ja: a menüpont és az ⓘ-je
      await lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600);"
        + " [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === 'A tér — a koinoim')?.click(); return 'ok'; })()");
      await varVmire("!document.getElementById('ter').hidden && !!document.querySelector('#ter-menu-kontener .hamburger-gomb')", 40);
      await lap.ertekel("document.querySelector('#ter-menu-kontener .hamburger-gomb')?.click(), 'ok'");
      await varVmire("[...document.querySelectorAll('#ter-menu-kontener .hamburger-menu-pont__felirat')].some((x) => x.textContent.trim() === 'A program frissítése…')", 40);
      const menuJel = await varVmire("[...document.querySelectorAll('#ter-menu-kontener .hamburger-menu-pont')].some((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === 'A program frissítése…'"
        + " && !!x.querySelector('.koino-magyarazat__jel[data-nev=\"" + P + "\"]'))", 20);
      // (2) a megnyitás — a más magú csomag
      await lap.ertekel("[...document.querySelectorAll('#ter-menu-kontener .hamburger-menu-pont')].find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === 'A program frissítése…')?.click(), 'ok'");
      const elonezet = await varVmire("!!document.querySelector('.koino-frissites .koino-frissites__mag')", 160);
      const s2 = await lap.ertekel("(() => { const t = document.querySelector('.koino-frissites'); const g = t?.querySelector('button[data-muvelet=\"frissitem\"]');"
        + " return { szoveg: t?.textContent ?? '', letiltva: !!g?.disabled }; })()");
      if (!(await jelBenne('.modal-panel.latható .modal-cim', P))) hianyzik.push('cím');
      if (!(await jelBenne('.koino-frissites label.koino-frissites__jelolo', P + '/mag'))) hianyzik.push('mag');
      if (!(await jelUtana('.koino-frissites button[data-muvelet="frissitem"]', P + '/frissitem'))) hianyzik.push('frissitem');
      if (!(await jelBenne('.koino-frissites button[data-muvelet="ujra"]', P + '/ujra'))) hianyzik.push('ujra');
      await lefedesFeljegyzese(lap, fedetlenGyujto);
      // a jelölő: a gomb nyomható lesz
      await lap.ertekel("(() => { const i = document.querySelector('.koino-frissites input[data-mezo=\"mag\"]'); i.click(); return 'ok'; })()");
      const nyomhato = await varVmire("document.querySelector('.koino-frissites button[data-muvelet=\"frissitem\"]')?.disabled === false", 20);
      // a lap útja: más lenyomatra és „mag” nélkül nemet mond (nem cserél)
      const ut = await lap.ertekel("(async () => { const k = new URLSearchParams(location.search).get('kulcs');"
        + " const h = { 'Content-Type': 'application/json', 'X-Koino-Kulcs': k };"
        + " const el = await (await fetch('/api/frissites', { headers: h })).json();"
        + " const a = await fetch('/api/frissites', { method: 'POST', headers: h, body: JSON.stringify({ kod: 'rossz', mag: true }) });"
        + " const b = await fetch('/api/frissites', { method: 'POST', headers: h, body: JSON.stringify({ kod: el.kod?.lenyomat, mag: false }) });"
        + " return { a: a.status, ah: (await a.json()).hiba ?? '', b: b.status, bh: (await b.json()).hiba ?? '' }; })()");
      const helyen = (await kodCsomagKeszitese(A)).hivatkozas.lenyomat === eredeti;
      // (3) ↻ — egy ugyanolyan csomag: a legfrissebb fut
      kinal = 'ugyanaz';
      await lap.ertekel("document.querySelector('.koino-frissites button[data-muvelet=\"ujra\"]')?.click(), 'ok'");
      const legfrissebb = await varVmire("!!document.querySelector('.koino-frissites .koino-frissites__legfrissebb')", 160);
      await lefedesFeljegyzese(lap, fedetlenGyujto);
      // (4) a hiba: 404
      kinal = 'nincs';
      await lap.ertekel("document.querySelector('.koino-frissites button[data-muvelet=\"ujra\"]')?.click(), 'ok'");
      const hibaLatszik = await varVmire("/HTTP 404/.test(document.querySelector('.koino-frissites .koino-frissites__hiba')?.textContent ?? '')", 160);
      await lefedesFeljegyzese(lap, fedetlenGyujto);
      const fedetlen = lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK);
      const jo = {
        menu: menuJel, elonezet: elonezet && /MAGJÁT is változtatja/.test(s2.szoveg) && /Lapfrissítés-próba/.test(s2.szoveg) && /fedcba0/.test(s2.szoveg)
          && s2.letiltva,
        nyomhato, ut: ut?.a === 400 && /közben másik program/.test(ut.ah) && ut?.b === 400 && /MAGJÁT/.test(ut.bh) && helyen,
        legfrissebb, hibaLatszik, mindHelyen: hianyzik.length === 0, lefedes: fedetlen.length === 0
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D139 lap: ' + JSON.stringify({ jo, hianyzik, fedetlen, ut, s2: { ...s2, szoveg: s2.szoveg.slice(0, 500) } }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      forras.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// (2) A GYORS PRÓBÁK: a hibátlan másolaton zöldek (`telepit proba`); egy elrontott mag-fájllal (a létrehozó nem tag) a mag más → a
// kipróbálás a gyors próbákat MAGÁTÓL futtatja, azok buknak, és „mindenkepp” nélkül NEM cserél (a program helyén marad az eredeti).
// Rontás: a bukott próba nem állít meg → a csere elindul → bukik.
proba('⭐⭐ D132 (④c — KV6 (A)): a GYORS PRÓBÁK a másolatban — a hibátlan zöld; ha a mag más és a próbák buknak, a kipróbálás „mindenkepp” nélkül nem cserél',
  async () => {
    const otthon = await ujMappa('koino-gyors-');
    const A = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    const fejl = join(otthon, 'koino-fejlesztes');
    await programMasolata(A);
    await parancs(A, adat, ['telepit', 'masolat']);
    const p1 = await parancs(A, adat, ['telepit', 'proba']);
    // a mag elrontása a másolatban: a koino létrehozója nem tag
    const tagsag = join(fejl, 'js', 'allapot', 'tagsag.js');
    const eredetiSzoveg = await readFile(tagsag, 'utf8');
    const rontott = eredetiSzoveg.replace("{ igen: true, ok: 'a koino létrehozója'", "{ igen: false, ok: 'a koino létrehozója'");
    await writeFile(tagsag, rontott);
    const elotte = (await kodCsomagKeszitese(A)).hivatkozas.lenyomat;
    // ⚠️ ha egy rontás mellett mégis cserélne: rejtve, rövid várakozással (ne nyisson ablakot)
    const k = await parancs(A, adat, ['telepit', 'kiprobal', 'igen'], { KOINO_CSERE_REJTETT: 'igen', KOINO_CSERE_VARAKOZAS: '5' });
    const utana = (await kodCsomagKeszitese(A)).hivatkozas.lenyomat;
    const allapot = JSON.parse(await readFile(join(adat, 'proba-valogatas.json'), 'utf8').catch(() => '{}'));
    const jo = {
      zold: /✓ (\d+)\/\1 próba zöld/.test(p1),
      rontott: rontott !== eredetiSzoveg,
      bukott: allapot.allapot === 'bukott' && allapot.sikeres < allapot.osszes && (allapot.bukottak ?? []).length > 0,
      nemCserelt: /gyors próbák ennél a változatnál buktak/i.test(k) && !/A csere elindult/.test(k) && elotte === utana
        && !(await stat(join(otthon, 'koino-uj')).then(() => true, () => false))
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, p1: p1.slice(-200), k: k.slice(-400), allapot }) + ')\n');
    return ok;
  });

// ===== ⭐⭐ D132 (④d — KV7 (A)): A PROGRAMFRISSÍTÉS-KÁRTYA — gyermek nélkül, ha a mag ugyanaz =====
//
// A létrehozza a koinot (a saját programjával); B (A másolata, más felülettel — a mag ugyanaz) programfrissítést tölt fel: a kártya a
// MOSTANI koinoban, gyermek nélkül; A előnézi és kiírja a kódját (a kártya kódja a képen — a koino-verzió alakjában, a mag nélkül). A
// MÁS magú (új számítás — csak koino-verzió) nem tölthet fel. (Az „ugyanaz a program” csak gyermek koinoban mérhető: egy független
// koino születése a programot nem nevezi meg, csak a magot.) Rontás: a kép a kártyára nem teszi rá a kódot → A nem találja → bukik; a
// mag-ellenőrzés kiesik → a más magú is feltölt → bukik.
proba('⭐⭐ D132 (④d — KV7 (A)): a PROGRAMFRISSÍTÉS — a csak felületében más program kártyán, gyermek nélkül; a más magú nem tölthet fel; A a kártyáról kiírja',
  async () => {
    const otthon = await ujMappa('koino-friss-');
    const A = join(otthon, 'koino');
    const B = join(otthon, 'koino-b');
    const C = join(otthon, 'koino-c');
    const adat = join(otthon, 'koino-adat');
    await programMasolata(A);
    await cp(A, B, { recursive: true });
    await cp(A, C, { recursive: true });
    await writeFile(join(B, 'felulet', 'css', 'frissites.css'), '/* felulet/css/frissites.css — a B program felülete */\n');
    // C: a mag egy fájlja más (egy megjegyzés — a mag a bájtokat köti)
    const magFajl = join(C, 'js', 'allapot', 'koinoLanc.js');
    await writeFile(magFajl, (await readFile(magFajl, 'utf8')) + '\n// a C program magja más\n');
    await parancs(A, adat, ['koino', 'Frissítés-próba']);
    const masMag = await parancs(C, adat, ['programfrissites', 'Más mag']);
    const b = await parancs(B, adat, ['programfrissites', 'A B felülete', 'nagyobb betűk', 'pont=10']);
    const kartya = (b.match(/kártyán: „A B felülete” \(([A-Za-z0-9_-]{8})/) ?? [])[1] ?? null;
    const elonezet = kartya ? await parancs(A, adat, ['telepit', kartya]) : '';
    const kiir = kartya ? await parancs(A, adat, ['telepit', kartya, 'kiir']) : '';
    const bNev = (await kodCsomagKeszitese(B)).hivatkozas.lenyomat;
    const ujNev = await kodCsomagKeszitese(join(otthon, 'koino-uj')).then((c) => c.hivatkozas.lenyomat, () => null);
    const gyermekek = (await readFile(join(adat, 'becenevek.json'), 'utf8').catch(() => '{}'));
    const jo = {
      masMag: /magja más/.test(masMag) && !/kártyán/.test(masMag),
      feltolt: !!kartya && /gyermek nem születik/.test(b),
      elonezet: /TELEPÍTÉS A KÁRTYÁRÓL/.test(elonezet) && /A B felülete/.test(elonezet),
      kiir: /kártya kódja kiírva/.test(kiir) && ujNev === bNev,
      gyermekNelkul: Object.keys(JSON.parse(gyermekek)).length === 1
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, masMag: masMag.slice(-200), b: b.slice(0, 300),
      elonezet: elonezet.slice(0, 300), kiir: kiir.slice(-300), gyermekek }) + ')\n');
    return ok;
  });

// ===== ⭐⭐ A TELEFON CSERÉJE (`termux/csere.sh`) — ahol van `sh` (Windowson a Git Bash-sel) =====
//
// Egy pici próba-program (a `felulet` parancsa egy porton figyel, és kiírja a lap címét — amit a valódi `termux/indit.sh` vár), és a
// VALÓDI `indit.sh` és `csere.sh`. ⚠️ A `pkill` itt nincs (a Termuxban a `procps` hozza): a próba a lépések között maga állítja le a
// futó próba-programot — a leállítás maga a telefonon próbálható. Rontás: (a) a `.git` nem megy az új programmal → bukik; (b) a
// visszaút nem cserél → bukik; (c) a nem induló újat nem fordítja vissza → bukik.

const PROBA_PROGRAM = (jel, hibas = false) => `// koino.js — a csere próba-programja (${jel})
import { createServer } from 'node:http';
${hibas ? "if (process.argv[2] === 'felulet') process.exit(3);\n" : ''}if (process.argv[2] === 'felulet') {
  const port = Number(process.argv[3]);
  createServer((k, v) => v.end(${JSON.stringify(jel)})).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/?kulcs=proba'));
}
`;

/** Egy próba-program mappája: a `koino.js`, a valódi `termux/indit.sh`, és (ha `git`) egy kitalált `.git`. */
async function probaProgram(hova, jel, { hibas = false, git = false, tobblet = null } = {}) {
  await mkdir(join(hova, 'termux'), { recursive: true });
  await writeFile(join(hova, 'koino.js'), PROBA_PROGRAM(jel, hibas));
  await writeFile(join(hova, 'termux', 'indit.sh'), await readFile(join(GYOKER, 'termux', 'indit.sh')));
  if (tobblet) await writeFile(join(hova, tobblet), '// ' + tobblet + ' — csak ebben a programban\n');
  if (git) {
    // ⭐ D139: VALÓDI git-tár, ha van git (a csere a git-indexet a helyén lévő programhoz igazítja); különben csak a jel
    try {
      const g = (...e) => execFileSync('git', ['-C', hova, ...e], { stdio: 'ignore' });
      g('init', '-q');
      g('add', '-A');
      g('-c', 'user.name=proba', '-c', 'user.email=proba@proba', 'commit', '-qm', 'a régi');
    } catch {
      await mkdir(join(hova, '.git'), { recursive: true });
      await writeFile(join(hova, '.git', 'HEAD'), 'ref: refs/heads/main\n');
    }
  }
}

/** ⭐ D139: a git-index fájljai egy mappában (`git ls-files`) — vagy null, ha ott nincs valódi git-tár. */
function gitIndexFajljai(mappa) {
  try { return execFileSync('git', ['-C', mappa, 'ls-files'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().split(/\r?\n/).filter(Boolean); } catch { return null; }
}

/** A futó próba-program válasza a porton (melyik program felel) — vagy null. */
// ===== ⭐ (2026-12-02 — a ④ kézi próbájának lelete): A LAP — a próba-sáv megosztási útja, a „nincs mit kipróbálni” teendője és a ↻ =====
//
// Csaba kézi próbája: (a) a „nincs mit kipróbálni” nem mondta, mi a teendő, és az ablak az előnézetet csak megnyitáskor kérte — egy
// változtatás után be kellett zárni; (b) a próba-sáv („🧪 Most egy KIPRÓBÁLT változat fut”) csak az új koino-verziót ajánlotta, pedig
// azonos maggal a megosztás útja a programfrissítés (KV7 (A), a ④d óta). A próba a VALÓDI lapon (fej nélküli Chrome): egy git nélküli,
// próba-jelölős program, egy koino (a mag a születésben — ugyanaz), egy fejlesztési másolat. (1) az ablak: a sáv a programfrissítést
// mondja; a „nincs mit kipróbálni” mellett a teendő és a ↻; (2) egy fájl a másolat felületén, a ↻ — az ablak BEZÁRÁSA NÉLKÜL: a
// felület rétege 1 fájlt mond, és ott a „▶ Kipróbálom…”. Rontás: a ↻ nem kér új előnézetet → (2) bukik; a sáv a régi szöveget mondja →
// (1) bukik.

/** A telepített Chrome (vagy Edge, Chromium) — vagy null (a próba kimarad). `KOINO_CHROME` felülírja. (Mint a `nezetProba.js`-é.) */
function chromeHelye() {
  const jeloltek = [process.env.KOINO_CHROME,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe') : null,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return jeloltek.find((j) => j && existsSync(j)) ?? null;
}

/** Egy fej nélküli Chrome egy lapon, CDP-vel (a Node beépített WebSocketjével): `ertekel(kifejezes)` → az érték; `zar()`. */
async function fejNelkuliLap(chrome, cim) {
  const profil = await ujMappa('koino-lap-profil-');
  const b = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
    '--remote-allow-origins=*', '--user-data-dir=' + profil, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let port = null;
  for (let i = 0; i < 100 && !port; i++) {
    await varj(200);
    port = (await readFile(join(profil, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0].trim() || null;
  }
  if (!port) { b.kill(); throw new Error('a Chrome nem nyitott DevTools-portot'); }
  const lap = (await (await fetch('http://127.0.0.1:' + port + '/json/list')).json()).find((l) => l.type === 'page');
  const ws = new WebSocket(lap.webSocketDebuggerUrl);
  await new Promise((kesz, baj) => { ws.onopen = kesz; ws.onerror = () => baj(new Error('a CDP nem kapcsolódott')); });
  let szam = 0;
  const varok = new Map();
  let betoltve = false;
  ws.onmessage = (m) => {
    const u = JSON.parse(m.data);
    if (u.id && varok.has(u.id)) { const [kesz, baj] = varok.get(u.id); varok.delete(u.id); if (u.error) baj(new Error(u.error.message)); else kesz(u.result); }
    else if (u.method === 'Page.loadEventFired') betoltve = true;
  };
  const kuld = (method, params = {}) => new Promise((kesz, baj) => { const id = ++szam; varok.set(id, [kesz, baj]); ws.send(JSON.stringify({ id, method, params })); });
  await kuld('Page.enable');
  await kuld('Runtime.enable');
  await kuld('Page.navigate', { url: cim });
  for (let i = 0; i < 100 && !betoltve; i++) await varj(200);
  const ertekel = async (kifejezes) => {
    const v = await kuld('Runtime.evaluate', { expression: kifejezes, awaitPromise: true, returnByValue: true });
    if (v.exceptionDetails) throw new Error(v.exceptionDetails.exception?.description ?? v.exceptionDetails.text);
    return v.result?.value;
  };
  // ⭐ valódi egérkattintás egy pontra (CDP Input) — a `.click()` a letiltott gomb elnyelését nem látja (a B csoport mérése)
  const kattint = async (x, y) => {
    for (const type of ['mousePressed', 'mouseReleased']) await kuld('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  };
  return { ertekel, kattint, zar: () => { try { ws.close(); } catch { /* — */ } b.kill(); } };
}

proba('⭐ a ④ LAPJA (fej nélküli Chrome): a próba-sáv azonos maggal a programfrissítést mondja; a „nincs mit kipróbálni” mellett a teendő és a ↻ — ami bezárás nélkül újranéz',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-lap-');
    const A = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    const fejl = join(otthon, 'koino-fejlesztes');
    await programMasolata(A);
    await writeFile(join(A, '.koino-proba'), JSON.stringify({ forras: fejl, kod: 'proba', mikor: Date.now() }));   // mintha egy kipróbált futna
    await parancs(A, adat, ['koino', 'Lap-próba']);
    await parancs(A, adat, ['telepit', 'masolat']);
    const PORT = 8071;
    const f = spawn(process.execPath, [join(A, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      // ⚠️ egy friss e-embernek a lap betöltéskor az „📝 Az adataid” ablakot nyitja — előbb azt zárjuk be (ahogy egy ember tenné)
      for (let i = 0; i < 20; i++) {
        await varj(250);
        const cim = await lap.ertekel("document.querySelector('.modal-panel.latható .modal-cim')?.textContent ?? ''");
        if (/Az adataid/.test(cim)) { await lap.ertekel("document.querySelector('.modal-panel.latható .modal-bezaro-gomb').click(), 'ok'"); await varj(500); break; }
      }
      await lap.ertekel("import('./js/koinoTelepites.js').then((m) => m.telepitesMegnyitasa()).then(() => 'nyitva')");
      const szoveg = () => lap.ertekel('document.body.innerText');
      let s1 = '';
      for (let i = 0; i < 60 && !/nincs mit kipróbálni/.test(s1); i++) { await varj(250); s1 = await szoveg(); }
      const sav = await lap.ertekel("[...document.querySelectorAll('p')].find((p) => p.textContent.includes('KIPRÓBÁLT változat fut'))?.textContent ?? ''");
      const ujranezVan = await lap.ertekel("!!document.querySelector('[data-muvelet=\"ujranez\"]')");
      // (2) egy fájl a másolat felületén — és a ↻ (az ablak nyitva marad)
      await writeFile(join(fejl, 'felulet', 'css', 'lapproba.css'), '/* felulet/css/lapproba.css — a lap próbája */\n');
      await lap.ertekel("document.querySelector('[data-muvelet=\"ujranez\"]')?.click(), 'ok'");
      let s2 = '';
      for (let i = 0; i < 60 && !/A felület: 1 fájl változik/.test(s2); i++) { await varj(250); s2 = await szoveg(); }
      const kiprobalVan = await lap.ertekel("!!document.querySelector('[data-muvelet=\"kiprobal-elso\"]')");
      const jo = {
        sav: /gyermek nélkül — lent a „📦 Programfrissítés…”/.test(sav) && !/Új koino-verzió/.test(sav),
        teendo: /nincs mit kipróbálni/.test(s1) && /Változtass a másolatban/.test(s1) && ujranezVan,
        ujranezett: /A felület: 1 fájl változik/.test(s2) && kiprobalVan && !/nincs mit kipróbálni/.test(s2)
      };
      const ok = Object.values(jo).every(Boolean);
      const ablak = await lap.ertekel("document.querySelector('.modal-panel.latható .modal-tartalom')?.textContent?.slice(0, 700) ?? ''");
      if (!ok) process.stderr.write('    (a lap: ' + JSON.stringify({ jo, sav, ablak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ A NAGY ⓘ-BŐVÍTÉS (2026-12-03, `docs/magyarazat_bovites.md`): A PROGRAM ABLAKÁNAK MINDEN VÁLASZTÁSA MELLETT ⓘ =====
//
// A valódi lapon (fej nélküli Chrome), az ablak minden állapotában: (1) másolat nélkül — a visszaút (egy `-regi` program mellett), a
// programfrissítés, a saját változat címe, a másolat; (2) a programfrissítés űrlapja — a három mező (a felirat és a mező között);
// (3) a másolat után — az új másolat, az AI-nak szóló mondat másolása, a ↻; (4) egy változtatás és a ↻ után — a kipróbálás és a gyors
// próbák jelölője. És egy ⓘ kattintása: a buborék a saját bejegyzésével nyílik, a gomb NEM indul (nincs megerősítés). Rontás: egy hely
// választója elírva → az a választás ⓘ nélkül → bukik; a `szovegutan` mód a mezőt a felirat elé teszi → a sorrend-ellenőrzés bukik.
/** Egy friss e-embernek a lap betöltéskor az „📝 Az adataid” ablakot nyitja — bezárjuk (ahogy egy ember tenné). */
async function adataidBezarasa(lap) {
  for (let i = 0; i < 20; i++) {
    await varj(250);
    const cim = await lap.ertekel("document.querySelector('.modal-panel.latható .modal-cim')?.textContent ?? ''");
    if (/Az adataid/.test(cim)) { await lap.ertekel("document.querySelector('.modal-panel.latható .modal-bezaro-gomb').click(), 'ok'"); await varj(500); return; }
  }
}

// ===================================
// ⭐⭐ A NAGY ⓘ-BŐVÍTÉS — A LEFEDETTSÉG (a bővítés vége, 2026-12-05): a felmérés 3. pontjának szabálya („minden választásnál és
// mezőnél ⓘ, a felsorolt általános gombok kivételével”) a valódi lapon, minden böngészős próba minden megnyitott ablakában
// ===================================
//
// A lapon fut (a `toString`-jével): a legfelső nyitott ablak (vagy a megadott elem) látható gombjai, mezői, választói közül azok,
// amelyek mellett nincs ⓘ. Egy választás „fedett”, ha az ⓘ:
//   · benne ül, közvetlenül utána áll, a címkéjében (a befoglaló vagy a `for`-os), a csoportja `legend`-jében, vagy a dobozában
//     (a mező mellett);
//   · a CSOPORTJA CÍMÉNÉL: egy legfeljebb öt szinttel feljebb álló ős első eleme (`legend`, vagy az osztálya: …cimke, …bazis,
//     …alcim, …felirat — egy sima `label` nem: az egy mező sajátja) — vagy a választás előtt álló címke —, és benne az ⓘ (pl. a kereső-mező címkéje, az
//     értesítés küszöb-sorának neve, a források listájának címe);
//   · a TÁRSA: az előtte álló mező fedett (az idő mértékegysége az értékéhez tartozik);
//   · ⭐ a LISTA-szabály: egy ismétlődő sor (ő maga vagy egy őse — a testvérei ugyanolyan osztályúak) nem első példányában akkor,
//     ha az ELSŐ sor megfelelője fedett;
//   · egy EGÉSZÉBEN magyarázott rész belsejében, ha annak megvan az ⓘ-je: a szöveg-szerkesztő (D129 ④c 2a — egy közös ⓘ).
// Kivétel az általános gomb (Mégse, Bezárás, Rendben, a megerősítő „Igen…”, a lépegető „Tovább →” / „← Vissza”, a bezáró ✕), és
// ami nem látszik (a rejtett fájl-mező helyett a gombja látszik). A többi kivétel a `LEFEDES_KIVETELEK` — a próbák ugyanazt kapják.
// A visszaadott leírás: az ablak címe › a választás (a `data-muvelet`, a `name`, az azonosító vagy a felirata).
function fedetlenek(gyokerValaszto) {
  const JEL = 'koino-magyarazat__jel';
  const panelek = [...document.querySelectorAll(gyokerValaszto || '.modal-panel.latható')];
  const gyoker = panelek[panelek.length - 1];
  if (!gyoker) return [];
  const isJel = (e) => !!e && e.classList?.contains(JEL);
  const vanBenne = (e) => !!e?.querySelector?.('.' + JEL);
  const felirat = (e) => [...e.childNodes].filter((n) => !isJel(n)).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
  const ALTALANOS = /^(Mégse|Bezárás|Rendben|Igen\b|Tovább →|← Vissza|✕|×)/;
  const lathato = (e) => {
    const r = e.getBoundingClientRect();
    const st = getComputedStyle(e);
    return e.getClientRects().length > 0 && r.width > 2 && r.height > 2 && st.visibility !== 'hidden' && st.opacity !== '0';
  };
  const cimSzeru = (e) => !!e && (e.tagName === 'LABEL' || e.tagName === 'LEGEND' || /(cimke|bazis|alcim|felirat)/.test(String(e.className)));
  // (egy ős ELSŐ eleme csak akkor csoport-cím, ha az osztálya szerint az — egy mező saját címkéje nem magyarázza a szomszédait)
  const csoportCim = (e) => !!e && (e.tagName === 'LEGEND' || /(cimke|bazis|alcim|felirat)/.test(String(e.className)));
  const vezerlo = (e) => !!e && /^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.tagName);
  const sajatFedett = (c) => {
    if (vanBenne(c) || isJel(c.nextElementSibling)) return true;
    const l = c.closest('label');
    if (l && vanBenne(l)) return true;
    if (c.id) { const lf = gyoker.querySelector('label[for="' + CSS.escape(c.id) + '"]'); if (lf && vanBenne(lf)) return true; }
    const fs = c.closest('fieldset');
    if (fs && vanBenne(fs.querySelector(':scope > legend'))) return true;
    if (c.parentElement && [...c.parentElement.children].some(isJel)) return true;
    const elozo = c.previousElementSibling;
    if (cimSzeru(elozo) && vanBenne(elozo)) return true;
    if (vezerlo(elozo) && elozo !== c && sajatFedett(elozo)) return true;
    let a = c.parentElement;
    for (let szint = 0; szint < 5 && a && a !== gyoker && gyoker.contains(a); szint++, a = a.parentElement) {
      const elso = a.firstElementChild;
      if (elso && !elso.contains(c) && csoportCim(elso) && vanBenne(elso)) return true;
    }
    return false;
  };
  // az ismétlődő sor: a választás maga vagy egy őse, amelynek testvérei közt ugyanilyen osztályú van, és nem ő az első
  const ismetlodoSora = (c) => {
    for (let a = c; a && a !== gyoker && gyoker.contains(a); a = a.parentElement) {
      const p = a.parentElement;
      if (!p || (!a.className && !/^(LI|TR)$/.test(a.tagName))) continue;   // (a listák sorai osztály nélkül is sorok)
      const tarsak = [...p.children].filter((x) => x.tagName === a.tagName && x.className === a.className);
      if (tarsak.length > 1 && tarsak[0] !== a) return { a, elso: tarsak[0] };
    }
    return null;
  };
  const fajta = (c) => c.tagName + (c.dataset?.muvelet ? '[data-muvelet="' + c.dataset.muvelet + '"]' : '') + (c.type ? '[type="' + c.type + '"]' : '');
  const fedett = (c) => {
    if (sajatFedett(c)) return true;
    const egesz = c.closest('.szoveg-szerkeszto');
    if (egesz && vanBenne(egesz)) return true;
    const s = ismetlodoSora(c);
    if (!s) return false;
    if (s.a === c) return sajatFedett(s.elso);
    const azonosak = [...s.a.querySelectorAll('*')].filter((x) => fajta(x) === fajta(c));
    const megfelelo = [...s.elso.querySelectorAll('*')].filter((x) => fajta(x) === fajta(c))[azonosak.indexOf(c)];
    return !!megfelelo && sajatFedett(megfelelo);
  };
  const cim = felirat(gyoker.querySelector('.modal-cim') ?? gyoker).slice(0, 40);
  const ki = [];
  for (const c of gyoker.querySelectorAll('button, input:not([type="hidden"]), select, textarea, summary, [role="button"]')) {
    if (isJel(c) || c.closest('.koino-magyarazat__buborek') || !lathato(c)) continue;
    if (c.classList.contains('modal-bezaro-gomb') || c.classList.contains('hamburger-gomb')) continue;
    const f = felirat(c);
    if (/^(BUTTON|SUMMARY)$/.test(c.tagName) && ALTALANOS.test(f)) continue;
    if (fedett(c)) continue;
    ki.push(cim + ' › ' + (c.dataset?.muvelet ? c.tagName.toLowerCase() + '[data-muvelet=' + c.dataset.muvelet + ']'
      : c.name ? c.tagName.toLowerCase() + '[name=' + c.name + ']' : c.id ? '#' + c.id : c.tagName.toLowerCase() + ' „' + f.slice(0, 30) + '”'));
  }
  return ki;
}

/**
 * A szándékos kivételek (a leírás része vagy minta), indokkal: (1) egy választás, két lépés — a második gomb az első ⓘ-jével (a
 * felmérés 3. pontjának 2. kérdése): a programfrissítés űrlapjának „📦 Feltöltöm”-je; (2) a változás rétegeinek lenyitói (a
 * kipróbálás előnézetében a felsorolás része, nem választás).
 */
const LEFEDES_KIVETELEK = [/› button\[data-muvelet=frissites\]$/, /› summary „(A számítás magja|⚠ A számítás magja|A felület|A többi)/];

/** A lefedettség feljegyzése a gyűjtőbe (a legfelső ablak, vagy a megadott elem). */
async function lefedesFeljegyzese(lap, gyujto, gyokerValaszto = null) {
  const ki = await lap.ertekel('(' + fedetlenek.toString() + ')(' + JSON.stringify(gyokerValaszto) + ')');
  for (const x of ki ?? []) gyujto.add(x);
}

/** A gyűjtő a kivételek nélkül (egy kivétel: a leírás része vagy egy minta) — ami marad, az ⓘ nélküli választás. */
function lefedesHibai(gyujto, kivetelek = []) {
  return [...gyujto].filter((x) => !kivetelek.some((k) => (k instanceof RegExp ? k.test(x) : x.includes(k))));
}

proba('⭐⭐ A NAGY ⓘ-BŐVÍTÉS (A1) a valódi lapon: a program ablakának minden választása és mezője mellett ⓘ — az ⓘ a saját buborékát nyitja, a gombot nem nyomja meg',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-valasztas-');
    const A = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    const fejl = join(otthon, 'koino-fejlesztes');
    await programMasolata(A);
    await mkdir(join(otthon, 'koino-regi'), { recursive: true });
    await writeFile(join(otthon, 'koino-regi', 'koino.js'), '// koino-regi/koino.js — a próba „előző programja” (csak a visszaút gombjához)\n');
    await parancs(A, adat, ['koino', 'Választás-próba']);
    const PORT = 8073;
    const f = spawn(process.execPath, [join(A, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      await lap.ertekel("import('./js/koinoTelepites.js').then((m) => m.telepitesMegnyitasa()).then(() => 'nyitva')");
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      // a hely-választó → a várt bejegyzés: van-e ott ⓘ (a jel a figyelő után kerül ki — várunk rá)
      const jelVan = (hely, nev) => varVmire('!!((e, s) => e && (e.querySelector(s) || (e.nextElementSibling?.matches(s) ? e.nextElementSibling : null)))(document.querySelector(' + JSON.stringify(hely) + '), '
        + JSON.stringify('.koino-magyarazat__jel[data-nev="' + nev + '"]') + ')', 20);
      const P = 'kezikonyv/ter/menu/program/';
      const hianyzik = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista) => { for (const [hely, nev] of lista) if (!(await jelVan(hely, P + nev))) hianyzik.push(nev);
        await lefedesFeljegyzese(lap, fedetlenGyujto); };
      // (1) másolat nélkül
      await varVmire("!!document.querySelector('.koino-telepites button[data-muvelet=\"masolat\"]')");
      await nezd([['.koino-telepites button[data-muvelet="vissza"]', 'vissza'], ['.koino-telepites button[data-muvelet="frissites-urlap"]', 'frissites'],
        ['.koino-telepites h3.koino-telepites__alcim:last-of-type', 'sajat-valtozat'], ['.koino-telepites button[data-muvelet="masolat"]', 'sajat-valtozat/masolat']]);
      // (2) a programfrissítés űrlapja — a mezők (a jel a felirat és a mező között)
      await lap.ertekel("document.querySelector('.koino-telepites button[data-muvelet=\"frissites-urlap\"]')?.click(), 'ok'");
      await varVmire("!!document.querySelector('input[name=\"frissitesCim\"]')");
      await nezd([['label:has(input[name="frissitesCim"])', 'frissites/cim'], ['label:has(input[name="frissitesLeiras"])', 'frissites/leiras'],
        ['label:has(input[name="frissitesPont"])', 'frissites/pont']]);
      const sorrend = await lap.ertekel("(() => { const l = document.querySelector('label:has(input[name=\"frissitesCim\"])'); const k = [...l.children];"
        + " return k.findIndex((c) => c.classList.contains('koino-magyarazat__jel')) < k.findIndex((c) => c.tagName === 'INPUT'); })()");
      // (3) a másolat után
      await lap.ertekel("document.querySelector('.koino-telepites button[data-muvelet=\"masolat\"]')?.click(), 'ok'");
      await varVmire("!!document.querySelector('.koino-telepites button[data-muvelet=\"ujranez\"]')", 120);
      await nezd([['.koino-telepites button[data-muvelet="masolat-megerosites"]', 'sajat-valtozat/uj-masolat'],
        ['.koino-telepites .koino-parancs__masol', 'sajat-valtozat/ai-mondat'], ['.koino-telepites button[data-muvelet="ujranez"]', 'sajat-valtozat/ujranez']]);
      // (4) egy változtatás a másolatban, és a ↻ (a gombra — nem az ⓘ-re)
      await writeFile(join(fejl, 'felulet', 'css', 'valasztasproba.css'), '/* felulet/css/valasztasproba.css — a választás-próba */\n');
      await lap.ertekel("document.querySelector('.koino-telepites button[data-muvelet=\"ujranez\"]')?.click(), 'ok'");
      await varVmire("!!document.querySelector('.koino-telepites button[data-muvelet=\"kiprobal-elso\"]')", 120);
      await nezd([['.koino-telepites button[data-muvelet="kiprobal-elso"]', 'sajat-valtozat/kiprobalas'],
        ['.koino-telepites label:has(input[data-mezo="proba"])', 'sajat-valtozat/gyors-probak']]);
      // (5) az ⓘ kattintása: a saját buborék, a gomb NEM indul
      await lap.ertekel("document.querySelector('.koino-telepites button[data-muvelet=\"kiprobal-elso\"] + .koino-magyarazat__jel')?.click(), 'ok'");
      await varVmire("!!document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__cim')", 40);
      const buborekCim = await lap.ertekel("document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__cim')?.textContent ?? ''");
      await varj(500);
      const nemIndult = await lap.ertekel("!document.querySelector('.koino-telepites button[data-muvelet=\"kiprobal\"]')");
      const jo = { mindHelyen: hianyzik.length === 0, sorrend: sorrend === true, buborek: /▶ Kipróbálom/.test(buborekCim), nemIndult };
      const fedetlen = lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK);
      jo.lefedes = fedetlen.length === 0;
      const ok = Object.values(jo).every(Boolean);
      const ablak = ok ? '' : await lap.ertekel("document.querySelector('.koino-telepites')?.textContent?.slice(0, 900) ?? ''");
      if (!ok) process.stderr.write('    (A1: ' + JSON.stringify({ jo, hianyzik, fedetlen, buborekCim, sorrend, ablak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// A3–A5: a csatlakozás, az új koino és a társak ablaka a valódi lapon — minden mező és választás mellett a SAJÁT bejegyzése (a
// „becenev” és a „nev” mező két ablakban is van: az ablak dönti el, melyik bejegyzés); a társak listájában csak az első sor „Levétel”
// gombján. Rontás: egy ablakra szűkítés elhagyva → a „becenev” a másik ablak bejegyzését is megkapja → bukik.
proba('⭐⭐ A NAGY ⓘ-BŐVÍTÉS (A3–A5, A7, A9–A10) a valódi lapon: a csatlakozás, az új koino, a társak, az új koino-verzió, az új nézet, a nézetek és a felderítés ablakában minden mező és választás mellett a saját ⓘ-je',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-valasztas2-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Választás-próba']);
    const PORT = 8075;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      // a hely → a várt bejegyzés: PONTOSAN az van-e ott (a jel nevét olvassuk ki — a rossz ablak bejegyzése is bukás)
      const jelNeve = (hely, utana) => lap.ertekel(utana
        ? "(() => { const s = document.querySelector(" + JSON.stringify(hely) + ")?.nextElementSibling; return s?.classList.contains('koino-magyarazat__jel') ? s.dataset.nev : ''; })()"
        : '((e) => e ? [...e.children, ...(e.nextElementSibling?.classList.contains(\'koino-magyarazat__jel--gomb-utan\') ? [e.nextElementSibling] : [])] : [])(document.querySelector(' + JSON.stringify(hely) + '))'
          + ".filter((c) => c.classList.contains('koino-magyarazat__jel')).map((c) => c.dataset.nev).join('|')");
      const hibak = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista) => {
        for (const [hely, nev, utana] of lista) {
          let n = '';
          for (let i = 0; i < 20 && n !== nev; i++) { n = await jelNeve(hely, utana); if (n !== nev) await varj(150); }
          if (n !== nev) hibak.push(nev + ' ≠ ' + (n || '—'));
        }
        // ⭐ (B, mérve): letiltott gombban ülő ⓘ-re a kattintást a böngésző elnyeli — ilyen ne legyen
        const tiltott = await lap.ertekel("[...document.querySelectorAll(':disabled .koino-magyarazat__jel')].map((j) => j.dataset.nev).join('|')");
        if (tiltott) hibak.push('letiltott gombban: ' + tiltott);
        await lefedesFeljegyzese(lap, fedetlenGyujto);
      };
      const bezar = async () => { await lap.ertekel("document.querySelector('.modal-panel.latható .modal-bezaro-gomb')?.click(), 'ok'"); await varj(600); };
      const T = 'kezikonyv/ter/menu/';   // ⭐⭐ D138 ④: a tér ☰-jának pontjai (előtte a tér felső sávja)
      // (1) a csatlakozás
      await lap.ertekel("import('./js/koinoCsatlakozas.js').then((m) => m.csatlakozasMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('input[name=\"koino\"]')");
      await nezd([['label:has(input[name="koino"])', T + 'csatlakozas/meghivo'], ['label:has(input[name="becenev"])', T + 'csatlakozas/becenev'],
        ['button[data-muvelet="csatlakozom"]', T + 'csatlakozas/csatlakozom']]);
      await bezar();
      // (2) az új koino
      await lap.ertekel("import('./js/koinoCsatlakozas.js').then((m) => m.ujKoinoMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('input[name=\"profil\"]')");
      await nezd([['label:has(input[name="nev"])', T + 'uj-koino/nev'], ['label:has(input[name="leiras"])', T + 'uj-koino/leiras'],
        ['label:has(input[name="becenev"])', T + 'uj-koino/becenev'], ['label:has(input[name="profil"])', T + 'uj-koino/profil'],
        ['button[data-muvelet="letrehoz"]', T + 'uj-koino/letrehozom']]);
      await bezar();
      // (3) a társak — egy cím felvétele az ablakon át, hogy legyen sor (a „Levétel” az elsőn)
      await lap.ertekel("import('./js/koinoCsatlakozas.js').then((m) => m.tarsakMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('input[name=\"hoszt\"]')");
      await nezd([['label:has(input[name="hoszt"])', T + 'tarsak/cim'], ['label:has(input[name="port"])', T + 'tarsak/port'],
        ['label:has(input[name="nev"])', T + 'tarsak/nev'], ['button[data-muvelet="felvesz"]', T + 'tarsak/felveszem']]);
      await lap.ertekel("(() => { document.querySelector('input[name=\"hoszt\"]').value = '10.0.0.9'; document.querySelector('input[name=\"port\"]').value = '7399';"
        + " document.querySelector('button[data-muvelet=\"felvesz\"]').click(); return 'ok'; })()");
      await varVmire("!!document.querySelector('.koino-tars button[data-muvelet=\"levesz\"]')");
      await nezd([['.koino-tars:first-child button[data-muvelet="levesz"]', T + 'tarsak/levetel']]);
      await bezar();
      // (4) A7 — az új koino-verzió űrlapja: a három mező, a szabályok csoportja és mind a kilenc szabály, a létrehozás
      await lap.ertekel("import('./js/koinoVerzio.js').then((m) => m.koinoVerzioMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('[data-szabaly=\"koinonPeldany\"]')");
      const V = 'kezikonyv/ter/kartya/menu/koino-verzio/';
      await nezd([['label:has([data-mezo="nev"])', V + 'nev'], ['label:has([data-mezo="leiras"])', V + 'leiras'],
        ['label:has([data-mezo="pont"])', V + 'pont'], ['.koino-verzio-urlap__szabalyok legend', V + 'szabalyok'],
        ...[['tudatpontKeret', 'tudatpont-keret'], ['kategoriaKorlat', 'kategoria-korlat'], ['tanusitasKell', 'tanusitas'],
          ['felhatalmazasKell', 'felhatalmazas'], ['koinonPeldany', 'koinon-peldany'], ['elfogadasiKuszob', 'elfogadasi-kuszob'],
          ['reszveteliKuszob', 'reszveteli-kuszob'], ['minimumDontesiIdo', 'min-dontesi-ido'], ['maximumDontesiIdo', 'max-dontesi-ido']]
          .map(([k, n]) => ['label:has([data-szabaly="' + k + '"])', V + 'szabalyok/' + n]),
        ['.koino-verzio-urlap button[data-muvelet="megerosites"]', V + 'letrehozom', true]]);
      await bezar();
      // (5) A9 — az új nézet ablaka és a nézetek listája (nézet-kártya nélkül: csak az „＋ Új nézet…”)
      await lap.ertekel("import('./js/koinoNezet.js').then((m) => m.ujNezetMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('[data-mezo=\"fajl\"]')");
      const U = 'kezikonyv/menu/uj-nezet/';
      await nezd([['label:has([data-mezo="fajl"])', U + 'fajl'], ['label:has([data-mezo="cim"])', U + 'nev'],
        ['.koino-nezet-ablak label:has([data-mezo="leiras"])', U + 'leiras'], ['.koino-nezet-ablak label:has([data-mezo="pont"])', U + 'pont'],
        ['.koino-nezet-ablak button[data-muvelet="megerosites"]', U + 'feltoltom', true]]);
      await bezar();
      await lap.ertekel("import('./js/koinoNezet.js').then((m) => m.nezetekMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('.koino-nezet-ablak button[data-muvelet=\"uj\"]')");
      await nezd([['.koino-nezet-ablak button[data-muvelet="uj"]', 'kezikonyv/menu/uj-nezet']]);
      await bezar();
      // (6) A10 — a felderítés beállítása (a négy mező, az indítás a láblécben), és az indítás után a felderítések első sora
      await lap.ertekel("import('./js/koinoFelderites.js').then((m) => m.felderitesInditasa({ ag: 'gyoker' })).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('#koino-felderites-k')");
      const F = 'kezikonyv/ablak/felderites/';
      await nezd([['label:has(#koino-felderites-k)', F + 'k'], ['label:has(#koino-felderites-melyseg)', F + 'melyseg'],
        ['label:has(#koino-felderites-torzs)', F + 'torzs'], ['label:has(#koino-felderites-mb)', F + 'mb'], ['#koino-felderites-indit', F + 'inditas']]);
      await lap.ertekel("document.querySelector('#koino-felderites-indit').click(), 'ok'");
      await varVmire("!!document.querySelector('.koino-felderitesek .koino-felderites-sor')", 80);
      await nezd([['.koino-felderites-sor:first-child .koino-felderites-sor__allas', 'kezikonyv/ter/kartya/menu/felderitesek/allas'],
        ['.koino-felderites-sor:first-child button[data-muvelet="ujra"]', 'kezikonyv/ter/kartya/menu/felderitesek/ujra'],
        ['.koino-felderites-sor:first-child button[data-muvelet="torol"]', 'kezikonyv/ter/kartya/menu/felderitesek/torles']]);
      for (const x of lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK)) hibak.push('ⓘ nélkül: ' + x);
      const ok = hibak.length === 0;
      if (!ok) process.stderr.write('    (A3–A5: ' + JSON.stringify({ hibak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// B: a fiókod ablakai a valódi lapon — az adataid (az első megnyitáskor magától nyílik), a globális és egy kártya értesítési
// beállításai, az értesítések, a tudatpontok, a meghívóim. Az értesítések és a tudatpontok listáját a modál SAJÁT sor-rajzolója
// tölti (egy friss koinoban nincs mit mutatni); a meghívót az ablakon át hozzuk létre. ⭐ A letiltott „Új meghívó” gomb melletti
// ⓘ-re VALÓDI egérkattintás (CDP) — a gombban ülőre a böngésző a kattintást elnyelné (mérve). Rontás: (a) egy lista első-sor
// szabálya elhagyva → a második sor is kap ⓘ-t → bukik; (b) az „Új meghívó” ⓘ-je a gombba (`vegere`) → a buborék nem nyílik, és
// a letiltott-gomb ellenőrzés is bukik.
proba('⭐⭐ A NAGY ⓘ-BŐVÍTÉS (B) a valódi lapon: az adataid, az értesítési beállítások, az értesítések, a tudatpontok és a meghívóim ablakában minden mező és választás mellett a saját ⓘ-je — a letiltott gomb mellettire is lehet kattintani',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-valasztas3-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Fiók-próba']);
    const PORT = 8077;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const jelNeve = (hely, utana) => lap.ertekel(utana
        ? "(() => { const s = document.querySelector(" + JSON.stringify(hely) + ")?.nextElementSibling; return s?.classList.contains('koino-magyarazat__jel') ? s.dataset.nev : ''; })()"
        : '((e) => e ? [...e.children, ...(e.nextElementSibling?.classList.contains(\'koino-magyarazat__jel--gomb-utan\') ? [e.nextElementSibling] : [])] : [])(document.querySelector(' + JSON.stringify(hely) + '))'
          + ".filter((c) => c.classList.contains('koino-magyarazat__jel')).map((c) => c.dataset.nev).join('|')");
      const hibak = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista) => {
        for (const [hely, nev, utana] of lista) {
          let n = '';
          for (let i = 0; i < 20 && n !== nev; i++) { n = await jelNeve(hely, utana); if (n !== nev) await varj(150); }
          if (n !== nev) hibak.push(nev + ' ≠ ' + (n || '—'));
        }
        const tiltott = await lap.ertekel("[...document.querySelectorAll(':disabled .koino-magyarazat__jel')].map((j) => j.dataset.nev).join('|')");
        if (tiltott) hibak.push('letiltott gombban: ' + tiltott);
        await lefedesFeljegyzese(lap, fedetlenGyujto);
      };
      // a lista első-sor szabálya: a második sor NEM kap ⓘ-t
      const nincsJel = async (hely, utana) => { await varj(300); const n = await jelNeve(hely, utana); if (n) hibak.push('a 2. soron is: ' + n); };
      const bezar = async () => { await lap.ertekel("document.querySelector('.modal-panel.latható .modal-bezaro-gomb')?.click(), 'ok'"); await varj(600); };
      const E = 'kezikonyv/menu/eember-beallitasok/';
      // (1) az adataid — az első megnyitáskor magától (a „Most kihagyom”-mal); a mező mellett, nem alatta
      await varVmire("/Az adataid/.test(document.querySelector('.modal-panel.latható .modal-cim')?.textContent ?? '')", 40);
      await nezd([...['nev', 'becenev', 'orszag', 'regio', 'telepules'].map((m) => ['.koino-profil .form-mezo:has(input[name="' + m + '"])', E + m]),
        ['.koino-profil button[type="submit"]', E + 'mentes'], ['.modal-panel:has(.koino-profil) .modal-gomb', E + 'kihagyom']]);
      const egySorban = await lap.ertekel("(() => { const m = document.querySelector('.koino-profil .form-mezo:has(input[name=\"nev\"])');"
        + " const i = m.querySelector('input').getBoundingClientRect(); const j = m.querySelector('.koino-magyarazat__jel')?.getBoundingClientRect();"
        + " return !!j && j.top < i.bottom && j.bottom > i.top && j.left >= i.right - 1; })()");
      if (!egySorban) hibak.push('az adataid: az ⓘ nem a mező mellett');
      await bezar();
      // (2) a globális értesítési beállítások — a hét esemény, a két küszöb-sor, a szűrő, a készülék, az ütem, a mentés
      const B = 'kezikonyv/menu/ertesitesi-beallitasok/';
      await lap.ertekel("import('./js/components/modals/ErtesitesiBeallitasModal.js').then(async (m) => { const x = new m.default('modal-kontener', { globalis: true });"
        + " await x.init(); await x.megnyitas(); return 'nyitva'; })");
      await varVmire("!!document.querySelector('#ertesites-email-kapcsolo')");
      const sor = (t) => '.ertesitesi-beallitas-modal__sor:has(input[value="' + t + '"]) .ertesitesi-beallitas-modal__felirat';
      await nezd([[sor('ujJavaslat'), B + 'uj-javaslat'], [sor('javaslatElfogadas'), B + 'elfogadva'], [sor('javaslatElvetve'), B + 'elvetve'],
        [sor('szavazasiHatarido'), B + 'hatarido'], [sor('tudatpontValtozas'), B + 'tudatpont-valtozas'],
        ['.ertesitesi-beallitas-modal__kuszob-sor:has(#tk-sajat-direkt) .ertesitesi-beallitas-modal__kuszob-bazis', B + 'tudatpont-valtozas/sajat'],
        ['.ertesitesi-beallitas-modal__kuszob-sor:has(#tk-ossz-direkt) .ertesitesi-beallitas-modal__kuszob-bazis', B + 'tudatpont-valtozas/ossz'],
        [sor('ujGyerekEntitas'), B + 'uj-gyerek'], [sor('kuszobValtozas'), B + 'kuszob-valtozas'],
        ['.ertesitesi-beallitas-modal__tudatpont-szuro .ertesitesi-beallitas-modal__felirat', B + 'csak-ahol-pontom-van'],
        ['.ertesitesi-beallitas-modal__sor:has(#ertesites-email-kapcsolo) .ertesitesi-beallitas-modal__felirat', B + 'keszulek'],
        ['.ertesitesi-beallitas-modal__utem-sor:has(#ertesites-email-mod-osszefoglalo) strong', B + 'osszefoglalo'],
        ['.ertesitesi-beallitas-modal__orakoz-cimke', B + 'gyakorisag'],
        ['.ertesitesi-beallitas-modal__utem-sor:has(#ertesites-email-mod-azonnal) strong', B + 'azonnal'], ['#ertesites-beallitas-mentes-gomb', B + 'mentes']]);
      await bezar();
      // (3) egy kártya értesítési beállítása — a „Vissza az örököltre” (a gomb csak itt van)
      await lap.ertekel("import('./js/components/modals/ErtesitesiBeallitasModal.js').then(async (m) => { const x = new m.default('modal-kontener', "
        + "{ entitasId: '" + 'A'.repeat(43) + "', entitasTipus: 'Gondolat' }); await x.init(); await x.megnyitas(); return 'nyitva'; })");
      await varVmire("!!document.querySelector('#ertesites-beallitas-orokolt-gomb')");
      await nezd([['#ertesites-beallitas-orokolt-gomb', B + 'vissza-az-orokoltre']]);
      await bezar();
      // (4) az értesítések — két sor a modál saját rajzolójával; az első soron a sor és a törlés, a másodikon semmi
      const T = 'kezikonyv/menu/ertesitesek/';
      await lap.ertekel("import('./js/components/modals/ErtesitesekModal.js').then(async (m) => { const x = new m.default('modal-kontener', {});"
        + " await x.init(); await x.megnyitas(); const e = (i) => ({ _id: 'e' + i, tipus: 'ujJavaslat', entitasId: '" + 'A'.repeat(43) + "', entitasTipus: 'Gondolat',"
        + " entitasCim: 'Próba ' + i, createdAt: new Date().toISOString(), olvasva: false, adatok: {} }); x._listaRenderelese([e(1), e(2)], false); return 'ok'; })");
      await varVmire("!!document.querySelector('.ertesitesek-modal__sor:nth-child(2)')");
      await nezd([['.ertesitesek-modal__sor:first-child .ertesitesek-modal__cim', T + 'ertesites'],
        ['.ertesitesek-modal__sor:first-child .ertesitesek-modal__torol', T + 'torles', true], ['#ertesitesek-mind-gomb', T + 'mind-olvasott'],
        ['#ertesitesek-tovabbiak', T + 'tovabbiak']]);
      await nincsJel('.ertesitesek-modal__sor:nth-child(2) .ertesitesek-modal__cim');
      await nincsJel('.ertesitesek-modal__sor:nth-child(2) .ertesitesek-modal__torol', true);
      await bezar();
      // (5) a tudatpontok — két sor a modál saját rajzolójával
      const P = 'kezikonyv/menu/tudatpontok/';
      await lap.ertekel("import('./js/components/modals/TudatpontokModal.js').then(async (m) => { const x = new m.default('modal-kontener', {});"
        + " await x.init(); await x.megnyitas(); const h = (i) => ({ entitasId: '" + 'A'.repeat(42) + "' + i, entitasTipus: 'Gondolat', entitasCim: 'Próba ' + i,"
        + " tudatPontok: 5 }); x._listaRenderelese([h(1), h(2)]); return 'ok'; })");
      await varVmire("!!document.querySelector('.tudatpontok-modal__elem:nth-child(2)')");
      await nezd([['#tudatpontok-szabad', P + 'szabad'], ['.tudatpontok-modal__elem:first-child .tudatpontok-modal__cim', P + 'sor'],
        ['.tudatpontok-modal__elem:first-child .tudatpontok-modal__modosit', 'kezikonyv/kartya/menu/tudatpont-modositas', true]]);
      await nincsJel('.tudatpontok-modal__elem:nth-child(2) .tudatpontok-modal__cim');
      await bezar();
      // (6) a meghívóim — az üres űrlap (az „Új meghívó” letiltva): a mellette álló ⓘ-re VALÓDI kattintás → a saját buboréka
      const M = 'kezikonyv/menu/meghivoim/';
      await lap.ertekel("import('./js/koinoMeghivas.js').then((m) => m.meghivoimMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('#meghivo-uj-gomb')");
      await nezd([['.meghivo-modal__nev-cimke', M + 'nev'], ['.meghivo-modal__tanusitas > span', M + 'nyilatkozat'], ['#meghivo-uj-gomb', M + 'uj-meghivo', true]]);
      const tiltva = await lap.ertekel("document.querySelector('#meghivo-uj-gomb').disabled");
      const hol = await lap.ertekel("(() => { const j = document.querySelector('#meghivo-uj-gomb').nextElementSibling; j.scrollIntoView({ block: 'center' }); const r = j.getBoundingClientRect();"
        + " return [r.x + r.width / 2, r.y + r.height / 2]; })()");
      await lap.kattint(hol[0], hol[1]);
      await varVmire("!!document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__cim')", 40);
      const buborekCim = await lap.ertekel("document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__cim')?.textContent ?? ''");
      if (!tiltva || !/Új meghívó létrehozása/.test(buborekCim)) hibak.push('a letiltott „Új meghívó” melletti ⓘ: ' + JSON.stringify({ tiltva, buborekCim, hol }));
      await lap.ertekel("document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__bezar')?.click(), 'ok'");
      // egy meghívó az ablakon át (a név, a nyilatkozat, a gomb) — a sor gombjai az első aktív soron
      await lap.ertekel("(() => { const n = document.querySelector('#meghivo-nev'); n.value = 'Próba Anna'; n.dispatchEvent(new Event('input', { bubbles: true }));"
        + " const t = document.querySelector('#meghivo-tanusitas'); t.checked = true; t.dispatchEvent(new Event('change', { bubbles: true }));"
        + " document.querySelector('#meghivo-uj-gomb').click(); return 'ok'; })()");
      if (!(await varVmire("!!document.querySelector('.meghivo-modal__elem .meghivo-modal__masol')", 80))) {
        hibak.push('a meghívó nem jött létre: ' + await lap.ertekel("document.querySelector('.meghivo-modal')?.textContent?.slice(0, 300) ?? ''"));
      }
      const S = '.meghivo-modal__elem:first-child ';
      await nezd([[S + '.meghivo-modal__statusz', M + 'allas'], [S + '.meghivo-modal__masol:first-child', M + 'masolas', true],
        [S + '.meghivo-modal__masol:not(:first-child)', M + 'windows', true], [S + '.meghivo-modal__visszavon', M + 'visszavonas', true]]);
      // ⭐ (Csaba, 2026-12-06: „a linuxos ikon, nem konzisztens a windowsos ikonnal”): a két másoló gomb ikonja a KÉSZÜLÉKET mondja —
      // 📱 a telefon (Termux), 💻 a Windowsos gép (az ⓘ nélkül olvasva). Rontás: a telefoné újra 📋 → bukik.
      const ikonok = await lap.ertekel("[...document.querySelectorAll('" + S + ".meghivo-modal__masol')].map((g) => [...g.childNodes]"
        + ".filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim())");
      if (JSON.stringify(ikonok) !== JSON.stringify(['📱', '💻'])) hibak.push('a meghívó másoló gombjainak ikonja: ' + JSON.stringify(ikonok));
      for (const x of lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK)) hibak.push('ⓘ nélkül: ' + x);
      const ok = hibak.length === 0;
      if (!ok) process.stderr.write('    (B: ' + JSON.stringify({ hibak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// C: a létrehozás és a döntés ablakai a valódi lapon. C1 — az új gondolat, kategória és gondolattípus (a mezők, az ikon, a
// létrehozás), és a négy küszöb-mező (a közös „küszöbértékek” gyermekei — mindhárom ablakban ugyanaz). Rontás: (a) egy mező
// dobozának stílusa elhagyva → az ⓘ a mező alá csúszik → bukik; (b) a küszöb-mező helye elírva → bukik.
proba('⭐⭐ A NAGY ⓘ-BŐVÍTÉS (C) a valódi lapon: az új gondolat, kategória és gondolattípus, a döntés ablakaiban (érték javaslat, tudatpont, részvétel, részletes adatok), és a szerkesztési javaslat ablakában (típusonként; a tárhely nélkül — ⭐⭐ D133: a módosítás típus- és kategória-mezőjével) minden mező és választás mellett a saját ⓘ-je — a címke nélküli mező mellett, nem alatta',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-valasztas4-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Döntés-próba']);
    await parancs(GYOKER, adat, ['gondolat', 'Egy gondolat', 'a gondolat szövege']);   // a C3 ablakai egy valódi kártyára nyílnak
    const PORT = 8079;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const jelNeve = (hely, utana) => lap.ertekel(utana
        ? "(() => { const s = document.querySelector(" + JSON.stringify(hely) + ")?.nextElementSibling; return s?.classList.contains('koino-magyarazat__jel') ? s.dataset.nev : ''; })()"
        : '((e) => e ? [...e.children, ...(e.nextElementSibling?.classList.contains(\'koino-magyarazat__jel--gomb-utan\') ? [e.nextElementSibling] : [])] : [])(document.querySelector(' + JSON.stringify(hely) + '))'
          + ".filter((c) => c.classList.contains('koino-magyarazat__jel')).map((c) => c.dataset.nev).join('|')");
      const hibak = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista) => {
        for (const [hely, nev, utana] of lista) {
          let n = '';
          for (let i = 0; i < 20 && n !== nev; i++) { n = await jelNeve(hely, utana); if (n !== nev) await varj(150); }
          if (n !== nev) hibak.push(nev + ' ≠ ' + (n || '—'));
        }
        const tiltott = await lap.ertekel("[...document.querySelectorAll(':disabled .koino-magyarazat__jel')].map((j) => j.dataset.nev).join('|')");
        if (tiltott) hibak.push('letiltott elemben: ' + tiltott);
        await lefedesFeljegyzese(lap, fedetlenGyujto);
      };
      // a jel a mező MELLETT (ugyanabban a sorban, jobbra) — nem alatta
      const mellette = async (mezo, mi) => {
        const jo = await lap.ertekel("(() => { const m = document.querySelector(" + JSON.stringify(mezo) + "); const i = m?.getBoundingClientRect();"
          + " const j = m?.parentElement.querySelector(':scope > .koino-magyarazat__jel')?.getBoundingClientRect();"
          + " return !!j && j.top < i.bottom && j.bottom > i.top && j.left >= i.right - 1; })()");
        if (!jo) hibak.push(mi + ': az ⓘ nem a mező mellett');
      };
      const bezar = async () => { await lap.ertekel("document.querySelector('.modal-panel.latható .modal-bezaro-gomb')?.click(), 'ok'"); await varj(600); };
      const K = 'kezikonyv/ablak/kuszobok/';
      const kuszobok = [['label[for$="-tamogatottsag"]', K + 'tamogatottsag'], ['label[for$="-reszvetel"]', K + 'reszvetel'],
        ['label[for$="-min-ido-ertek"]', K + 'min-ido'], ['label[for$="-max-ido-ertek"]', K + 'max-ido']];
      const nyit = (modul) => lap.ertekel("import('./js/components/modals/" + modul + ".js').then(async (m) => {"
        + " const x = new m.default('modal-kontener', { mod: 'letrehozas' }); await x.init(); x.megnyitas(); return 'nyitva'; })");
      // (1) C1 — az új gondolat
      const G = 'kezikonyv/menu/uj-gondolat/';
      await nyit('GondolatModal');
      await varVmire("!!document.querySelector('#gondolat-cim') && !!document.querySelector('label[for$=\"-tamogatottsag\"]')");
      await nezd([['.t-modal-mezo:has(> #gondolat-cim)', G + 'cim'], ['.t-modal-mezo:has(> #gondolat-tipus)', G + 'tipus'],
        ['.t-modal-mezo:has(> #gondolat-kategoria-valaszto)', G + 'kategoriak'], ['#gondolat-modal-mentes-gomb', G + 'letrehozas'], ...kuszobok]);
      await mellette('#gondolat-cim', 'az új gondolat címe');
      await mellette('#gondolat-kategoria-valaszto', 'az új gondolat kategóriái');
      await bezar();
      // (2) C1 — az új kategória és az új gondolattípus
      const KA = 'kezikonyv/menu/uj-kategoria/';
      await nyit('KategoriaModal');
      await varVmire("!!document.querySelector('#kategoria-nev') && !!document.querySelector('label[for$=\"-tamogatottsag\"]')");
      await nezd([['.k-modal-mezo:has(> #kategoria-nev)', KA + 'nev'], ['#kategoria-ikon-gomb', KA + 'ikon'], ['#kategoria-modal-mentes-gomb', KA + 'letrehozas'],
        ...kuszobok]);
      await mellette('#kategoria-nev', 'a kategória neve');
      await bezar();
      const GT = 'kezikonyv/menu/uj-gondolattipus/';
      await nyit('GondolatTipusModal');
      await varVmire("!!document.querySelector('#gondolatTipus-nev') && !!document.querySelector('label[for$=\"-tamogatottsag\"]')");
      await nezd([['.tt-modal-mezo:has(> #gondolatTipus-nev)', GT + 'nev'], ['#gondolatTipus-ikon-gomb', GT + 'ikon'],
        ['#gondolatTipus-modal-mentes-gomb', GT + 'letrehozas'], ...kuszobok]);
      await mellette('#gondolatTipus-nev', 'a gondolattípus neve');
      await bezar();
      // (3) C3 — a döntés ablakai egy valódi kártyára (a pakli a kézikönyvvel nyílik: a próba gondolatára lépünk)
      const vanKartya = await lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms)); const p = window.aktivPakli;"
        + " for (let i = 0; i < 60 && !(p?.megjelenitettKulcs && (p.kartyaPeldanyok ?? []).length); i++) await varj(250);"
        + " const { apiGet } = await import('./js/utils/apiHelper.js'); const l = await apiGet('pakli?rendezes=ido&irany=csokkeno&darab=50');"
        + " const az = (l?.kartyak ?? []).find((k) => k.cim === 'Egy gondolat')?.azonosito; if (az) await p.init(az, 'Gondolat');"
        + " const k = (p?.kartyaPeldanyok ?? []).find((x) => x?.entitas?.adatok?.cim === 'Egy gondolat'); window.__probaEntitas = k?.entitas ?? null; return !!k; })()");
      if (!vanKartya) hibak.push('a próba gondolata nincs a pakliban');
      const nyitE = (modul, beall) => lap.ertekel("import('./js/components/modals/" + modul + ".js').then(async (m) => { const e = window.__probaEntitas;"
        + " const x = new m.default('modal-kontener', " + beall + "); await x.init(); await x.megnyitas(); return 'nyitva'; })");
      // egy elem alatt (bárhol) ülő jel neve
      const jelBenne = (hely) => lap.ertekel("[...document.querySelectorAll(" + JSON.stringify(hely + ' .koino-magyarazat__jel, ' + hely + ' + .koino-magyarazat__jel') + ")].map((j) => j.dataset.nev).join('|')");
      const varjJelre = async (hely, nev, mi) => {
        let n = '';
        for (let i = 0; i < 20 && n !== nev; i++) { n = await jelBenne(hely); if (n !== nev) await varj(150); }
        if (n !== nev) hibak.push(mi + ': ' + nev + ' ≠ ' + (n || '—'));
      };
      const EJ = 'kezikonyv/kartya/menu/kuszob-ertek-javaslat/';
      await nyitE('ErtekJavaslatModal', '{ entitasId: e.entitasId, entitasTipus: e.entitasTipus }');
      await varVmire("!!document.querySelector('#ej-tamogatottsag')");
      await nezd([...kuszobok, ['#ertek-javaslat-mentes-gomb', EJ + 'mentes']]);
      await varjJelre('#ertek-javaslat-aktualis', EJ + 'aktualis', 'az érték javaslat medián-sora');
      await bezar();
      const TM = 'kezikonyv/kartya/menu/tudatpont-modositas/';
      await nyitE('TudatpontModal', '{ entitasAdatok: e }');
      await varVmire("!!document.querySelector('#tudatpont-ertek')");
      await nezd([['label[for="tudatpont-ertek"]', TM + 'pont'], ['#tudatpont-felmeno-cim', TM + 'felmenok'], ['#tudatpont-modal-mentes-gomb', TM + 'mentes']]);
      await bezar();
      const RB = 'kezikonyv/kartya/menu/reszveteli-beallitasok/';
      await nyitE('ReszveteliBeallitasokModal', '{ entitasAdatok: e }');
      await varVmire("!!document.querySelector('#reszvetel-mentes-gomb')");
      await nezd([['.szerepvalaszto__opcio:has(input[value="passziv"]) > span', RB + 'passziv'],
        ['.szerepvalaszto__opcio:has(input[value="aktiv"]) > span', RB + 'aktiv'], ['#reszvetel-mentes-gomb', RB + 'mentes']]);
      await bezar();
      // a részletes adatok: a „Hozzájárulók” és az első küszöb-sor felirata mellett az al-ablak bejegyzése (a többi küszöb-soron nincs)
      await nyitE('ReszletekModal', '{ entitas: e }');
      await varVmire("[...document.querySelectorAll('.reszletek-modal__cimke')].some((c) => c.textContent.startsWith('Hozzájárulók'))");
      const sorJele = (felirat) => lap.ertekel("(() => { const c = [...document.querySelectorAll('.reszletek-modal__sor > .reszletek-modal__cimke')]"
        + ".find((x) => [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() === " + JSON.stringify(felirat) + ");"
        + " return c ? [...c.children].filter((j) => j.classList.contains('koino-magyarazat__jel')).map((j) => j.dataset.nev).join('|') : '(nincs sor)'; })()");
      for (const [felirat, nev] of [['Hozzájárulók', 'kezikonyv/ablak/hozzajarulok'], ['Min. döntési idő', 'kezikonyv/ablak/eloszlas'], ['Max. döntési idő', '']]) {
        let n = null;
        for (let i = 0; i < 20 && n !== nev; i++) { n = await sorJele(felirat); if (n !== nev) await varj(150); }
        if (n !== nev) hibak.push('a részletes adatok „' + felirat + '” sora: ' + (nev || '(semmi)') + ' ≠ ' + (n || '—'));
      }
      await bezar();
      // (4) C2 — a szerkesztési javaslat ablaka a próba gondolatára: a típusonkénti mezők, a csomag első tétele (a második tételé
      // nincs), az indoklás és a beküldés; a tárhely és a módosítás típus- és kategória-mezője NINCS; a csomag tárhely nélkül is
      // átmegy az ellenőrzésen; és a szerepválasztó leírása a koino számítása szerint (a szavazás nem vált szerepet)
      const JA = 'kezikonyv/ablak/javaslat/';
      await lap.ertekel("import('./js/components/modals/JavaslatModal.js').then(async (m) => { const e = window.__probaEntitas;"
        + " const x = new m.default('modal-kontener', { entitasAdatok: e }); await x.init(); x.megnyitas(); window.__probaJavaslat = x; return 'nyitva'; })");
      await varVmire("!!document.querySelector('.javaslat-modal__tipus-gomb[data-tipus=\"Modositas\"]')");
      const tipusra = async (t, mire) => {
        await lap.ertekel("(document.querySelector('[data-lepes=\"2\"]:not(.javaslat-modal__lepes--rejtett) #javaslat-vissza-gomb')?.click(), 'ok')");
        await varj(200);
        await lap.ertekel("(document.querySelector('.javaslat-modal__tipus-gomb[data-tipus=\"" + t + "\"]')?.click(), 'ok')");
        if (!(await varVmire(mire))) hibak.push('a(z) ' + t + ' formája nem nyílt meg');
      };
      const KM = '#javaslat-forma-kontener > .javaslat-modal__mezo-csoport > .entitas-kereso-mezo > .entitas-kereso-mezo__cimke';
      await tipusra('Modositas', "!!document.querySelector('#javaslat-modositas-cim')");
      // ⭐⭐ D133 (2026-12-05): a típus és a kategóriák mezője a koinoban is épül (a C2-ben nem épült) — a saját ⓘ-jükkel
      await nezd([['label[for="javaslat-modositas-cim"]', JA + 'modositas/cim'],
        ['.javaslat-modal__mezo-csoport:has(> #javaslat-modositas-szoveg-kontener) > .javaslat-modal__cimke', JA + 'modositas/szoveg'],
        ['label[for="javaslat-modositas-tipus"]', JA + 'modositas/tipus'], ['label[for="javaslat-modositas-kategoria"]', JA + 'modositas/kategoriak']]);
      await tipusra('Athelyezes', "!!document.querySelector('#javaslat-forma-kontener .entitas-kereso-mezo')");
      await nezd([[KM, JA + 'athelyezes/szulo']]);
      await tipusra('Egyesites', "!!document.querySelector('#javaslat-egyesites-uj-nev')");
      await nezd([['label[for="javaslat-egyesites-uj-tipus"]', JA + 'egyesites/tipus'], ['label[for="javaslat-egyesites-uj-nev"]', JA + 'egyesites/nev'],
        [KM, JA + 'egyesites/szulo'],
        ['.javaslat-modal__mezo-csoport:has(> #javaslat-egyesites-forras-lista) > .javaslat-modal__cimke', JA + 'egyesites/forrasok'],
        ['.javaslat-modal__mezo-csoport:has(> #javaslat-egyesites-forras-lista) > .javaslat-modal__masodlagos-gomb', JA + 'egyesites/uj-forras']]);
      if (await jelBenne('#javaslat-egyesites-forras-lista')) hibak.push('a források mezőiben is van ⓘ (a lista címe magyarázza)');
      await tipusra('Csomag', "!!document.querySelector('.javaslat-modal__csomag-tetel')");
      const T1 = '.javaslat-modal__csomag-tetel:first-child';
      const muveletre = (m) => lap.ertekel("(() => { const s = document.querySelector('" + T1 + " > select'); s.value = '" + m + "';"
        + " s.dispatchEvent(new Event('change')); return 'ok'; })()");
      await muveletre('Modositas');
      await nezd([[T1 + ' > div > .entitas-kereso-mezo > .entitas-kereso-mezo__cimke', JA + 'csomag/tetel'], [T1 + ' > .javaslat-modal__cimke', JA + 'csomag/muvelet'],
        [T1 + ' > div > .javaslat-modal__cimke', JA + 'csomag/uj-cim'], [T1 + ' > .javaslat-modal__masodlagos-gomb', JA + 'csomag/tetel-eltavolitasa'],
        ['#javaslat-forma-kontener > .javaslat-modal__masodlagos-gomb', JA + 'csomag/uj-tetel']]);
      await muveletre('Athelyezes');
      await nezd([[T1 + ' > div > div > .entitas-kereso-mezo > .entitas-kereso-mezo__cimke', JA + 'csomag/uj-szulo']]);
      await lap.ertekel("(document.querySelector('#javaslat-forma-kontener > .javaslat-modal__masodlagos-gomb').click(), 'ok')");
      if (!(await varVmire("document.querySelectorAll('.javaslat-modal__csomag-tetel').length === 2"))) hibak.push('a második tétel nem jött létre');
      await varj(300);
      if (await jelBenne('.javaslat-modal__csomag-tetel:nth-child(2)')) hibak.push('a második tételben is van ⓘ (csak az első sor kap)');
      await muveletre('Torles');
      await lap.ertekel("(document.querySelector('[data-lepes=\"2\"] .javaslat-modal__tovabb-gomb').click(), 'ok')");
      await varVmire("!document.querySelector('[data-lepes=\"3\"]').classList.contains('javaslat-modal__lepes--rejtett')");
      await nezd([['.javaslat-modal__mezo-csoport:has(> #indoklas-szerkeszto-kontener) > .javaslat-modal__cimke', JA + 'indoklas'],
        ['#javaslat-beküldes-gomb', JA + 'bekuldes']]);
      if (await lap.ertekel("/tárhely/i.test(document.querySelector('.javaslat-modal').textContent) || !!document.querySelector('#egyezmeny-tarhely-kontener')"))
        hibak.push('a szerkesztési egyezmény tárhelye még ott van');
      // ⭐ a csomag tárhely nélkül is átmegy az ellenőrzésen (eddig kötelező volt) — az indoklás és a kezdő pont kitöltve
      const ellenorzes = await lap.ertekel("(async () => { const x = window.__probaJavaslat; const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " x.indoklasSzerkeszto.getTartalom = () => [{ id: 'i', tipus: 'szoveg', tartalom: 'Indoklás.' }];"
        + " document.querySelector('#javaslat-kezdo-tudatpont').value = '1';"
        + " let h = 'x'; for (let i = 0; i < 20 && h; i++) { h = x._validalas(); if (h) await varj(150); } return h ?? ''; })()");
      if (ellenorzes) hibak.push('a csomag ellenőrzése: ' + ellenorzes);
      await bezar();
      const szerep = await lap.ertekel("import('./js/components/modals/SzerepValasztoModal.js').then((m) => m.SZEREP_LEIRAS_HTML)");
      // ⭐⭐ D129 13. (2026-12-06): a két szerep magyarázata az ⓘ-ben (a választások mellett) — a lapon nincs külön leírás
      if (szerep !== '') hibak.push('a szerepválasztó leírása még a lapon: ' + JSON.stringify(String(szerep).slice(0, 80)));
      for (const x of lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK)) hibak.push('ⓘ nélkül: ' + x);
      const ok = hibak.length === 0;
      if (!ok) process.stderr.write('    (C: ' + JSON.stringify({ hibak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

proba('⭐⭐ A NAGY ⓘ-BŐVÍTÉS (D) a valódi lapon: a keresés, a rendezés, a struktúra és a síkidom ablakában minden mező és választás mellett a saját ⓘ-je (az ⓘ a választást nem indítja el) — és LAPOS rendezésből is ugrik a pakli a kártyára (a keresés találatáról és a kártya menüjéből; cél nélkül a lista marad)',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-valasztas5-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Nézet-próba']);
    await parancs(GYOKER, adat, ['gondolat', 'Alma gondolat', 'az alma szövege']);
    await parancs(GYOKER, adat, ['gondolat', 'Körte gondolat', 'a körte szövege']);
    const PORT = 8059;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const jelNeve = (hely, utana) => lap.ertekel(utana
        ? "(() => { const s = document.querySelector(" + JSON.stringify(hely) + ")?.nextElementSibling; return s?.classList.contains('koino-magyarazat__jel') ? s.dataset.nev : ''; })()"
        : '((e) => e ? [...e.children, ...(e.nextElementSibling?.classList.contains(\'koino-magyarazat__jel--gomb-utan\') ? [e.nextElementSibling] : [])] : [])(document.querySelector(' + JSON.stringify(hely) + '))'
          + ".filter((c) => c.classList.contains('koino-magyarazat__jel')).map((c) => c.dataset.nev).join('|')");
      const hibak = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista) => {
        for (const [hely, nev, utana] of lista) {
          let n = '';
          for (let i = 0; i < 20 && n !== nev; i++) { n = await jelNeve(hely, utana); if (n !== nev) await varj(150); }
          if (n !== nev) hibak.push(nev + ' ≠ ' + (n || '—'));
        }
        const tiltott = await lap.ertekel("[...document.querySelectorAll(':disabled .koino-magyarazat__jel')].map((j) => j.dataset.nev).join('|')");
        if (tiltott) hibak.push('letiltott elemben: ' + tiltott);
        await lefedesFeljegyzese(lap, fedetlenGyujto);
      };
      const zar = () => lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " document.querySelector('.koino-magyarazat__bezar')?.click();"
        + " for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++) { Modal.legfelsoModalBezarasa(); await varj(300); } return 'ok'; })");
      // a fő menü egy pontja — a valódi úton (a menüpont gombja)
      const menubol = (felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " const keres = () => [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " if (!keres()) { document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600); }"
        + " const p = keres(); p?.click(); return !!p; })()");
      // egy ⓘ megnyomása: a SAJÁT buborékja nyílik (a címe), és a választás nem indul el (a `mi` kifejezés előtte és utána ugyanaz)
      const jelreKattint = async (hely, cim, mi, nev) => {
        const elotte = await lap.ertekel(mi);
        await lap.ertekel("(document.querySelector(" + JSON.stringify(hely + ' .koino-magyarazat__jel, ' + hely + ' + .koino-magyarazat__jel') + ")?.click(), 'ok')");
        let c = null;
        for (let i = 0; i < 20 && c !== cim; i++) { c = await lap.ertekel("document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__cim')?.textContent ?? null"); if (c !== cim) await varj(200); }
        if (c !== cim) hibak.push(nev + ': a buborék címe ' + JSON.stringify(c));
        const utana = await lap.ertekel(mi);
        if (JSON.stringify(utana) !== JSON.stringify(elotte)) hibak.push(nev + ': az ⓘ elindította a választást (' + JSON.stringify(elotte) + ' → ' + JSON.stringify(utana) + ')');
        await lap.ertekel("(document.querySelector('.koino-magyarazat__bezar')?.click(), 'ok')");
        await varj(200);
      };
      // a próba két gondolatának azonosítója (a program lapos listájából)
      const azonositok = await lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms)); const p = window.aktivPakli;"
        + " for (let i = 0; i < 60 && !(p?.megjelenitettKulcs && (p.kartyaPeldanyok ?? []).length); i++) await varj(250);"
        + " const { apiGet } = await import('./js/utils/apiHelper.js'); const l = await apiGet('pakli?rendezes=ido&irany=csokkeno&darab=50');"
        + " const az = (c) => (l?.kartyak ?? []).find((k) => k.cim === c)?.azonosito ?? null; return { alma: az('Alma gondolat'), korte: az('Körte gondolat') }; })()");
      if (!azonositok?.alma || !azonositok?.korte) throw new Error('a próba gondolatai nincsenek meg: ' + JSON.stringify(azonositok));
      const kivalasztott = "(() => { const p = window.aktivPakli; return { mod: p.rendezesMod, kivalasztott: p.allapot.kivalasztottEntitasId ?? null }; })()";
      const laposra = async () => {
        await lap.ertekel("(window.aktivPakli.rendezesBeallitasa('ido', 'csokkeno', null), 'ok')");
        if (!(await varVmire("window.aktivPakli.rendezesMod === 'ido' && (window.aktivPakli.lapositottLista ?? []).length > 0 && (window.aktivPakli.kartyaPeldanyok ?? []).length > 0")))
          hibak.push('a lapos lista nem jött létre');
      };

      // (1) A KERESÉS — a mező (mellette), a három pipa, a találatok első sora (csak az első)
      const KE = 'kezikonyv/menu/kereses/';
      if (!(await menubol('Keresés'))) hibak.push('nincs „Keresés” menüpont');
      await varVmire("!!document.querySelector('.modal-panel.latható #kereses-mezo')");
      await nezd([['#kereses-mezo', KE + 'szoveg', true], ['.kereses-modal__tipus-pipa:has(> #kereses-tipus-gondolat)', KE + 'gondolat'],
        ['.kereses-modal__tipus-pipa:has(> #kereses-tipus-kategoria)', KE + 'kategoria'], ['.kereses-modal__tipus-pipa:has(> #kereses-tipus-gondolattipus)', KE + 'gondolattipus']]);
      const mellette = await lap.ertekel("(() => { const m = document.querySelector('#kereses-mezo'); const i = m?.getBoundingClientRect();"
        + " const j = m?.nextElementSibling?.classList.contains('koino-magyarazat__jel') ? m.nextElementSibling.getBoundingClientRect() : null;"
        + " const d = m?.parentElement.getBoundingClientRect();"
        + " return !!j && j.top < i.bottom && j.bottom > i.top && j.left >= i.right - 1 && i.width > d.width * 0.8; })()");
      if (!mellette) hibak.push('a keresés mezőjének ⓘ-je nem a mező mellett (vagy a mező nem tölti ki a sort)');
      // az ⓘ a pipát nem kapcsolja át
      await jelreKattint('.kereses-modal__tipus-pipa:has(> #kereses-tipus-kategoria)', '🏷️ Kategória',
        "document.querySelector('#kereses-tipus-kategoria').checked", 'a kategória pipája');
      await lap.ertekel("(() => { const m = document.querySelector('.modal-panel.latható #kereses-mezo'); m.value = 'gondolat'; m.dispatchEvent(new Event('input')); return 'ok'; })()");
      if (!(await varVmire("document.querySelectorAll('#kereses-lista > .kereses-modal__elem').length >= 2")))
        hibak.push('a keresés nem hozott legalább két találatot');
      await nezd([['#kereses-lista > .kereses-modal__elem:first-child', KE + 'talalat']]);
      await varj(300);
      if (await lap.ertekel("document.querySelectorAll('#kereses-lista .koino-magyarazat__jel').length") !== 1)
        hibak.push('a találatok közül nem csak az első sor kapott ⓘ-t');
      await zar();

      // (2) ⭐ LAPOS rendezésből ugrás a keresés találatáról (a fő menü útja — `foMenu.js` → `ugrasKartyara`)
      await laposra();
      await menubol('Keresés');
      await varVmire("!!document.querySelector('.modal-panel.latható #kereses-mezo')");
      await lap.ertekel("(() => { const m = document.querySelector('.modal-panel.latható #kereses-mezo'); m.value = 'Körte'; m.dispatchEvent(new Event('input')); return 'ok'; })()");
      if (!(await varVmire("[...document.querySelectorAll('.modal-panel.latható #kereses-lista .kereses-modal__cim')].some((c) => c.textContent === 'Körte gondolat')")))
        hibak.push('a keresés nem találta a „Körte gondolat”-ot');
      await lap.ertekel("([...document.querySelectorAll('.modal-panel.latható #kereses-lista .kereses-modal__cim')].find((c) => c.textContent === 'Körte gondolat')?.click(), 'ok')");
      if (!(await varVmire(kivalasztott + ".mod === 'hierarchikus' && " + kivalasztott + ".kivalasztott === " + JSON.stringify(azonositok.korte))))
        hibak.push('lapos rendezésből a keresés találata nem ugrott: ' + JSON.stringify(await lap.ertekel(kivalasztott)));
      await zar();

      // (3) ⭐ LAPOS rendezésből ugrás a kártya menüjéből (a kártya újratöltője célt ad) — és cél nélkül a lista marad
      await laposra();
      await lap.ertekel("(window.aktivPakli.kartyaPeldanyok[0].onUjratoltes(), 'ok')");
      await varj(1500);
      if ((await lap.ertekel(kivalasztott)).mod !== 'ido') hibak.push('cél nélküli újratöltés a lapos listát hierarchikusra váltotta');
      await lap.ertekel("(window.aktivPakli.kartyaPeldanyok[0].onUjratoltes(" + JSON.stringify(azonositok.alma) + ", 'Gondolat'), 'ok')");
      if (!(await varVmire(kivalasztott + ".mod === 'hierarchikus' && " + kivalasztott + ".kivalasztott === " + JSON.stringify(azonositok.alma))))
        hibak.push('lapos rendezésből a kártya menüjének ugrása nem ugrott: ' + JSON.stringify(await lap.ertekel(kivalasztott)));

      // (4) A RENDEZÉS — a négy mód, a „Sorrend” (a csoport címénél), az „Alkalmaz”; az ⓘ a rádiót nem váltja
      const RE = 'kezikonyv/menu/rendezes/';
      await menubol('Rendezés');
      await varVmire("!!document.querySelector('.rendezes-modal')");
      await nezd([['.rendezes-modal__opcio:has(> input[value="hierarchikus"])', RE + 'hierarchikus'], ['.rendezes-modal__opcio:has(> input[value="ido"])', RE + 'ido'],
        ['.rendezes-modal__opcio:has(> input[value="sajatPont"])', RE + 'sajat-pont'], ['.rendezes-modal__opcio:has(> input[value="agazatiPont"])', RE + 'agazati-pont'],
        ['.rendezes-modal__irany > .rendezes-modal__legend', RE + 'sorrend'], ['.modal-panel:has(.rendezes-modal) .modal-gomb--elsodleges', RE + 'alkalmaz']]);
      await jelreKattint('.rendezes-modal__opcio:has(> input[value="sajatPont"])', '🌟 Saját tudatpont (közvetlen)',
        "document.querySelector('input[name=\"rendezes-mod\"]:checked')?.value", 'a saját tudatpont rádiója');
      await zar();

      // (5) A STRUKTÚRA és (6) A SÍKIDOM — a három vezérlő gomb, az ⓘ a gomb sarkában (a gomb mérete marad), és az ⓘ nem nagyít
      // ⭐⭐ D135: a síkidom a „👁️ Nézetek” ablakból nyílik (a fő menü külön pontja ide olvadt) — a sora „▶ Megnyitás” gombjával
      const sikidomNezetekbol = async () => {
        await menubol('Nézetek…');
        const GOMB = '.koino-nezet-ablak .koino-nezet__elem[data-nezet="sikidom"] button[data-muvelet="megnyit"]';
        if (!(await varVmire('!!document.querySelector(' + JSON.stringify(GOMB) + ')'))) hibak.push('a Nézetek ablakában nincs a síkidom megnyitása');
        await lap.ertekel('(document.querySelector(' + JSON.stringify(GOMB) + ').click(), "ok")');
      };
      for (const [felirat, modul, elotag, nev] of [['Struktúra nézet', 'StrukturaModal', 'struktura', 'kezikonyv/menu/struktura/'],
        ['Síkidom', 'SikidomModal', 'sikidom', 'kezikonyv/menu/nezetek/sikidom/']]) {
        await lap.ertekel("import('./js/components/modals/" + modul + ".js').then(({ default: M }) => { if (!M.prototype.__szamolt) { const e = M.prototype._zoomKozeppontra;"
          + " M.prototype._zoomKozeppontra = function (...a) { window.__zoomDb = (window.__zoomDb ?? 0) + 1; return e.apply(this, a); }; M.prototype.__szamolt = true; }"
          + " window.__zoomDb = 0; return 'ok'; })");
        if (elotag === 'sikidom') await sikidomNezetekbol(); else await menubol(felirat);
        if (!(await varVmire("!!document.querySelector('#" + elotag + "-nezet:not([hidden]) #" + elotag + "-zoom-be-gomb')", 120))) hibak.push(felirat + ': nem nyílt meg');
        await nezd([['#' + elotag + '-zoom-be-gomb', nev + 'nagyitas'], ['#' + elotag + '-zoom-ki-gomb', nev + 'kicsinyites'], ['#' + elotag + '-illesztes-gomb', nev + 'egesz']]);
        const sarok = await lap.ertekel("(() => { const g = document.querySelector('#" + elotag + "-zoom-be-gomb'); const j = g?.querySelector('.koino-magyarazat__jel');"
          + " const gr = g?.getBoundingClientRect(); const jr = j?.getBoundingClientRect();"
          + " return !!j && getComputedStyle(j).position === 'absolute' && Math.round(gr.height) === 44 && jr.left < gr.left + 8 && jr.top < gr.top + 8; })()");
        if (!sarok) hibak.push(felirat + ': az ⓘ nem a gomb sarkában (vagy a gomb mérete változott)');
        await jelreKattint('#' + elotag + '-zoom-be-gomb', '＋ Nagyítás', 'window.__zoomDb', felirat + ' nagyítása');
        // (a mérő maga: a gomb megnyomása számol)
        await lap.ertekel("(document.querySelector('#" + elotag + "-zoom-be-gomb').click(), 'ok')");
        if ((await lap.ertekel('window.__zoomDb')) !== 1) hibak.push(felirat + ': a nagyítás mérője nem számolt (' + (await lap.ertekel('window.__zoomDb')) + ')');
        // ⭐⭐ D129 13. (Csaba, 2026-12-06: csak az ⓘ magyaráz): a súgó-sorban csak az ⓘ áll — a mozdulatokat a buborék mondja el
        if (elotag === 'sikidom') {
          const sugo = await lap.ertekel("(() => { const s = document.querySelector('.sikidom-modal__sugo'); return s ? { jel: !!s.querySelector('.koino-magyarazat__jel'),"
            + " szoveg: [...s.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() } : null; })()");
          if (!sugo?.jel || sugo.szoveg) hibak.push('a síkidom súgó-sora: ' + JSON.stringify(sugo));
        }
        await zar();
      }
      for (const x of lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK)) hibak.push('ⓘ nélkül: ' + x);
      const ok = hibak.length === 0;
      if (!ok) process.stderr.write('    (D: ' + JSON.stringify({ hibak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// A bővítés vége — a csak fájl-szinten nézett ablakok a valódi lapon: a koino-verzió kártya „🧬 Kód” füle (a telepítés gombja és
// a kód elhozása), a telepítés a kártyáról, a bekapcsolódás, a nézet-kártya „👁️ Kód” füle, a nézet bekapcsolása, a nézetek listája
// és a „További tudatpontok”. A kártyák valódiak (`koinoverzio`, `nezet uj`); ahol egy ÁLLAPOT egy próba-koinoban nem áll elő (a
// kártyán épp a futó program van; a létrehozó már tagja a gyermeknek; a kód megvan; 100-nál kevesebb tudatpont), a próba a program
// VALÓDI válaszát módosítja a lapon (`fetch`) — a rajzolás és az ⓘ-k a lapé. És a lefedettség: minden ablakban minden választás
// mellett ⓘ (a kivételekkel).
// ===== ⭐⭐ D135: A NÉZETEK EGY HELYEN — a valódi lapon =====
//
// Csaba (2026-12-07): „nem vólna fő nézet, hanem csak alap értelmezett”. A fő menüben nincs külön „Síkidom nézet” és „Világtérkép”; a
// „👁️ Nézetek” ablak a programmal jötteket is mutatja (a készülő világtérképet gomb nélkül), minden sor és gomb mellett a saját ⓘ-je; a
// síkidom innen nyílik; az „☆ Alapértelmezett” után a lap ÚJRATÖLTVE a síkidommal nyílik meg (koinonként — a programnál a jegyzékben),
// a pakli visszaállítása után a paklival. Rontás: (a) a fő menü régi pontjai maradnak → bukik (menu); (b) az induláskori megnyitás
// elmarad → bukik (indulas); (c) az alapértelmezett gombjának ⓘ-je kimarad → bukik (lefedes); (d) a készülő nézetnek gombja van → bukik (keszul);
// ⭐⭐ D137 5. (Csaba, 2026-12-12: „Igen, csak azok”): (e) egy bekapcsolt nézet-kártya sorában „☆ Alapértelmezett” is van → bukik (kartyaNemAlap).
proba('⭐⭐ D135 a valódi lapon: a „👁️ Nézetek” ablak a programmal jöttekkel (a készülő gomb nélkül, minden választás mellett ⓘ), a fő menüben nincs külön síkidom és világtérkép; az „☆ Alapértelmezett” síkidommal a lap újratöltve azzal nyílik, a paklival újra a paklival',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-nezetek-lap-');
    const A = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    await programMasolata(A);
    await parancs(A, adat, ['koino', 'Nézetek-próba']);
    await parancs(A, adat, ['gondolat', 'Egy gondolat', 'a szövege']);
    const PORT = 8099;
    const f = spawn(process.execPath, [join(A, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      const CIM = 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs;
      lap = await fejNelkuliLap(chrome, CIM);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const jelVan = (hely, nev) => varVmire('!!((e, s) => e && (e.querySelector(s) || (e.nextElementSibling?.matches(s) ? e.nextElementSibling : null)))(document.querySelector(' + JSON.stringify(hely) + '), '
        + JSON.stringify('.koino-magyarazat__jel[data-nev="' + nev + '"]') + ')', 20);
      const N = 'kezikonyv/menu/nezetek';
      const hianyzik = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista) => { for (const [hely, nev] of lista) if (!(await jelVan(hely, nev))) hianyzik.push(nev);
        await lefedesFeljegyzese(lap, fedetlenGyujto); };
      // (0) ⭐⭐ D137 5.: egy feltöltött és BEKAPCSOLT nézet-kártya — a sorában megnyitás van, alapértelmezett nincs (lent, a (2)-ben)
      const kartyas = await lap.ertekel("(async () => { const k = new URLSearchParams(location.search).get('kulcs');"
        + " const h = { 'Content-Type': 'application/json', 'X-Koino-Kulcs': k };"
        + " const f = await (await fetch('/api/nezet', { method: 'POST', headers: h, body: JSON.stringify({ cim: 'Kártyás nézet', leiras: 'x', pont: 5,"
        + " nev: 'k.html', adat: btoa('<!-- koino-nezet {\"nev\":\"k\",\"felulet\":1,\"kerdesek\":[]} --><!doctype html><p>k</p>') }) })).json();"
        + " const b = await fetch('/api/nezet/be', { method: 'POST', headers: h, body: JSON.stringify({ kartya: f.kartya, lenyomat: f.kod?.lenyomat }) });"
        + " return { kartya: f.kartya ?? null, be: b.status }; })()");
      // (1) a fő menü: a „Nézetek…” van, a „Síkidom nézet” és a „Világtérkép” nincs
      const menu = await lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600);"
        + " const f = [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont__felirat')].map((x) => x.textContent.trim());"
        + " const p = [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')].find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === 'Nézetek…');"
        + " p?.click(); return { nezetek: f.includes('Nézetek…'), sikidom: f.includes('Síkidom nézet'), vilag: f.includes('Világtérkép') }; })()");
      // (2) a „👁️ Nézetek” ablak: a programmal jöttek sorai, a gombok, az ⓘ-k
      const SOR = (n) => '.koino-nezet-ablak .koino-nezet__elem[data-nezet="' + n + '"]';
      await varVmire('!!document.querySelector(' + JSON.stringify(SOR('sikidom') + ' button[data-muvelet="alap"]') + ')');
      await nezd([['.modal-panel.latható .modal-cim', N], [SOR('pakli') + ' strong', N + '/pakli'], [SOR('sikidom') + ' strong', N + '/sikidom'],
        [SOR('vilagterkep') + ' strong', N + '/vilagterkep'], [SOR('pakli') + ' button[data-muvelet="megnyit"]', N + '/megnyitas'],
        [SOR('sikidom') + ' button[data-muvelet="alap"]', N + '/alapertelmezett']]);
      const sorok = await lap.ertekel("(() => { const s = (n) => document.querySelector('.koino-nezet-ablak .koino-nezet__elem[data-nezet=\"' + n + '\"]');"
        + " return { pakliAlap: /alapértelmezett/.test(s('pakli')?.textContent ?? '') && !s('pakli')?.querySelector('button[data-muvelet=\"alap\"]'),"
        + " vilagGomb: s('vilagterkep')?.querySelectorAll('button').length ?? -1, vilagKeszul: /készül/.test(s('vilagterkep')?.textContent ?? ''),"
        + " kartyaSor: (() => { const r = [...document.querySelectorAll('.koino-nezet-ablak .koino-nezet__elem:not([data-nezet]):not([data-modul])')]"
        + ".find((x) => /Kártyás nézet/.test(x.textContent)); return r ? { megnyit: !!r.querySelector('button[data-muvelet=\"megnyit\"]'),"
        + " alap: !!r.querySelector('button[data-muvelet=\"alap\"]') } : null; })(),"
        + " modulSor: (() => { const r = [...document.querySelectorAll('.koino-nezet-ablak .koino-nezet__elem[data-modul]')]"
        + ".find((x) => /Kártyás nézet/.test(x.textContent)); return r ? { megnyit: !!r.querySelector('button[data-muvelet=\"megnyit\"]'),"
        + " alap: !!r.querySelector('button[data-muvelet=\"alap\"]') } : null; })() }; })()");
      // (3) a síkidom legyen az alapértelmezett — a sor jelet kap
      await lap.ertekel('(document.querySelector(' + JSON.stringify(SOR('sikidom') + ' button[data-muvelet="alap"]') + ').click(), "ok")');
      const sikAlap = await varVmire('/alapértelmezett/.test(document.querySelector(' + JSON.stringify(SOR('sikidom')) + ')?.textContent ?? "")'
        + ' && !!document.querySelector(' + JSON.stringify(SOR('pakli') + ' button[data-muvelet="alap"]') + ')');
      await nezd([[SOR('pakli') + ' button[data-muvelet="alap"]', N + '/alapertelmezett']]);
      // (4) a lap újratöltve: a síkidom nyílik meg magától. (Az „Az adataid” első-megnyitás kérdését egy visszatérő e-ember már kihagyta:
      // a böngésző jegyzi meg, ugyanabban a lapban. Ha nem hagyta ki, a kérdés a síkidom fölött áll — a D135 ③b próbája.)
      await lap.ertekel("(async () => { const k = new URLSearchParams(location.search).get('kulcs');"
        + " const en = await (await fetch('/api/en', { headers: { 'X-Koino-Kulcs': k } })).json();"
        + " localStorage.setItem('koino-profil-kihagyva:' + en.koino, '1'); location.reload(); return 'ok'; })()").catch(() => null);
      await varj(1500);
      const indulas = await varVmire("!!document.querySelector('#sikidom-nezet:not([hidden]) #sikidom-zoom-be-gomb')", 120);
      const diag = indulas ? null : await lap.ertekel("(async () => { const k = new URLSearchParams(location.search).get('kulcs');"
        + " const v = await (await fetch('/api/nezetek', { headers: { 'X-Koino-Kulcs': k } })).json();"
        + " return { alap: v.alap, ablakok: [...document.querySelectorAll('.modal-panel.latható .modal-cim')].map((x) => x.textContent),"
        + " vaszon: !!document.querySelector('#sikidom-vaszon'), nezet: document.querySelector('#sikidom-nezet')?.hidden ?? 'nincs' }; })()");
      // (5) vissza a paklira (a síkidom ✕-e — D135 ③b óta a pakli helyén áll), és az alapértelmezett újra a pakli → az újratöltés a paklival
      await lap.ertekel("(document.querySelector('.koino-nezet-futas--beepitett .koino-nezet-futas__bezar')?.click(), 'ok')");
      await lap.ertekel("fetch('/api/nezet/alap', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Koino-Kulcs': new URLSearchParams(location.search).get('kulcs') }, body: JSON.stringify({ nezet: 'pakli' }) }).then((v) => v.status)");
      await lap.ertekel('(location.reload(), "ok")').catch(() => null);
      await varj(1500);
      await varVmire("!!document.querySelector('#pakli .pakli-kartya')", 120);
      await varj(1500);
      const pakliIndulas = await lap.ertekel("!document.querySelector('#sikidom-vaszon') && !document.querySelector('.modal-panel.latható')");
      const fedetlen = lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK);
      const jo = { menu: menu?.nezetek === true && menu.sikidom === false && menu.vilag === false, mindHelyen: hianyzik.length === 0,
        lefedes: fedetlen.length === 0, pakliAlap: sorok?.pakliAlap === true, keszul: sorok?.vilagGomb === 0 && sorok?.vilagKeszul === true,
        // ⭐ D137 11. (2026-12-14): a bekapcsolt kártyás nézet a KÖNYVTÁRBAN áll (megnyitható, nem lehet alapértelmezett) — a koino
        // nézet-kártyáinak külön sora (a polc) nincs az ablakban
        kartyaNemAlap: kartyas?.be === 200 && sorok?.kartyaSor === null
          && sorok?.modulSor?.megnyit === true && sorok.modulSor.alap === false,
        sikAlap, indulas, pakliIndulas };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D135: ' + JSON.stringify({ jo, menu, sorok, kartyas, hianyzik, fedetlen, diag }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D135 ③b: A SÍKIDOM A PAKLI HELYÉN — a valódi lapon =====
//
// Csaba (2026-12-11): „A pakli helyére, sorban”. A síkidom nem ablak: a pakli helyén áll (a lap közös nézet-keretében —
// `koinoNezetKeret.js`), az alsó sávig ér, és egy menüből nyíló ablak (a Keresés) FÖLÖTTE nyílik — nem cseréli ki (az ablak korában
// kicserélte, a takarítása nélkül; a próba lelete induláskor az „Az adataid” kérdéssel). Induláskor az alapértelmezett síkidom a kérdés
// ALATT nyílik. Ha egy kártyára lépnek, a pakli kerül elő (a síkidom takarítása lefut), és a Vissza (↩) visszahozza; a ✕ a paklira
// visz (a takarítással); egy rendezés-állapotra visszalépve is a pakli jön elő. Egy második síkidom (a kártya menüjéé) az elsőt váltja
// (egy vászon marad, az első takarítása lefut). A tér fölött nyitva a tér félreáll, a bezárás után a pakli jön elő.
// Rontás: (a) a síkidom újra ablak → bukik (indulas, lapon); (b) az alapértelmezett nyitott ablak mellett nem nyílik → bukik (indulas);
// (c) egy kártyára lépve a síkidom marad → bukik (ugras); (d) a doboz nem ér az alsó sávig → bukik (lapon); (e) a második síkidom előtt
// az első nem zárul → bukik (csere); (f) a bezáráskor a takarítás nem fut → bukik (ugras, bezar); (g) a vissza/előre rendezés-állapota
// a síkidomot fent hagyja → bukik (rendezes); (h) a tér nem áll félre → bukik (ter).
proba('⭐⭐ D135 ③b a valódi lapon: a síkidom a pakli helyén (nem ablak), az alsó sávig — induláskor az „Az adataid” fölötte, a Keresés is fölötte nyílik; egy kártyára lépve a pakli jön elő (a takarítással), a Vissza visszahozza, a ✕ és a rendezés-állapot a paklit hozza; a második síkidom az elsőt váltja; a tér félreáll',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-sikidom-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Síkidom-próba']);
    await parancs(GYOKER, adat, ['gondolat', 'Alma gondolat', 'az alma szövege']);
    await parancs(GYOKER, adat, ['gondolat', 'Körte gondolat', 'a körte szövege']);
    const PORT = 8098;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      const CIM = 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs;
      lap = await fejNelkuliLap(chrome, CIM);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const menubol = (felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " const keres = () => [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " if (!keres()) { document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600); }"
        + " const p = keres(); p?.click(); return !!p; })()");
      const azonositok = await lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms)); const p = window.aktivPakli;"
        + " for (let i = 0; i < 60 && !(p?.megjelenitettKulcs && (p.kartyaPeldanyok ?? []).length); i++) await varj(250);"
        + " const { apiGet } = await import('./js/utils/apiHelper.js'); const l = await apiGet('pakli?rendezes=ido&irany=csokkeno&darab=50');"
        + " const az = (c) => (l?.kartyak ?? []).find((k) => k.cim === c)?.azonosito ?? null; return { alma: az('Alma gondolat'), korte: az('Körte gondolat') }; })()");
      if (!azonositok?.alma || !azonositok?.korte) throw new Error('a próba gondolatai nincsenek meg: ' + JSON.stringify(azonositok));
      const DOBOZ = '.koino-nezet-futas--beepitett[data-nezet="sikidom"]';
      const KESZ = "!!document.querySelector('" + DOBOZ + " #sikidom-nezet:not([hidden])')";
      const URES = "!document.querySelector('.koino-nezet-futas') && !document.getElementById('pakli').hidden";
      const ALLAS = "(() => { const d = document.querySelector('" + DOBOZ + "');"
        + " return { doboz: !!d && !d.hidden, dobozok: document.querySelectorAll('.koino-nezet-futas').length,"
        + " vasznak: document.querySelectorAll('#sikidom-vaszon').length, ablakban: !!document.querySelector('.modal-panel #sikidom-vaszon'),"
        + " pakli: !document.getElementById('pakli').hidden, ablak: document.querySelector('.modal-panel.latható .modal-cim')?.textContent ?? null }; })()";
      // a síkidom takarítása lefutott (az ablak-figyelője le, a csomópont-tára üres) — a fejlesztői fogantyún át (127.0.0.1)
      const takaritva = (nev) => "(() => { const s = window." + nev + "; return !!s && s._ablakMeretezoBound === null && s._tar.size === 0; })()";
      const BEZAR = "(document.querySelector('" + DOBOZ + " .koino-nezet-futas__bezar')?.click(), 'ok')";
      // ⚠️ csak a LÁTHATÓ ablakban: egy bezárt ablak rejtve a közös dobozban marad, amíg a következő ki nem cseréli — a próba különben az
      // előző (rejtett) „👁️ Nézetek” gombját nyomná meg, mialatt az új még töltődik (és az új nyitva maradna)
      const GOMB = '.modal-panel.latható .koino-nezet-ablak .koino-nezet__elem[data-nezet="sikidom"] button[data-muvelet="megnyit"]';
      const nyitasok = [];
      const nezetekbol = async () => {
        const menupont = await menubol('Nézetek…');
        const gomb = await varVmire('!!document.querySelector(' + JSON.stringify(GOMB) + ')');
        const ablak = gomb ? null : await lap.ertekel("[...document.querySelectorAll('.modal-panel.latható .modal-cim')].map((c) => c.textContent).join('|')"
          + " + ' / menü: ' + !!document.querySelector('#hamburger-menu-kontener .hamburger-menu-pont')");
        await lap.ertekel('(document.querySelector(' + JSON.stringify(GOMB) + ')?.click(), "ok")');
        const kesz = await varVmire(KESZ, 120);
        nyitasok.push({ menupont, gomb, ablak, kesz });
        return kesz;
      };

      // (1) a síkidom az alapértelmezett, a lap újratöltve — az „Az adataid” kérdés (a próba nem hagyta ki) FÖLÖTTE, a síkidom alatta
      await lap.ertekel("fetch('/api/nezet/alap', { method: 'POST', headers: { 'Content-Type': 'application/json',"
        + " 'X-Koino-Kulcs': new URLSearchParams(location.search).get('kulcs') }, body: JSON.stringify({ nezet: 'sikidom' }) }).then((v) => v.status)");
      await lap.ertekel('(location.reload(), "ok")').catch(() => null);
      await varj(1500);
      await varVmire(KESZ, 120);
      await varVmire("/Az adataid/.test(document.querySelector('.modal-panel.latható .modal-cim')?.textContent ?? '')", 20);
      const indulas = await lap.ertekel(ALLAS);

      // (2) a kérdés bezárva: a síkidom a pakli helyén marad, és a doboza (a vászna) az alsó sáv tetejéig ér
      await adataidBezarasa(lap);
      const lapon = await lap.ertekel("(() => { const d = document.querySelector('" + DOBOZ + "'); const n = document.getElementById('sikidom-nezet');"
        + " const v = document.getElementById('sikidom-vaszon'); const a = document.querySelector('.also-sav').getBoundingClientRect();"
        + " if (!d || !n || !v) return null; const dr = d.getBoundingClientRect(); const nr = n.getBoundingClientRect();"
        + " return { alja: Math.round(dr.bottom - a.top), nezetAlja: Math.round(nr.bottom - a.top), magas: Math.round(nr.height),"
        + " vaszon: v.width > 0 && v.height > 0, maradt: !!document.querySelector('" + DOBOZ + " #sikidom-vaszon') }; })()");

      // (3) a Keresés a síkidom FÖLÖTT nyílik (ugyanaz a síkidom marad alatta); a találatra lépve a pakli jön elő, a síkidom takarításával
      await lap.ertekel("(window.__elso = window._debug_sikidom, 'ok')");
      const megnyitva = await lap.ertekel("typeof window.__elso?._ablakMeretezoBound === 'function'");
      await menubol('Keresés');
      await varVmire("!!document.querySelector('.modal-panel.latható #kereses-mezo')");
      const keresesFolott = await lap.ertekel(ALLAS);
      const ugyanaz = await lap.ertekel("window._debug_sikidom === window.__elso && document.getElementById('sikidom-vaszon')?.isConnected === true");
      await lap.ertekel("(() => { const m = document.querySelector('.modal-panel.latható #kereses-mezo'); m.value = 'Körte'; m.dispatchEvent(new Event('input')); return 'ok'; })()");
      await varVmire("[...document.querySelectorAll('.modal-panel.latható #kereses-lista .kereses-modal__cim')].some((c) => c.textContent === 'Körte gondolat')");
      await lap.ertekel("([...document.querySelectorAll('.modal-panel.latható #kereses-lista .kereses-modal__cim')].find((c) => c.textContent === 'Körte gondolat')?.click(), 'ok')");
      await varVmire("window.aktivPakli?.allapot?.kivalasztottEntitasId === " + JSON.stringify(azonositok.korte) + " && " + URES);
      await varj(500);
      const ugras = await lap.ertekel(ALLAS);
      const ugrasTakaritva = await lap.ertekel(takaritva('__elso'));

      // (4) a Vissza (↩) a síkidomot hozza vissza
      await lap.ertekel("(document.getElementById('tortenet-vissza-gomb').click(), 'ok')");
      const vissza = await varVmire(KESZ, 120);

      // (5) a ✕ a paklira visz (a takarítással)
      await lap.ertekel("(window.__masodik = window._debug_sikidom, 'ok')");
      await lap.ertekel(BEZAR);
      await varVmire(URES);
      const bezar = { allas: await lap.ertekel(ALLAS), takaritva: await lap.ertekel(takaritva('__masodik')) };

      // (6) egy rendezés-állapot (idő szerint), utána a síkidom — és a Vissza a rendezés-állapotra: a pakli jön elő
      await lap.ertekel("window.aktivPakli.rendezesBeallitasa('ido', 'csokkeno', null).then(() => 'ok')");
      await varj(800);
      await nezetekbol();
      await lap.ertekel("(document.getElementById('tortenet-vissza-gomb').click(), 'ok')");
      await varVmire(URES, 40);
      await varj(500);
      const rendezes = { allas: await lap.ertekel(ALLAS), mod: await lap.ertekel('window.aktivPakli.rendezesMod') };

      // (7) a második síkidom (a kártya menüjének síkidomja — ugyanaz a hívás, mint a menüponté) az elsőt váltja
      await nezetekbol();
      await lap.ertekel("(window.__harmadik = window._debug_sikidom, 'ok')");
      await lap.ertekel("window.aktivPakli.kartyaPeldanyok[0]._agSikidomMegnyitasa().then(() => 'ok')");
      await varVmire('window._debug_sikidom !== window.__harmadik && ' + KESZ, 120);
      const csere = { allas: await lap.ertekel(ALLAS), takaritva: await lap.ertekel(takaritva('__harmadik')),
        horgony: await lap.ertekel('window._debug_sikidom?.horgonyEntitasId ?? null') };

      // (8) a tér fölött nyitva a tér félreáll (és a ☰ a fő menüre vált — D138 ④); a bezárás után a pakli jön elő. ⭐⭐ D138 ④: a tér
      // ☰-jában nincs „Nézetek…” (az a koinón belüli pont) — a nézetek ablakát a próba a kódból nyitja, a téren állva
      await lap.ertekel(BEZAR);
      await varVmire(URES);
      await menubol('A tér — a koinoim');
      await varVmire("!document.getElementById('ter').hidden");
      await lap.ertekel("import('./js/koinoNezet.js').then((m) => m.nezetekMegnyitasa()).then(() => 'nyitva')");
      await varVmire('!!document.querySelector(' + JSON.stringify(GOMB) + ')');
      await lap.ertekel('(document.querySelector(' + JSON.stringify(GOMB) + ')?.click(), "ok")');
      await varVmire(KESZ, 120);
      const terFolott = await lap.ertekel("(() => ({ ter: document.getElementById('ter').hidden, terMenu: document.getElementById('ter-menu-kontener').hidden,"
        + " foMenu: !document.getElementById('hamburger-menu-kontener').hidden, doboz: !!document.querySelector('" + DOBOZ + "') }))()");
      await lap.ertekel(BEZAR);
      await varVmire(URES);
      const terUtan = await lap.ertekel("(() => ({ pakli: !document.getElementById('pakli').hidden, ter: document.getElementById('ter').hidden }))()");

      const jo = {
        indulas: indulas?.doboz === true && indulas.ablakban === false && /Az adataid/.test(indulas.ablak ?? '') && indulas.pakli === false,
        lapon: Math.abs(lapon?.alja) <= 2 && Math.abs(lapon?.nezetAlja) <= 2 && lapon.magas > 150 && lapon.vaszon === true && lapon.maradt === true,
        folotte: megnyitva === true && keresesFolott?.doboz === true && keresesFolott.vasznak === 1 && keresesFolott.ablak !== null && ugyanaz === true,
        ugras: ugras?.dobozok === 0 && ugras.vasznak === 0 && ugras.pakli === true && ugras.ablak === null && ugrasTakaritva === true,
        vissza,
        bezar: bezar.allas?.dobozok === 0 && bezar.allas.pakli === true && bezar.takaritva === true,
        rendezes: rendezes.allas?.dobozok === 0 && rendezes.allas.pakli === true && rendezes.mod === 'ido',
        csere: csere.allas?.dobozok === 1 && csere.allas.vasznak === 1 && csere.allas.ablak === null && csere.takaritva === true && !!csere.horgony,
        ter: terFolott?.ter === true && terFolott.terMenu === true && terFolott.foMenu === true && terFolott.doboz === true && terUtan?.pakli === true
          && terUtan.ter === true
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D135 ③b: ' + JSON.stringify({ jo, indulas, lapon, keresesFolott, ugras, bezar, rendezes, csere, terFolott, terUtan, nyitasok }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D137 ②: A NÉZETEK KÖNYVTÁRA — a valódi lapon =====
//
// Csaba (2026-12-12): „én most már a nézetekre egyfajta modul szerüen gondolok” — a könyvtárra: „igen, így képzeltem el.” A saját
// nézet ablaka (a fájl a lapon választva, a név, „Felveszem és bekapcsolom”) a könyvtárba vesz és itt bekapcsol; a „▶ Megnyitás most” a
// pakli helyén nyitja („saját nézet” felirattal); a „👁️ Nézetek” ablak könyvtár-sorában (saját fájl, ☆ nélkül) a „Kikapcsolás” a futó
// nézetet is bezárja; a „Bekapcsolás itt” visszakapcsol; a „🗑 Törlés…” → „🗑 Igen, törlöm” kiveszi a könyvtárból. Rontás: (a) a
// kikapcsolás a futó nézetet fent hagyja → bukik (kikapcsolas); (b) a könyvtár-sornak alapértelmezett gombja van → bukik (sor); (c) a
// keret a kártyát kéri, nem a modult → bukik (fut); (d) a törlés egy lépésben töröl → bukik (torles).
proba('⭐⭐ D137 ② a valódi lapon: a saját nézet ablaka a könyvtárba vesz és bekapcsol, a „▶ Megnyitás most” a pakli helyén nyitja; a könyvtár sora (saját fájl, ☆ nélkül) — a kikapcsolás a futó nézetet is bezárja, a „Bekapcsolás itt” visszakapcsol, a törlés két lépésben',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-konyvtar-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Könyvtár-próba']);
    await parancs(GYOKER, adat, ['gondolat', 'Egy gondolat', 'a szövege']);
    const PORT = 8102;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const menubol = (felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " const keres = () => [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " if (!keres()) { document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600); }"
        + " const p = keres(); p?.click(); return !!p; })()");
      const LATHATO = '.modal-panel.latható .koino-nezet-ablak';
      const nyom = (sel) => lap.ertekel('(document.querySelector(' + JSON.stringify(sel) + ')?.click(), "ok")');
      // (1) a saját nézet ablaka: a fájl a lapon (egy kis HTML), a név, „Felveszem és bekapcsolom”
      await menubol('Nézetek…');
      await varVmire('!!document.querySelector(' + JSON.stringify(LATHATO + ' button[data-muvelet="sajat"]') + ')');
      await nyom(LATHATO + ' button[data-muvelet="sajat"]');
      await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-sajat input[data-mezo=\"sajat-fajl\"]')");
      await lap.ertekel("(() => { const i = document.querySelector('.koino-nezet-sajat input[data-mezo=\"sajat-fajl\"]'); const dt = new DataTransfer();"
        + " dt.items.add(new File([" + JSON.stringify('<!-- koino-nezet {"nev": "naptar", "felulet": 1, "kerdesek": ["koino"]} -->\n<!doctype html><p>a sajátom</p>')
        + "], 'naptar.html', { type: 'text/html' })); i.files = dt.files;"
        + " i.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; })()");
      await varVmire("document.querySelector('.koino-nezet-sajat input[data-mezo=\"sajat-cim\"]')?.value === 'naptar'"
        + " && !document.querySelector('.koino-nezet-sajat button[data-muvelet=\"felvesz\"]')?.disabled");
      await nyom('.koino-nezet-sajat button[data-muvelet="felvesz"]');
      const felveve = await varVmire("!!document.querySelector('.koino-nezet-sajat .koino-nezet__siker') && !!document.querySelector('.koino-nezet-sajat button[data-muvelet=\"megnyit\"]')");
      const modul = await lap.ertekel("document.querySelector('.koino-nezet-sajat button[data-muvelet=\"megnyit\"]')?.dataset.modul ?? null");
      // (2) „▶ Megnyitás most” — a pakli helyén, „saját nézet” felirattal
      await nyom('.koino-nezet-sajat button[data-muvelet="megnyit"]');
      const FUT = '.koino-nezet-futas[data-modul="' + modul + '"]';
      const fut = await varVmire('!!document.querySelector(' + JSON.stringify(FUT + ' iframe') + ') && document.getElementById("pakli").hidden');
      const felirat = await lap.ertekel('document.querySelector(' + JSON.stringify(FUT + ' .koino-nezet-futas__felirat') + ')?.textContent ?? ""');
      // (3) a könyvtár sora: saját fájl, ☆ nélkül; a „Kikapcsolás” a futó nézetet is bezárja
      const SOR = LATHATO + ' .koino-nezet__elem[data-modul="' + modul + '"]';
      await menubol('Nézetek…');
      await varVmire('!!document.querySelector(' + JSON.stringify(SOR + ' button[data-muvelet="modul-ki"]') + ')');
      const sor = await lap.ertekel('(() => { const r = document.querySelector(' + JSON.stringify(SOR) + '); return r ? { szoveg: r.textContent,'
        + ' alap: !!r.querySelector("button[data-muvelet=alap]"), megnyit: !!r.querySelector("button[data-muvelet=megnyit]"),'
        + ' torol: !!r.querySelector("button[data-muvelet=torol]") } : null; })()');
      await nyom(SOR + ' button[data-muvelet="modul-ki"]');
      const kikapcsolas = await varVmire('!document.querySelector(' + JSON.stringify(FUT) + ') && !document.getElementById("pakli").hidden'
        + ' && !!document.querySelector(' + JSON.stringify(SOR + ' button[data-muvelet="modul-be"]') + ')');
      // (4) „Bekapcsolás itt” — vissza
      await nyom(SOR + ' button[data-muvelet="modul-be"]');
      const vissza = await varVmire('!!document.querySelector(' + JSON.stringify(SOR + ' button[data-muvelet="megnyit"]') + ')');
      // (5) a törlés két lépésben
      await nyom(SOR + ' button[data-muvelet="torol"]');
      const masodikLepes = await varVmire('!!document.querySelector(' + JSON.stringify(SOR + ' button[data-muvelet="torol-igen"]') + ')');
      const meg = await lap.ertekel('!!document.querySelector(' + JSON.stringify(SOR) + ')');
      await nyom(SOR + ' button[data-muvelet="torol-igen"]');
      const torolve = await varVmire('!document.querySelector(' + JSON.stringify(SOR) + ') && !!document.querySelector(' + JSON.stringify(LATHATO + ' [data-csoport="konyvtar"]') + ')');
      const konyvtar = await lap.ertekel("fetch('/api/nezetek', { headers: { 'X-Koino-Kulcs': new URLSearchParams(location.search).get('kulcs') } }).then((v) => v.json()).then((j) => (j.konyvtar ?? []).length)");
      const jo = {
        felveve: felveve && /^[A-Za-z0-9_-]{43}$/.test(modul ?? ''),
        fut: fut && /naptar — saját nézet: olvas, nem ír/.test(felirat),
        sor: /saját fájl/.test(sor?.szoveg ?? '') && sor.alap === false && sor.megnyit === true && sor.torol === true,
        kikapcsolas, vissza,
        torles: masodikLepes && meg === true && torolve && konyvtar === 0
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D137 ②: ' + JSON.stringify({ jo, modul, felirat, sor, konyvtar }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D137 ③: A NYILATKOZAT ÉS A LEÍRÁS A VALÓDI LAPON =====
//
// A „👁️ Nézetek” ablak „📄 Hogyan írj nézetet?” gombja a leírást mutatja (a végén a minta); a „📋 Másolás” a teljes szöveget a vágólapra
// teszi, a „💾 A minta mentése” a minta nézetet fájlként adja (a próba a vágólapot és a letöltést elfogja). A „＋ Saját nézet fájlból…”
// ablaka a fájl kiválasztása után a program előnézetéből mondja meg, mit kérdez a nézet (a név a nyilatkozatból); egy nyilatkozat nélküli
// fájlnál megnevezi a hibát, és a gomb tiltva marad. Rontás: (a) a másolás nem a teljes szöveget adja → bukik (masolas); (b) a mentett
// minta nem a program mintája → bukik (minta); (c) a hibás fájlnál a gomb él → bukik (hibas); (d) a kérdések listája hiányzik → bukik
// (kerdesek); (e) a név nem a nyilatkozatból jön → bukik (nev).
proba('⭐⭐ D137 ③ a valódi lapon: a „📄 Hogyan írj nézetet?” a leírást mutatja (a „📋 Másolás” az egészet, a „💾 A minta mentése” a mintát adja); a saját nézet ablaka a fájl nyilatkozatából mondja, mit kérdez (a hibásnál megnevezi, és nem enged felvenni), a nevet onnan ajánlja',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-nyilatkozat-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Nyilatkozat-próba']);
    const PORT = 8106;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const menubol = (felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " const keres = () => [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " if (!keres()) { document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600); }"
        + " const p = keres(); p?.click(); return !!p; })()");
      const nyom = (sel) => lap.ertekel('(document.querySelector(' + JSON.stringify(sel) + ')?.click(), "ok")');
      const program = await (await fetch('http://127.0.0.1:' + PORT + '/api/nezet/leiras', { headers: { 'X-Koino-Kulcs': kulcs } })).json();
      // (1) a leírás ablaka a „👁️ Nézetek” ablakból; a vágólap és a letöltés elfogva
      await lap.ertekel("(() => { window.__masolt = null; window.__letoltes = null; navigator.clipboard.writeText = async (t) => { window.__masolt = t; };"
        + " HTMLAnchorElement.prototype.click = function () { if (this.download) window.__letoltes = { href: this.href, nev: this.download }; }; return 'ok'; })()");
      await menubol('Nézetek…');
      await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-ablak button[data-muvelet=\"leiras\"]')");
      await nyom('.modal-panel.latható .koino-nezet-ablak button[data-muvelet="leiras"]');
      const leiras = await varVmire("(document.querySelector('.koino-nezet-leiras [data-resz=\"leiras\"]')?.textContent ?? '').includes('## A minta nézet')");
      await nyom('.koino-nezet-leiras button[data-muvelet="masol"]');
      await varVmire('window.__masolt !== null');
      const masolas = await lap.ertekel('window.__masolt') === program.szoveg
        && /Kimásolva/.test(await lap.ertekel("document.querySelector('.koino-nezet-leiras button[data-muvelet=\"masol\"]')?.textContent ?? ''"));
      await nyom('.koino-nezet-leiras button[data-muvelet="minta"]');
      await varVmire('window.__letoltes !== null');
      const letoltes = await lap.ertekel("(async () => { const l = window.__letoltes; if (!l) return null; return { nev: l.nev, szoveg: await (await fetch(l.href)).text() }; })()");
      // (2) a saját nézet ablaka: előbb egy nyilatkozat nélküli fájl, aztán a minta
      await lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => { for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++)"
        + " { Modal.legfelsoModalBezarasa(); await new Promise((r) => setTimeout(r, 300)); } return 'ok'; })");
      await menubol('Nézetek…');
      await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-ablak button[data-muvelet=\"sajat\"]')");
      await nyom('.modal-panel.latható .koino-nezet-ablak button[data-muvelet="sajat"]');
      await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-sajat input[data-mezo=\"sajat-fajl\"]')");
      const fajlba = (tartalom, nev) => lap.ertekel("(() => { const i = document.querySelector('.koino-nezet-sajat input[data-mezo=\"sajat-fajl\"]');"
        + " const dt = new DataTransfer(); dt.items.add(new File([" + JSON.stringify(tartalom) + "], " + JSON.stringify(nev) + ", { type: 'text/html' }));"
        + " i.files = dt.files; i.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; })()");
      await fajlba('<!doctype html><p>nyilatkozat nélkül</p>', 'rossz.html');
      const hibas = await varVmire("/nincs nyilatkozat/.test(document.querySelector('.koino-nezet-sajat .koino-nezet__nyilatkozat-hiba')?.textContent ?? '')"
        + " && document.querySelector('.koino-nezet-sajat button[data-muvelet=\"felvesz\"]')?.disabled === true");
      await fajlba(program.minta, 'mintaNezet.html');
      const kerdesek = await varVmire("document.querySelectorAll('.koino-nezet-sajat .koino-nezet__kerdesek li').length === 3"
        + " && !document.querySelector('.koino-nezet-sajat .koino-nezet__nyilatkozat-hiba')"
        + " && !document.querySelector('.koino-nezet-sajat button[data-muvelet=\"felvesz\"]')?.disabled");
      const nev = await lap.ertekel("document.querySelector('.koino-nezet-sajat input[data-mezo=\"sajat-cim\"]')?.value ?? ''");
      const sorok = await lap.ertekel("[...document.querySelectorAll('.koino-nezet-sajat .koino-nezet__kerdesek li code')].map((c) => c.textContent).join()");
      const jo = {
        leiras,
        masolas,
        minta: letoltes?.nev === 'mintaNezet.html' && letoltes.szoveg === program.minta + '\n',
        hibas,
        kerdesek: kerdesek && sorok === 'koino,entitasok,megnyit',
        nev: nev === 'Minta: a legerősebb ágak'
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D137 ③: ' + JSON.stringify({ jo, nev, sorok, letoltes: letoltes && { nev: letoltes.nev, hossz: letoltes.szoveg?.length } }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D138 ①: A FELDERÍTÉSEK ABLAKA CSAK A VÁLTOZÁST RAJZOLJA — a szerdai „pislantás” =====
//
// Csaba (2026-12-13): *„szerdán, még tapasztaltam egy vajta "pislantást" kb. 5 másodpercenként.”* — a „📷 Felderítések” ablak öt
// másodpercenként az egész tartalmát kicserélte, az első sor három ⓘ-je eltűnt, és az ⓘ figyelője 30 ms múlva rakta vissza. A próba egy
// valódi koinóban indít egy felderítést a lapról (az őrjárat nem fut: a felderítés áll), és az ablakot figyeli — a lap `fetch`-ét
// elfogva a program válaszát a próba változtatja meg (a lap logikája a tét, nem az őrjáraté):
//   (1) NYUGALOM — két kérdésen át semmi nem változik: a sor UGYANAZ az elem, és egy ⓘ sem kerül le;
//   (2) A HELYÉN — az állás és az állapot változik: ugyanaz az elem, az új szám és a keret új állapota látszik, egy ⓘ sem kerül le,
//       és az állás ⓘ-je az állás VÉGÉN marad;
//   (3) ÚJ SOR — egy második sor jön: újraépül (ezt kell), és az első sor ⓘ-i visszakerülnek;
//   (4) ÜRES — nincs felderítés: a „Még nincs felderítés” üzenet, és egy újabb kérdés nem írja újra.
// Rontás: (a) mindig újraépít → bukik (nyugalom); (b) az állás frissítése az egész állást írja (a belső rész helyett) → bukik (helyen:
// ⓘ lekerül); (c) az állapot osztálya nem követi → bukik (helyen); (d) az üzenet mindig újraíródik → bukik (ures).
proba('⭐⭐ D138 ① a valódi lapon: a „📷 Felderítések” ablak csak a VÁLTOZÁST rajzolja — változás nélkül a sor és az ⓘ-k a helyükön (nincs pislantás); egy futó felderítés száma és állapota a helyén frissül, az ⓘ-k maradnak; új sornál újraépül; az üres üzenet nem íródik újra',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-felderitesek-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Pislantás-próba']);
    const PORT = 8126;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      // A figyelők: (a) a `/api/felderitesek` kérdései (számolva, és ha a próba kéri, a válasz megváltoztatva); (b) az ⓘ-k levétele az
      // ablakon belül (a levett elem maga a jel, vagy jel van benne — a `target` az a szülő, ahonnan levették).
      await lap.ertekel("(() => { window.__kerdesek = 0; window.__modosit = null; window.__jelLe = 0; const eredeti = window.fetch;"
        + " window.fetch = async (...a) => { const v = await eredeti(...a); if (!String(a[0]).includes('/api/felderitesek')) return v;"
        + " window.__kerdesek++; if (!window.__modosit) return v; const j = window.__modosit(await v.json());"
        + " return new Response(JSON.stringify(j), { status: 200, headers: { 'Content-Type': 'application/json' } }); };"
        + " new MutationObserver((ms) => { for (const m of ms) { if (!m.target.closest?.('.koino-felderitesek')) continue;"
        + " for (const n of m.removedNodes) if (n.nodeType === 1 && (n.classList.contains('koino-magyarazat__jel') || n.querySelector('.koino-magyarazat__jel'))) window.__jelLe++; } })"
        + ".observe(document.body, { childList: true, subtree: true }); return 'ok'; })()");
      // A felderítés a lapról (mint egy kártya menüjéből): az indítás után a „📷 Felderítések” ablak magától nyílik
      await lap.ertekel("import('./js/koinoFelderites.js').then((m) => m.felderitesInditasa({ ag: 'gyoker' })).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('#koino-felderites-indit')");
      await lap.ertekel("document.querySelector('#koino-felderites-indit').click(), 'ok'");
      const SOR = ".koino-felderitesek .koino-felderites-sor";
      const harom = "document.querySelectorAll('" + SOR + ":first-child .koino-magyarazat__jel').length === 3";
      const megnyilt = await varVmire("!!document.querySelector('" + SOR + "') && " + harom, 80);
      const kezdoAllapot = await lap.ertekel("[...document.querySelector('" + SOR + "').classList].find((c) => c.startsWith('koino-felderites-sor--')) ?? ''");
      // (1) NYUGALOM — két kérdésen át
      await lap.ertekel("window.__sor = document.querySelector('" + SOR + "'); window.__jelLe = 0; window.__kerdesek = 0; 'ok'");
      await varVmire('window.__kerdesek >= 2', 60);
      const nyugalom = await lap.ertekel("window.__kerdesek >= 2 && window.__sor === document.querySelector('" + SOR + "') && window.__jelLe === 0 && " + harom);
      // (2) A HELYÉN — az állás száma és az állapot
      const ujAllapot = kezdoAllapot === 'koino-felderites-sor--kesz' ? 'elakadt' : 'kesz';
      await lap.ertekel("window.__modosit = (v) => { v.felderitesek[0].latszik = 4242; v.felderitesek[0].allapot = " + JSON.stringify(ujAllapot) + "; return v; }; 'ok'");
      await varVmire("(document.querySelector('" + SOR + " .koino-felderites-sor__allas')?.textContent ?? '').includes('4242')", 60);
      const helyen = await lap.ertekel("(() => { const s = document.querySelector('" + SOR + "'); const a = s?.querySelector('.koino-felderites-sor__allas');"
        + " return s === window.__sor && window.__jelLe === 0 && " + harom
        + " && s.classList.contains('koino-felderites-sor--" + ujAllapot + "') && !s.classList.contains(" + JSON.stringify(kezdoAllapot) + ")"
        + " && a.lastElementChild?.classList.contains('koino-magyarazat__jel') && a.textContent.includes('4242'); })()");
      // (3) ÚJ SOR — újraépül, és az első sor ⓘ-i visszakerülnek
      await lap.ertekel("window.__modosit = (v) => { v.felderitesek[0].latszik = 4242; v.felderitesek[0].allapot = " + JSON.stringify(ujAllapot) + ";"
        + " v.felderitesek.push({ ...v.felderitesek[0], az: 'masik-felderites', allapot: 'fut' }); return v; }; 'ok'");
      const ujSor = await varVmire("document.querySelectorAll('" + SOR + "').length === 2 && window.__sor !== document.querySelector('" + SOR + "') && " + harom, 60);
      // (4) ÜRES — az üzenet, és egy újabb kérdés nem írja újra
      await lap.ertekel("window.__modosit = (v) => ({ ...v, felderitesek: [] }); 'ok'");
      await varVmire("/Még nincs felderítés/.test(document.querySelector('.koino-felderitesek')?.textContent ?? '')", 60);
      await lap.ertekel("window.__uzenet = document.querySelector('.koino-felderitesek p'); window.__kerdesek = 0; 'ok'");
      await varVmire('window.__kerdesek >= 2', 60);
      const ures = await lap.ertekel("window.__kerdesek >= 2 && !!window.__uzenet && window.__uzenet === document.querySelector('.koino-felderitesek p')");
      const jo = { megnyilt, nyugalom, helyen, ujSor, ures };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        const allas = await lap.ertekel("({ jelLe: window.__jelLe, kerdesek: window.__kerdesek, sorok: document.querySelectorAll('" + SOR + "').length,"
          + " osztaly: document.querySelector('" + SOR + "')?.className ?? null })");
        process.stderr.write('    (D138 ①: ' + JSON.stringify({ jo, kezdoAllapot, allas }) + ')\n');
      }
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D138 ②: A KÁRTYA DÁTUMA A VALÓDI LAPON — a 📅 a fejlécen, a szülőhöz mért színnel =====
//
// A szám-forrást (a `modositva`, a `szuloModositva`, a módosítás és az áthelyezés) a `pakliProba.js` méri; itt az, hogy a LAPON is
// látszik: a kártya (bájtra a prototípusé) a program két mezőjéből rajzolja a dátumot és a színét. Egy gyökér és alatta egy gyerek
// (a gyerek a szülője után született, módosítás nincs): a gyerek dátuma ZÖLD (`--friss`), a gyökéré színtelen (nincs szülője), és
// mindkettő a mai napot mondja. Rontás: a lap nem adja tovább a két mezőt → bukik (nincs dátum); a szülőé nem jön → bukik (a gyerek
// színtelen).
proba('⭐⭐ D138 ② a valódi lapon: a gondolat-kártya fejlécén 📅 a dátum — a szülője után született gyereké zöld, a gyökéré színtelen',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-datum-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Dátum-próba']);
    const PORT = 8128;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      const post = async (ut, b) => (await fetch('http://127.0.0.1:' + PORT + ut, { method: 'POST',
        headers: { 'X-Koino-Kulcs': kulcs, 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json();
      const gyoker = (await post('/api/gondolat', { cim: 'Dátum-gyökér', kezdoTudatpont: 50 }))?.data?._id;
      // ⚠️ a kártya MÁSODPERC pontossággal hasonlít (a prototípusé): ugyanabban a másodpercben született gyerek „egyidős” — színtelen
      await varj(1100);
      const gyerek =(await post('/api/gondolat', { cim: 'Dátum-gyerek', szuloId: gyoker, kezdoTudatpont: 20 }))?.data?._id;
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      // a pakli a legerősebb gyökéren nyílik (a koino kézikönyve — annak bejegyzéseinek nincs születése, így dátuma sem): a gyerekre lépünk
      await varVmire('!!window.aktivPakli?.init');
      await lap.ertekel('window.aktivPakli.init(' + JSON.stringify(gyerek) + ", 'Gondolat').then(() => 'ok')");
      const kartyaDatuma = (cim) => "(() => { const k = [...document.querySelectorAll('.pakli-kartya')].find((x) =>"
        + " x.querySelector('.pakli-kartya__fejlec-cim')?.textContent.includes(" + JSON.stringify(cim) + "));"
        + " const d = k?.querySelector('.pakli-kartya__datum'); return d ? { osztaly: d.className, szoveg: d.textContent,"
        + " ma: '📅 ' + new Date().toLocaleDateString('hu-HU') } : null; })()";
      const latszik = await varVmire(kartyaDatuma('Dátum-gyerek') + ' !== null && ' + kartyaDatuma('Dátum-gyökér') + ' !== null', 80);
      const gy = await lap.ertekel(kartyaDatuma('Dátum-gyerek'));
      const gk = await lap.ertekel(kartyaDatuma('Dátum-gyökér'));
      const jo = {
        letrejott: !!gyoker && !!gyerek,
        latszik,
        gyerek: !!gy && gy.szoveg === gy.ma && gy.osztaly.includes('pakli-kartya__datum--friss') && !gy.osztaly.includes('--elavult'),
        gyoker: !!gk && gk.szoveg === gk.ma && gk.osztaly.trim() === 'pakli-kartya__datum'
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        const kartyak = await lap.ertekel("[...document.querySelectorAll('.pakli-kartya')].map((k) => ({ cim: k.querySelector('.pakli-kartya__fejlec-cim')?.textContent,"
          + " datum: k.querySelector('.pakli-kartya__datum')?.outerHTML ?? null })).concat([{ allapot: document.querySelector('#allapot')?.textContent }])");
        process.stderr.write('    (D138 ②: ' + JSON.stringify({ jo, gy, gk, kartyak }).slice(0, 1500) + ')\n');
      }
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D138 ③: A KOINÓ-KÁRTYA A VALÓDI LAPON — a tér a pakli kártyáival =====
//
// Csaba (2026-12-13): *„a koino-knak is kártyáknak kéne lenniük, saját hamburger ikonnal, fejléccel body-val”*. Két koino (a második a
// lap „🌱 Új koino…” útján, leírással); a lap az elsőben áll. A próba a tért nézi:
//   (1) KÁRTYÁK — két koinó-kártya az örökölt kártyából (`.pakli-kartya`), a név, a 📅, a számok elején az ⓘ; az elsőn „📍 itt vagy” és a
//       kiemelés, a másodikon a leírás a törzsben;
//   (2) A MÁSIK ☰-JA — a koino egészének pontjai, mindegyik mellett ⓘ; ami a lap koinójához kötött (a felderítések, a gyermek-koino),
//       az szürke, az okkal; sem a ☰ gombja, sem egy pontja nem léptet be;
//   (3) CSAK A VÁLTOZÁS RAJZOL — egy frissítés után mindkét kártya ugyanaz az elem, egy ⓘ sem kerül le;
//   (4) A NYITOTT ☰ MARAD — az első kártya ☰-ja nyitva, közben egy új gondolat (változik a száma), frissítés: a kártya nem rajzolódik
//       újra, a ☰ nyitva; bezárás után a következő frissítés újrarajzolja, az új számmal (a másik kártya marad);
//   (5) A RÉSZLETEK — az ablak a címével és ⓘ-jével, a létrehozással;
//   (6) A BELÉPÉS — a második kártyára koppintva a lap oda lép (a pakli látszik); a téren most ő „itt vagy”; rákoppintva csak a pakli.
// Rontás: (a) a ☰ kattintása is belép → bukik (menu); (b) mindig újrarajzol → bukik (valtozas); (c) a nyitott ☰-t is újrarajzolja →
// bukik (nyitva); (d) a szürke pontok nem szürkék → bukik (menu); (e) a pakli kártyáinak ⓘ-je a koinó-kártyára is kerül → bukik (menu);
// (f) a nyitott ☰-jú kártya nem kerül feljebb → bukik (fedes — a későbbi kártya letakarta a menüt, a böngészős kipróbálás lelete);
// (g) a háttérben újrakérdező pakli a tér állapot-sorát is írja → bukik (terSor).
proba('⭐⭐ D138 ③ a valódi lapon: a tér koinó-KÁRTYÁI (az örökölt kártyából) — a név, a jelek, a leírás, az ⓘ; a ☰ a koino egészének pontjaival (a lap koinójához kötöttek szürkék, az okkal; a ☰ nem léptet be); csak a változott kártya rajzolódik újra, a nyitott ☰-jú akkor sem; a Részletek; rákoppintva belépsz',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-koinokartya-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Első koino']);
    const PORT = 8132;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      const hiv = async (ut, b) => (await fetch('http://127.0.0.1:' + PORT + ut, b ? { method: 'POST',
        headers: { 'X-Koino-Kulcs': kulcs, 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : { headers: { 'X-Koino-Kulcs': kulcs } })).json();
      const M = (await hiv('/api/ujkoino', { nev: 'Második koino', leiras: 'a második leírása', becenev: 'masodik-koino', profil: false }))?.koino;
      const E = (await hiv('/api/ter'))?.aktiv;
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const menubol = (felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " const keres = () => [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " if (!keres()) { document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600); }"
        + " const p = keres(); p?.click(); return !!p; })()");
      const K = (az) => "document.querySelector('.koino-ter-kartya[data-koino=\"" + az + "\"]')";
      // a figyelők: a tér kérdései (számolva) és az ⓘ-k levétele a listán belül
      await lap.ertekel("(() => { window.__ter = 0; window.__jelLe = 0; const eredeti = window.fetch;"
        + " window.fetch = async (...a) => { const v = await eredeti(...a); if (String(a[0]).includes('/api/ter?')) window.__ter++; return v; };"
        + " new MutationObserver((ms) => { for (const m of ms) { if (!m.target.closest?.('.koino-ter-lista')) continue;"
        + " for (const n of m.removedNodes) if (n.nodeType === 1 && (n.classList.contains('koino-magyarazat__jel') || n.querySelector('.koino-magyarazat__jel'))) window.__jelLe++; } })"
        + ".observe(document.body, { childList: true, subtree: true }); return 'ok'; })()");
      await menubol('A tér — a koinoim');
      const jelE = K(E) + "?.querySelector('.koino-ter-kartya__szamok > .koino-magyarazat__jel[data-nev=\"kezikonyv/ter/kartya\"]')";
      const jelM = K(M) + "?.querySelector('.koino-ter-kartya__szamok > .koino-magyarazat__jel[data-nev=\"kezikonyv/ter/kartya\"]')";
      const megvan = await varVmire('!!(' + jelE + ') && !!(' + jelM + ')', 80);
      // (1) KÁRTYÁK
      const kartyak = await lap.ertekel("(() => { const e = " + K(E) + ", m = " + K(M) + "; const t = (k, s) => k?.querySelector(s)?.textContent ?? '';"
        + " return { db: document.querySelectorAll('.koino-ter-kartya.pakli-kartya').length,"
        + " eNev: t(e, '.koino-ter-kartya__nev'), mNev: t(m, '.koino-ter-kartya__nev'), eAktiv: e?.classList.contains('koino-ter-kartya--aktiv'),"
        + " mAktiv: m?.classList.contains('koino-ter-kartya--aktiv'), eAllas: t(e, '.koino-ter-kartya__allas'), mLeiras: t(m, '.pakli-kartya__body .koino-ter-kartya__leiras'),"
        + " mDatum: t(m, '.koino-ter-kartya__datum'), pakliJel: !!document.querySelector('.koino-ter-kartya .koino-magyarazat__jel[data-nev=\"kezikonyv/kartya\"]') }; })()");
      // (2) A MÁSIK ☰-JA
      await lap.ertekel(K(M) + "?.querySelector('.hamburger-gomb')?.click(), 'ok'");
      await varVmire(K(M) + "?.querySelector('.hamburger-menu-panel.latható .hamburger-menu-pont .koino-magyarazat__jel') !== null");
      // a nyitott menü a többi kártya FÖLÖTT: minden pontja közepén a menü maga van (nem egy későbbi kártya)
      const fedesek = await lap.ertekel("(() => { const m = " + K(M) + "; const panel = m.querySelector('.hamburger-menu-panel');"
        + " const pr = panel.getBoundingClientRect(); return { magas: innerHeight, pontok: [...panel.querySelectorAll('.hamburger-menu-pont')].map((p) => { const r = p.getBoundingClientRect();"
        + " const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);"
        + " const y = r.top + r.height / 2; return { y: Math.round(y), latszik: y > pr.top && y < pr.bottom && y < innerHeight, benne: panel.contains(e),"
        + " elem: e ? String(e.className || e.tagName).slice(0, 40) : null }; }) }; })()");
      // ⚠️ csak a menü LÁTHATÓ részébe eső pontokat nézzük: egy alacsony ablakban a menü görgethető, és az alja alatt az alsó sáv áll
      // (a fej nélküli Chrome 484 px magas ablakában az utolsó pont így esett ki — ez nem a rétegek hibája)
      const fedes = fedesek.pontok.filter((p) => p.latszik).length >= 3 && fedesek.pontok.filter((p) => p.latszik).every((p) => p.benne);
      const menu = await lap.ertekel("(() => { const m = " + K(M) + "; const pontok = [...m.querySelectorAll('.hamburger-menu-pont')];"
        + " const p = (f) => pontok.find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === f);"
        + " return { feliratok: pontok.map((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim()),"
        + " jelek: pontok.filter((x) => x.querySelector('.koino-magyarazat__jel')).length,"
        + " panelJel: !!m.querySelector('.hamburger-menu-panel > .koino-magyarazat__jel[data-nev=\"kezikonyv/ter/kartya/menu\"]'),"
        + " pakliMenuJel: !!m.querySelector('.koino-magyarazat__jel[data-nev^=\"kezikonyv/kartya/menu\"]'),"
        + " felderitesTiltva: p('Felderítések')?.classList.contains('hamburger-menu-pont--tiltva') && /lépj be/.test(p('Felderítések')?.title ?? ''),"
        + " gyermekTiltva: p('Új gyermek-koino (koino-verzió)…')?.classList.contains('hamburger-menu-pont--tiltva'),"
        + " torlesSzabad: !p('Törlés erről a készülékről…')?.classList.contains('hamburger-menu-pont--tiltva') }; })()");
      await lap.ertekel("[...(" + K(M) + ")?.querySelectorAll('.hamburger-menu-pont') ?? []].find((x) => x.textContent.includes('Felderítések'))?.click(), 'ok'");
      await varj(800);
      const nemLepettBe = await lap.ertekel("!document.getElementById('ter').hidden && document.getElementById('pakli').hidden")
        && (await hiv('/api/ter'))?.aktiv === E;
      await lap.ertekel("(" + K(M) + ")?.querySelector('.hamburger-menu-overlay')?.click(), 'ok'");
      await varj(400);
      // (3) CSAK A VÁLTOZÁS RAJZOL
      await lap.ertekel("window.__e = " + K(E) + "; window.__m = " + K(M) + "; window.__jelLe = 0; window.__ter = 0;"
        + " window._debug_ter.betoltes(); 'ok'");
      await varVmire('window.__ter >= 1');
      await varj(800);
      const valtozas = await lap.ertekel("window.__e === " + K(E) + " && window.__m === " + K(M) + " && window.__jelLe === 0");
      // (4) A NYITOTT ☰ MARAD — közben egy új gondolat az elsőben (az esemény-száma nő)
      const esemenyElotte = Number((await lap.ertekel(K(E) + "?.querySelector('.koino-ter-kartya__szamok')?.textContent ?? ''")).match(/🧾\s*([\d\s]+)/)?.[1]?.replace(/\s/g, '') ?? NaN);
      await lap.ertekel(K(E) + "?.querySelector('.hamburger-gomb')?.click(), 'ok'");
      await varVmire(K(E) + "?.querySelector('.hamburger-menu-panel.latható') !== null");
      await hiv('/api/gondolat', { cim: 'Egy új gondolat', kezdoTudatpont: 10 });
      await lap.ertekel("window.__ter = 0; window._debug_ter.betoltes(); 'ok'");
      await varVmire('window.__ter >= 1');
      await varj(800);
      const nyitva = await lap.ertekel("window.__e === " + K(E) + " && !!(" + K(E) + ")?.querySelector('.hamburger-menu-panel.latható')");
      await lap.ertekel("(" + K(E) + ")?.querySelector('.hamburger-menu-overlay')?.click(); window.__ter = 0;"
        + " window._debug_ter.betoltes(); 'ok'");
      await varVmire('window.__ter >= 1');
      const ujrarajzolva = await varVmire("window.__e !== " + K(E) + " && window.__m === " + K(M));
      // a tér állapot-sora: a háttérben újrakérdező pakli közben sem írja át — és jelet sem rak ki. ⚠️ A pakli írását a próba maga
      // indítja: a tér minden frissítése visszaírja a saját sorát, így egy véletlenül elkapott pillanat semmit nem bizonyítana (a rontás
      // mellett is zöld volt)
      const terSor = await lap.ertekel("(() => { window.aktivPakli?._allapotSor?.(); window.aktivPakli?.testverJelzoFrissitese?.();"
        + " return /\\d+ koino/.test(document.getElementById('allapot')?.textContent ?? '') && !document.querySelector('.koino-testver-hiany'); })()");
      const esemenyUtana = Number((await lap.ertekel(K(E) + "?.querySelector('.koino-ter-kartya__szamok')?.textContent ?? ''")).match(/🧾\s*([\d\s]+)/)?.[1]?.replace(/\s/g, '') ?? NaN);
      // (5) A RÉSZLETEK
      await lap.ertekel(K(E) + "?.querySelector('.hamburger-gomb')?.click(), 'ok'");
      await varVmire(K(E) + "?.querySelector('.hamburger-menu-panel.latható') !== null");
      await lap.ertekel("[...(" + K(E) + ")?.querySelectorAll('.hamburger-menu-pont') ?? []].find((x) => x.textContent.includes('Részletek…'))?.click(), 'ok'");
      const reszletek = await varVmire("[...document.querySelectorAll('.modal-panel.latható .modal-cim')].some((c) => c.textContent.startsWith('ℹ️ Részletek — Első koino')"
        + " && c.querySelector('.koino-magyarazat__jel[data-nev=\"kezikonyv/ter/kartya/menu/reszletek\"]'))"
        + " && /Létrehozva:/.test(document.querySelector('.koino-ter-reszletek__ido')?.textContent ?? '')");
      await lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => { for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++)"
        + " { Modal.legfelsoModalBezarasa(); await new Promise((r) => setTimeout(r, 300)); } return 'ok'; })");
      // (6) A BELÉPÉS — a második kártyára koppintva; aztán a téren ő „itt vagy”, és rákoppintva csak a pakli
      await lap.ertekel("(" + K(M) + ")?.querySelector('.pakli-kartya__fejlec-cim')?.click(), 'ok'");
      const belepett = await varVmire("document.getElementById('ter').hidden && !document.getElementById('pakli').hidden")
        && (await hiv('/api/ter'))?.aktiv === M;
      await menubol('A tér — a koinoim');
      const ottVan = await varVmire("(" + K(M) + "?.querySelector('.koino-ter-kartya__allas')?.textContent ?? '').includes('itt vagy')");
      await lap.ertekel("(" + K(M) + ")?.querySelector('.pakli-kartya__fejlec-cim')?.click(), 'ok'");
      const vissza = await varVmire("document.getElementById('ter').hidden && !document.getElementById('pakli').hidden")
        && (await hiv('/api/ter'))?.aktiv === M;
      const jo = {
        letrejott: !!M && !!E && M !== E,
        megvan,
        kartyak: kartyak.db === 2 && kartyak.eNev === 'Első koino' && kartyak.mNev === 'Második koino' && kartyak.eAktiv && !kartyak.mAktiv
          && kartyak.eAllas.includes('itt vagy') && kartyak.mLeiras === 'a második leírása' && kartyak.mDatum.startsWith('📅') && !kartyak.pakliJel,
        menu: JSON.stringify(menu.feliratok) === JSON.stringify(['Részletek…', 'Az őrjárat…', 'Új gyermek-koino (koino-verzió)…',
          'Az egész koino felderítése…', 'Felderítések', 'Törlés erről a készülékről…']) && menu.jelek === 6 && menu.panelJel && !menu.pakliMenuJel
          && menu.felderitesTiltva && menu.gyermekTiltva && menu.torlesSzabad && nemLepettBe,
        fedes,
        terSor,
        valtozas,
        nyitva,
        ujrarajzolva: ujrarajzolva && esemenyUtana > esemenyElotte,
        reszletek,
        belepett, ottVan, vissza
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D138 ③: ' + JSON.stringify({ jo, fedesek, kartyak, menu, esemenyElotte, esemenyUtana }).slice(0, 2000) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D138 ④: A MENÜK SZÉTVÁLASZTÁSA A VALÓDI LAPON — a tér az alsó sávval és a saját ☰-jával =====
//
// Csaba (2026-12-13): *„minden opciónak, hamburger menüben kéne lennie”* — és a D138 1., 2., 4. pontja: egy pont egy helyen, a ☰ a helyzet
// szerint. Két koino (a második a lap útján — `/api/ujkoino`); a lap az elsőben áll. A próba:
//   (1) A FŐ MENÜ — a koinón belüli pontok, a lista elején a tér; a koino egészének és a készüléknek a pontjai nincsenek benne; a tér
//       felső sávja nincs a lapon;
//   (2) A TÉR — a fő menüből: a tér látszik, a ☰ helyén a tér menüje (a fő menü rejtve), és a vissza már él; a tér ☰-jának pontjai (a
//       készüléké), mindegyiken az ⓘ, a panel tetején a menü ⓘ-je;
//   (3) A RENDEZÉS — a tér ☰ „↕️ Rendezés a téren…” ablaka (a címén az ⓘ): név szerint növekvő, majd csökkenő — a kártyák sorrendje
//       követi, és a kártyák ugyanazok az elemek (csak áthelyezve, nem újrarajzolva);
//   (4) A TÖRLÉS — a tér ☰ „🗑 A program törlése…” pontja: a törlés ablaka az „egész program” választással nyílik (a próba nem töröl);
//   (5) A VISSZA — a térről a vissza a pakliba visz, ugyanarra a kártyára, és a ☰ újra a fő menü; az előre újra a térre; (5b) egy
//       RENDEZÉS-állapotra is (a lapos rendezés — ott nincs kártya-váltás, ami a paklit előhozná): a vissza a térről a lapos paklit hozza;
//   (6) EGY MÁSIK KOINO — a második kártyára koppintva a lap oda lép; a vissza a térre visz, és onnan nincs tovább (a régi koino lépései
//       nem jönnek vele); az előre vissza a második koino paklijába, ugyanarra a kártyára.
// Rontás: (a) a ☰ nem vált a helyzettel → bukik (ter); (b) a fő menüben marad egy koino-szintű pont → bukik (foMenu); (c) a tér nem kerül a
// történetbe → bukik (vissza); (d) a koino-váltás nem kezdi újra a történetet → bukik (masik); (e) a visszajátszás a térről nem hozza elő
// a paklit → bukik (rendezesVissza); (f) a rendezés újrarajzolja a kártyákat → bukik (rendezes); (g) a program a nem futó őrjárat portját
// a tér sorrendjében osztja ki → bukik (rendezes — a kártyák újrarajzolódnak, és a két sorrend mást mond egy koinóról).
proba('⭐⭐ D138 ④ a valódi lapon: a MENÜK SZÉTVÁLASZTÁSA — a fő menüben a koinón belüli pontok (elöl a tér), a felső sáv nincs; a téren a ☰ a tér menüje (a készülék pontjai, ⓘ-vel); a rendezés kis ablaka; a törlés az egész programmal; a tér a vissza/előre történetben — egy másik koinóba lépve a történet a térrel indul',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-menuk-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Első koino']);
    const PORT = 8136;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      const hiv = async (ut, b) => (await fetch('http://127.0.0.1:' + PORT + ut, b ? { method: 'POST',
        headers: { 'X-Koino-Kulcs': kulcs, 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : { headers: { 'X-Koino-Kulcs': kulcs } })).json();
      const M = (await hiv('/api/ujkoino', { nev: 'Második koino', leiras: 'a második leírása', becenev: 'masodik-koino', profil: false }))?.koino;
      const E = (await hiv('/api/ter'))?.aktiv;
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const feliratok = (hely) => "[...document.querySelectorAll('" + hely + " .hamburger-menu-pont')]"
        + ".map((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim())";
      // a menü gombja, majd a pont (a valódi úton)
      const pontra = (hely, felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " document.querySelector('" + hely + " .hamburger-gomb')?.click(); await varj(600);"
        + " const p = [...document.querySelectorAll('" + hely + " .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " p?.click(); return !!p; })()");
      const HELYZET = "(() => ({ ter: !document.getElementById('ter').hidden, pakli: !document.getElementById('pakli').hidden,"
        + " fo: !document.getElementById('hamburger-menu-kontener').hidden, terMenu: !document.getElementById('ter-menu-kontener').hidden,"
        + " vissza: !document.getElementById('tortenet-vissza-gomb').disabled, elore: !document.getElementById('tortenet-elore-gomb').disabled }))()";
      const AKTIV = "window.aktivPakli?.aktualisEntitas?.()?.entitasId ?? null";
      const K = (az) => "document.querySelector('.koino-ter-kartya[data-koino=\"" + az + "\"]')";
      const zar = () => lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => {"
        + " for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++) { Modal.legfelsoModalBezarasa(); await new Promise((r) => setTimeout(r, 300)); } return 'ok'; })");
      const gomb = (id) => lap.ertekel("(document.getElementById('" + id + "').click(), 'ok')");

      // (1) A FŐ MENÜ — és a kiinduló kártya (a vissza ide hoz)
      await varVmire("document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont').length > 0 && !!(" + AKTIV + ")");
      const foMenu = await lap.ertekel(feliratok('#hamburger-menu-kontener'));
      const nincsSav = await lap.ertekel("!document.getElementById('ter-sav') && !document.querySelector('.koino-sav')");
      const kezdo = await lap.ertekel(AKTIV);

      // (2) A TÉR
      await pontra('#hamburger-menu-kontener', 'A tér — a koinoim');
      await varVmire("!document.getElementById('ter').hidden && !!" + K(M) + " && !!" + K(E));
      const terHelyzet = await lap.ertekel(HELYZET);
      await lap.ertekel("(document.querySelector('#ter-menu-kontener .hamburger-gomb')?.click(), 'ok')");
      await varVmire("document.querySelectorAll('#ter-menu-kontener .hamburger-menu-pont .koino-magyarazat__jel').length === 7");   // ⭐ D139: +1
      const terMenu = await lap.ertekel("(() => { const m = document.getElementById('ter-menu-kontener');"
        + " return { feliratok: " + feliratok('#ter-menu-kontener') + ","
        + " jelek: [...m.querySelectorAll('.hamburger-menu-pont .koino-magyarazat__jel')].map((j) => j.dataset.nev),"
        + " panelJel: !!m.querySelector('.hamburger-menu-panel > .koino-magyarazat__jel[data-nev=\"kezikonyv/ter/menu\"]'),"
        + " nyitva: !!m.querySelector('.hamburger-menu-panel.latható') }; })()");
      await lap.ertekel("(document.querySelector('#ter-menu-kontener .hamburger-menu-overlay')?.click(), 'ok')");
      await varj(400);

      // (3) A RENDEZÉS
      await lap.ertekel("window.__e = " + K(E) + "; window.__m = " + K(M) + "; 'ok'");
      const SORREND = "[...document.querySelectorAll('.koino-ter-lista .koino-ter-kartya')].map((k) => k.dataset.koino)";
      const rendez = async (rendezes, irany) => {
        await pontra('#ter-menu-kontener', 'Rendezés a téren…');
        await varVmire("!!document.querySelector('.modal-panel.latható .koino-ter-rendezes')");
        const cimJel = await varVmire("!!document.querySelector('.modal-panel.latható .modal-cim .koino-magyarazat__jel[data-nev=\"kezikonyv/ter/menu/rendezes\"]')", 20);
        await lap.ertekel("(() => { const t = document.querySelector('.modal-panel.latható .koino-ter-rendezes');"
          + " t.querySelector('select[name=\"rendezes\"]').value = '" + rendezes + "'; t.querySelector('select[name=\"irany\"]').value = '" + irany + "';"
          + " [...document.querySelectorAll('.modal-panel.latható .modal-gomb')].find((g) => g.textContent.includes('Alkalmazás')).click(); return 'ok'; })()");
        await varVmire("!document.querySelector('.modal-panel.latható .koino-ter-rendezes')");
        await varj(1200);
        return { cimJel, sorrend: await lap.ertekel(SORREND) };
      };
      const novekvo = await rendez('nev', 'novekvo');
      const csokkeno = await rendez('nev', 'csokkeno');
      const ugyanaz = await lap.ertekel("window.__e === " + K(E) + " && window.__m === " + K(M));
      // ⚠️ a program a rendezéstől függetlenül ugyanazt mondja egy koinóról (a próba lelete: a nem futó őrjárat javasolt portját a tér
      // sorrendjében osztotta ki — a rendezés átírta a parancsot, és minden kártya újrarajzolódott)
      const terKartyai = async (r, i) => Object.fromEntries(((await hiv('/api/ter?rendezes=' + r + '&irany=' + i))?.kartyak ?? [])
        .map((k) => [k.azonosito, JSON.stringify(k)]));
      const [t1, t2] = [await terKartyai('nev', 'novekvo'), await terKartyai('nev', 'csokkeno')];
      const allando = Object.keys(t1).length === 2 && Object.keys(t1).every((az) => t1[az] === t2[az]);

      // (4) A TÖRLÉS — csak az ablak (a próba nem töröl)
      await pontra('#ter-menu-kontener', 'A program törlése erről a készülékről…');
      await varVmire("!!document.querySelector('.koino-eltavolitas__kor input[name=\"kor\"]:checked')", 80);
      const torles = await lap.ertekel("document.querySelector('.koino-eltavolitas__kor input[name=\"kor\"]:checked')?.value ?? null");
      await zar();

      // (5) A VISSZA ÉS AZ ELŐRE
      await gomb('tortenet-vissza-gomb');
      await varVmire("!document.getElementById('pakli').hidden");
      await varj(1000);
      const visszaHelyzet = await lap.ertekel(HELYZET);
      const visszaKartya = await lap.ertekel(AKTIV);
      await gomb('tortenet-elore-gomb');
      await varVmire("!document.getElementById('ter').hidden");
      const eloreHelyzet = await lap.ertekel(HELYZET);
      // (5b) egy rendezés-állapot: a pakliban a lapos rendezés, a tér, majd a vissza
      await gomb('tortenet-vissza-gomb');
      await varVmire("!document.getElementById('pakli').hidden");
      await varj(800);
      await lap.ertekel("window.aktivPakli.rendezesBeallitasa('ido', 'csokkeno', null).then(() => 'ok')");
      await varj(800);
      await pontra('#hamburger-menu-kontener', 'A tér — a koinoim');
      await varVmire("!document.getElementById('ter').hidden");
      await varj(500);
      await gomb('tortenet-vissza-gomb');
      await varVmire("!document.getElementById('pakli').hidden", 20);
      await varj(800);
      const rendezesVissza = { ...(await lap.ertekel(HELYZET)), mod: await lap.ertekel('window.aktivPakli?.rendezesMod ?? null') };
      // vissza a láncos pakliba (a következő lépés egy kártyáról indul)
      await lap.ertekel("window.aktivPakli.rendezesBeallitasa('hierarchikus', 'csokkeno', null).then(() => 'ok')");
      await varj(800);

      // (6) EGY MÁSIK KOINO
      await pontra('#hamburger-menu-kontener', 'A tér — a koinoim');
      await varVmire("!document.getElementById('ter').hidden && !!" + K(M));
      await lap.ertekel("(" + K(M) + ")?.querySelector('.pakli-kartya__fejlec-cim')?.click(), 'ok'");
      const belepett = await varVmire("document.getElementById('ter').hidden && !document.getElementById('pakli').hidden")
        && (await hiv('/api/ter'))?.aktiv === M;
      await varVmire('!!(' + AKTIV + ')');
      await varj(800);
      const masikKartya = await lap.ertekel(AKTIV);
      await gomb('tortenet-vissza-gomb');
      await varVmire("!document.getElementById('ter').hidden");
      await varj(500);
      const masikTer = await lap.ertekel(HELYZET);
      await gomb('tortenet-elore-gomb');
      await varVmire("!document.getElementById('pakli').hidden");
      await varj(1000);
      const masikElore = { ...(await lap.ertekel(HELYZET)), kartya: await lap.ertekel(AKTIV) };

      const VART_FO = ['A tér — a koinoim', 'Keresés', 'Struktúra nézet', 'Rendezés', 'Nézetek…', 'Értesítések', 'Értesítési beállítások',
        'Új gondolat létrehozása', 'Új kategória létrehozása', 'Új gondolat típus létrehozása', 'Új nézet…', 'Meghívóim', 'Készülékeim',
        'Tudatpontok', 'eember beállítások'];
      const VART_TER = ['Rendezés a téren…', 'Új koino…', 'Csatlakozás egy koinohoz…', 'Társak…', 'A program ezen a készüléken…',
        'A program frissítése…', 'A program törlése erről a készülékről…'];   // ⭐ D139: a frissítés
      const jo = {
        letrejott: !!M && !!E && M !== E,
        foMenu: JSON.stringify(foMenu) === JSON.stringify(VART_FO) && nincsSav,
        ter: terHelyzet.ter && !terHelyzet.pakli && terHelyzet.terMenu && !terHelyzet.fo && terHelyzet.vissza,
        terMenu: JSON.stringify(terMenu.feliratok) === JSON.stringify(VART_TER) && terMenu.jelek.length === 7
          && terMenu.jelek.every((n) => n.startsWith('kezikonyv/ter/menu/')) && terMenu.panelJel && terMenu.nyitva,
        rendezes: novekvo.cimJel && JSON.stringify(novekvo.sorrend) === JSON.stringify([E, M]) && JSON.stringify(csokkeno.sorrend) === JSON.stringify([M, E])
          && ugyanaz && allando,
        torles: torles === 'egesz',
        vissza: visszaHelyzet.pakli && !visszaHelyzet.ter && visszaHelyzet.fo && !visszaHelyzet.terMenu && visszaHelyzet.elore
          && !!kezdo && visszaKartya === kezdo && eloreHelyzet.ter && eloreHelyzet.terMenu && !eloreHelyzet.fo,
        rendezesVissza: rendezesVissza.pakli && !rendezesVissza.ter && rendezesVissza.fo && rendezesVissza.mod === 'ido',
        masik: belepett && masikTer.ter && !masikTer.vissza && masikTer.elore && masikElore.pakli && masikElore.fo && !!masikKartya
          && masikElore.kartya === masikKartya
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        process.stderr.write('    (D138 ④: ' + JSON.stringify({ jo, foMenu, terHelyzet, terMenu, novekvo, csokkeno, ugyanaz, allando, torles, visszaHelyzet,
          kezdo, visszaKartya, eloreHelyzet, rendezesVissza, belepett, masikKartya, masikTer, masikElore }).slice(0, 2600) + ')\n');
      }
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D138 ⑤: A KÉT RÖVIDÍTÉS A VALÓDI LAPON — a koino neve az alsó sávban (a ☰-ja), és a futó felderítés jele =====
//
// Csaba (2026-12-13, a D138 5. pontja): a ④ a koino egészének pontjait a koinó-kártya ☰-jába vitte (a téren); hogy ez ne vigye messzebb
// a gyakoriakat, (a) az alsó sáv elején a LAP koinójának neve áll, és rákattintva a koino ☰-ja nyílik; (b) amíg egy felderítés fut, a sáv
// kiírja, hol tart, és rákattintva a „📷 Felderítések” ablak. Két koinóval (E — „Első koino”, ebben indul a lap; M — „Második koino”):
//   (1) A NÉV — a sáv elején E neve (nem az állandó „koino”);
//   (2) A ☰ — a névre kattintva a menü nyílik: ugyanazok a pontok, mint E kártyáján a téren (egyik sem szürke — a lap itt áll), mindegyiken
//       ⓘ, a panel tetején is; a menü saját gombja nem látszik; egy pont (Részletek…) a koino ablakát nyitja, és a menü bezárul; (2b) egy
//       testvér-jelző (kacsacsőr) a sáv és egy kártya nyitott menüje alatt rejtve, bezárva látszik;
//   (3) A FELDERÍTÉS — kezdetben nincs jel; a sáv menüjéből indítva az indítás jelez a sávnak (nem a következő 10 másodperces kérdést
//       várja — és a jelzésre a sáv kérdez); ⚠️ egy friss, kicsi koinóban a felderítés az indításkor kész, ezért a futó állapotot a próba a
//       koino jegyzékébe írja (a program abból számol): a jel „📷 felderítés: 25%” — ugyanaz a szám, mint a csere állapotában; rákattintva
//       a Felderítések ablak; a törlés után eltűnik; két futónál a számuk, a törzs-fázisban „(törzs)” (a válasz a lap `fetch`-ében
//       változtatva);
//   (4) A TÉREN is a lap koinójának ☰-ja nyílik a névből (a tér ☰-ja zárva marad), és ugyanazt mondja, mint a kártyája;
//   (5) EGY MÁSIK KOINO — M-be lépve a név M-é, a menü M-é (a Részletek M-et mondja); egy helyzet-váltás (Alt+← a nyitott menü alatt) a
//       menüt bezárja.
// Rontás: (a) a koino-váltás nem frissíti a nevet → bukik (masik); (b) a sáv menüje nem a lap koinójaként kéri a pontokat → bukik (menu,
// egyezik); (c) az ⓘ-k nem kerülnek a sáv menüjére → bukik (menu); (d) a program nem adja a futó felderítéseket → bukik (felderites); (e) az
// indítás nem jelez a sávnak → bukik (jelzes); (f) a sáv nem kérdez a jelzésre → bukik (jelzes); (g) a jel kattintása semmit nem nyit →
// bukik (felderites); (h) a helyzet-váltás nem zárja a sáv menüjét → bukik (bezarul); (i) a testvér-jelző a nyitott menü alatt is látszik
// (a lelet — telefonon a menü fölött lebegett) → bukik (jelzo); (j) a belépő sáv a régi módon dönt (`innerHTML` — az ⓘ miatt sosem egyezik)
// → bukik (belepes); (k) a belépő sáv mindig újraírja a tartalmát → bukik (belepes).
proba('⭐⭐ D138 ⑤ a valódi lapon: a KÉT RÖVIDÍTÉS — az alsó sáv elején a lap koinójának neve, rákattintva a koino ☰-ja (ugyanaz, mint a kártyájáé, ⓘ-kkel); amíg egy felderítés fut, a sáv kiírja, hol tart, és rákattintva a Felderítések ablak; a koino-váltással a név is vált',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-rovidites-lap-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Első koino']);
    const PORT = 8138;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      const hiv = async (ut, b) => (await fetch('http://127.0.0.1:' + PORT + ut, b ? { method: 'POST',
        headers: { 'X-Koino-Kulcs': kulcs, 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : { headers: { 'X-Koino-Kulcs': kulcs } })).json();
      const E = (await hiv('/api/ter'))?.aktiv;
      const M = (await hiv('/api/ujkoino', { nev: 'Második koino', leiras: 'a második leírása', becenev: 'masodik-koino', profil: false }))?.koino;
      // (az új koino nem lép be: a lap E-ben marad)
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      // A figyelők: a `/api/csere-allapot` kérdései (számolva, és ha a próba kéri, a válasz megváltoztatva), és a sáv jelzései
      await lap.ertekel("(() => { window.__csere = 0; window.__modosit = null; window.__jelzes = 0; const eredeti = window.fetch;"
        + " window.fetch = async (...a) => { const v = await eredeti(...a); if (!String(a[0]).includes('/api/csere-allapot')) return v;"
        + " window.__csere++; if (!window.__modosit) return v; const j = window.__modosit(await v.json());"
        + " return new Response(JSON.stringify(j), { status: 200, headers: { 'Content-Type': 'application/json' } }); };"
        + " document.addEventListener('koino:felderitesValtozas', () => { window.__jelzes++; }); return 'ok'; })()");
      const SAV = '#koino-sav-menu-kontener';
      const NEV = "(document.querySelector('#info-koino .also-sav__koino-nev')?.textContent ?? '')";
      // a menü: a pontok (felirat, szürke-e), az ⓘ-k, a panel ⓘ-je, nyitva-e, és a saját gombja látszik-e
      const MENU = (hely) => "(() => { const m = document.querySelector('" + hely + "'); if (!m) return null;"
        + " return { pontok: [...m.querySelectorAll('.hamburger-menu-pont')].map((p) => p.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim()"
        + " + (p.classList.contains('hamburger-menu-pont--tiltva') ? ' [szürke]' : '')),"
        + " jelek: [...m.querySelectorAll('.hamburger-menu-pont .koino-magyarazat__jel')].map((j) => j.dataset.nev),"
        + " panelJel: !!m.querySelector('.hamburger-menu-panel > .koino-magyarazat__jel[data-nev=\"kezikonyv/ter/kartya/menu\"]'),"
        + " nyitva: !!m.querySelector('.hamburger-menu-panel.latható'), gombLatszik: !!m.querySelector('.hamburger-gomb')?.offsetParent }; })()";
      const nevre = () => lap.ertekel("(document.getElementById('info-koino').click(), 'ok')");
      const savMenuPontra = (felirat) => lap.ertekel("(() => { const p = [...document.querySelectorAll('" + SAV + " .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + "); p?.click(); return !!p; })()");
      const pontra = (hely, felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " document.querySelector('" + hely + " .hamburger-gomb')?.click(); await varj(600);"
        + " const p = [...document.querySelectorAll('" + hely + " .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " p?.click(); return !!p; })()");
      const zar = () => lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => {"
        + " for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++) { Modal.legfelsoModalBezarasa(); await new Promise((r) => setTimeout(r, 300)); } return 'ok'; })");
      const MODAL_CIM = "(document.querySelector('.modal-panel.latható .modal-cim')?.textContent ?? '')";
      const JEL = "(() => { const e = document.getElementById('info-felderites'); return { latszik: !e.hidden && !!e.offsetParent,"
        + " elv: !document.getElementById('info-felderites-elvalaszto').hidden, szoveg: e.textContent, cim: e.title }; })()";
      const K = (az) => "document.querySelector('.koino-ter-kartya[data-koino=\"" + az + "\"]')";

      // (1) A NÉV
      await varVmire(NEV + " === 'Első koino'", 60);
      const nev = await lap.ertekel(NEV);

      // (2) A ☰ a sávból
      await nevre();
      await varVmire("document.querySelectorAll('" + SAV + " .hamburger-menu-pont .koino-magyarazat__jel').length === 6", 40);
      const menu = await lap.ertekel(MENU(SAV));
      const kinyitva = await lap.ertekel("document.getElementById('info-koino').getAttribute('aria-expanded')");
      await savMenuPontra('Részletek…');
      await varVmire(MODAL_CIM + ".includes('Részletek')", 40);
      const reszletek = { cim: await lap.ertekel(MODAL_CIM), menuZarva: !(await lap.ertekel(MENU(SAV)))?.nyitva,
        kinyitva: await lap.ertekel("document.getElementById('info-koino').getAttribute('aria-expanded')") };
      await zar();
      // (2b) a testvér-jelző (egy kacsacsőr, a próba teszi ki) nem lebeg a nyitott menü fölött — a sávé és egy kártyáé alatt rejtve
      await lap.ertekel("(() => { const b = document.createElement('button'); b.className = 'testver-jelzo testver-jelzo--jobb'; b.id = 'proba-jelzo';"
        + " b.textContent = '1 ›'; document.body.appendChild(b); return 'ok'; })()");
      const JELZO = "getComputedStyle(document.getElementById('proba-jelzo')).visibility";
      const jelzo = { elotte: await lap.ertekel(JELZO) };
      await nevre();
      await varVmire("!!document.querySelector('" + SAV + " .hamburger-menu-panel.latható')", 40);
      jelzo.savMenu = await lap.ertekel(JELZO);
      await lap.ertekel("(document.querySelector('" + SAV + " .hamburger-menu-overlay').click(), 'ok')");
      await varj(400);
      jelzo.savUtan = await lap.ertekel(JELZO);
      await lap.ertekel("(document.querySelector('.pakli-kartya .pakli-kartya__hamburger-kontener .hamburger-gomb').click(), 'ok')");
      await varVmire("!!document.querySelector('.pakli-kartya .hamburger-menu-panel.latható')", 20);
      jelzo.kartyaMenu = await lap.ertekel(JELZO);
      await lap.ertekel("(document.querySelector('.pakli-kartya .hamburger-menu-panel.latható').closest('.pakli-kartya__hamburger-kontener')"
        + ".querySelector('.hamburger-menu-overlay').click(), document.getElementById('proba-jelzo').remove(), 'ok')");
      await varj(400);

      // (3) A FELDERÍTÉS
      const kezdetben = await lap.ertekel(JEL);
      await nevre();
      await varVmire("!!document.querySelector('" + SAV + " .hamburger-menu-panel.latható')", 40);
      await savMenuPontra('Az egész koino felderítése…');
      await varVmire("!!document.querySelector('#koino-felderites-indit')", 40);
      // (ha a pont szürke volna, az indító ablak nem nyílik — a próba ne kivétellel, hanem az ellenőrzésein bukjon)
      await lap.ertekel("(document.querySelector('#koino-felderites-indit')?.click(), 'ok')");
      await varVmire("!!document.querySelector('.modal-panel.latható .koino-felderitesek .koino-felderites-sor')", 40);
      const jelzesek = await lap.ertekel('window.__jelzes');
      await zar();
      // ⚠️ egy friss, kicsi koinóban a felderítés az indításkor kész (minden ismert) — a futó állapotot a jegyzékbe írjuk (a program ebből
      // számol, mint az őrjárat köre után): a fejléc-fázisban 50 csomópont látszik a 200-ból → 25%
      const jegyzekFajl = join(adat, E, 'felderitesek.json');
      const jegyzek = existsSync(jegyzekFajl) ? JSON.parse(await readFile(jegyzekFajl, 'utf8')) : { felderitesek: [] };
      jegyzek.felderitesek = jegyzek.felderitesek.map((x) => ({ ...x, allapot: 'fut', fazis: 'fejlec', vege: null, latszik: 50, biztos: 10, k: 200,
        agOsszes: null, agOsszesLegalabb: false }));
      await writeFile(jegyzekFajl, JSON.stringify(jegyzek), 'utf8');
      await lap.ertekel("(document.dispatchEvent(new CustomEvent('koino:felderitesValtozas')), 'ok')");
      const megjelent = await varVmire(JEL + ".latszik", 40);
      const futo = await lap.ertekel(JEL);
      const programSzerint = ((await hiv('/api/csere-allapot'))?.adatok?.felderitesek ?? []);
      // a jelzésre a sáv azonnal kérdez (nem a következő 10 másodperces körben) — kétszer, hogy egy véletlen kör ne számítson
      let kerdezett = 0;
      for (let i = 0; i < 2; i++) {
        await varj(1200);
        const elotte = await lap.ertekel('window.__csere');
        await lap.ertekel("(document.dispatchEvent(new CustomEvent('koino:felderitesValtozas')), 'ok')");
        await varj(400);
        if ((await lap.ertekel('window.__csere')) > elotte) kerdezett++;
      }
      // rákattintva a Felderítések ablak
      await lap.ertekel("(document.getElementById('info-felderites').click(), 'ok')");
      const ablak = await varVmire("!!document.querySelector('.modal-panel.latható .koino-felderitesek .koino-felderites-sor')", 40);
      // két futó, és a törzs-fázis (a válasz a lapon változtatva)
      await lap.ertekel("window.__modosit = (v) => { const f0 = v.adatok.felderitesek[0]; v.adatok.felderitesek = [f0, { ...f0, az: 'masik', szazalek: 10 }]; return v; };"
        + " document.dispatchEvent(new CustomEvent('koino:felderitesValtozas')); 'ok'");
      await varVmire(JEL + ".szoveg === '📷 2 felderítés fut'", 40);
      const ketto = await lap.ertekel(JEL);
      await lap.ertekel("window.__modosit = (v) => { v.adatok.felderitesek = [{ ...v.adatok.felderitesek[0], fazis: 'torzs', szazalek: 37, torzsHianyzik: 5 }]; return v; };"
        + " document.dispatchEvent(new CustomEvent('koino:felderitesValtozas')); 'ok'");
      await varVmire(JEL + ".szoveg.includes('(törzs)')", 40);
      const torzs = await lap.ertekel(JEL);
      await lap.ertekel('window.__modosit = null; \'ok\'');
      // a törlés (a Felderítések ablakából) — a jel eltűnik
      await lap.ertekel("(document.querySelector('.modal-panel.latható .koino-felderites-sor__gomb--torol')?.click(), 'ok')");
      const eltunt = await varVmire('!' + JEL + '.latszik', 40);
      const utana = await lap.ertekel(JEL);
      await zar();

      // (3b) A BELÉPŐ SÁV NEM PISLOG (Csaba, 2026-12-14, a szűz telefonon: „pontossan 10 másodpercenként”): a csere állapotában egy belépés-kép
      // (a válasz a lapon változtatva) — ugyanaz a kép többször: a sáv ⓘ-je egyszer sem kerül le, a tartalma nem íródik újra (ugyanaz a
      // címsor-elem); egy változásra (egy újabb kopogás) a szöveg frissül, az ⓘ a helyén; a kép nélkül a sáv elrejtőzik
      const most = Date.now();
      const BELEPES = { allapot: 'var', elfogadva: most - 600000, jelentkezes: { gepek: 8, ido: most - 300000, kovetkezo: most + 900000 },
        kopogas: { szam: 9, utolso: most - 60000 } };
      const kerdezz = async () => {
        const n = await lap.ertekel('window.__csere');
        await lap.ertekel("(document.dispatchEvent(new CustomEvent('koino:felderitesValtozas')), 'ok')");
        await varVmire('window.__csere > ' + n, 20);
        await varj(300);
      };
      await lap.ertekel("(() => { window.__belepesJelLe = 0; new MutationObserver((ms) => { for (const m of ms) for (const n of m.removedNodes)"
        + " if (n.nodeType === 1 && (n.classList.contains('koino-magyarazat__jel') || n.querySelector('.koino-magyarazat__jel'))) window.__belepesJelLe++; })"
        + ".observe(document.getElementById('belepes-sav'), { childList: true, subtree: true });"
        + " window.__modosit = (v) => { v.adatok.belepes = " + JSON.stringify(BELEPES) + "; return v; }; return 'ok'; })()");
      await kerdezz();
      await varVmire("!document.getElementById('belepes-sav').hidden && !!document.querySelector('#belepes-sav .koino-magyarazat__jel')", 40);
      await lap.ertekel("window.__bCim = document.querySelector('#belepes-sav .koino-belepes__cim');"
        + " window.__bJel = document.querySelector('#belepes-sav .koino-magyarazat__jel'); window.__belepesJelLe = 0; 'ok'");
      await kerdezz();
      await kerdezz();
      const belepes = { nyugalom: await lap.ertekel("window.__belepesJelLe === 0 && !!window.__bCim && window.__bCim === document.querySelector('#belepes-sav .koino-belepes__cim')"
        + " && window.__bJel === document.querySelector('#belepes-sav .koino-magyarazat__jel')"
        + " && document.getElementById('belepes-sav').textContent.includes('9 próbálkozás')") };
      await lap.ertekel("window.__modosit = (v) => { v.adatok.belepes = " + JSON.stringify({ ...BELEPES, kopogas: { szam: 10, utolso: most } }) + "; return v; }; 'ok'");
      await kerdezz();
      belepes.valtozas = await varVmire("document.getElementById('belepes-sav').textContent.includes('10 próbálkozás')", 20)
        && await lap.ertekel("window.__belepesJelLe === 0 && window.__bJel === document.querySelector('#belepes-sav .koino-magyarazat__jel')");
      await lap.ertekel("window.__modosit = null; 'ok'");
      await kerdezz();
      belepes.rejtve = await varVmire("document.getElementById('belepes-sav').hidden", 20);

      // (4) A TÉREN
      await pontra('#hamburger-menu-kontener', 'A tér — a koinoim');
      await varVmire("!document.getElementById('ter').hidden && !!" + K(E) + " && !!" + K(M));
      await nevre();
      await varVmire("document.querySelectorAll('" + SAV + " .hamburger-menu-pont .koino-magyarazat__jel').length === 6", 40);
      const terenSav = await lap.ertekel(MENU(SAV));
      const terMenuZarva = !(await lap.ertekel("!!document.querySelector('#ter-menu-kontener .hamburger-menu-panel.latható')"));
      await lap.ertekel("(document.querySelector('" + SAV + " .hamburger-menu-overlay')?.click(), 'ok')");
      await varj(500);
      // E kártyájának ☰-ja — ugyanaz?
      await lap.ertekel("((" + K(E) + ").querySelector('.hamburger-gomb').click(), 'ok')");
      await varVmire("!!(" + K(E) + ").querySelector('.hamburger-menu-panel.latható')", 20);
      const kartyaMenu = await lap.ertekel(MENU('.koino-ter-kartya[data-koino="' + E + '"]'));
      await lap.ertekel("((" + K(E) + ").querySelector('.hamburger-menu-overlay').click(), 'ok')");
      await varj(400);

      // (5) EGY MÁSIK KOINO
      await lap.ertekel("(" + K(M) + ")?.querySelector('.pakli-kartya__fejlec-cim')?.click(), 'ok'");
      const belepett = await varVmire("document.getElementById('ter').hidden && !document.getElementById('pakli').hidden", 60);
      const masikNev = await varVmire(NEV + " === 'Második koino'", 40) ? await lap.ertekel(NEV) : await lap.ertekel(NEV);
      await nevre();
      await varVmire("!!document.querySelector('" + SAV + " .hamburger-menu-panel.latható')", 40);
      const masikMenu = await lap.ertekel(MENU(SAV));
      await savMenuPontra('Részletek…');
      await varVmire(MODAL_CIM + ".includes('Részletek')", 40);
      const masikReszletek = await lap.ertekel(MODAL_CIM);
      await zar();
      // a nyitott menü alatt egy helyzet-váltás (Alt+← — innen a térre) a menüt bezárja
      await nevre();
      await varVmire("!!document.querySelector('" + SAV + " .hamburger-menu-panel.latható')", 40);
      await lap.ertekel("(document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true })), 'ok')");
      await varVmire("!document.getElementById('ter').hidden", 40);
      await varj(500);
      const bezarul = { ter: await lap.ertekel("!document.getElementById('ter').hidden"),
        zarva: !(await lap.ertekel("!!document.querySelector('" + SAV + " .hamburger-menu-panel.latható')")),
        kinyitva: await lap.ertekel("document.getElementById('info-koino').getAttribute('aria-expanded')") };

      const VART = ['Részletek…', 'Az őrjárat…', 'Új gyermek-koino (koino-verzió)…', 'Az egész koino felderítése…', 'Felderítések',
        'Törlés erről a készülékről…'];
      const VART_JELEK = ['reszletek', 'orjarat', 'koino-verzio', 'felderites-egesz', 'felderitesek'].map((n) => 'kezikonyv/ter/kartya/menu/' + n)
        .concat('kezikonyv/ter/menu/eltavolitas');
      const szam = (s) => Number((/(\d+)%$/.exec(s) ?? [])[1]);
      const jo = {
        letrejott: !!E && !!M && E !== M,
        nev: nev === 'Első koino',
        menu: JSON.stringify(menu?.pontok) === JSON.stringify(VART) && JSON.stringify(menu.jelek) === JSON.stringify(VART_JELEK) && menu.panelJel
          && menu.nyitva && !menu.gombLatszik && kinyitva === 'true',
        reszletek: reszletek.cim.includes('Részletek — Első koino') && reszletek.menuZarva && reszletek.kinyitva === 'false',
        jelzo: jelzo.elotte === 'visible' && jelzo.savMenu === 'hidden' && jelzo.savUtan === 'visible' && jelzo.kartyaMenu === 'hidden',
        felderites: !kezdetben.latszik && !kezdetben.elv && megjelent && futo.elv && futo.szoveg === '📷 felderítés: 25%'
          && programSzerint.length === 1 && szam(futo.szoveg) === programSzerint[0].szazalek && futo.cim.includes('Az egész koino')
          && ablak && eltunt && !utana.elv,
        jelzes: jelzesek >= 1 && kerdezett === 2,
        belepes: belepes.nyugalom && belepes.valtozas && belepes.rejtve,
        tobb: ketto.szoveg === '📷 2 felderítés fut' && ketto.cim.split('\n').length === 3 && torzs.szoveg === '📷 felderítés (törzs): 37%'
          && torzs.cim.includes('5 csomópontnak hiányzik'),
        teren: JSON.stringify(terenSav?.pontok) === JSON.stringify(VART) && terMenuZarva
          && JSON.stringify(kartyaMenu?.pontok) === JSON.stringify(terenSav.pontok),
        masik: belepett && masikNev === 'Második koino' && JSON.stringify(masikMenu?.pontok) === JSON.stringify(VART)
          && masikReszletek.includes('Részletek — Második koino'),
        bezarul: bezarul.ter && bezarul.zarva && bezarul.kinyitva === 'false'
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        process.stderr.write('    (D138 ⑤: ' + JSON.stringify({ jo, nev, kinyitva, reszletek, jelzo, belepes, belepett, masikNev, masikReszletek, bezarul, jelzesek, kerdezett, ablak,
          kezdetben, futo, programSzerint, ketto, torzs, utana, terMenuZarva, menu, terenSav, kartyaMenu, masikMenu }).slice(0, 6000) + ')\n');
      }
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D136 (⑤): A TÖRLÉS ABLAKA A VALÓDI LAPON — a menüpont és minden választás mellett a saját ⓘ-je =====
//
// A tér ☰ „🗑 A program törlése erről a készülékről…” pontja (⭐⭐ D138 ④ — előtte a fő menü „🗑 A koino törlése…”-je) és az ablaka
// (D136 ② — a nagy ⓘ-bővítés után épült, ezért itt): a két
// kör, a csomag (a Node.js), a csere-kulcs nyugtázása (a próba-koino ezen a készüléken született: ez a kezelő), a „🗑 Törlés…” és a
// megerősítő „🗑 Igen, törlöm” (a felirata nem „Igen”-nel kezdődik — nem általános gomb). ⛔ A törlést a próba NEM indítja: csak a
// megerősítésig megy, és az ⓘ-t nyomja meg, nem a gombot. Csak Windowson (Linuxon a törlés nincs megépítve — az ablak csak kimondja).
// Rontás: (a) egy hely kimarad (pl. a nyugtázásé) → bukik (hianyzik, lefedes); (b) a megerősítő gomb ⓘ-je kimarad → bukik (lefedes);
// (c) a menüpont ⓘ-je kimarad → bukik (menu); (d) az ⓘ a gombot is megnyomja → bukik (hibak).
proba('⭐⭐ D136 a valódi lapon: a tér ☰ „🗑 A program törlése erről a készülékről…” pontja és ablaka — a két kör, a csomag, a csere-kulcs nyugtázása és a törlés két gombja mellett a saját ⓘ-jük; az ⓘ a gombot nem nyomja meg',
  async () => {
    if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-torles-lap-');
    const A = join(otthon, 'koino');
    const adat = join(otthon, 'koino-adat');
    await programMasolata(A);
    await parancs(A, adat, ['koino', 'Törlés-próba']);
    const PORT = 8081;
    const f = spawn(process.execPath, [join(A, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const jelVan = (hely, nev) => varVmire('!!((e, s) => e && (e.querySelector(s) || (e.nextElementSibling?.matches(s) ? e.nextElementSibling : null)))(document.querySelector(' + JSON.stringify(hely) + '), '
        + JSON.stringify('.koino-magyarazat__jel[data-nev="' + nev + '"]') + ')', 20);
      const E = 'kezikonyv/ter/menu/eltavolitas';
      const hianyzik = [];
      const hibak = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista) => { for (const [hely, nev] of lista) if (!(await jelVan(hely, nev))) hianyzik.push(nev);
        await lefedesFeljegyzese(lap, fedetlenGyujto); };
      // (1) a menüpont — a valódi úton nyitva (a menü gombja, a pont)
      const nyitva = await lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " const pont = (hely, f) => [...document.querySelectorAll(hely + ' .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === f);"
        + " document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600);"
        + " pont('#hamburger-menu-kontener', 'A tér — a koinoim')?.click();"
        + " for (let i = 0; i < 40 && document.getElementById('ter').hidden; i++) await varj(150);"
        + " const keres = () => pont('#ter-menu-kontener', 'A program törlése erről a készülékről…');"
        + " document.querySelector('#ter-menu-kontener .hamburger-gomb')?.click(); await varj(600);"
        + " const p = keres(); const jelE = () => !!p?.querySelector('.koino-magyarazat__jel[data-nev=\"" + E + "\"]');"
        + " for (let i = 0; i < 20 && !jelE(); i++) await varj(150); const jel = jelE(); p?.click(); return { p: !!p, jel }; })()");
      // (2) az egész program köre: a terv, a csomag, a nyugtázás, a „🗑 Törlés…”
      await varVmire("!!document.querySelector('.koino-eltavolitas label.koino-eltavolitas__nyugta')", 120);
      await nezd([['.modal-panel.latható .modal-cim', E], ['.koino-eltavolitas__kor label:has(input[value="egesz"])', E + '/egesz'],
        ['.koino-eltavolitas__kor label:has(input[value="koino"])', E + '/koino'], ['.koino-eltavolitas__csomagok label', E + '/csomag'],
        ['label.koino-eltavolitas__nyugta', E + '/nyugta'], ['.koino-eltavolitas button[data-muvelet="megerosites"]', E + '/torles']]);
      // (3) az ⓘ a „🗑 Törlés…”-ben: a saját buborékja, és a megerősítés NEM jön elő
      const buborekCime = async () => {
        let c = null;
        for (let i = 0; i < 20 && !c; i++) { c = await lap.ertekel("document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__cim')?.textContent ?? null"); if (!c) await varj(200); }
        await lap.ertekel("(document.querySelector('.koino-magyarazat__bezar')?.click(), 'ok')");
        await varj(300);
        return c;
      };
      await lap.ertekel("(document.querySelector('label.koino-eltavolitas__nyugta input').click(), 'ok')");
      await varVmire("!document.querySelector('.koino-eltavolitas button[data-muvelet=\"megerosites\"]')?.disabled");
      // (a jelölő után az ablak újrarajzolódik — az ⓘ a figyelő után kerül vissza: kivárjuk)
      await jelVan('.koino-eltavolitas button[data-muvelet="megerosites"]', E + '/torles');
      await lap.ertekel("(document.querySelector('.koino-eltavolitas button[data-muvelet=\"megerosites\"] + .koino-magyarazat__jel')?.click(), 'ok')");
      const c1 = await buborekCime();
      if (c1 !== '🗑 Törlés…') hibak.push('a „Törlés…” ⓘ-jének buboréka: ' + JSON.stringify(c1));
      if (await lap.ertekel("!!document.querySelector('.koino-eltavolitas button[data-muvelet=\"torles\"]')")) hibak.push('az ⓘ megnyomta a „Törlés…”-t');
      // (4) a gomb maga: a megerősítés — a „🗑 Igen, törlöm” ⓘ-je (a gombot a próba nem nyomja meg)
      await lap.ertekel("(document.querySelector('.koino-eltavolitas button[data-muvelet=\"megerosites\"]').click(), 'ok')");
      await varVmire("!!document.querySelector('.koino-eltavolitas button[data-muvelet=\"torles\"]')");
      await nezd([['.koino-eltavolitas button[data-muvelet="torles"]', E + '/torles']]);
      await lap.ertekel("(document.querySelector('.koino-eltavolitas button[data-muvelet=\"torles\"] + .koino-magyarazat__jel')?.click(), 'ok')");
      const c2 = await buborekCime();
      if (c2 !== '🗑 Törlés…') hibak.push('az „Igen, törlöm” ⓘ-jének buboréka: ' + JSON.stringify(c2));
      if (await lap.ertekel("!!document.querySelector('.koino-eltavolitas__siker')")) hibak.push('az ⓘ elindította a törlést');
      // (5) egy koino köre: a választó is fedett
      await lap.ertekel("(document.querySelector('.koino-eltavolitas__kor input[value=\"koino\"]').click(), 'ok')");
      await varVmire("!!document.querySelector('.koino-eltavolitas select[data-koino]:not([disabled])')");
      await nezd([['.koino-eltavolitas__kor label:has(input[value="koino"])', E + '/koino']]);
      const fedetlen = lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK);
      const jo = { menu: nyitva?.p === true && nyitva?.jel === true, mindHelyen: hianyzik.length === 0, lefedes: fedetlen.length === 0,
        hibak: hibak.length === 0, megvan: existsSync(join(A, 'koino.js')) && existsSync(adat) };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D136 ⑤: ' + JSON.stringify({ jo, nyitva, hianyzik, fedetlen, hibak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐⭐ D133 (Csaba, 2026-12-05: „lehessen, módosítani, és csináljuk most”): A BESOROLÁS A VALÓDI LAPON =====
//
// A szerkesztési javaslat ablaka (az örökölt `JavaslatModal`) a mostani típust és kategóriákat a KÁRTYA adatából tölti elő, és MINDIG
// küldi őket. ⛔ A próba lelete: a kártya a besorolást `{ azonosito, nev, ikon }` alakban adta, az ablak `id`-t keresett — az előtöltés
// üres maradt, és egy puszta címjavítás KIVETTE volna a gondolat típusát és kategóriáit (`kartyaAdat.js` most `id`-t is ad). A próba: a
// valódi kártyáról nyitott ablak előtöltése; a puszta címjavítás után a besorolás marad; a besorolás módosítása az ablakon át
// (a választó és a kategória-lista); a folyamatban lévő szerkesztési javaslat „Módosított gondolat” füle a javasolt, a szerkesztési
// egyezmény „Lecserélt gondolat” füle a régi besorolást mutatja.
// Rontás: (a) az `id` nélkül → bukik (a címjavítás kiveszi a besorolást); (b) a kártya nem írja ki a besorolást → bukik.
proba('⭐⭐ D133 a valódi lapon: a szerkesztési javaslat ablaka a kártyáról a MOSTANI típussal és kategóriákkal indul — a puszta címjavítás nem veszi ki őket; az ablakon át a besorolás módosul; a „Módosított gondolat” a javasolt, a „Lecserélt gondolat” a régi besorolást mutatja',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-besorolas-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Besorolás-próba']);
    for (const k of ['Gyümölcs', 'Kert']) await parancs(GYOKER, adat, ['kategoria', k]);
    for (const t of ['Ismeret', 'Kérdés']) await parancs(GYOKER, adat, ['gondolattipus', t]);
    const PORT = 8055;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const hibak = [];
      const fedetlenGyujto = new Set();
      const api = "const { apiGet, apiPost } = await import('./js/utils/apiHelper.js');";
      const zar = () => lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++) { Modal.legfelsoModalBezarasa(); await varj(300); } return 'ok'; })");
      // az azonosítók, és a két gondolat (az ALMA azonnal dönt, a KÖRTE az alap-küszöbökkel — a szerkesztési javaslata folyamatban marad)
      const az = await lap.ertekel("(async () => { " + api
        + " const k = (await apiGet('kategoria'))?.kategoriak ?? []; const t = (await apiGet('gondolatTipus'))?.gondolatTipusok ?? [];"
        + " const id = (l, n) => l.find((x) => x.nev === n)?._id ?? null;"
        + " const r = { K1: id(k, 'Gyümölcs'), K2: id(k, 'Kert'), T1: id(t, 'Ismeret'), T2: id(t, 'Kérdés') };"
        + " const gyors = { javaslatElfogadasiKuszob: 51, reszveteliAranyKuszob: 0, minimumDontesiIdo: 0, maximumDontesiIdo: 0 };"
        + " r.alma = (await apiPost('gondolat', { cim: 'ALMA', kezdoTudatpont: 10, gondolatTipusId: r.T1, kategoriaIds: [r.K1], ...gyors }))?.data?._id ?? null;"
        + " r.korte = (await apiPost('gondolat', { cim: 'KÖRTE', kezdoTudatpont: 10, gondolatTipusId: r.T1, kategoriaIds: [r.K1] }))?.data?._id ?? null;"
        + " return r; })()");
      if (Object.values(az).some((x) => !x)) throw new Error('az előkészítés: ' + JSON.stringify(az));
      const besorolasa = (azonosito) => lap.ertekel("(async () => { " + api
        + " const k = ((await apiGet('pakli?darab=50&rendezes=ido&irany=csokkeno'))?.kartyak ?? []).find((x) => x.azonosito === " + JSON.stringify(azonosito) + ");"
        + " const a = (b) => b?.azonosito ?? null; return { cim: k?.cim ?? null, t: a(k?.gondolatTipus), k: (k?.kategoriak ?? []).map(a).sort().join() }; })()");
      // a valódi kártyáról nyitott szerkesztési javaslat ablaka (a pakli a kártyára ugrik; a példány adata az ablaké)
      const ablakKartyarol = async (azonosito) => {
        const van = await lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms)); const p = window.aktivPakli;"
          + " for (let i = 0; i < 60 && !(p?.megjelenitettKulcs && (p.kartyaPeldanyok ?? []).length); i++) await varj(250);"
          + " await p.ugrasKartyara(" + JSON.stringify(azonosito) + ", 'Gondolat');"
          + " let k = null; for (let i = 0; i < 40 && !k; i++) { k = (p.kartyaPeldanyok ?? []).find((x) => x?.entitas?.entitasId === " + JSON.stringify(azonosito) + "); if (!k) await varj(250); }"
          + " if (!k) return false; const m = await import('./js/components/modals/JavaslatModal.js');"
          + " const x = new m.default('modal-kontener', { entitasAdatok: k.entitas, onSiker: (u) => { window.__probaUjJavaslat = u?._id ?? null; } });"
          + " await x.init(); x.megnyitas(); window.__probaJavaslat = x; return true; })()");
        if (!van) { hibak.push('a kártya nincs a pakliban: ' + azonosito.slice(0, 8)); return false; }
        await varVmire("!!document.querySelector('.javaslat-modal__tipus-gomb[data-tipus=\"Modositas\"]')");
        await lap.ertekel("(document.querySelector('.modal-panel.latható .javaslat-modal__tipus-gomb[data-tipus=\"Modositas\"]').click(), 'ok')");
        // ⛔ (a próba első változatának lelete) ha a forma nem áll össze, a lépések NEM maradhatnak ki csendben — kimondva, bukik
        const kesz = await varVmire("!!document.querySelector('.modal-panel.latható #javaslat-modositas-tipus') && document.querySelector('.modal-panel.latható #javaslat-modositas-tipus').options.length > 2");
        if (!kesz) hibak.push('a módosítás formája nem állt össze: ' + JSON.stringify(await lap.ertekel("({ ablak: document.querySelector('.modal-panel.latható .modal-cim')?.textContent ?? null,"
          + " tipusGombok: document.querySelectorAll('.modal-panel.latható .javaslat-modal__tipus-gomb').length, tipusMezo: document.querySelectorAll('#javaslat-modositas-tipus').length,"
          + " opciok: document.querySelector('.modal-panel.latható #javaslat-modositas-tipus')?.options?.length ?? null, cim: !!document.querySelector('.modal-panel.latható #javaslat-modositas-cim') })")));
        return kesz;
      };
      const bekuldes = () => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms)); const x = window.__probaJavaslat;"
        + " document.querySelector('.modal-panel.latható [data-lepes=\"2\"] .javaslat-modal__tovabb-gomb').click(); await varj(400);"
        + " x.indoklasSzerkeszto.getTartalom = () => [{ id: 'i', tipus: 'szoveg', tartalom: 'Indoklás.' }];"
        + " document.querySelector('.modal-panel.latható #javaslat-kezdo-tudatpont').value = '1';"
        + " document.querySelector('.modal-panel.latható #javaslat-beküldes-gomb').click();"
        + " for (let i = 0; i < 40 && document.querySelector('#javaslat-beküldes-gomb')?.isConnected && document.querySelector('.modal-panel.latható #javaslat-beküldes-gomb'); i++) await varj(250);"
        + " return document.querySelector('.modal-panel.latható .modal-hiba, .modal-panel.latható [role=alert]')?.textContent?.trim() ?? ''; })()");

      // (1) az előtöltés a valódi kártyáról: a típus T1, a kategória K1 — és a két mező ⓘ-je
      if (await ablakKartyarol(az.alma)) {
        const elo = await lap.ertekel("({ t: document.querySelector('.modal-panel.latható #javaslat-modositas-tipus').value, k: [...(window.__probaJavaslat.kivalasztottKategoriaIds ?? [])].join(),"
          + " chip: document.querySelector('.modal-panel.latható #javaslat-modositas-kategoria-chipek')?.textContent ?? '' })");
        if (elo.t !== az.T1 || elo.k !== az.K1 || !/Gyümölcs/.test(elo.chip)) hibak.push('(1) az előtöltés: ' + JSON.stringify(elo));
        for (const [hely, nev] of [['label[for="javaslat-modositas-tipus"]', 'kezikonyv/ablak/javaslat/modositas/tipus'],
          ['label[for="javaslat-modositas-kategoria"]', 'kezikonyv/ablak/javaslat/modositas/kategoriak']]) {
          const kif = "((e) => e ? [...e.children, ...(e.nextElementSibling?.classList.contains('koino-magyarazat__jel--gomb-utan') ? [e.nextElementSibling] : [])] : [])(document.querySelector(" + JSON.stringify(hely) + ")).filter((c) => c.classList.contains('koino-magyarazat__jel')).map((c) => c.dataset.nev).join('|')";
          if (!(await varVmire(kif + ' === ' + JSON.stringify(nev), 20))) hibak.push('(1) ⓘ: ' + nev);
        }
        await lefedesFeljegyzese(lap, fedetlenGyujto);
        // (2) puszta címjavítás — a besorolás marad
        await lap.ertekel("(() => { const c = document.querySelector('.modal-panel.latható #javaslat-modositas-cim'); c.value = 'ALMA ÚJ'; c.dispatchEvent(new Event('input', { bubbles: true })); return 'ok'; })()");
        const h2 = await bekuldes();
        if (h2) hibak.push('(2) a beküldés: ' + h2);
        await zar();
        let b2 = null;
        for (let i = 0; i < 20 && b2?.cim !== 'ALMA ÚJ'; i++) { b2 = await besorolasa(az.alma); if (b2?.cim !== 'ALMA ÚJ') await varj(300); }
        if (b2?.cim !== 'ALMA ÚJ' || b2.t !== az.T1 || b2.k !== az.K1) hibak.push('(2) a címjavítás után: ' + JSON.stringify(b2));
      }
      // (3) a besorolás módosítása az ablakon át: a típus T2, egy kategória hozzá (K2)
      if (await ablakKartyarol(az.alma)) {
        await lap.ertekel("(() => { const t = document.querySelector('.modal-panel.latható #javaslat-modositas-tipus'); t.value = " + JSON.stringify(az.T2) + "; t.dispatchEvent(new Event('change', { bubbles: true }));"
          + " const k = document.querySelector('.modal-panel.latható #javaslat-modositas-kategoria'); k.value = " + JSON.stringify(az.K2) + "; k.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; })()");
        const h3 = await bekuldes();
        if (h3) hibak.push('(3) a beküldés: ' + h3);
        await zar();
        let b3 = null;
        for (let i = 0; i < 20 && b3?.t !== az.T2; i++) { b3 = await besorolasa(az.alma); if (b3?.t !== az.T2) await varj(300); }
        if (b3?.t !== az.T2 || b3.k !== [az.K1, az.K2].sort().join()) hibak.push('(3) a módosítás után: ' + JSON.stringify(b3));
      }
      // (4) a két fül: a KÖRTE folyamatban lévő szerkesztési javaslata (a javasolt besorolás), az ALMA szerkesztési egyezménye (a régi)
      const fulek = await lap.ertekel("(async () => { " + api
        + " const j = await apiPost('javaslat', { javaslatTipus: 'Modositas', erintettEntitasok: [{ entitasId: " + JSON.stringify(az.korte) + ", entitasTipus: 'Gondolat',"
        + " muvelet: 'Modositas', modositasAdatok: { gondolatTipusId: " + JSON.stringify(az.T2) + ", kategoriaIds: [" + JSON.stringify(az.K2) + "] } }],"
        + " indoklas: [{ id: 'i', tipus: 'szoveg', tartalom: 'x' }], kezdoTudatpont: 1 });"
        // (az ALMA besorolás-javaslatának azonosítóját a valódi ablak adta vissza a beküldés után — `onSiker`)
        + " return { jid: j?.javaslat?._id ?? null, eid: window.__probaUjJavaslat ?? null, etipus: 'Javaslat' }; })()");
      if (!fulek.jid || !fulek.eid) hibak.push('(4) a két kártya: ' + JSON.stringify(fulek));
      // …és a kártya ki is írja (a két örökölt kártya a fülön)
      const fulSzovege = async (azonosito, tipus, felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms)); const p = window.aktivPakli;"
        + " await p.ugrasKartyara(" + JSON.stringify(azonosito) + ", " + JSON.stringify(tipus) + ");"
        + " let f = null; for (let i = 0; i < 40 && !f; i++) { f = [...document.querySelectorAll('.pakli-kartya--kivalasztott .kartya-fulsav__ful')]"
        + ".find((x) => x.textContent.trim().startsWith(" + JSON.stringify(felirat) + ")); if (!f) await varj(250); }"
        + " if (!f) return null; f.click(); let s = null; for (let i = 0; i < 20 && !s; i++) { s = document.querySelector('.pakli-kartya--kivalasztott .kartya-besorolas'); if (!s) await varj(200); }"
        + " return s?.textContent ?? ''; })()");
      if (fulek.jid) {
        const t = await fulSzovege(fulek.jid, 'Javaslat', 'Módosított gondolat');
        if (!/Típus: Kérdés/.test(t ?? '') || !/Kategóriák: Kert/.test(t ?? '')) hibak.push('(4) a Módosított gondolat füle: ' + JSON.stringify(t));
      }
      if (fulek.eid) {
        const t = await fulSzovege(fulek.eid, fulek.etipus ?? 'Javaslat', 'Lecserélt gondolat');
        if (!/Típus: Ismeret/.test(t ?? '') || !/Kategóriák: Gyümölcs/.test(t ?? '')) hibak.push('(4) a Lecserélt gondolat füle: ' + JSON.stringify(t));
      }
      for (const x of lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK)) hibak.push('ⓘ nélkül: ' + x);
      const ok = hibak.length === 0;
      if (!ok) process.stderr.write('    (D133: ' + JSON.stringify({ hibak, fulek }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

proba('⭐⭐ A NAGY ⓘ-BŐVÍTÉS (a vége) a valódi lapon: a koino-verzió és a nézet kártyájának „Kód” füle, a telepítés a kártyáról, a bekapcsolódás, a nézet bekapcsolása és listája, a „További tudatpontok” — minden választás mellett a saját ⓘ-je, letiltott gombban nem',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-valasztas6-');
    const adat = join(otthon, 'koino-adat');
    await parancs(GYOKER, adat, ['koino', 'Zárás-próba']);
    await parancs(GYOKER, adat, ['gondolat', 'Alma gondolat', 'az alma szövege']);
    await parancs(GYOKER, adat, ['koinoverzio', 'Gyermek-próba']);
    const nezetFajl = join(otthon, 'proba-nezet.html');
    await writeFile(nezetFajl, '<!-- koino-nezet {"nev": "Próbanézet", "felulet": 1, "kerdesek": ["koino", "entitasok"]} -->\n'
      + '<!doctype html><meta charset="utf-8"><title>Próbanézet</title><p>A próba nézete.</p>\n');
    await parancs(GYOKER, adat, ['nezet', 'uj', nezetFajl, 'Próbanézet']);
    const PORT = 8057;
    const f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
      KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
    let ki = '';
    f.stdout.on('data', (d) => { ki += d; });
    let lap = null;
    try {
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
      await adataidBezarasa(lap);
      const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
      const jelNeve = (hely, utana) => lap.ertekel(utana
        ? "(() => { const s = document.querySelector(" + JSON.stringify(hely) + ")?.nextElementSibling; return s?.classList.contains('koino-magyarazat__jel') ? s.dataset.nev : ''; })()"
        : '((e) => e ? [...e.children, ...(e.nextElementSibling?.classList.contains(\'koino-magyarazat__jel--gomb-utan\') ? [e.nextElementSibling] : [])] : [])(document.querySelector(' + JSON.stringify(hely) + '))'
          + ".filter((c) => c.classList.contains('koino-magyarazat__jel')).map((c) => c.dataset.nev).join('|')");
      const hibak = [];
      const fedetlenGyujto = new Set();
      const nezd = async (lista, gyoker = null) => {
        for (const [hely, nev, utana] of lista) {
          let n = '';
          for (let i = 0; i < 20 && n !== nev; i++) { n = await jelNeve(hely, utana); if (n !== nev) await varj(150); }
          if (n !== nev) hibak.push(nev + ' ≠ ' + (n || '—') + ' (' + hely + ')');
        }
        const tiltott = await lap.ertekel("[...document.querySelectorAll(':disabled .koino-magyarazat__jel')].map((j) => j.dataset.nev).join('|')");
        if (tiltott) hibak.push('letiltott elemben: ' + tiltott);
        await lefedesFeljegyzese(lap, fedetlenGyujto, gyoker);
      };
      const zar = () => lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " document.querySelector('.koino-magyarazat__bezar')?.click();"
        + " for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++) { Modal.legfelsoModalBezarasa(); await varj(300); } return 'ok'; })");
      const menubol = (felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
        + " const keres = () => [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
        + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
        + " if (!keres()) { document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600); }"
        + " const p = keres(); p?.click(); return !!p; })()");
      // ⭐ a program VALÓDI válaszának módosítása a lapon: egy útvonal (az `/api/` utáni eleje) → a módosító (null: kikapcsolva)
      const csonk = (ut, modosito) => lap.ertekel("(() => { window.__csonkok = window.__csonkok ?? {}; window.__csonkok[" + JSON.stringify(ut) + "] = "
        + (modosito ?? 'null') + "; if (!window.__csonkFetch) { const e = window.fetch.bind(window); window.__csonkFetch = e;"
        + " window.fetch = async (u, o) => { const s = String(u?.url ?? u); const m = (o?.method ?? 'GET').toUpperCase();"
        + " for (const [ut, mod] of Object.entries(window.__csonkok)) { if (!mod || m !== 'GET' || !s.includes('/api/' + ut)) continue;"
        + " const v = await e(u, o); const j = await v.json(); return new Response(JSON.stringify(mod(j)), { status: 200, headers: { 'Content-Type': 'application/json' } }); }"
        + " return e(u, o); }; } return 'ok'; })()");
      // egy kártyára lépés, és a fülére kattintás (a kiválasztott kártyán)
      const kartyara = (cimResz) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms)); const p = window.aktivPakli;"
        + " for (let i = 0; i < 60 && !(p?.megjelenitettKulcs && (p.kartyaPeldanyok ?? []).length); i++) await varj(250);"
        + " const { apiGet } = await import('./js/utils/apiHelper.js'); const l = await apiGet('pakli?rendezes=ido&irany=csokkeno&darab=50');"
        + " const k = (l?.kartyak ?? []).find((x) => String(x.cim ?? '').includes(" + JSON.stringify(cimResz) + ")); if (!k) return null;"
        + " await p.ugrasKartyara(k.azonosito, k.entitasTipus ?? k.tipus ?? 'Gondolat');"
        + " for (let i = 0; i < 40 && p.allapot.kivalasztottEntitasId !== k.azonosito; i++) await varj(250); return k.azonosito; })()");
      const fulre = (felirat) => lap.ertekel("(() => { const f = [...document.querySelectorAll('.pakli-kartya--kivalasztott .kartya-fulsav__ful')]"
        + ".find((x) => x.textContent.trim().startsWith(" + JSON.stringify(felirat) + ")); f?.click(); return !!f; })()");
      const K = '.pakli-kartya--kivalasztott ';

      // (1) A KOINO-VERZIÓ KÁRTYÁJÁNAK „🧬 Kód” FÜLE — más program fut (a telepítés gombja), egy fájl hiányzik (a kód elhozása)
      await csonk('kod?kartya=', "(j) => ({ ...j, egyezik: false, mag: { ...(j.mag ?? {}), egyezik: true }, megvan: Math.max(0, (j.jegyzek ?? []).length - 1) })");
      await csonk('torzs?entitas=', "(j) => ({ ...j, kerhetok: [{ kod: true, meret: 20480 }], kertek: [] })");
      const kv = await kartyara('Gyermek-próba');
      if (!kv) hibak.push('a koino-verzió kártyája nincs a pakliban');
      if (!(await fulre('🧬 Kód'))) hibak.push('a koino-verzió kártyáján nincs „🧬 Kód” fül');
      await varVmire("!!document.querySelector('" + K + ".koino-kod__keres .koino-torzs-kerheto') && !!document.querySelector('" + K + ".koino-kod__telepites button')");
      await nezd([[K + '.koino-kod .koino-kod__allas', 'kezikonyv/kartya/kod'], [K + '.koino-kod__lista li:first-child .koino-kod__fajl', 'kezikonyv/kartya/kod/fajl'],
        [K + '.koino-kod__telepites button[data-muvelet="telepites"]', 'kezikonyv/kartya/kod/telepites'],
        [K + '.koino-kod__keres .koino-torzs-kerheto', 'kezikonyv/ablak/telepites/kod-elhozasa', true]], K + '.koino-kod');
      // a kód már kérve: a gomb letiltott — az ⓘ-je ne üljön benne (a böngésző a kattintását elnyelné)
      await csonk('torzs?entitas=', "(j) => ({ ...j, kerhetok: [{ kod: true, meret: 20480 }], kertek: ['kod:' + " + JSON.stringify(kv ?? '') + "] })");
      await fulre('Leírás');
      await varj(300);
      await fulre('🧬 Kód');
      await varVmire("!!document.querySelector('" + K + ".koino-kod__keres .koino-torzs-kerheto:disabled')");
      await varj(500);
      await nezd([[K + '.koino-kod__keres .koino-torzs-kerheto:disabled', 'kezikonyv/ablak/telepites/kod-elhozasa', true]], K + '.koino-kod');

      // (2) A TELEPÍTÉS A KÁRTYÁRÓL — más program a kártyán, minden fájl megvan (a „⬇ Telepítem…”), majd egy hiányzik (a kód elhozása)
      await csonk('telepites?kartya=', "(j) => ({ ...j, ugyanaz: false, teljes: true, osszes: 3, megvan: 3, hely: { ...(j.hely ?? {}), lehet: true, regi: 'koino-regi' },"
        + " figyelmeztetes: j.figyelmeztetes ?? 'a próba figyelmeztetése' })");
      await lap.ertekel("(document.querySelector('" + K + ".koino-kod__telepites button[data-muvelet=\"telepites\"]')?.click(), 'ok')");
      if (!(await varVmire("!!document.querySelector('.modal-panel.latható .koino-telepites button[data-muvelet=\"megerosites\"]')"))) hibak.push('a telepítés ablaka nem nyílt meg');
      await nezd([['.modal-panel.latható .modal-cim', 'kezikonyv/ablak/telepites'], ['.koino-telepites button[data-muvelet="megerosites"]', 'kezikonyv/ablak/telepites/telepitem']]);
      await zar();
      await csonk('telepites?kartya=', "(j) => ({ ...j, ugyanaz: false, teljes: false, osszes: 3, megvan: 2, hely: { ...(j.hely ?? {}), lehet: true, regi: 'koino-regi' },"
        + " figyelmeztetes: j.figyelmeztetes ?? 'a próba figyelmeztetése' })");
      await csonk('torzs?entitas=', "(j) => ({ ...j, kerhetok: [{ kod: true, meret: 20480 }], kertek: [] })");
      await lap.ertekel("(document.querySelector('" + K + ".koino-kod__telepites button[data-muvelet=\"telepites\"]')?.click(), 'ok')");
      await varVmire("!!document.querySelector('.modal-panel.latható .koino-telepites .koino-torzs-kerheto')");
      await nezd([['.koino-telepites .koino-torzs-kerheto', 'kezikonyv/ablak/telepites/kod-elhozasa', true]]);
      await zar();

      // (3) A BEKAPCSOLÓDÁS — egy gyermek, ahová bekapcsolódhatsz, két hozott ponttal (az „elhagyom” az elsőn), majd a megerősítés
      await csonk('bekapcsolodas', "(j) => ({ ...j, gyermekek: ((j.gyermekek ?? []).length ? j.gyermekek : [{ azonosito: 'g'.repeat(43), nev: 'Gyermek-próba' }])"
        + ".map((g) => ({ ...g, lehet: true, ok: null, keret: 1000, lancPont: 3, hianyzoMezok: [], pontok: [{ azonosito: 'a'.repeat(43), cim: 'Alma gondolat', pont: 10 },"
        + " { azonosito: 'b'.repeat(43), cim: 'Körte gondolat', pont: 5 }] })) })");
      // (⭐⭐ D138 ④: a bekapcsolódás a gyermek koinó-kártyájának ☰-jába költözött — a próba gyermeke csak a válaszban él, kártyája nincs:
      // az ablakot a kódból nyitjuk)
      await lap.ertekel("import('./js/koinoBekapcsolodas.js').then((m) => m.bekapcsolodasMegnyitasa()).then(() => 'nyitva')");
      if (!(await varVmire("!!document.querySelector('.koino-bekapcsolodas-sor button[data-muvelet=\"megerosites\"]')"))) hibak.push('a bekapcsolódás sora nem jött');
      await nezd([['.koino-bekapcsolodas-sor__allas', 'kezikonyv/ter/kartya/menu/bekapcsolodas/keret'], ['.koino-bekapcsolodas-sor__pontok li:first-child label', 'kezikonyv/ter/kartya/menu/bekapcsolodas/elhagyom'],
        ['.koino-bekapcsolodas-sor button[data-muvelet="megerosites"]', 'kezikonyv/ter/kartya/menu/bekapcsolodas/bekapcsolodom', true]]);
      await lap.ertekel("(document.querySelector('.koino-bekapcsolodas-sor button[data-muvelet=\"megerosites\"]').click(), 'ok')");
      await varVmire("!!document.querySelector('.koino-bekapcsolodas-sor button[data-muvelet=\"bekapcsolodom\"]')");
      await nezd([['.koino-bekapcsolodas-sor__pontok li:first-child label', 'kezikonyv/ter/kartya/menu/bekapcsolodas/elhagyom']]);   // (újrarajzolva — a jel visszakerül)
      await zar();
      await csonk('bekapcsolodas', null);

      // (4) A NÉZET KÁRTYÁJÁNAK „👁️ Kód” FÜLE (kikapcsolva) → a bekapcsolás ablaka → bekapcsolva: a fül és a nézetek listája
      const nz = await kartyara('Próbanézet');
      if (!nz) hibak.push('a nézet kártyája nincs a pakliban');
      if (!(await fulre('👁️ Kód'))) hibak.push('a nézet kártyáján nincs „👁️ Kód” fül');
      await varVmire("!!document.querySelector('" + K + ".koino-nezet button[data-muvelet=\"be\"]') && !!document.querySelector('" + K + ".koino-nezet__kod summary')");
      await nezd([[K + '.koino-nezet button[data-muvelet="be"]', 'kezikonyv/menu/nezetek/bekapcsolas'], [K + '.koino-nezet__kod summary', 'kezikonyv/menu/nezetek/kod'],
        [K + '.koino-nezet .koino-nezet__kerdesek > strong', 'kezikonyv/menu/nezetek/nyilatkozat']], K + '.koino-nezet');
      await lap.ertekel("(document.querySelector('" + K + ".koino-nezet button[data-muvelet=\"be\"]').click(), 'ok')");
      if (!(await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-ablak button[data-muvelet=\"bekapcsol\"]:not(:disabled)')"))) hibak.push('a bekapcsolás ablaka nem jött');
      await nezd([['.modal-panel.latható .koino-nezet-ablak .koino-nezet__kerdesek > strong', 'kezikonyv/menu/nezetek/nyilatkozat']]);
      await lap.ertekel("(document.querySelector('.koino-nezet-ablak button[data-muvelet=\"bekapcsol\"]').click(), 'ok')");
      if (!(await varVmire("!!document.querySelector('.koino-nezet-ablak .koino-nezet__siker')"))) hibak.push('a nézet nem kapcsolt be');
      await nezd([['.koino-nezet-ablak button[data-muvelet="megnyit"]', 'kezikonyv/menu/nezetek/megnyitas']]);
      await zar();
      await fulre('Leírás');
      await varj(300);
      await fulre('👁️ Kód');
      await varVmire("!!document.querySelector('" + K + ".koino-nezet button[data-muvelet=\"ki\"]')");
      await nezd([[K + '.koino-nezet button[data-muvelet="megnyit"]', 'kezikonyv/menu/nezetek/megnyitas'], [K + '.koino-nezet button[data-muvelet="ki"]', 'kezikonyv/menu/nezetek/kikapcsolas']],
        K + '.koino-nezet');
      // a kód még nincs meg ezen a készüléken: a „⬇ Kérem a kódot”
      await csonk('nezet?kartya=', "(j) => ({ ...j, megvan: false })");
      await fulre('Leírás');
      await varj(300);
      await fulre('👁️ Kód');
      await varVmire("!!document.querySelector('" + K + ".koino-nezet button[data-muvelet=\"ker\"]')");
      await nezd([[K + '.koino-nezet button[data-muvelet="ker"]', 'kezikonyv/menu/nezetek/kod-keres']], K + '.koino-nezet');
      await csonk('nezet?kartya=', null);
      await menubol('Nézetek…');
      // ⭐ D137 11. (2026-12-14): az ablakban csak a programmal jöttek és a könyvtár — a bekapcsolt kártyás nézet a könyvtárban áll, a
      // koino nézet-kártyáinak (a polcnak) nincs külön része
      await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-ablak button[data-muvelet=\"modul-ki\"]')");
      if (await lap.ertekel("!!document.querySelector('.modal-panel.latható .koino-nezet-ablak [data-kartya]')"
        + " || [...document.querySelectorAll('.modal-panel.latható .koino-nezet-ablak h4')].some((x) => /Kártyáról/.test(x.textContent))")) {
        hibak.push('a Nézetek ablakban a kártyák külön része (a polc) — D137 11. szerint nem kell');
      }
      await nezd([['.koino-nezet-ablak button[data-muvelet="megnyit"]', 'kezikonyv/menu/nezetek/megnyitas'],
        ['.koino-nezet-ablak button[data-muvelet="uj"]', 'kezikonyv/menu/uj-nezet']]);
      // ⭐⭐ D137 ②: a könyvtár csoportja és gombjai (a bekapcsolt nézet a könyvtárban), a törlés két lépése (a próba nem töröl), és a
      // saját nézet ablaka (a gombja letiltva, amíg nincs fájl — az ⓘ mellette)
      await nezd([['.koino-nezet-ablak h4.koino-nezet__alcim[data-csoport="konyvtar"]', 'kezikonyv/menu/nezetek/konyvtar'],
        ['.koino-nezet-ablak button[data-muvelet="modul-ki"]', 'kezikonyv/menu/nezetek/kikapcsolas'],
        ['.koino-nezet-ablak button[data-muvelet="torol"]', 'kezikonyv/menu/nezetek/konyvtar/torles'],
        ['.koino-nezet-ablak button[data-muvelet="sajat"]', 'kezikonyv/menu/nezetek/sajat'],
        ['.koino-nezet-ablak button[data-muvelet="leiras"]', 'kezikonyv/menu/nezetek/leiras']]);
      await lap.ertekel("(document.querySelector('.modal-panel.latható .koino-nezet-ablak button[data-muvelet=\"torol\"]')?.click(), 'ok')");
      if (!(await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-ablak button[data-muvelet=\"torol-igen\"]')"))) hibak.push('a törlés második lépése nem jött');
      await nezd([['.koino-nezet-ablak button[data-muvelet="torol-igen"]', 'kezikonyv/menu/nezetek/konyvtar/torles']]);
      await lap.ertekel("(document.querySelector('.modal-panel.latható .koino-nezet-ablak button[data-muvelet=\"sajat\"]')?.click(), 'ok')");
      if (!(await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-sajat button[data-muvelet=\"felvesz\"]')"))) hibak.push('a saját nézet ablaka nem jött');
      await nezd([['.modal-panel.latható .modal-cim', 'kezikonyv/menu/nezetek/sajat'],
        ['.koino-nezet-sajat label.koino-nezet__mezo:has([data-mezo="sajat-fajl"])', 'kezikonyv/menu/nezetek/sajat/fajl'],
        ['.koino-nezet-sajat label.koino-nezet__mezo:has([data-mezo="sajat-cim"])', 'kezikonyv/menu/nezetek/sajat/nev'],
        ['.koino-nezet-sajat button[data-muvelet="felvesz"]', 'kezikonyv/menu/nezetek/sajat/felvesz', true],
        ['.koino-nezet-sajat button[data-muvelet="leiras"]', 'kezikonyv/menu/nezetek/leiras']]);
      // ⭐⭐ D137 ③: a leírás ablaka (a saját nézet ablakából — fölötte nyílik): a címe és a két gombja
      await lap.ertekel("(document.querySelector('.modal-panel.latható .koino-nezet-sajat button[data-muvelet=\"leiras\"]')?.click(), 'ok')");
      if (!(await varVmire("!!document.querySelector('.modal-panel.latható .koino-nezet-leiras button[data-muvelet=\"minta\"]')"))) hibak.push('a leírás ablaka nem jött');
      await nezd([['.modal-panel.latható:has(.koino-nezet-leiras) .modal-cim', 'kezikonyv/menu/nezetek/leiras'],
        ['.koino-nezet-leiras button[data-muvelet="masol"]', 'kezikonyv/menu/nezetek/leiras/masolas'],
        ['.koino-nezet-leiras button[data-muvelet="minta"]', 'kezikonyv/menu/nezetek/leiras/minta']]);
      await zar();

      // (5) A „TOVÁBBI TUDATPONTOK” — a program szerint van következő oldal
      await csonk('tudatpont/aktiv-hozzarendelesek', "(j) => ({ ...j, kovetkezoKurzor: 'kovetkezo', osszes: 150, koinoMegjegyzes: j.koinoMegjegyzes ?? null })");
      await menubol('Tudatpontok');
      if (!(await varVmire("!!document.querySelector('.tudatpontok-modal > .koino-tovabb')"))) hibak.push('a „További tudatpontok” nem jött');
      await nezd([['.tudatpontok-modal > .koino-tovabb', 'kezikonyv/menu/tudatpontok/tovabbiak']]);
      await zar();

      for (const x of lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK)) hibak.push('ⓘ nélkül: ' + x);
      const ok = hibak.length === 0;
      if (!ok) process.stderr.write('    (vége: ' + JSON.stringify({ hibak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

// ===== ⭐ (2026-12-05 — Csaba képernyőképe, az új teszt koino előtt): A KOINO NÉLKÜLI KÉSZÜLÉK és A NEM TAG MEGHÍVÁSA =====
//
// A friss készüléken (még egy koinot sem ismer) a lap csak a csatlakozást mondta, az új koino útját nem; a „Meghívóim” ablak koino
// nélkül is megnyílt, és csak az „Új meghívó létrehozása” után szólt: „te még nem vagy (ellenőrzött) tag ebben a koinoban” — mintha
// lenne koino. Most: a tér üres szövege és az első megnyitás csatlakozás-ablaka az „🌱 Új koino…”-t is mondja; a „Meghívóim” ELŐRE
// kimondja (koino nélkül, és nem tagként — a nem tag állapotot a program valódi `profil` válaszának módosításával), és az űrlapot
// letiltja; tagként nem (a meghívó létrehozását a fenti (B) próba végigviszi).
// ⛔ A próba lelete: koino nélkül MINDEN ⓘ „Ehhez még nincs magyarázat”-ot mondott (a kézikönyv a koinoé) — most a program szövege,
// a lába kimondja, a „📖 A kézikönyvben” elmarad (a `koino.js` `/api/kezikonyv/bejegyzes` útjának tartaléka).
// Rontás (7, mind bukik): a figyelmeztetés kimarad; tagként is letilt; csak a gombot tiltja; az üres tér régi szövege; az első ablak
// új koino sora kimarad; a program szövegének tartaléka kimarad; a „📖” kártya nélkül is.
proba('⭐ (2026-12-05) a KOINO NÉLKÜLI KÉSZÜLÉK a valódi lapon: a tér és az első ablak az új koino útját is mondja; a „Meghívóim” koino nélkül és nem tagként ELŐRE szól, és az űrlapot letiltja — tagként nem',
  async () => {
    const chrome = chromeHelye();
    if (!chrome) { process.stdout.write('    (nincs Chrome/Edge — kihagyva)\n'); return true; }
    const otthon = await ujMappa('koino-ures-');
    const uresAdat = join(otthon, 'ures-adat');
    const tagAdat = join(otthon, 'tag-adat');
    await parancs(GYOKER, tagAdat, ['koino', 'Tag-próba']);
    const PORT = 8053;
    const hibak = [];
    const fedetlenGyujto = new Set();
    let f = null;
    let lap = null;
    // a felület egy adat-mappával — és a lap (az előzőt bezárja)
    const lapNyitasa = async (adat) => {
      if (lap) { lap.zar(); lap = null; }
      if (f) { f.kill(); f = null; await varj(1000); }
      f = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(PORT)], { env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '',
        KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' }, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, cwd: otthon });
      let ki = '';
      f.stdout.on('data', (d) => { ki += d; });
      for (let i = 0; i < 60 && !/kulcs=[A-Za-z0-9_-]+/.test(ki); i++) await varj(250);
      const kulcs = (ki.match(/kulcs=([A-Za-z0-9_-]+)/) ?? [])[1];
      if (!kulcs) throw new Error('a felület nem indult: ' + ki.slice(-200));
      lap = await fejNelkuliLap(chrome, 'http://127.0.0.1:' + PORT + '/?kulcs=' + kulcs);
    };
    const varVmire = async (kif, db = 60) => { for (let i = 0; i < db; i++) { if (await lap.ertekel(kif)) return true; await varj(250); } return false; };
    const zar = () => lap.ertekel("import('./js/components/modals/Modal.js').then(async ({ default: Modal }) => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
      + " document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__bezar')?.click();"
      + " for (let i = 0; i < 6 && Modal.vanNyitottModal(); i++) { Modal.legfelsoModalBezarasa(); await varj(300); } return 'ok'; })");
    const menubol = (felirat) => lap.ertekel("(async () => { const varj = (ms) => new Promise((r) => setTimeout(r, ms));"
      + " const keres = () => [...document.querySelectorAll('#hamburger-menu-kontener .hamburger-menu-pont')]"
      + ".find((x) => x.querySelector('.hamburger-menu-pont__felirat')?.textContent.trim() === " + JSON.stringify(felirat) + ");"
      + " if (!keres()) { document.querySelector('#hamburger-menu-kontener .hamburger-gomb')?.click(); await varj(600); }"
      + " const p = keres(); p?.click(); return !!p; })()");
    const meghivoim = async () => {
      await lap.ertekel("import('./js/koinoMeghivas.js').then((m) => m.meghivoimMegnyitasa()).then(() => 'nyitva')");
      await varVmire("!!document.querySelector('.modal-panel.latható #meghivo-uj-gomb')");
    };
    const urlap = () => lap.ertekel("(() => { const a = document.querySelector('.meghivo-modal__letrehozas > .koino-meghivo-akadaly');"
      + " return { akadaly: a?.textContent ?? null, elol: !!a && a === a.parentElement.firstElementChild,"
      + " tiltva: ['meghivo-nev', 'meghivo-tanusitas', 'meghivo-uj-gomb'].map((id) => !!document.getElementById(id)?.disabled) }; })()");
    // a program VALÓDI válaszának módosítása a lapon (mint a fenti „vége” próbában)
    const csonk = (ut, modosito) => lap.ertekel("(() => { window.__csonkok = window.__csonkok ?? {}; window.__csonkok[" + JSON.stringify(ut) + "] = "
      + (modosito ?? 'null') + "; if (!window.__csonkFetch) { const e = window.fetch.bind(window); window.__csonkFetch = e;"
      + " window.fetch = async (u, o) => { const s = String(u?.url ?? u); const m = (o?.method ?? 'GET').toUpperCase();"
      + " for (const [ut, mod] of Object.entries(window.__csonkok)) { if (!mod || m !== 'GET' || !s.includes('/api/' + ut)) continue;"
      + " const v = await e(u, o); const j = await v.json(); return new Response(JSON.stringify(mod(j)), { status: 200, headers: { 'Content-Type': 'application/json' } }); }"
      + " return e(u, o); }; } return 'ok'; })()");
    try {
      // (1) A KOINO NÉLKÜLI KÉSZÜLÉK — az első megnyitás a csatlakozás ablakát nyitja: benne az új koino útja is
      await lapNyitasa(uresAdat);
      if (!(await varVmire("!!document.querySelector('.modal-panel.latható .koino-csatlakozas__uj-koino')"))) {
        hibak.push('az első ablak nem mondja az új koino útját: ' + await lap.ertekel("document.querySelector('.modal-panel.latható')?.textContent?.slice(0, 200) ?? '—'"));
      } else if (!/„🌱 Új koino…”/.test(await lap.ertekel("document.querySelector('.koino-csatlakozas__uj-koino').textContent"))) {
        hibak.push('az első ablak új koino sora nem a gombot nevezi meg');
      }
      // (az ⓘ-ket a lap a megnyitás után rakja ki — a lefedettség előtt kivárva)
      if (!(await varVmire("!!document.querySelector('.koino-csatlakozas button[data-muvelet=\"csatlakozom\"] + .koino-magyarazat__jel')"))) {
        hibak.push('az első ablakban nincs ⓘ a „Csatlakozom” gombon');
      }
      await lefedesFeljegyzese(lap, fedetlenGyujto);
      await zar();
      // a tér üres szövege (a fő menüből): az új koino útja, és a meghívó előtagja szám nélkül
      if (!(await menubol('A tér — a koinoim'))) hibak.push('a fő menüben nincs „A tér — a koinoim”');
      await varVmire("[...document.querySelectorAll('.koino-megjegyzes')].some((p) => p.textContent.includes('még egy koinot sem ismer'))");
      const ures = await lap.ertekel("[...document.querySelectorAll('.koino-megjegyzes')].find((p) => p.textContent.includes('még egy koinot sem ismer'))?.textContent ?? ''");
      if (!ures.includes('„🌱 Új koino…”') || /koino-meghivo:\d/.test(ures)) hibak.push('a tér üres szövege: ' + JSON.stringify(ures));
      // a „Meghívóim” koino nélkül: előre szól, az űrlap letiltva — az ⓘ-k a helyükön, a gomb mellettire kattintva a buborék nyílik
      await meghivoim();
      await varVmire("!!document.querySelector('.koino-meghivo-akadaly')");
      const u1 = await urlap();
      if (!/még nincs koino/.test(u1.akadaly ?? '') || !/„🌱 Új koino…”/.test(u1.akadaly ?? '') || !u1.elol || !u1.tiltva.every(Boolean)) {
        hibak.push('a Meghívóim koino nélkül: ' + JSON.stringify(u1));
      }
      const M = 'kezikonyv/menu/meghivoim/';
      for (const [hely, nev, utana] of [['.meghivo-modal__nev-cimke', M + 'nev'], ['.meghivo-modal__tanusitas > span', M + 'nyilatkozat'], ['#meghivo-uj-gomb', M + 'uj-meghivo', true]]) {
        const kif = utana
          ? "document.querySelector(" + JSON.stringify(hely) + ")?.nextElementSibling?.dataset?.nev ?? ''"
          : "((e) => e ? [...e.children, ...(e.nextElementSibling?.classList.contains('koino-magyarazat__jel--gomb-utan') ? [e.nextElementSibling] : [])] : [])(document.querySelector(" + JSON.stringify(hely) + ")).filter((c) => c.classList.contains('koino-magyarazat__jel')).map((c) => c.dataset.nev).join('|')";
        if (!(await varVmire(kif + ' === ' + JSON.stringify(nev), 20))) hibak.push('ⓘ: ' + nev + ' ≠ ' + (await lap.ertekel(kif) || '—'));
      }
      const tiltott = await lap.ertekel("[...document.querySelectorAll(':disabled .koino-magyarazat__jel')].map((j) => j.dataset.nev).join('|')");
      if (tiltott) hibak.push('letiltott elemben: ' + tiltott);
      // (a figyelmeztetés lejjebb tolja — a kattintás előtt láthatóvá görgetve)
      await lap.ertekel("document.querySelector('#meghivo-uj-gomb').nextElementSibling.scrollIntoView({ block: 'center' }), 'ok'");
      await varj(300);
      const hol = await lap.ertekel("(() => { const j = document.querySelector('#meghivo-uj-gomb').nextElementSibling; j.scrollIntoView({ block: 'center' }); const r = j.getBoundingClientRect();"
        + " return [r.x + r.width / 2, r.y + r.height / 2]; })()");
      await lap.kattint(hol[0], hol[1]);
      await varVmire("!!document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__cim')", 40);
      const buborek = await lap.ertekel("document.querySelector('.koino-magyarazat__buborek')?.textContent ?? ''");
      // ⭐ (a próba lelete): koino nélkül is a program szövege — eddig „Ehhez még nincs magyarázat”; a lába kimondja, a „📖” elmarad
      const kkGomb = await lap.ertekel("!!document.querySelector('.koino-magyarazat__buborek .koino-magyarazat__gomb')");
      if (!/Új meghívó létrehozása/.test(buborek) || !/előre kimondja/.test(buborek) || !/nincs koino-kézikönyv/.test(buborek) || kkGomb) {
        hibak.push('a gomb ⓘ-je: ' + JSON.stringify({ buborek: buborek.slice(0, 300), kkGomb }));
      }
      await lefedesFeljegyzese(lap, fedetlenGyujto);
      await zar();

      // (2) TAGKÉNT (a koino alapítója): nincs figyelmeztetés, az űrlap kitölthető
      await lapNyitasa(tagAdat);
      await adataidBezarasa(lap);
      await meghivoim();
      await varj(1500);
      const u2 = await urlap();
      if (u2.akadaly !== null || u2.tiltva[0] || u2.tiltva[1]) hibak.push('a Meghívóim tagként: ' + JSON.stringify(u2));
      await zar();
      // (3) NEM TAGKÉNT (a program `profil` válasza: belépve, de még nem tag) — előre szól, a meghívó gépére vár; belépés nélkül azt nem mondja
      await csonk('profil', "(j) => ({ ...j, tag: false, belepve: true })");
      await meghivoim();
      await varVmire("!!document.querySelector('.koino-meghivo-akadaly')");
      const u3 = await urlap();
      if (!/még nem vagy \(ellenőrzött\) tag/.test(u3.akadaly ?? '') || !/meghívód gépe/.test(u3.akadaly ?? '') || !u3.tiltva.every(Boolean)) {
        hibak.push('a Meghívóim nem tagként (belépve): ' + JSON.stringify(u3));
      }
      await zar();
      await csonk('profil', "(j) => ({ ...j, tag: false, belepve: false })");
      await meghivoim();
      await varVmire("!!document.querySelector('.koino-meghivo-akadaly')");
      const u4 = await urlap();
      if (!/még nem vagy \(ellenőrzött\) tag/.test(u4.akadaly ?? '') || /meghívód gépe/.test(u4.akadaly ?? '') || !u4.tiltva.every(Boolean)) {
        hibak.push('a Meghívóim nem tagként (belépés nélkül): ' + JSON.stringify(u4));
      }
      await zar();
      for (const x of lefedesHibai(fedetlenGyujto, LEFEDES_KIVETELEK)) hibak.push('ⓘ nélkül: ' + x);
      const ok = hibak.length === 0;
      if (!ok) process.stderr.write('    (ÜRES: ' + JSON.stringify({ hibak }) + ')\n');
      return ok;
    } finally {
      if (lap) lap.zar();
      if (f) f.kill();
      folyamatokLeallitasa(otthon);
      await varj(1000);
    }
  });

const kiFelel = async (port) => {
  try { return await (await fetch('http://127.0.0.1:' + port + '/')).text(); } catch { return null; }
};

/** A mappából futó folyamatok leállítása — a mappa (egyedi) nevével keresve (a Git Bash a saját alakjában írja az utat). */
function nevvelLeallitas(nev) {
  if (!WINDOWS) {
    try { execFileSync('pkill', ['-f', nev], { stdio: 'ignore' }); } catch { /* nincs ilyen */ }
    return;
  }
  try {
    execFileSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and "
      + "$_.CommandLine.Contains('" + nev + "') -and $_.ProcessId -ne $PID } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force "
      + "-ErrorAction SilentlyContinue }"], { stdio: 'ignore', timeout: 60000 });
  } catch { /* takarítás */ }
}

proba('⭐⭐⭐ A TELEFON CSERÉJE (`termux/csere.sh`, a valódi `indit.sh`-val): az új a helyére, a `.git` vele megy, a régi a `-regi`-ben, az új felel; a visszaút cserél; a nem induló új után a régi fut újra (a nem induló a `-hibas`-ban) — mindhárom kimondva', async () => {
  let shVan = false;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (!shVan) { process.stdout.write('    (nincs sh — a telefon cseréjének próbája kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-tel-sh-');
  const nev = otthon.split(/[\\/]/).pop();
  const ut = (x) => join(otthon, x).replace(/\\/g, '/');
  const PORT = 8065;
  const adat = ut('koino-adat');
  await mkdir(adat, { recursive: true });
  const szkript = join(adat, 'csere.sh');
  await writeFile(szkript, await readFile(join(GYOKER, 'termux', 'csere.sh')));
  const futtatas = (mod) => new Promise((kesz) => {
    const p = spawn('sh', [szkript.replace(/\\/g, '/'), ut('koino'), ut('koino-uj'), ut('koino-regi'), adat, String(PORT), mod],
      { env: { ...process.env, KOINO_ADAT: adat, KOINO_FELULET_PORT: String(PORT), KOINO_CSERE_VARAKOZAS: '10', KOINO_CSERE_KOD: 'proba-kod' },
        stdio: 'ignore', cwd: otthon, windowsHide: true });
    p.on('exit', (k) => kesz(k));
    p.on('error', () => kesz(-1));
  });
  const eredmeny = async () => JSON.parse(await readFile(join(adat, 'telepites.json'), 'utf8').catch(() => '{}'));
  const van = (x) => stat(join(otthon, ...x.split('/'))).then(() => true, () => false);
  try {
    await probaProgram(join(otthon, 'koino'), 'REGI', { git: true });
    await probaProgram(join(otthon, 'koino-uj'), 'UJ', { tobblet: 'uj-fajl.js' });
    const k1 = await futtatas('telepites');
    const e1 = await eredmeny();
    const f1 = await kiFelel(PORT);
    const git1 = (await van('koino/.git/HEAD')) && !(await van('koino-regi/.git'));
    // ⭐ D139: a git-index a helyén lévő (új) program fájljait sorolja — az új fájlt is (különben a program neve a régi index szerint)
    const index1 = gitIndexFajljai(join(otthon, 'koino'));
    const regi1 = await van('koino-regi/koino.js');
    nevvelLeallitas(nev);
    await varj(800);
    const k2 = await futtatas('vissza');
    const e2 = await eredmeny();
    const f2 = await kiFelel(PORT);
    const git2 = (await van('koino/.git/HEAD')) && !(await van('koino-regi/.git'));
    const index2 = gitIndexFajljai(join(otthon, 'koino'));
    nevvelLeallitas(nev);
    await varj(800);
    // a nem induló új (a régi „REGI” fut a helyén)
    await probaProgram(join(otthon, 'koino-uj'), 'HIBAS', { hibas: true });
    const k3 = await futtatas('telepites');
    const e3 = await eredmeny();
    const f3 = await kiFelel(PORT);
    const jo = {
      telepites: k1 === 0 && e1.allapot === 'kesz' && f1 === 'UJ' && git1 && regi1 && e1.kod === 'proba-kod',
      vissza: k2 === 0 && e2.allapot === 'kesz' && e2.vissza === true && f2 === 'REGI' && git2,
      // ⭐ D139 (ha van git — különben nincs mit nézni): az új fájl az új program indexében, a visszaút után már nem
      index: index1 === null || (index1.includes('uj-fajl.js') && index1.includes('koino.js') && index2 !== null && !index2.includes('uj-fajl.js')),
      visszafordult: k3 === 2 && e3.allapot === 'visszafordult' && f3 === 'REGI' && (await van('koino-hibas/koino.js'))
        && (await van('koino/.git/HEAD')) && /nem felelt — a régi fut újra/.test(e3.mondat ?? '')
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) {
      const naplo = await readFile(join(adat, 'telepites.log'), 'utf8').catch(() => '');
      process.stderr.write('    (' + JSON.stringify({ jo, k1, k2, k3, f1, f2, f3, e1: e1.allapot, e2: e2.allapot, e3: e3.allapot, index1, index2 }) + ')\n'
        + '    (napló: ' + naplo.replace(/\s+/g, ' ').slice(-700) + ')\n');
    }
    return ok;
  } finally {
    nevvelLeallitas(nev);
    await varj(800);
  }
});

// ===== ⭐⭐ D132 (④ (A)): A PRÓBÁK A TELEFON CSERÉJÉN — az eredeti marad =====
//
// Csaba (2026-12-01): a „↩ Vissza” több próba után is az EREDETIRE visz. Az első próba után az eredeti a `-regi`-ben (a `.git`-tel — a
// próba nem viszi), a második próba után is (az első próba a `-probalt`-ban); a visszaút a próbát teszi félre, és az eredetit a helyére;
// egy kártya (nem-próba) egy próba fölé: az eredeti marad a `-regi`-ben, a `.git` az új programmal megy. Rontás: a jelölőt a szkript
// nem nézi → a második próba után a `-regi`-ben az első próba → bukik; a próba viszi a `.git`-et → bukik.
proba('⭐⭐⭐ D132 (④ (A)): a PRÓBÁK a telefon cseréjén — az eredeti marad a `-regi`-ben (a `.git`-tel), a próba a `-probalt`-ba, a visszaút az eredetire', async () => {
  let shVan = false;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (!shVan) { process.stdout.write('    (nincs sh — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-tel-proba-');
  const nev = otthon.split(/[\\/]/).pop();
  const ut = (x) => join(otthon, x).replace(/\\/g, '/');
  const PORT = 8067;
  const adat = ut('koino-adat');
  await mkdir(adat, { recursive: true });
  const szkript = join(adat, 'csere.sh');
  await writeFile(szkript, await readFile(join(GYOKER, 'termux', 'csere.sh')));
  const futtatas = (mod) => new Promise((kesz) => {
    const p = spawn('sh', [szkript.replace(/\\/g, '/'), ut('koino'), ut('koino-uj'), ut('koino-regi'), adat, String(PORT), mod],
      { env: { ...process.env, KOINO_ADAT: adat, KOINO_FELULET_PORT: String(PORT), KOINO_CSERE_VARAKOZAS: '10', KOINO_CSERE_KOD: 'proba-kod' },
        stdio: 'ignore', cwd: otthon, windowsHide: true });
    p.on('exit', (k) => kesz(k));
    p.on('error', () => kesz(-1));
  });
  const eredmeny = async () => JSON.parse(await readFile(join(adat, 'telepites.json'), 'utf8').catch(() => '{}'));
  const van = (x) => stat(join(otthon, ...x.split('/'))).then(() => true, () => false);
  const melyik = async (x) => ((await readFile(join(otthon, x, 'koino.js'), 'utf8').catch(() => '')).match(/próba-programja \((\w+)\)/) ?? [])[1] ?? null;
  const proba = async (jel) => { await probaProgram(join(otthon, 'koino-uj'), jel); await writeFile(join(otthon, 'koino-uj', '.koino-proba'), '{}'); };
  const allas = async () => ({ helyen: await melyik('koino'), regi: await melyik('koino-regi'), probalt: await melyik('koino-probalt'),
    gitHelyen: await van('koino/.git/HEAD'), gitRegi: await van('koino-regi/.git/HEAD') });
  const lepes = async (mod) => {
    const k = await futtatas(mod);
    const e = await eredmeny();
    const f = await kiFelel(PORT);
    const a = await allas();
    nevvelLeallitas(nev);
    await varj(800);
    return { k, e, f, ...a };
  };
  try {
    await probaProgram(join(otthon, 'koino'), 'EREDETI', { git: true });
    await proba('PROBA1');
    const s1 = await lepes('telepites');
    await proba('PROBA2');
    const s2 = await lepes('telepites');
    const s3 = await lepes('vissza');
    await proba('PROBA3');
    const s4 = await lepes('telepites');
    await probaProgram(join(otthon, 'koino-uj'), 'KARTYA');
    const s5 = await lepes('telepites');
    const jo = {
      elsoProba: s1.k === 0 && s1.f === 'PROBA1' && s1.regi === 'EREDETI' && s1.gitRegi && !s1.gitHelyen
        && /kipróbált program fut — az eredeti megmaradt/.test(s1.e.mondat ?? ''),
      masodikProba: s2.k === 0 && s2.f === 'PROBA2' && s2.regi === 'EREDETI' && s2.gitRegi && s2.probalt === 'PROBA1',
      vissza: s3.k === 0 && s3.f === 'EREDETI' && s3.gitHelyen && s3.probalt === 'PROBA2' && !(await van('koino-regi/koino.js') && s3.regi)
        && /Visszaálltál az eredeti programra/.test(s3.e.mondat ?? ''),
      kartyaProbaFole: s4.f === 'PROBA3' && s4.regi === 'EREDETI' && s5.k === 0 && s5.f === 'KARTYA' && s5.helyen === 'KARTYA'
        && s5.gitHelyen && !s5.gitRegi && s5.regi === 'EREDETI' && s5.probalt === 'PROBA3'
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) {
      const naplo = await readFile(join(adat, 'telepites.log'), 'utf8').catch(() => '');
      process.stderr.write('    (' + JSON.stringify({ jo, s1: { ...s1, e: s1.e.allapot }, s2: { ...s2, e: s2.e.allapot }, s3: { ...s3, e: s3.e.allapot },
        s4: { ...s4, e: s4.e.allapot }, s5: { ...s5, e: s5.e.allapot } }) + ')\n    (napló: ' + naplo.replace(/\s+/g, ' ').slice(-600) + ')\n');
    }
    return ok;
  } finally {
    nevvelLeallitas(nev);
    await varj(800);
  }
});

// ===== ⭐ A TELEFON: `koino lap` és a kattintható címek (Csaba, 2026-11-09 — a PR5 terepi próbájának lelete) =====

// Rontás: (a) a `koino lap` a régi (első) címet adja → a második futás címe helyett az első → bukik; (b) nem nézi, hogy a felület
// felel-e → a leállt felületre is „A lap: …” → bukik; (c) a telepítő a meglévő beállítást is felülírja / kétszer írja be → bukik.
proba('⭐ a TELEFON (sh): `koino lap` a FUTÓ felület címét adja (egy újraindulás után az újat), leállt felületnél kimondja; a telepítő a kattintható címeket bekapcsolja — egyszer, és a kimondott beállításhoz nem nyúl', async () => {
  let shVan = false;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (!shVan) { process.stdout.write('    (nincs sh — a telefon parancsainak próbája kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-tel-lap-');
  const ut = (x) => join(otthon, x).replace(/\\/g, '/');
  const adat = join(otthon, 'koino-adat');
  await mkdir(adat, { recursive: true });
  const { createServer } = await import('node:http');
  const kiszolgalo = createServer((k, v) => v.end('x'));
  await new Promise((kesz) => kiszolgalo.listen(0, '127.0.0.1', kesz));
  const port = kiszolgalo.address().port;
  // a napló: egy régebbi indítás címe, utána a mostanié (az indító a naplót újraírja — itt mindkettő benne, a mostani a végén)
  await writeFile(join(adat, 'felulet.log'), 'A felület fut.\n  http://127.0.0.1:' + port + '/?kulcs=REGI_KULCS\n'
    + 'A felület fut.\n  http://127.0.0.1:' + port + '/?kulcs=UJ_KULCS\n');
  const sh = (ervek, env = {}) => new Promise((kesz) => {
    const p = spawn('sh', ervek, { env: { ...process.env, KOINO_ADAT: ut('koino-adat'), KOINO_FELULET_PORT: String(port), ...env },
      stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let ki = '';
    p.stdout.on('data', (d) => { ki += d; });
    p.stderr.on('data', (d) => { ki += d; });
    p.on('close', (kod) => kesz({ kod, ki }));
  });
  const indito = join(GYOKER, 'termux', 'indit.sh').replace(/\\/g, '/');
  const fut = await sh([indito, 'lap']);
  kiszolgalo.close();
  await varj(300);
  const nemFut = await sh([indito, 'lap']);
  // a telepítő: egy ál-Termux ($PREFIX/bin), üres otthon — a beállítás egyszer kerül be; a kimondott `false` marad
  const prefix = join(otthon, 'prefix');
  await mkdir(join(prefix, 'bin'), { recursive: true });
  const telepito = join(GYOKER, 'termux', 'telepit.sh').replace(/\\/g, '/');
  const tenv = { PREFIX: prefix.replace(/\\/g, '/'), HOME: ut('otthon'), KOINO_INDITAS: 'nem', KOINO_ENGEDELY: 'megadva' };
  await mkdir(join(otthon, 'otthon'), { recursive: true });
  const t1 = await sh([telepito], tenv);
  const t2 = await sh([telepito], tenv);
  const tul = await readFile(join(otthon, 'otthon', '.termux', 'termux.properties'), 'utf8').catch(() => '');
  await mkdir(join(otthon, 'masik', '.termux'), { recursive: true });
  await writeFile(join(otthon, 'masik', '.termux', 'termux.properties'), 'terminal-onclick-url-open = false\n');
  await sh([telepito], { ...tenv, HOME: ut('masik') });
  const masik = await readFile(join(otthon, 'masik', '.termux', 'termux.properties'), 'utf8');
  const jo = {
    fut: fut.kod === 0 && fut.ki.includes('A lap: http://127.0.0.1:' + port + '/?kulcs=UJ_KULCS') && !fut.ki.includes('REGI_KULCS'),
    nemFut: nemFut.kod === 1 && /most nem fut/.test(nemFut.ki),
    beallitas: (tul.match(/^terminal-onclick-url-open = true$/gm) ?? []).length === 1 && /koppintásra megnyílnak/.test(t1.ki)
      && !/koppintásra megnyílnak/.test(t2.ki) && /koino lap/.test(t1.ki),
    kimondott: masik === 'terminal-onclick-url-open = false\n'
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, fut, nemFut, t1: t1.ki.slice(-300), tul, masik }) + ')\n');
  return ok;
});

// ===== ⭐ A TELEPÍTŐ SOR UTÁN A LAP CSAK KATTINTÁSRA NYÍLIK (Csaba, 2026-12-06: „az első telepítéskor még se nyissa meg a böngészőt
// automatikusan, hanem csak ha rákattintanak a linkre”) =====

// Egy szabad port (az indító a felület naplójában ezzel a porttal keresi a címet — a 0 nem jó).
async function szabadPort() {
  const { createServer } = await import('node:net');
  const k = createServer();
  await new Promise((kesz) => k.listen(0, '127.0.0.1', kesz));
  const port = k.address().port;
  await new Promise((kesz) => k.close(kesz));
  return port;
}

// Egy indító futtatása, amíg kimondja, hogy fut („Leállítás: Ctrl+C”) — a lap megnyitása addigra eldőlt. Utána a fát leállítjuk
// (Windowson `taskkill /T`: a héj leállítása a felületet nem vinné magával; máshol TERM — az indító csapdája a sajátjait leállítja).
function inditoFuttatasa(parancs, ervek, env) {
  return new Promise((kesz) => {
    const p = spawn(parancs, ervek, { env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let ki = '';
    let vege = false;
    const leallit = async () => {
      if (vege) return;
      vege = true;
      clearTimeout(ora);
      if (WINDOWS) await new Promise((t) => execFile('taskkill', ['/PID', String(p.pid), '/T', '/F'], { windowsHide: true }, () => t()));
      else p.kill('SIGTERM');
      await varj(500);
      kesz(ki);
    };
    const ora = setTimeout(leallit, 30000);
    p.stdout.on('data', (d) => { ki += d; if (/Leállítás: Ctrl\+C/.test(ki)) leallit(); });
    p.stderr.on('data', (d) => { ki += d; });
    p.on('close', () => { if (!vege) { vege = true; clearTimeout(ora); kesz(ki); } });
  });
}

const KOINO_NELKUL = { KOINO_NAPLO: '', KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };

// A valódi `indit.sh` a valódi felülettel, egy ál-`termux-open-url`-lel (a megnyitott címet feljegyzi). Rontás: (a) a telepítő nem
// adja át a `kattintasra`-t → bukik (telepito); (b) az indító nem nézi a `kattintasra`-t → a koppintható címet is megnyitja, tipp
// nélkül → bukik (koppinthato); (c) nem nézi a beállítást (mindig csak kiír) → a kikapcsolt koppintásnál sem nyit → bukik
// (nemKoppinthato); (d) a sima indítás sem nyit → bukik (sima).
proba('⭐ a TELEFON (sh): a telepítő sor után a lap CSAK koppintásra nyílik (Csaba, 2026-12-06) — a cím kiírva, a tippel; kikapcsolt koppintásnál és a `koino` parancsnál magától megnyílik', async () => {
  let shVan = false;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (!shVan) { process.stdout.write('    (nincs sh — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-tel-kattint-');
  const ut = (...x) => join(otthon, ...x).replace(/\\/g, '/');
  await mkdir(join(otthon, 'bin'), { recursive: true });
  await writeFile(join(otthon, 'bin', 'termux-open-url'), '#!/bin/sh\necho "$1" > "$KOINO_ADAT/megnyitva"\n', { mode: 0o755 });
  const indito = join(GYOKER, 'termux', 'indit.sh').replace(/\\/g, '/');
  const alap = { ...process.env, ...KOINO_NELKUL, KOINO_PROBA_BIN: ut('bin') };
  delete alap.KOINO_BONGESZO;
  const futas = async (nev, { bongeszo, koppintas }) => {
    await mkdir(join(otthon, nev, 'adat'), { recursive: true });
    await mkdir(join(otthon, nev, 'haz', '.termux'), { recursive: true });
    if (koppintas) await writeFile(join(otthon, nev, 'haz', '.termux', 'termux.properties'), 'terminal-onclick-url-open = ' + koppintas + '\n');
    const env = { ...alap, KOINO_ADAT: ut(nev, 'adat'), HOME: ut(nev, 'haz'), KOINO_FELULET_PORT: String(await szabadPort()) };
    if (bongeszo) env.KOINO_BONGESZO = bongeszo;
    // az ál-parancs a PATH elejére (a Git Bash-nek a saját alakjában)
    const ki = await inditoFuttatasa('sh', ['-c', 'PATH="$(cygpath -u "$KOINO_PROBA_BIN" 2>/dev/null || echo "$KOINO_PROBA_BIN"):$PATH"; '
      + 'export PATH; exec sh "$0"', indito], env);
    return { ki, megnyitva: (await readFile(join(otthon, nev, 'adat', 'megnyitva'), 'utf8').catch(() => '')).trim() };
  };
  const koppinthato = await futas('a', { bongeszo: 'kattintasra', koppintas: 'true' });
  const nemKoppinthato = await futas('b', { bongeszo: 'kattintasra', koppintas: 'false' });
  const sima = await futas('c', { koppintas: 'true' });
  // a telepítő: a valódi `telepit.sh` egy ál-program mappájában (az ál-indító csak kiírja, mit kapott), egy ál-Termuxban
  await mkdir(join(otthon, 'prog', 'termux'), { recursive: true });
  await cp(join(GYOKER, 'termux', 'telepit.sh'), join(otthon, 'prog', 'termux', 'telepit.sh'));
  await writeFile(join(otthon, 'prog', 'termux', 'indit.sh'), 'echo "BONGESZO=[$KOINO_BONGESZO]"\n');
  await mkdir(join(otthon, 'prefix', 'bin'), { recursive: true });
  await mkdir(join(otthon, 'thaz'), { recursive: true });
  const t = await futtat('sh', [ut('prog', 'termux', 'telepit.sh')], { env: { ...alap, PREFIX: ut('prefix'), HOME: ut('thaz'), KOINO_ENGEDELY: 'megadva' }, windowsHide: true })
    .then((r) => r.stdout + r.stderr, (h) => String(h.stdout ?? '') + String(h.stderr ?? h.message));
  const TIPP = 'Megnyitás: koppints a címre.';
  const CIM = /^http:\/\/127\.0\.0\.1:\d+\/\?kulcs=[A-Za-z0-9_-]+$/;
  const jo = {
    // ⭐ 2026-12-14: a cím külön sorban (zölden csak terminálba — a próba kimenete nem az, ott szín-kód sem lehet)
    koppinthato: /✓ A felület fut\. Nyisd meg ezt a címet:\r?\n  http:\/\/127\.0\.0\.1:\d+\/\?kulcs=[A-Za-z0-9_-]+\r?\n/.test(koppinthato.ki)
      && !koppinthato.ki.includes('\x1b[') && koppinthato.ki.includes(TIPP) && koppinthato.megnyitva === '',
    nemKoppinthato: CIM.test(nemKoppinthato.megnyitva) && !nemKoppinthato.ki.includes(TIPP),
    sima: CIM.test(sima.megnyitva) && !sima.ki.includes(TIPP),
    telepito: /BONGESZO=\[kattintasra\]/.test(t)
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) {
    process.stderr.write('    (' + JSON.stringify({ jo, koppinthato: koppinthato.ki.slice(-400), nemKoppinthato, sima: sima.megnyitva,
      t: t.slice(-300) }) + ')\n');
  }
  return ok;
});

// A valódi `indit.ps1` a valódi felülettel, a Windows Terminalban (WT_SESSION). Rontás: (a) az indító nem nézi a `kattintasra`-t →
// nincs tipp → bukik (tipp); (b) a telepítő nem állítja be, vagy csak az indító hívása után → bukik (telepito). ⚠️ A régi
// konzolablak ága (WT_SESSION nélkül megnyit) böngésző nélkül nem mérhető — egy `elseif` sor.
proba('⭐ (Windowson) a telepítő sor után a lap CSAK kattintásra nyílik (Csaba, 2026-12-06) — a Windows Terminalban a cím kiírva, a Ctrl + kattintás tippjével', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-win-kattint-');
  await mkdir(join(otthon, 'adat'), { recursive: true });
  const env = { ...process.env, ...KOINO_NELKUL, KOINO_ADAT: join(otthon, 'adat'), KOINO_FELULET_PORT: String(await szabadPort()),
    KOINO_BONGESZO: 'kattintasra', WT_SESSION: 'proba' };
  const ki = await inditoFuttatasa('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File',
    join(GYOKER, 'windows', 'indit.ps1')], env);
  const telepito = await readFile(join(GYOKER, 'windows', 'telepit.ps1'), 'utf8');
  const beallitas = telepito.indexOf("$env:KOINO_BONGESZO = 'kattintasra'");
  const jo = {
    tipp: /✓ A felület fut\. Nyisd meg ezt a címet:\r?\n  http:\/\/127\.0\.0\.1:\d+\/\?kulcs=[A-Za-z0-9_-]+\r?\n/.test(ki)
      && ki.includes('Megnyitás: Ctrl + kattintás a címre.'),
    telepito: beallitas > 0 && telepito.indexOf('& $indito @args') > beallitas
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, ki: ki.slice(-500) }) + ')\n');
  return ok;
});

// ===== ⭐ A PÁROSÍTÁS, HA MÁR VAN AZONOSSÁG (Csaba, 2026-12-06: a telefon elutasította a kódot — „Kérdezzen rá”) =====

// Egy indító a párosító kóddal, egy MEGLÉVŐ azonossággal (`kulcs.json`), a megadott válasszal (null: nincs bemenet). A kód hamis: a
// félretétel után a párosítás elbukik — itt csak a kérdés és a félretétel számít.
async function parositasMeglevoAzonossaggal(nev, valasz, inditas) {
  const otthon = await ujMappa('koino-parosit-' + nev + '-');
  const adat = join(otthon, 'koino-adat');
  await mkdir(adat, { recursive: true });
  await writeFile(join(adat, 'kulcs.json'), '{"regi":"' + nev + '"}');
  const { ki, kod } = await new Promise((kesz) => {
    const { parancs, ervek } = inditas('koino-parosit.1.HAMIS');
    const p = spawn(parancs, ervek, { env: { ...process.env, ...KOINO_NELKUL, KOINO_ADAT: adat.replace(/\\/g, '/'), KOINO_BONGESZO: 'nem' },
      stdio: [valasz === null ? 'ignore' : 'pipe', 'pipe', 'pipe'], windowsHide: true });
    let k = '';
    p.stdout.on('data', (d) => { k += d; });
    p.stderr.on('data', (d) => { k += d; });
    if (valasz !== null) { p.stdin.write(valasz + '\n'); p.stdin.end(); }
    const ora = setTimeout(() => p.kill(), 60000);
    p.on('close', (c) => { clearTimeout(ora); kesz({ ki: k, kod: c }); });
  });
  const { readdir } = await import('node:fs/promises');
  const regiek = (await readdir(otthon)).filter((x) => /^koino-adat-regi-\d{8}-\d{6}$/.test(x));
  const regiKulcs = regiek.length === 1 ? await readFile(join(otthon, regiek[0], 'kulcs.json'), 'utf8').catch(() => '') : '';
  const helyben = await readFile(join(adat, 'kulcs.json'), 'utf8').catch(() => null);
  return { ki, kod, felreteve: regiek.length === 1 && regiKulcs === '{"regi":"' + nev + '"}' && helyben === null && existsSync(adat),
    marad: regiek.length === 0 && helyben === '{"regi":"' + nev + '"}' };
}

// Rontás: (a) nincs kérdés (a régi viselkedés) → a program elutasítja, semmi nem kerül félre → bukik (igen); (b) a „nem”-re is
// félretesz → bukik (nem); (c) bemenet nélkül félretesz → bukik (csend); (d) a félretétel töröl, nem átnevez → bukik (igen).
proba('⭐ a TELEFON (sh): a párosító kód egy MÁR AZONOSSÁGGAL BÍRÓ készüléken (Csaba, 2026-12-06) — rákérdez; igennél a régi adat-mappát átnevezi (nem törli) és párosítana, nemnél és felelet nélkül semmihez nem nyúl', async () => {
  let shVan = false;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (!shVan) { process.stdout.write('    (nincs sh — kihagyva)\n'); return true; }
  const indito = join(GYOKER, 'termux', 'indit.sh').replace(/\\/g, '/');
  const inditas = (kod) => ({ parancs: 'sh', ervek: [indito, kod] });
  const igen = await parositasMeglevoAzonossaggal('i', 'i', inditas);
  const nem = await parositasMeglevoAzonossaggal('n', 'n', inditas);
  const csend = await parositasMeglevoAzonossaggal('c', null, inditas);
  const jo = {
    igen: igen.felreteve && /már van egy korábbi koino-azonosság/.test(igen.ki) && /✓ Félretéve: /.test(igen.ki)
      && /A párosítás: ez a készülék/.test(igen.ki),
    nem: nem.marad && nem.kod === 0 && /a régi azonosságod a helyén maradt/.test(nem.ki) && !/A párosítás: ez a készülék/.test(nem.ki),
    csend: csend.marad && csend.kod === 0 && !/A párosítás: ez a készülék/.test(csend.ki)
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, igen: igen.ki.slice(-400), nem: nem.ki.slice(-300), csend: csend.ki.slice(-300) }) + ')\n');
  return ok;
});

// Rontás: ugyanazok, a windowsos indítóban. A „nem” itt a -NonInteractive (a Read-Host nem kérdezhet — az „nem”).
proba('⭐ (Windowson) a párosító kód egy MÁR AZONOSSÁGGAL BÍRÓ gépen (Csaba, 2026-12-06) — rákérdez; igennél a régi adat-mappát átnevezi (nem törli), felelet nélkül semmihez nem nyúl', async () => {
  if (!WINDOWS) { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
  const ps = (...e) => ['-NoProfile', '-ExecutionPolicy', 'Bypass', ...e, '-File', join(GYOKER, 'windows', 'indit.ps1')];
  const igen = await parositasMeglevoAzonossaggal('wi', 'i', (kod) => ({ parancs: 'powershell.exe', ervek: [...ps(), kod] }));
  const csend = await parositasMeglevoAzonossaggal('wc', null, (kod) => ({ parancs: 'powershell.exe', ervek: [...ps('-NonInteractive'), kod] }));
  const jo = {
    igen: igen.felreteve && /már van egy korábbi koino-azonosság/.test(igen.ki) && /✓ Félretéve: /.test(igen.ki)
      && /A párosítás: ez a készülék/.test(igen.ki),
    csend: csend.marad && csend.kod === 0 && /a régi azonosságod a helyén maradt/.test(csend.ki) && !/A párosítás: ez a készülék/.test(csend.ki)
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, igen: igen.ki.slice(-400), csend: csend.ki.slice(-300) }) + ')\n');
  return ok;
});

// ===== ⭐ A KOINO MÁS BECENÉV ALATT (Csaba, 2026-12-06: a párosítás után a telefon „Még nincs koinod”-ot írt) =====

// Rontás: (a) az indító csak a `sajat`-ot nézi (a régi) → „Még nincs koinod” → bukik (mas); (b) a más becenevű koinóra is a
// „Még nincs”-et mondja → bukik; (c) üres mappánál is a „lap indítja”-t → bukik (ures).
proba('⭐ az INDÍTÓK (sh és Windows): ha a koino egy MÁSIK becenév alatt van (a párosítás, a „🌱 Új koino…”), nem mondják, hogy „Még nincs koinod” — az őrjáratát a lap indítja; üres mappánál marad a régi mondat', async () => {
  const otthon = await ujMappa('koino-masbecenev-');
  const ID = 'GIUOtFR7OAMIi25vO4ijqhNlRVQpQUnGZS1WWtAwFfM';
  const mappa = async (nev, vanKoino) => {
    const adat = join(otthon, nev);
    await mkdir(join(adat, ID), { recursive: true });
    if (vanKoino) {
      await writeFile(join(adat, 'becenevek.json'), JSON.stringify({ 'koino-teszt3': ID }, null, 1));
      await writeFile(join(adat, ID, 'esemenyek.jsonl'), '');
    }
    return adat;
  };
  const env = async (adat) => ({ ...process.env, ...KOINO_NELKUL, KOINO_ADAT: adat.replace(/\\/g, '/'), KOINO_BONGESZO: 'nem',
    KOINO_FELULET_PORT: String(await szabadPort()) });
  const LAP = 'A koinod őrjáratát a lap indítja el';
  const NINCS = 'Még nincs koinod';
  const eredmeny = {};
  let shVan = false;
  try { shVan = execFileSync('sh', ['-c', 'echo igen'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() === 'igen'; } catch { shVan = false; }
  if (shVan) {
    const indito = join(GYOKER, 'termux', 'indit.sh').replace(/\\/g, '/');
    eredmeny.shMas = await inditoFuttatasa('sh', [indito], await env(await mappa('sh-mas', true)));
    eredmeny.shUres = await inditoFuttatasa('sh', [indito], await env(await mappa('sh-ures', false)));
  }
  if (WINDOWS) {
    const ps = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', join(GYOKER, 'windows', 'indit.ps1')];
    eredmeny.wMas = await inditoFuttatasa('powershell.exe', ps, await env(await mappa('w-mas', true)));
    eredmeny.wUres = await inditoFuttatasa('powershell.exe', ps, await env(await mappa('w-ures', false)));
  }
  const jo = {};
  for (const [k, ki] of Object.entries(eredmeny)) {
    jo[k] = /✓ A felület fut/.test(ki) && (k.endsWith('Mas') ? ki.includes(LAP) && !ki.includes(NINCS) : ki.includes(NINCS) && !ki.includes(LAP));
  }
  const ok = Object.keys(jo).length > 0 && Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, ...Object.fromEntries(Object.entries(eredmeny).map(([k, v]) => [k, v.slice(-300)])) }) + ')\n');
  return ok;
});

// ===== ⭐ A KOINO IKONJA (Csaba, 2026-12-06: „nekem a D tetszik” — a közös metszet) =====

// Rontás: (a) az alak a forrásban változik, a fájlokat nem írtuk újra (vagy a `felulet/koino.svg` kézzel átírva) → bukik (svg, ico);
// (b) a lap nem hivatkozik rá → bukik (lap); (c) a kapu nem SVG-ként adja → bukik (kapu); (d) a telepítő nem teszi a parancsikonra
// → bukik (parancsikon). ⚠️ Hogy a Windows a parancsikonon megmutatja-e, kézzel mérve (2026-12-06: az Intéző a nyíllal mutatta, a
// .NET mind a hat méretet beolvasta — a kis méretek ezért BMP-k).
proba('⭐ a KOINO IKONJA (Csaba, 2026-12-06): a lap füle és a windowsos parancsikon egy forrásból — a tárban lévő SVG és ICO egyezik vele, a lap és a telepítő használja', async () => {
  const ikon = await import('../js/ikon/koinoIkon.js');
  const { kapuNyitasa } = await import('../js/felulet/kapu.js');
  const svg = (await readFile(join(GYOKER, 'felulet', 'koino.svg'), 'utf8')).replace(/\r\n/g, '\n');
  const kepek = ikon.icoKepei(await readFile(join(GYOKER, 'windows', 'koino.ico')));
  const lap = await readFile(join(GYOKER, 'felulet', 'index.html'), 'utf8');
  const telepito = await readFile(join(GYOKER, 'windows', 'telepit.ps1'), 'utf8');
  const kapu = await kapuNyitasa({ mappa: join(GYOKER, 'felulet'), kezelo: async () => null, port: 0 });
  let kiszolgalt = {};
  try {
    const v = await fetch('http://127.0.0.1:' + kapu.port + '/koino.svg');
    kiszolgalt = { allapot: v.status, tipus: v.headers.get('content-type'), test: (await v.text()).replace(/\r\n/g, '\n') };
  } finally {
    await kapu.zar();
  }
  const ikonSor = telepito.indexOf("$ikon.IconLocation = $ikonFajl + ',0'");
  const jo = {
    svg: svg === ikon.svgSzovege(),
    ico: !!kepek && kepek.length === ikon.ICO_MERETEK.length && kepek.every((k, i) => k.meret === ikon.ICO_MERETEK[i]
      && Buffer.from(k.pixelek).equals(Buffer.from(ikon.raszter(k.meret)))),
    lap: /<link rel="icon" href="\.\/koino\.svg" type="image\/svg\+xml">/.test(lap),
    kapu: kiszolgalt.allapot === 200 && kiszolgalt.tipus === 'image/svg+xml' && kiszolgalt.test === ikon.svgSzovege(),
    parancsikon: telepito.includes("$ikonFajl = Join-Path $PSScriptRoot 'koino.ico'") && ikonSor > 0
      && telepito.indexOf('$ikon.Save()') > ikonSor
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, tipus: kiszolgalt.tipus, kepek: kepek?.map((k) => k.meret) }) + ')\n');
  return ok;
});

export default async function (csendes) {
  const eredmeny = await futtatas(csendes);
  for (const m of mappak) await rm(m, { recursive: true, force: true }).catch(() => {});
  return eredmeny;
}
