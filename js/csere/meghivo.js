// js/csere/meghivo.js

// Felelősség: ⭐⭐ D121, D122 — A MEGHÍVÓ SZÖVEGE ÉS A BIZONYÍTÉK (a meghívás a lapon: „egy bemásolás, és a következő csere után
// bent vagy” — docs/meghivas_atvizsgalas.md). Tiszta számítás, hálózat nélkül (1. szabály).
//
// ⭐ A MEGHÍVÓ (D122): egy sor — `koino-meghivo:2:<base64url(JSON)>` —, benne a koino neve (`k`), a meghívó készülékének
// tábla-aláírója (`t` — a kopogtatáshoz, MH6, és hogy a belépő tudja, KIT keres: D71), a címei (`c`: [[hoszt, port], …]), a meghívó
// AZONOSÍTÓJA (`i`) és TITKA (`s`), a meghívott neve (`m` — amit a meghívó beírt: a belépő profil-űrlapjának előtöltése), a lejárat
// (`l`) és a koino kötelező profil-mezői (`p`, ha vannak). ⚠️ A titok miatt a meghívó KULCS: aki elsőként használja, az jut be —
// ezért egyszer használható, egy hónapig él, és a meghívó felhasználás előtt visszavonhatja (D122). A szöveg base64url-be
// csomagolt, nem titkosított: a meghívott neve olvasható benne.
//
// ⭐ A BIZONYÍTÉK (D122): a belépő az első cserében (a kapu személy-körében) megmutatja, hogy nála a titok: a meghívó azonosítója
// és egy HMAC a titokkal — a koinora, a SZEMÉLYES kulcsára és a horgonyára kötve (másra nem másolható át; és a titok maga nem
// utazik). A meghívó készüléke (aki a titkot kiadta) ellenőrzi, és magától aláírja a meghívást. Eseménybe nem kerül.
//
// ⛔ A BEOLVASÁS a kívülről jött szöveget úgy kezeli, mint a kapu az eseményt: alak, hossz, a nevek alakja, a címek határai —
// a hibás meghívóból semmi nem lesz (null és az ok). A beillesztett üzenet körülötte lévő szövege (a telepítő sor is) nem zavar,
// és ha egy csatorna a sort tördelte, a szóközök kihagyásával is megpróbáljuk.
//
// ⭐⭐ D124 ⑤ (PV5 (A)): A MEGHÍVÓ HORDOZZA A VÁLTOZATÁT — az előtag száma (`koino-meghivo:<n>:` — a mai a 2-es). A program a
// LEGÚJABB alakban írja (a telepítő sor, ami viszi, mindig a legújabb programot hozza), és a dátumig a régit is OLVASSA (egy
// meghívó egy hónapig él: a törés előtt kiadottak beilleszthetők maradnak — `kiirtAlak.js`). Amit nem olvas, azt az IRÁNNYAL
// mondja ki: a régebbire „kérj újat”, az újabbra „frissítsd a programot” (2026-11-07-ig minden más számú meghívóra a „régi alakú”
// állt — egy újabb programmal kiadott meghívóra is).
//
// Használják: koino.js (a lap és a parancsok), a próbák.

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { azonositoAlaku } from '../esemeny/esemeny.js';
import { eloAlakok, alakIranya } from './kiirtAlak.js';

