// meres/telepitesFeljegyzesProba.js — A TELEPÍTÉS FELJEGYZÉSE önpróbája (D136 ①)

// Mit bizonyít ez a lap?
//
// ⭐ Hogy a telepítés feljegyzése (`js/telepites/telepitesFeljegyzes.js`, a `telepites` parancs) a döntés szerint jár:
//   · a Termux csomagkezelő-naplójából csomagonként kiderül, hogy a koino hozta-e (a koino hármasát — `nodejs git procps` —
//     telepítő parancs), más parancs (false), vagy nincs nyoma (null); a LEGUTÓBBI telepítés számít;
//   · az összefésülés: a Windows „elotte” csak a LEGELSŐ telepítéskor jelent „már a gépen volt”-at, egy régi, feljegyzés nélküli
//     telepítésen „nem tudni”; ⭐ az új tény felülírja a régit, a „nem tudni” soha (a frissítéskor a Node.js már a gépen van —
//     ez nem tény, nem írja át);
//   · ⛔ a parancs a kulcs létrejötte ELŐTT fut: egy friss adat-mappában nem jön létre azonosság (különben a párosítás egy meglévő
//     azonosságot találna); a Termux-ág a `$PREFIX` naplóját olvassa; a rossz rendszer-névre kimondott hibával kilép.
// Viselkedést mérünk (a fájlt és a kimenetet), nem feliratot.

import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aptNaplobolCsomagok, feljegyzesOsszefesulese, FELJEGYZES_FAJL } from '../js/telepites/telepitesFeljegyzes.js';
import { probaGyujtemeny } from './probaFuttato.js';

const { proba, futtatas } = probaGyujtemeny('A telepítés feljegyzése — mit tett fel a koino a készülékre (D136 ①)');

const KOINO_JS = join(dirname(dirname(fileURLToPath(import.meta.url))), 'koino.js');

// ===== SEGÉDEK =====

/** Egy apt-napló blokk (a Termux `history.log` alakja). */
const blokk = (parancs, telepitett, mas = '') => 'Start-Date: 2026-12-08  21:10:03\nCommandline: ' + parancs + '\n'
  + (telepitett ? 'Install: ' + telepitett + '\n' : '') + mas + 'End-Date: 2026-12-08  21:10:40\n';

/** A koino.js egy parancsa külön folyamatban — { kod, ki }. */
function fut(env, ...ervek) {
  return new Promise((kesz) => {
    execFile(process.execPath, [KOINO_JS, ...ervek], { env: { ...process.env, KOINO_NAPLO: '', ...env }, timeout: 60000 },
      (hiba, ki, hk) => kesz({ kod: hiba ? (hiba.code ?? 1) : 0, ki: String(ki) + String(hk) }));
  });
}

const olvas = async (hely) => { try { return JSON.parse(await readFile(join(hely, FELJEGYZES_FAJL), 'utf8')); } catch { return null; } };

// ===== A CSOMAGKEZELŐ NAPLÓJA =====

proba('⭐ A napló: a koino hármasát telepítő parancs hozta → true; ami már fent volt, azt nem ez hozta', () => {
  const szoveg = blokk('apt install procps', 'procps:aarch64 (4.0.4)') + '\n'
    + blokk('apt install -y nodejs git procps', 'nodejs:aarch64 (22.11.0), libc++:aarch64 (27), git:aarch64 (2.47.1)');
  const r = aptNaplobolCsomagok(szoveg);
  return r.nodejs === true && r.git === true && r.procps === false;
});

proba('⭐ A napló: a LEGUTÓBBI telepítés számít — egy későbbi saját telepítés „már a gépen volt”', () => {
  const szoveg = blokk('apt install -y nodejs git procps', 'nodejs:aarch64 (20.1.0), git:aarch64 (2.4), procps:aarch64 (4.0)')
    + '\n' + blokk('apt remove nodejs', null, 'Remove: nodejs:aarch64 (20.1.0)\n')
    + '\n' + blokk('apt install nodejs-lts', 'nodejs:aarch64 (22.0.0)');
  const r = aptNaplobolCsomagok(szoveg);
  return r.nodejs === false && r.git === true && r.procps === true;
});

proba('⭐ A napló: nyom nélkül (nincs napló, vagy csak frissítés volt) → null — nem tudni', () => {
  const nincs = aptNaplobolCsomagok(null);
  const frissites = aptNaplobolCsomagok(blokk('apt upgrade', null, 'Upgrade: nodejs:aarch64 (22.1.0, 22.11.0)\n'));
  const masik = aptNaplobolCsomagok(blokk('apt install -y nodejsx', 'nodejsx:aarch64 (1.0)'));
  return [nincs, frissites, masik].every((r) => r.nodejs === null && r.git === null && r.procps === null);
});

// ===== AZ ÖSSZEFÉSÜLÉS =====

proba('⭐ Az összefésülés: „elotte” csak a legelső telepítéskor „már a gépen volt” — egy régi telepítésen „nem tudni”', () => {
  const friss = feljegyzesOsszefesulese(null, { rendszer: 'windows', node: 'elotte' }, { most: 1, friss: true });
  const regi = feljegyzesOsszefesulese(null, { rendszer: 'windows', node: 'elotte' }, { most: 1, friss: false });
  const koino = feljegyzesOsszefesulese(null, { rendszer: 'windows', node: 'koino' }, { most: 1, friss: false });
  return friss.csomagok.nodejs === false && regi.csomagok.nodejs === null && koino.csomagok.nodejs === true;
});