/** A mai (2-es) meghívó előtagja. ⭐ D124 ⑤: a többi változaté `meghivoElotag(n)`. */
export const MEGHIVO_ELOTAG = 'koino-meghivo:2:';
/** ⭐ D124 ⑤: az n-es meghívó előtagja. */
export const meghivoElotag = (n) => 'koino-meghivo:' + n + ':';
/** Bármelyik változat előtagja egy szövegben (a szám az első csoport). */
const ELOTAG_MINTA = /koino-meghivo:(\d{1,4}):/;
/** A meghívó szöveg felső határa (jelben) — egy üzenetben, papíron is átvihető. */
export const MEGHIVO_KORLAT = 3072;
/** Legfeljebb ennyi cím egy meghívóban (a helyi címek és a nyilvános). */
export const MEGHIVO_CIM_KORLAT = 8;
/** ⭐ D122: egy meghívó egy hónapig él. */
export const MEGHIVO_ELETTARTAM = 30 * 24 * 3600 * 1000;
/**
 * ⭐ D122: a telepítő sor (a telepítési útmutató „legegyszerűbb útja” — 224.) — a meghívó a végére kerül: egy bemásolás telepít,
 * csatlakozik és belép. ⚠️ A program letöltési helye egy cím (a terjesztés útja — D30: a koino.hu, a GitHub, az F-Droid és az
 * e-emberek egymásnak).
 * ⭐⭐ D123 (PR7): a sor a már telepített programot FRISSÍTI is — a `git fetch` + `git reset --hard` a program mappáját a legújabbra
 * állítja (az adat a `~/koino-adat`-ban, a mappán kívül: nem érinti; a nem követett fájlokat a reset nem törli); ha a frissítés
 * nem sikerül (nincs hálózat), kimondja, és a meglévő indul. A futó régi koinot a `termux/telepit.sh` állítja le (`pkill` — ezért a
 * `procps`). ⛔ Idézőjel nincs benne: egy üzenetküldő a „kacskaringósra” cserélhetné.
 * ⭐ 2026-11-06: a P2P koino saját tárban él (`Biszt/koino` — a program a tár gyökere), a telefonon a `~/koino` mappában; a régi
 * (`~/koino_1.1`) helyről futó koinot is a `termux/telepit.sh` állítja le (a program helye is költözött).
 */
export const TELEPITO_SOR = 'yes | pkg upgrade && pkg install -y nodejs git procps && { if [ -d ~/koino ]; then '
  + 'git -C ~/koino fetch --depth 1 origin main && git -C ~/koino reset --hard FETCH_HEAD '
  + '|| echo ⚠ a program most nem frissült — a meglévő indul; '
  + 'else git clone --depth 1 https://github.com/Biszt/koino.git ~/koino; fi; } && sh ~/koino/termux/telepit.sh';
/** A Termux-sor eleje a Termux csomagkezelőjével (a próba e nélkül futtatja a sort — a `pkg` csak a Termuxban van). */
export const TELEPITO_SOR_CSOMAGOK = 'yes | pkg upgrade && pkg install -y nodejs git procps && ';
/**
 * ⭐ A WINDOWSOS telepítő sor (2026-11-04 — a terepi lelet: a Termux-sor egy Windowsos laptop parancssorában az első szónál, a
 * `yes`-nél megállt; elágazás 232). EGY sor, ami a PowerShellben ÉS a régi parancssorban (cmd) is ugyanígy fut: a `powershell` maga
 * a parancs, a többi egy idézőjeles -Command szöveg. ⛔ Ezért a szövegben nincs `$`, `` ` ``, `%`, `!` és belső `"` — a PowerShell a
 * dupla idézőjelben a `$`-t kibontaná, a cmd a `%`-ot (`windowsSorHibaja` őrzi). ⭐ A meghívó a záró idézőjel UTÁN jön: a Windows
 * PowerShell a -Command utáni szavakat a parancshoz fűzi, így a meghívó a telepítő első argumentuma lesz (mint a Termux-sorban).
 * A program a GitHub zip-jéből jön (`curl.exe` — a Windows része a 10-es 1803 óta — és az `Expand-Archive`; git nem kell; ⛔ nem
 * a `tar`: ahol a Git eszközei a PATH-on vannak, ott a GNU tar jön, és az a zip-et nem ismeri — mérve), a Node-ot a telepítő hozza
 * (`winget`), ha nincs.
 * ⭐⭐ D123 (PR7): a sor a már telepített programot FRISSÍTI is — minden bemásoláskor letölti a zip-et, a régi MELLÉ csomagolja ki
 * (`koino-uj` — egy korábbi maradékot előbb eltávolít), és ha a kicsomagolás sikerült, az ÚJ telepítőt hívja: az leállítja a
 * futó régit, cserél, és a helyén indít (`windows/telepit.ps1`). Ha a letöltés nem sikerült, a meglévő telepítő indul. ⭐ A meghívó
 * a záró idézőjel után a parancshoz fűződik — ezért a sor egy `& { … @args }` blokkal végződik: a blokk kapja argumentumként, és a
 * kettő közül a választott telepítőnek adja tovább (`@args` — a `$args` dollár nélkül; mérve: cmd-ben és PowerShellben is egy
 * argumentum).
 */
export const WINDOWS_TELEPITO_SOR = 'powershell -NoProfile -ExecutionPolicy Bypass -Command "cd ~; '
  + 'Remove-Item -Recurse -Force koino-uj, koino.zip -ErrorAction Ignore; '
  + 'curl.exe -fL -o koino.zip https://github.com/Biszt/koino/archive/refs/heads/main.zip; '
  + 'if (Test-Path koino.zip) { Expand-Archive koino.zip koino-uj; Remove-Item koino.zip }; '
  + '& { if (Test-Path koino-uj\\koino-main\\windows\\telepit.ps1) '
  + '{ & .\\koino-uj\\koino-main\\windows\\telepit.ps1 @args } '
  + 'else { & .\\koino\\windows\\telepit.ps1 @args } }"';
/** A Windowsos sor a telepítőt itt keresi (a program gyökeréhez képest) — a próba ebből nézi, hogy a fájl ott van. */
export const WINDOWS_TELEPITO_UT = 'windows/telepit.ps1';
/** ⭐ PR7: a letöltött új program helye a sor szerint (az otthoni mappához képest — a `windows/telepit.ps1` ebből ismeri fel). */
export const WINDOWS_UJ_MAPPA = 'koino-uj';
/** A GitHub zip-jének felső mappája (`<tár>-<ág>`) — a letöltött program gyökere a `WINDOWS_UJ_MAPPA`-n belül. */
export const WINDOWS_ZIP_MAPPA = 'koino-main';
const NEV_KORLAT = 64;
const MEZO_MINTA = /^[a-z]{1,32}$/;
const HOSZT_MINTA = /^[A-Za-z0-9.:%_-]{1,64}$/;
const JEL_MINTA = /^[A-Za-z0-9_-]{22,64}$/;
const AZ_MINTA = /^[A-Za-z0-9_-]{16,64}$/;

// ===== A CÍMEK ÉS A NEVEK ALAKJA =====

function cimAlakja(c) {
  const hoszt = Array.isArray(c) ? c[0] : c?.hoszt;
  const port = Number(Array.isArray(c) ? c[1] : c?.port);
  if (typeof hoszt !== 'string' || !HOSZT_MINTA.test(hoszt)) return null;
  if (!Number.isInteger(port) || port <= 0 || port >= 65536) return null;
  return [hoszt, port];
}

function nevAlakja(n) {
  if (typeof n !== 'string') return null;
  const tiszta = [...n.replace(/\p{Cc}/gu, ' ').trim()].slice(0, NEV_KORLAT).join('').trim();
  return tiszta || null;
}

// ===== AZ AZONOSÍTÓ ÉS A TITOK =====

/** Egy új meghívó azonosítója és titka (kriptográfiai véletlen). */
export function ujMeghivoJelei() {
  return { azonosito: randomBytes(12).toString('base64url'), titok: randomBytes(32).toString('base64url') };
}

// ===== A MEGHÍVÓ KÉSZÍTÉSE =====

/**
 * A meghívó szöveg — a koino nevével, a meghívó készülékének tábla-aláírójával, a címeivel (a rossz alakú és az ismételt
 * kimarad, legfeljebb `MEGHIVO_CIM_KORLAT`), az azonosítóval és a titokkal, a meghívott nevével, a lejárattal és a kötelező
 * profil-mezőkkel. ⭐⭐ D132 (①c (A)): és ha a koino egy gyermek, a SZÜLŐJÉVEL (`szulo` → `sz`, nem kötelező — a régi olvasó átlépi):
 * a beillesztő ebből tudja, hogy a szülő tagjaként belépés helyett bekapcsolódhat (a múltja és a pontjai jönnek).
 * @param {{koino: string, alairo: string, cimek?: Array, azonosito: string, titok: string, meghivottNev: string, lejarat: number,
 *   profilMezok?: Array<string>, szulo?: string|null, valtozat?: number}} m - a `valtozat` (D124 ⑤) alapból a legújabb élő
 * @returns {string}
 */