proba('⭐ Az összefésülés: a „nem tudni” nem írja át az ismertet; a „nem tudni” kiderülhet; az első idő és az ikon megmarad', () => {
  const a = feljegyzesOsszefesulese(null, { rendszer: 'windows', node: 'koino', ikon: 'C:\\asztal\\koino.lnk' }, { most: 10, friss: true });
  const b = feljegyzesOsszefesulese(a, { rendszer: 'windows', node: 'elotte' }, { most: 20, friss: false });
  const c = feljegyzesOsszefesulese({ csomagok: { nodejs: null } }, { rendszer: 'windows', node: 'koino' }, { most: 30, friss: false });
  return b.csomagok.nodejs === true && b.elso === 10 && b.utolso === 20 && b.ikon === 'C:\\asztal\\koino.lnk'
    && c.csomagok.nodejs === true;
});

proba('⭐ Az összefésülés: az ÚJ tény felülírja a régit — a koino újra feltette; a napló szerint már a felhasználó tette fel', () => {
  const ujra = feljegyzesOsszefesulese({ csomagok: { nodejs: false } }, { rendszer: 'windows', node: 'koino' }, { most: 1, friss: false });
  const sajat = feljegyzesOsszefesulese({ csomagok: { nodejs: true, git: true } }, { rendszer: 'termux', csomagok: { nodejs: false, git: null } },
    { most: 1, friss: false });
  return ujra.csomagok.nodejs === true && sajat.csomagok.nodejs === false && sajat.csomagok.git === true;
});

// ===== A PARANCS (külön folyamatban) =====

proba('⛔ A parancs a kulcs létrejötte ELŐTT fut: friss adat-mappában nem jön létre azonosság — és a frissítés nem írja át', async () => {
  const hely = await mkdtemp(join(tmpdir(), 'koino-telepites-'));
  try {
    const elso = await fut({ KOINO_ADAT: hely }, 'telepites', 'feljegyez', 'rendszer=windows', 'node=koino');
    const nincsKulcs = !existsSync(join(hely, 'kulcs.json'));
    const masodik = await fut({ KOINO_ADAT: hely }, 'telepites', 'feljegyez', 'rendszer=windows', 'node=elotte');
    const f = await olvas(hely);
    const kiiras = await fut({ KOINO_ADAT: hely }, 'telepites');
    const jo = {
      elso: elso.kod === 0 && /a koino tette fel/.test(elso.ki),
      nincsKulcs: nincsKulcs && !existsSync(join(hely, 'kulcs.json')),
      marad: masodik.kod === 0 && f?.csomagok?.nodejs === true && f?.rendszer === 'windows',
      kiiras: /a Node\.js: a koino tette fel/.test(kiiras.ki)
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (feljegyzés: ' + JSON.stringify({ ...jo, elsoKi: elso.ki.slice(0, 200), f }) + ')\n');
    return ok;
  } finally { await rm(hely, { recursive: true, force: true }); }
});

proba('⭐ A parancs egy régi telepítésen (van azonosság, nincs feljegyzés): „elotte” → nem tudni', async () => {
  const hely = await mkdtemp(join(tmpdir(), 'koino-telepites-'));
  try {
    await writeFile(join(hely, 'kulcs.json'), '{}', 'utf8');   // csak a léte számít
    const r = await fut({ KOINO_ADAT: hely }, 'telepites', 'feljegyez', 'rendszer=windows', 'node=elotte');
    const f = await olvas(hely);
    return r.kod === 0 && f?.csomagok?.nodejs === null && /nem tudni/.test(r.ki);
  } finally { await rm(hely, { recursive: true, force: true }); }
});

proba('⭐ A parancs Termuxon a $PREFIX csomagnaplóját olvassa; a rossz rendszer-névre kimondott hibával kilép', async () => {
  const hely = await mkdtemp(join(tmpdir(), 'koino-telepites-'));
  const prefix = await mkdtemp(join(tmpdir(), 'koino-prefix-'));
  try {
    await mkdir(join(prefix, 'var', 'log', 'apt'), { recursive: true });
    await writeFile(join(prefix, 'var', 'log', 'apt', 'history.log'),
      blokk('apt install -y nodejs git procps', 'nodejs:aarch64 (22.11.0), git:aarch64 (2.47.1), procps:aarch64 (4.0.4)'), 'utf8');
    const r = await fut({ KOINO_ADAT: hely, PREFIX: prefix }, 'telepites', 'feljegyez', 'rendszer=termux');
    const f = await olvas(hely);
    const rossz = await fut({ KOINO_ADAT: hely }, 'telepites', 'feljegyez', 'rendszer=linux');
    const jo = {
      termux: r.kod === 0 && f?.rendszer === 'termux' && f?.csomagok?.nodejs === true && f?.csomagok?.git === true
        && f?.csomagok?.procps === true,
      rossz: rossz.kod !== 0 && /rendszer=windows vagy rendszer=termux/.test(rossz.ki)
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (termux: ' + JSON.stringify({ ...jo, ki: r.ki.slice(0, 200), f }) + ')\n');
    return ok;
  } finally {
    await rm(hely, { recursive: true, force: true });
    await rm(prefix, { recursive: true, force: true });
  }
});

export default async function (csendes) {
  return futtatas(csendes);
}