export function meghivoKeszitese({ koino, alairo, cimek = [], azonosito, titok, meghivottNev, lejarat, profilMezok = [],
  szulo = null, valtozat = eloAlakok('meghivo')[0] }) {
  if (!azonositoAlaku(koino)) throw new Error('A meghívó koinoja egy 43 jeles név.');
  if (!azonositoAlaku(alairo)) throw new Error('A meghívó készülékének tábla-aláírója egy 43 jeles kulcs.');
  if (typeof azonosito !== 'string' || !AZ_MINTA.test(azonosito)) throw new Error('A meghívó azonosítója nem ép.');
  if (typeof titok !== 'string' || !JEL_MINTA.test(titok)) throw new Error('A meghívó titka nem ép.');
  const m = nevAlakja(meghivottNev);
  if (!m) throw new Error('A meghívott teljes neve kötelező.');
  if (!Number.isSafeInteger(lejarat) || lejarat <= 0) throw new Error('A meghívó lejárata nem ép.');
  const c = [];
  for (const x of cimek) {
    const a = cimAlakja(x);
    if (a && !c.some((y) => y[0] === a[0] && y[1] === a[1])) c.push(a);
    if (c.length >= MEGHIVO_CIM_KORLAT) break;
  }
  const p = [...new Set((profilMezok ?? []).filter((x) => typeof x === 'string' && MEZO_MINTA.test(x)))].slice(0, 16);
  if (!Number.isSafeInteger(valtozat) || valtozat < 1) throw new Error('A meghívó változata nem pozitív egész.');
  if (szulo !== null && szulo !== undefined && !azonositoAlaku(szulo)) throw new Error('A meghívó koinojának szülője egy 43 jeles név.');
  return meghivoElotag(valtozat) + Buffer.from(JSON.stringify({ k: koino, t: alairo, c, i: azonosito, s: titok, m, l: lejarat,
    ...(p.length ? { p } : {}), ...(szulo ? { sz: szulo } : {}) }), 'utf8').toString('base64url');
}

/** ⭐ D122: a meghívottnak küldendő EGY szöveg — a telepítő sor, a végén a meghívóval. */
export function telepitoSorMeghivoval(meghivo) {
  return TELEPITO_SOR + ' ' + meghivo;
}

/** ⭐ Ugyanez Windowsra (a PowerShellbe vagy a parancssorba) — a `WINDOWS_TELEPITO_SOR`, a végén a meghívóval. */
export function windowsTelepitoSorMeghivoval(meghivo) {
  return WINDOWS_TELEPITO_SOR + ' ' + meghivo;
}

/**
 * A puszta meghívó egy szövegből (a tárolt telepítő sorból — a Windowsos sor ebből készül a régi feljegyzéseknél is); ha nincs
 * benne, null.
 */
export function meghivoSzovegbol(szoveg) {
  if (typeof szoveg !== 'string') return null;
  // ⭐ D124 ⑤: bármelyik változat előtagjával (a tárolt sor egy korábbi alakú is lehet)
  const t = ELOTAG_MINTA.exec(szoveg);
  if (!t) return null;
  const torzs = szoveg.slice(t.index + t[0].length).match(/^[A-Za-z0-9_-]*/)[0];
  return torzs ? t[0] + torzs : null;
}

/**
 * ⛔ A Windowsos sor őre: a -Command szövegében (a két idézőjel között) nincs olyan jel, amit a hívó héj kibontana — a PowerShell
 * a `$`-t és a `` ` ``-t, a cmd a `%`-ot és a `!`-t —, belső idézőjel sincs, és a sor `powershell`-lel kezdődik. A meghívó
 * (a záró idézőjel után) csak a saját jeleit hordozhatja. @returns {string|null} a hiba, vagy null
 */
export function windowsSorHibaja(sor) {
  if (typeof sor !== 'string' || !sor.startsWith('powershell ')) return 'nem a powershell-lel kezdődik';
  const idezojelek = [...sor].filter((c) => c === '"').length;
  if (idezojelek !== 2) return 'nem pontosan két idézőjel van benne (' + idezojelek + ')';
  const parancs = sor.slice(sor.indexOf('"') + 1, sor.lastIndexOf('"'));
  const rossz = [...new Set([...parancs].filter((c) => '$`%!'.includes(c)))];
  if (rossz.length) return 'a héj kibontaná: ' + rossz.join(' ');
  const utana = sor.slice(sor.lastIndexOf('"') + 1).trim();
  if (utana && !/^[A-Za-z0-9_:-]+$/.test(utana)) return 'a záró idézőjel után nem csak a meghívó jelei állnak';
  return null;
}

// ===== A MEGHÍVÓ BEOLVASÁSA =====

/**
 * Van-e a szövegben meghívó (az előtagja)? — a lap ebből tudja, hogy nem egy puszta koino-nevet illesztettek be. ⭐ D124 ⑤:
 * BÁRMELYIK változaté — egy régebbi vagy újabb meghívó is meghívó (a beolvasás az iránnyal mondja ki, miért nem olvassuk).
 */
export function meghivoE(szoveg) {
  return typeof szoveg === 'string' && ELOTAG_MINTA.test(szoveg);
}

// ⛔ A ⑤b terep lelete (2026-11-29): a telefon lapján a beillesztett meghívó „nem ép (a tartalma)” lett — a meghívó maga ép volt (a
// Termuxban ugyanaz beolvasódott), a lapra egy CSONKA rész jutott (Androidon a kijelölés a `-`/`_` jeleknél megállhat). A hibaüzenet
// ezért kimondja, ha a meghívó eleje ép, de a vége hiányzik, és azt is, mit tegyen az e-ember.
const CSONKA = 'a meghívó csonka — az eleje ép, a vége hiányzik (a másoláskor lemaradt): másold ki újra az egészet; a teljes '
  + 'telepítő sor is beilleszthető, a lap kiveszi belőle';

function torzsOlvasasa(torzs) {
  if (!torzs || !/^[A-Za-z0-9_-]+$/.test(torzs)) return { hiba: 'a meghívó nem ép (a jelei)' };
  let j;
  const szoveg = Buffer.from(torzs, 'base64url').toString('utf8');
  try { j = JSON.parse(szoveg); } catch {
    // csonka: a dekódolt szöveg egy meghívó eleje (`{"k":"…`), de nem zárul — a vége lemaradt
    return { hiba: /^\{"k":"/.test(szoveg) && !szoveg.trimEnd().endsWith('}') ? CSONKA : 'a meghívó nem ép (a tartalma)' };
  }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return { hiba: 'a meghívó nem ép (a tartalma)' };
  if (!azonositoAlaku(j.k)) return { hiba: 'a meghívó koinoja nem egy 43 jeles név' };
  if (!azonositoAlaku(j.t)) return { hiba: 'a meghívó készülékének kulcsa nem ép' };
  if (!Array.isArray(j.c) || j.c.length > MEGHIVO_CIM_KORLAT) return { hiba: 'a meghívó címei nem épek' };
  const cimek = [];
  for (const x of j.c) {
    const a = Array.isArray(x) && x.length === 2 ? cimAlakja(x) : null;
    if (!a) return { hiba: 'a meghívó egyik címe nem ép' };
    cimek.push({ hoszt: a[0], port: a[1] });
  }
  if (typeof j.i !== 'string' || !AZ_MINTA.test(j.i)) return { hiba: 'a meghívó azonosítója nem ép' };
  if (typeof j.s !== 'string' || !JEL_MINTA.test(j.s)) return { hiba: 'a meghívó titka nem ép' };
  const m = nevAlakja(j.m);
  if (!m) return { hiba: 'a meghívóból hiányzik a meghívott neve' };
  if (!Number.isSafeInteger(j.l) || j.l <= 0) return { hiba: 'a meghívó lejárata nem ép' };
  if (j.p !== undefined && (!Array.isArray(j.p) || j.p.length > 16 || !j.p.every((x) => typeof x === 'string' && MEZO_MINTA.test(x)))) {
    return { hiba: 'a meghívó profil-mezői nem épek' };
  }
  if (j.sz !== undefined && !azonositoAlaku(j.sz)) return { hiba: 'a meghívó koinojának szülője nem egy 43 jeles név' };
  return { meghivo: { koino: j.k, alairo: j.t, cimek, azonosito: j.i, titok: j.s, meghivottNev: m, lejarat: j.l,
    profilMezok: j.p ?? [], szulo: j.sz ?? null } };
}

/**
 * A meghívó beolvasása egy beillesztett szövegből (a körülötte lévő szöveg — a telepítő sor is — nem zavar).
 * ⭐ D124 ⑤: az élő változatok bármelyikét olvassa (`valtozatok` — a legújabbtól); a többit az iránnyal nevezi meg (`irany`:
 * 'regebbi' — kérj újat; 'ujabb' — frissíts). ⚠️ A kitalált következő (a próbák 3-asa) csak a számában más: a törzse ugyanaz —
 * egy valódi törésnél a régi törzs olvasója is a jegyzékbe kerülne.
 * @param {string} szoveg
 * @param {number[]} [valtozatok]
 * @returns {{meghivo: Object}|{hiba: string, irany?: string, valtozat?: number}}
 */
export function meghivoOlvasasa(szoveg, valtozatok = eloAlakok('meghivo')) {
  if (typeof szoveg !== 'string') return { hiba: 'nincs meghívó' };
  const t = ELOTAG_MINTA.exec(szoveg);
  if (!t) {
    return { hiba: szoveg.includes('koino-meghivo:') ? 'ez egy régi alakú meghívó — kérj újat a meghívódtól'
      : 'ez nem koino-meghívó (a „' + MEGHIVO_ELOTAG + '” előtag hiányzik)' };
  }
  const n = Number(t[1]);
  const irany = alakIranya(n, valtozatok);
  if (irany === 'regebbi') {
    return { hiba: 'ez egy régi alakú meghívó (' + n + '.) — kérj újat a meghívódtól', irany, valtozat: n };
  }
  if (irany === 'ujabb') {
    return { hiba: 'ez a meghívó egy újabb programmal készült (' + n + '. alak, ez a program a ' + valtozatok[0]
      + '.-ig olvas) — frissítsd a programot (a telepítő sorral), és illeszd be újra', irany, valtozat: n };
  }
  const elotag = t[0], i = t.index;
  const maradek = szoveg.slice(i + elotag.length, i + elotag.length + MEGHIVO_KORLAT + 256);
  // Előbb a megszakítás nélküli rész; ha az nem ép, a szóközök (egy tördelő csatorna sortörései) kihagyásával.
  // ⭐ A ⑤b terep után (2026-11-29): a LÁTHATATLAN jelek is (a nulla szélességű szóköz és társai, a feltételes kötőjel — egy levelező
  // vagy egy telefonos kijelölés beteheti őket), mint a szóköz.
  const egyben = maradek.match(/^[A-Za-z0-9_-]*/)[0];
  if (egyben.length + elotag.length > MEGHIVO_KORLAT) return { hiba: 'a meghívó túl hosszú' };
  const elso = torzsOlvasasa(egyben);
  if (elso.meghivo) return elso;
  const tordelt = maradek.match(/^[A-Za-z0-9_\s\u00AD\u200B-\u200D\u2060\uFEFF-]*/)[0].replace(/[\s\u00AD\u200B-\u200D\u2060\uFEFF]+/g, '');
  if (tordelt !== egyben && tordelt.length + elotag.length <= MEGHIVO_KORLAT) {
    const masodik = torzsOlvasasa(tordelt);
    if (masodik.meghivo) return masodik;
  }
  return elso;
}

// ===== A BIZONYÍTÉK =====

function bizonyitekBajtjai(titok, { koino, szemely, horgony }) {
  return createHmac('sha256', Buffer.from(String(titok), 'base64url'))
    .update('koino-meghivo-bizonyitek-1|' + koino + '|' + szemely + '|' + horgony).digest();
}

/**
 * ⭐ D122: a belépő bizonyítéka — a titokkal készült HMAC a koinora, a személyes kulcsra és a horgonyra kötve (másra nem
 * másolható át). @returns {string} base64url
 */
export function meghivoBizonyitek(titok, kotes) {
  return bizonyitekBajtjai(titok, kotes).toString('base64url');
}

/**
 * ⭐ D122: a bizonyíték ellenőrzése a meghívó készülékén (aki a titkot kiadta) — időben állandó összevetéssel.
 * @returns {boolean}
 */
export function bizonyitekEllenorzese(titok, bizonyitek, kotes) {
  if (typeof bizonyitek !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(bizonyitek)) return false;
  if (!azonositoAlaku(kotes?.koino) || !azonositoAlaku(kotes?.szemely) || !azonositoAlaku(kotes?.horgony)) return false;
  const vart = bizonyitekBajtjai(titok, kotes);
  const kapott = Buffer.from(bizonyitek, 'base64url');
  return kapott.length === vart.length && timingSafeEqual(kapott, vart);
}
