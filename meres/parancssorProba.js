// meres/parancssorProba.js

// Felelősség: bizonyítani, hogy A KÉZI ÚT TÉNYLEG MEGVAN — a parancssorból, végig.
//
// ===== ⛔⛔ MIÉRT SZÜLETETT EZ A FÁJL (2026-09-10) =====
//
// Egy kód-átnézés talált egy 4. szabály-hiányt: megépült az **általános egyezmény** élő
// hatálya és az `allast` parancs, de **nem volt mivel létrehozni azt az egyezményt**,
// amiről állást lehetett volna foglalni — a `koino.js` mindkét javaslat-útja beégetve
// `fajta: 'szerkesztesi'`-t küldött. A könyvtár-réteg tudta; a kéz nem érte el.
//
// ⚠️ ÉS EZT EGYETLEN MEGLÉVŐ PRÓBA SEM VETTE ÉSZRE, mert mind a **modulokat** hívja
// közvetlenül. *Amit csak a modul-próba mér, arról nem tudjuk, hogy elérhető-e kézzel.*
// A 4. szabály viszont épp az elérhetőségről szól: *„Legyen mindig kézi út."*
//
// ⭐ Ezért ez a lap MÁSHOGY mér: **külön folyamatban indítja a `koino.js`-t**, egy
// eldobható adat-mappával (`KOINO_ADAT`), és a **kimenetét** olvassa — pontosan úgy, ahogy
// egy ember ülne le elé. Lassabb, mint a többi próba (folyamat-indítás), ezért kevés van
// belőle: csak a **teljes körök**, amiknek kézzel végigjárhatónak kell lenniük.

import { probaGyujtemeny, tesztKeszulek } from './probaFuttato.js';
import { execFile, spawn } from 'node:child_process';
import { mkdtemp, rm, readFile, writeFile, readdir, mkdir, cp, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
// ⭐ A néma DHT-gép és a néma tükör próbájához (40. mérés): egy foglalat, ami hall, de nem felel.
import { createSocket } from 'node:dgram';
// ⭐ D78: a lánc-gyökér újraszámolása a láncból (a mérce — a kézi út eseményeit ezzel vetjük össze).
import { lancGyokerLancbol, azonosLancGyoker } from '../js/allapot/lancGyoker.js';
// ⭐ D80: a bizonyíték a kézi úton — a csaló láncát és a vádat a próba MAGA rakja össze.
import { esemenyTarNyitasa, fajlBlobTarolo } from '../js/tar/fajlTar.js';
import { sajatLancEsemenyei, esemenyMentese } from '../js/tar/esemenyTar.js';
import { esemenyLetrehozasa } from '../js/esemeny/esemeny.js';
import { koinoLetrehozasa, gondolatLetrehozasa, tudatpontRendezese } from '../js/muveletek.js';
import { lancUjEsemenyhez } from '../js/allapot/lancGyoker.js';
// ⭐ D85 T3: a töredék azonosítója (a csomag szeletének kulcsa) — a próba maga számolja.
import { toredekAzonosito } from '../js/allapot/szabalyok.js';
import { sajatMag } from '../js/tar/kodCsomag.js';
// ⭐⭐ D129: egy új koino kézikönyves — a lap fájában (struktúra, síkidom, bejáró) a kézikönyv is ott van (MA6 (A)); a próbák a
// valódi gondolatokat ugyanúgy mérik, és mellettük a kézikönyvet a méretével
import { programAlapTartalma } from '../js/kezikonyv/kezikonyv.js';
import { koinonDarabBol } from '../js/csere/cimjegyzek.js';   // ⭐⭐ D130 (③e): a kézikönyv-darab kérelmének kulcsa
import { ALAP_SZABALYOK } from '../js/esemeny/koinoSzabalyok.js';   // ⭐⭐ D129 MA9 (B): a koino alap-küszöbei
const KEZIKONYV_DB = programAlapTartalma().bejegyzesek.length;
const KEZIKONYV_AZONOSITOK = new Set(programAlapTartalma().azonositoSzerint.keys());

const { proba, futtatas } = probaGyujtemeny('A KÉZI ÚT — a parancssor végigjárása (4. szabály)');

// ⭐⭐ D134 (K5–K6): a koinonra csak az az általános egyezmény kerül, amelyet a koino létszámának legalább 51%-a támogat — a
// létszámot az ET-8 hozza, addig ismeretlen (egy sem kerül fel). A koinon gépezetének próbái (a tömör alak, a darabok, a kosarak)
// ezért a PRÓBA-LÉTSZÁMMAL futnak (`js/allapot/koinoLetszam.js`): 1 — így minden elfogadott általános egyezmény (legalább egy
// támogatóval) a koinonra kerül, ahogy a D134 előtt. A gyermek-folyamatok örökölik (`futNyers`, a felület és az őrjárat).
// ⚠️ A létszám NÉLKÜLI utat a `D130 ③b` próba külön méri (`KOINO_PROBA_LETSZAM: ''`).
process.env.KOINO_PROBA_LETSZAM = '1';

// ⛔ A PRÓBÁK NEM HÍVJÁK A VALÓDI DHT-T (2026-10-03, D91/3): az őrjárat az első körében hirdeti a címjegyzéket —
// belépő nélkül ez a valódi BitTorrent-DHT-ra menne, és a próba a hálózat hangulatát mérné, nem a kódot (a tábla-
// próba elve). Alapból tehát „nincs” belépő; a DHT-t mérő próbák a sajátjukat (a hamis hálót) kifejezetten megadják.
process.env.KOINO_DHT_BELEPOK ??= 'nincs';
// ⭐ D97 (a bekapcsolás): a próbák alapból a „mindent” (a mai, mindent egyeztető) módban futnak — a szigorú (b) eseteit
// külön próbák mérik, kifejezetten „alap”-pal (`KOINO_KISZOLGALAS` — a készülék saját beállítása felülírja).
process.env.KOINO_KISZOLGALAS ??= 'mindent';

// A `koino.js` a `meres/` mappához képest egy szinttel feljebb van.
const KOINO_JS = new URL('../koino.js', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

/**
 * Egy `koino.js` parancs lefuttatása külön folyamatban.
 *
 * ⚠️ A KIMENETET adja vissza, nem az állapotot — ez a lényeg: azt mérjük, amit egy ember
 * LÁT, nem azt, amit a modul tud.
 */
// ===== ⛔ D131 (Csaba, 2026-11-28: „hadjuk el a nyitottat”): MINDEN KOINO ZÁRT — a TAGOSÍTÓ JELZŐ =====
//
// A próbák egy része eddig NYÍLT koinot hozott létre (`koino "…" nyilt`), hogy a második készülék tagság nélkül cserélhessen. A D131
// óta nyílt koino nincs: ezek a próbák a `TAGOSITO` jelzőt adják át a `koino` (`koinoverzio`) parancs mellé — a parancs maga zárt
// koinot hoz létre (a jelzőt a `fut` kiszűri), a gazda pedig megjegyződik: aki a koinojához CSATLAKOZIK (a `csatlakoz <név>` után —
// a `fut` maga), vagy vele, ill. egy másik taggal `csereKor`-t fut, az a VALÓDI úton lesz tag (belép, a belépése fájlon át a gazdához, a
// gazda meghívja, a meghívás vissza — mint a `taggaTesziKeszulek`). Nem kerülőút: a tagság a program saját útján születik; csak a próba
// nem írja ki minden alkalommal.
const TAGOSITO = '<tagosito: a gazda vendégei valódi meghívással taggá válnak — D131>';
const tagositoGazdak = new Set();   // `hely|becenév`
const tagositottak = new Set();     // `gazda|vendég|koino` — egyszer elég

async function fut(hely, ...ervek) {
  // ⭐ AZ UTOLSÓ ÉRV LEHET KÖRNYEZET is (2026-09-20): a tábla-próbának meg kell mondani,
  // melyik (hamis) DHT-belépőt használja. *Nem új gépezet: egy objektum a lista végén.*
  const kornyezet = (ervek.length && typeof ervek[ervek.length - 1] === 'object')
    ? ervek.pop() : {};
  if (ervek.includes(TAGOSITO)) {
    ervek = ervek.filter((x) => x !== TAGOSITO);
    const becenevErv = ervek.find((x) => typeof x === 'string' && x.startsWith('becenev='));
    tagositoGazdak.add(hely + '|' + (becenevErv ? becenevErv.slice(8) : (kornyezet.KOINO_AZONOSITO ?? 'sajat')));
  }
  const kimenet = await futNyers(hely, ervek, kornyezet);
  // ⛔ D131: aki egy tagosító gazda koinojáról most tud (a csatlakozás, a `behoz`, a csere után), az RÖGTÖN tag lesz — mielőtt saját
  // eseményt írna. ⚠️ Mérve (a d131 első sora): ha a vendég előbb pontot tett, és csak utána lépett be, a belépése fájlon át nem ment át
  // („a készülék tanúsítványa nem ismert — a lánc első eseménye hozza”): a tanúsítványt a lánc ELSŐ eseménye viszi, az pedig a pont volt.
  if (tagositoGazdak.size) {
    // a `csatlakoz <név> [becenev=…]` a megnevezett koinot (a saját becenevével) — a többi parancs a környezet koinoját
    if (ervek[0] === 'csatlakoz' && typeof ervek[1] === 'string' && /^[A-Za-z0-9_-]{43}$/.test(ervek[1])) {
      const becenevErv = ervek.find((x) => typeof x === 'string' && x.startsWith('becenev='));
      await tagTesz(hely, ervek[1], becenevErv ? { ...kornyezet, KOINO_AZONOSITO: becenevErv.slice(8) } : kornyezet);
    }
    const K = await koinoNeve(hely, kornyezet.KOINO_AZONOSITO ?? 'sajat');
    if (K) await tagTesz(hely, K, kornyezet);
  }
  return kimenet;
}

function futNyers(hely, ervek, kornyezet) {
  return new Promise((teljesul, elakad) => {
    execFile(
      process.execPath, [KOINO_JS, ...ervek],
      { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...kornyezet },
        timeout: 30000 },
      (hiba, kimenet, hibaKimenet) => {
        if (hiba && !kimenet) return elakad(new Error(hiba.message + ' | ' + hibaKimenet));
        teljesul(kimenet + hibaKimenet);
      }
    );
  });
}

/** Egy eldobható „készülék": saját kulcs, saját adat-mappa. */
async function ujKeszulek() {
  return mkdtemp(join(tmpdir(), 'koino-parancssor-'));
}

/** A kiírt 8 karakteres azonosító kiszedése egy sorból. */
function azonosito(kimenet, elozmeny) {
  const sor = kimenet.split('\n').find((s) => s.includes(elozmeny));
  const talalat = sor && sor.match(/([A-Za-z0-9_-]{8})/g);
  return talalat ? talalat[talalat.length - 1] : null;
}

const varj = (mp) => new Promise((t) => setTimeout(t, mp));

/**
 * ⭐ D118/2: a készülék koinojának NEVE (a születés lenyomata) a becenévből — a `becenevek.json`-ból (a `koino`, a
 * `csatlakoz` és a `behoz` jegyzi); ha a becenév nincs jegyezve, null.
 */
async function koinoNeve(hely, becenev = 'sajat') {
  try {
    const az = JSON.parse(await readFile(join(hely, 'becenevek.json'), 'utf8'))?.[becenev];
    return typeof az === 'string' ? az : null;
  } catch { return null; }
}

/** ⭐ D118/2: a készülék koinojának mappája — a koino neve (a lenyomat); ha nincs jegyezve, maga a becenév (a régi alak). */
async function koinoMappa(hely, becenev = 'sajat') {
  return join(hely, (await koinoNeve(hely, becenev)) ?? becenev);
}

/**
 * ⭐ D119 (⑤c): a készülék KÖTÉS-JEGYZÉKE a lemezen — a családok jegyzékei (`kotesek/<család>.json`) együtt; ha még egy sincs,
 * a régi, készülék-szintű `kotesek.json` (a kézi út és a régi program). Egy családos próbának ez a családé.
 */
async function kotesekLemezen(hely) {
  const lista = [];
  let volt = false;
  for (const f of await readdir(join(hely, 'kotesek')).catch(() => [])) {
    if (!f.endsWith('.json')) continue;
    volt = true;
    try { lista.push(...(JSON.parse(await readFile(join(hely, 'kotesek', f), 'utf8')).kotesek ?? [])); } catch { /* olvashatatlan */ }
  }
  if (volt) return lista;
  try { return JSON.parse(await readFile(join(hely, 'kotesek.json'), 'utf8')).kotesek ?? []; } catch { return []; }
}

/**
 * ⭐ D93/1: a vendég készüléket TAGGÁ teszi a parancssorból — belép, a belépése (az azonosság-szelete) a gazdához jut,
 * a gazda meghívja, és a meghívással együtt az azonosság-szelet visszamegy. Csak azt a szeletet viszi (a próbák
 * szándéka, hogy ki mit tart, így nem sérül). ⚠️ A vendégnek már ismernie kell a koinot, ha a gazda nem alapító.
 * @returns {Promise<string>} a vendég horgonya
 */
async function taggaTesziKeszulek(gazda, vendeg, nev = 'tag') {
  // ⭐ D118/2: a belépés a koino NEVÉRE szól — ha a vendég még nem tudja, melyik koinoról van szó, előbb csatlakozik.
  const k = await koinoNeve(gazda);
  if (k && !(await koinoNeve(vendeg))) await fut(vendeg, 'csatlakoz', k);
  const horgony = teljesAzonosito(await fut(vendeg, 'belep'));
  const be = join(vendeg, nev + '-belepes.jsonl');
  const vissza = join(gazda, nev + '-meghivas.jsonl');
  await fut(vendeg, 'kivisz', be, horgony);
  await fut(gazda, 'behoz', be);
  await fut(gazda, 'meghiv', horgony);
  await fut(gazda, 'kivisz', vissza, horgony);
  await fut(vendeg, 'behoz', vissza);
  return horgony;
}

/**
 * ⭐ A bejáró-próbák beállító lépése: a vendég EGY SZINTEN elkéri a gazda gyökerét (a két ág össz-pontját). ⚠️ A teljes sor
 * terhelése alatt egyszer előfordult (2026-10-13), hogy a frissen indított `figyel` még nem felelt, és a lépés csendben
 * üres maradt — a próba aztán a MÉRT viselkedésen bukott, a valódi ok kimondása nélkül. Ezért: ha a válasz nem jött meg
 * („FEJLÉCEK: a gyökér”), legfeljebb kétszer újra, és a kimenet visszajön (a bukás üzenetébe).
 * @returns {Promise<{rendben: boolean, kimenet: string}>}
 */
async function gyokerFejlecek(vendeg, port, kornyezet) {
  let kimenet = '';
  for (let i = 0; i < 3; i++) {
    kimenet = await fut(vendeg, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(port), kornyezet).catch((h) => String(h?.message ?? h));
    if (/FEJLÉCEK: a gyökér/.test(kimenet)) return { rendben: true, kimenet };
    await varj(2000);
  }
  return { rendben: false, kimenet };
}

/** A kiírt TELJES (43 karakteres) azonosító — a horgonyokhoz. */
function teljesAzonosito(kimenet) {
  const talalat = kimenet.match(/[A-Za-z0-9_-]{43}/g);
  return talalat ? talalat[talalat.length - 1] : null;
}

/**
 * EGY CSERE-KÖR két készülék között: `figyel` az egyik oldalon, `csere` a másikon.
 *
 * ⚠️ A figyelőt a kör végén LEÁLLÍTJUK, és várunk is utána — mérve derült ki, hogy amíg a
 * figyelő fut, ugyanarra az adat-mappára indított másik parancs nem feltétlenül látja a
 * frissen érkezett eseményeket. *(Ugyanaz a fajta ütközés, mint két párhuzamos `mind.js`.)*
 */
async function csereKor(gazda, vendeg, port, kornyezet = {}) {
  // ⭐ D118/2: a vendég előbb csatlakozik a gazda koinojához, ha még nem tudja, melyikről van szó (a valódi menet is ez).
  // (Mindkét irányban: amelyik fél nem tudja, a másikéhoz csatlakozik.)
  const becenev = kornyezet.KOINO_AZONOSITO ?? 'sajat';
  const kg = await koinoNeve(gazda, becenev);
  const kv = await koinoNeve(vendeg, becenev);
  if (kg && !kv) await fut(vendeg, 'csatlakoz', kg, kornyezet);
  if (kv && !kg) await fut(gazda, 'csatlakoz', kv, kornyezet);
  await tagositas(gazda, vendeg, port, kornyezet);
  await nyersCsereKor(gazda, vendeg, port, kornyezet);
}

/**
 * ⛔ D131: a csere két fele közül aki egy TAGOSÍTÓ gazda koinojában még nem tag, a valódi úton tag lesz (egyszer, koinonként): belép (a
 * horgonyát a `belep` akkor is kiírja, ha már van), a belépése fájlon át a koino gazdájához jut, a gazda meghívja, és a meghívás vissza
 * (mint a `taggaTesziKeszulek` — csak az azonosság-szelet: a próba szándéka, hogy ki mit tart, nem sérül, és nincs plusz hálózati kör).
 * A gazdát a koino NEVE szerint keresi — két vendég egymás közti cseréjénél is (a gazda nem fél a cserében). A zárt kapu ettől adja ki a
 * tartalmat (D93/3).
 */
async function tagositas(gazda, vendeg, port, kornyezet = {}) {
  const becenev = kornyezet.KOINO_AZONOSITO ?? 'sajat';
  for (const masik of [gazda, vendeg]) {
    const K = await koinoNeve(masik, becenev);
    if (K) await tagTesz(masik, K, kornyezet);
  }
}

/**
 * ⛔ D131: a `masik` készülék a K koinoban TAG lesz, ha K egy tagosító gazdáé (és ő maga nem az) — egyszer, a valódi úton. A `masik`
 * környezete a hívóé (a becenevével), a gazdáé a gazda saját beceneve ehhez a koinohoz.
 */
async function tagTesz(masik, K, kornyezet = {}) {
  const tulaj = await tagositoGazdaja(K);
  if (!tulaj || tulaj.hely === masik) return;
  const kulcs = tulaj.hely + '|' + masik + '|' + K;
  if (tagositottak.has(kulcs)) return;
  tagositottak.add(kulcs);
  if (/✔ tag\b/.test(await futNyers(masik, ['tagsag'], kornyezet))) return;
  const horgony = teljesAzonosito(await futNyers(masik, ['belep'], kornyezet));
  if (!horgony) return;
  const tkorny = { ...kornyezet, KOINO_AZONOSITO: tulaj.becenev };
  const jel = K.slice(0, 8) + '-' + horgony.slice(0, 8);
  const be = join(masik, 'tagositas-' + jel + '-belepes.jsonl');
  const szuletes = join(tulaj.hely, 'tagositas-' + jel + '-szuletes.jsonl');
  const vissza = join(tulaj.hely, 'tagositas-' + jel + '-meghivas.jsonl');
  await futNyers(masik, ['kivisz', be, horgony], kornyezet);
  await futNyers(tulaj.hely, ['behoz', be], tkorny);
  await futNyers(tulaj.hely, ['meghiv', horgony], tkorny);
  // ⚠️ Mérve: a vendég a meghívást csak a koino SZÜLETÉSÉVEL fogadja el — a gazda készülékének tanúsítványát a lánca első eseménye (a
  // születés) hozza; aki csak a nevét ismeri (a csatlakozásból), a meghívást elveti, és egy harmadik félnek nem tudja igazolni magát.
  await futNyers(tulaj.hely, ['kivisz', szuletes, K], tkorny);
  await futNyers(masik, ['behoz', szuletes], kornyezet);
  await futNyers(tulaj.hely, ['kivisz', vissza, horgony], tkorny);
  await futNyers(masik, ['behoz', vissza], kornyezet);
}

/** A próba tagosító gazdája egy koinohoz (a neve szerint) — `{ hely, becenev }`, vagy null. */
async function tagositoGazdaja(K) {
  for (const x of tagositoGazdak) {
    const i = x.lastIndexOf('|');
    const hely = x.slice(0, i), becenev = x.slice(i + 1);
    if ((await koinoNeve(hely, becenev)) === K) return { hely, becenev };
  }
  return null;
}

/** Egy nyers csere-kör (a csatlakozás és a tagosítás nélkül). */
async function nyersCsereKor(gazda, vendeg, port, kornyezet = {}) {
  const figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
    env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '', ...kornyezet },
    stdio: 'ignore'
  });
  try {
    await varj(2000);
    await fut(vendeg, 'csere', '127.0.0.1', String(port), kornyezet);
    await varj(1000);
  } finally {
    figyelo.kill();
    await varj(1000);
  }
}

/**
 * ⭐⭐ D130 (④d1): ÁLTALÁNOS EGYEZMÉNYEK a `gazda`-nál, amíg egy a kért koinon-kosárba nem esik (a kosarat az egyezmény azonosítója
 * dönti el — előre nem tudható): egy gondolaton négyesével (a döntési idő 2 mp), legfeljebb `korok`-szor. A pótlás csak nem üres kosárra
 * indul (`koinon_atvizsgalas.md` 13., 3. pont), és a kettéválás csak ott örököl, ahol van esemény — a próbák így tesznek eseményt oda.
 * @returns {Promise<boolean>} esett-e egy a kosárba
 */
async function egyezmenyKosarba(gazda, kosar, melyseg, kornyezet = {}, korok = 4) {
  const { egyezmenyKoinonDarabKulcsa } = await import('../js/csere/cimjegyzek.js');
  const { esemenyTarNyitasa } = await import('../js/tar/fajlTar.js');
  const { szelet: szeleteOf, KOINON_KULCS: KK } = await import('../js/esemeny/esemeny.js');
  const K = await koinoNeve(gazda);
  const gondolat = azonosito(await fut(gazda, 'gondolat', 'A KOINON HELYE', kornyezet), 'Létrejött:');
  if (!gondolat) return false;
  await fut(gazda, 'ertek', gondolat, '51', '0', '2', '2', kornyezet);
  for (let kor = 0; kor < korok; kor++) {
    const jav = [];
    for (let i = 0; i < 4; i++) {
      const j = azonosito(await fut(gazda, 'altalanos', 'ÁLLÁSPONT ' + kor + '-' + i, gondolat, kornyezet), 'Általános javaslat beadva:');
      if (j) jav.push(j);
    }
    for (const j of jav) await fut(gazda, 'szavaz', j, 'tamogat', kornyezet);
    await varj(3000);                                    // (⭐⭐ D134: a kör egyetlen tagja szavazott — a lezárás azonnali)
    await fut(gazda, 'koinon', kornyezet);
    const tar = await esemenyTarNyitasa(K, gazda);
    if ((await tar.bejelentesek(KK)).some((e) => egyezmenyKoinonDarabKulcsa(szeleteOf(e), melyseg) === kosar)) return true;
  }
  return false;
}

// ===================================
// ⭐⭐⭐ AZ ÁLTALÁNOS KÖR: javaslat → egyezmény → élő állás (⭐⭐ D134 — az állásfoglalás megszűnt: a csatlakozás szavazat)
// ===================================

// Rontás: (a) az élő állás nem íródik ki → bukik; (b) a lezárás utáni szavazat nem számít az élő állásba → a „👎 1” hiányzik →
// bukik; (c) a korai zárás elmarad (7 napos határidő) → nincs egyezmény → bukik; (d) az ertek az általános számait nem veszi fel →
// a küszöbök sora nem mutatja → bukik.
proba('⭐⭐⭐ AZ ÁLTALÁNOS JAVASLAT KÉZI ÚTJA (D134): ertek az általános küszöbökkel → altalanos → szavaz (az egyedüli tulajdonos: azonnal zárul) → szavaz újra (az élő állás); a régi allast megmondja, mi lett belőle',
  async () => {
    const hely = await ujKeszulek();
    try {
      await fut(hely, 'koino', 'Próba koino');

      const g = await fut(hely, 'gondolat', 'A TÉMA');
      const gondolat = azonosito(g, 'Létrejött:');
      if (!gondolat) return false;

      // ⭐ a szerkesztési négy száma, és az általános három: 60% elfogadás, 10% részvétel, 3 mp szavazási idő
      const e = await fut(hely, 'ertek', gondolat, '51', '0', '3', '3', '60', '10', '3');

      const a = await fut(hely, 'altalanos', 'FOGADJUK EL EZT AZ ELVET', gondolat, 'mert így jó');
      const javaslat = azonosito(a, 'Általános javaslat beadva:');
      if (!javaslat) return false;

      // ⭐ a gazda a kör egyetlen tagja: a szavazatával mindenki szavazott → a javaslat azonnal zárul (D134 9.)
      await fut(hely, 'szavaz', javaslat, 'tamogat');
      await varj(300);
      // a lezárás UTÁN meggondolja magát — az élő állásba számít, a tény (a születéskori szám) nem változik
      await fut(hely, 'szavaz', javaslat, 'ellenez');
      const kep = await fut(hely, 'allapot');
      const regi = await fut(hely, 'allast', javaslat, 'csatlakozik');

      const r = {
        ertek: /Érték javaslat beadva/.test(e),
        egyezmeny: kep.includes('ÁLTALÁNOS EGYEZMÉNYEK') && kep.includes('FOGADJUK EL EZT AZ ELVET') && /1\/1 támogató/.test(kep),
        elo: /most: .*👍 0.* támogat · .*👎 1/.test(kep),
        regiParancs: /állásfoglalás megszűnt/.test(regi) && /szavaz/.test(regi)
      };
      if (!Object.values(r).every(Boolean)) console.log('    (' + JSON.stringify(r) + ')\n' + kep.split('\n').filter((s) => /most:|támogató|EGYEZMÉNY/.test(s)).join('\n'));
      return Object.values(r).every(Boolean);
    } finally {
      await rm(hely, { recursive: true, force: true });
    }
  });

proba('⛔ Az ÁLTALÁNOS javaslat nem kerül a SZERKESZTÉSI fejléc alá (D27 névszabály)', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Próba koino');
    const gondolat = azonosito(await fut(hely, 'gondolat', 'A TÉMA'), 'Létrejött:');
    await fut(hely, 'altalanos', 'AZ ÁLLÁSPONT', gondolat);
    const kep = await fut(hely, 'allapot');

    // ⚠️ AZ ÁLLÁSPONT CÍME HÁROMSZOR IS ELŐFORDUL a képen: a GONDOLATOK szakaszban is
    // (a javaslat entitás, D27/5), és a saját fejléce alatt. Ezért nem az ELSŐ
    // előfordulást nézzük, hanem azt, hogy a **két fejléc közé** ne essen egy sem.
    const sorok = kep.split('\n');
    const szerkesztesi = sorok.findIndex((s) => s.includes('SZERKESZTÉSI JAVASLATOK'));
    const altalanos = sorok.findIndex((s) => s.includes('ÁLTALÁNOS JAVASLATOK'));
    if (szerkesztesi < 0 || altalanos <= szerkesztesi) return false;

    const szerkesztesiSzakasz = sorok.slice(szerkesztesi, altalanos);
    const altalanosSzakasz = sorok.slice(altalanos);
    return !szerkesztesiSzakasz.some((s) => s.includes('AZ ÁLLÁSPONT'))
      && altalanosSzakasz.some((s) => s.includes('AZ ÁLLÁSPONT'));
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⛔ A hely KÖTELEZŐ — nélküle nincs kör, aki dönt róla (D27/4)', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Próba koino');
    const kimenet = await fut(hely, 'altalanos', 'AZ ÁLLÁSPONT');
    return /Hol álljon/.test(kimenet);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (③b, KO8 (A)): az elfogadott általános egyezmény tömör alakját (KoinonOsszegzes) az adja ki, aki a döntés teljes
// bemenetét tartja (itt a javaslattevő) — egyszer: a második körben a tárban már ott az érvényes, nem ad újat.
// Rontás: se a saját kiadását, se a tárban lévő érvényeset nem nézi → a második kör is kiad → bukik. ⚠️ Próba nélkül: a „teljes
// bemenet” feltétele (egy csak részben tartó készülék nem ad ki) — ahhoz két készülék kell, egy részleges tartással.
proba('⭐⭐ D130 ③b: az elfogadott általános egyezmény tömör alakját a teljes tartó kiadja (`koinon` — az őrjárat is), és csak egyszer: a második körben a tárban már ott az érvényes (KO8 (A))', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Koinon-próba');
    const gondolat = azonosito(await fut(hely, 'gondolat', 'A HELY'), 'Létrejött:');
    if (!gondolat) return false;
    await fut(hely, 'ertek', gondolat, '51', '0', '2', '2');
    const javaslat = azonosito(await fut(hely, 'altalanos', 'A KÖZÖS ÁLLÁSPONT', gondolat), 'Általános javaslat beadva:');
    if (!javaslat) return false;
    await fut(hely, 'szavaz', javaslat, 'tamogat');
    await varj(3000);                                    // a lezárás (a döntési idő 2 mp)
    // ⭐⭐ D134 (K5–K6): a létszám NÉLKÜL (élesben ma így) egy egyezmény sem kerül a koinonra — a parancs kimondja, miért
    const letszamNelkul = await fut(hely, 'koinon', { KOINO_PROBA_LETSZAM: '' });
    const elso = await fut(hely, 'koinon');
    const masodik = await fut(hely, 'koinon');
    const r = {
      letszamNelkul: /0 új tömör alak kiadva/.test(letszamNelkul) && /ebből a koinonon 0/.test(letszamNelkul)
        && /ma egy sem/.test(letszamNelkul),
      elso: /1 új tömör alak kiadva/.test(elso) && /1 elfogadott általános egyezmény, ebből a koinonon 1/.test(elso)
        && /tömör alak: 1 érvényes/.test(elso),
      masodik: /0 új tömör alak kiadva/.test(masodik) && /tömör alak: 1 érvényes/.test(masodik)
    };
    if (!Object.values(r).every(Boolean)) process.stdout.write('  koinon — ami bukott: ' + JSON.stringify({ r, elso, masodik }).slice(0, 900) + '\n');
    return Object.values(r).every(Boolean);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (③b), D118/2: ha a döntési időt a koino SZÜLETÉSE adja (nem egy érték javaslat a gondolaton), a lezárás a születés
// alap-küszöbeivel számol — a tömör alak ellenőrzésének is azokkal kell. ⛔ A lelet (2026-11-28, a ⑤b próba-futása: a menüből
// született terep-gyermek, 60 mp-es döntési idővel): a kiadó a program alapértékével ellenőrizte a saját csomagját („egy rész: üres
// naplóhoz nem alapérték”), és soha nem adott ki tömör alakot. Rontás: (a) a kiadó nem adja át a küszöböket → 0 kiadva → bukik;
// (b) a `koinon` számlálása nem adja át → a kiadott is „még nincs tömör alak” → bukik.
proba('⭐⭐ D130 ③b: a születés döntési idejével (érték javaslat nélkül) is kiadja a tömör alakot, és a `koinon` érvényesnek számolja (D118/2 — a koino alap-küszöbei)', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Koinon-születés', 'minimumDontesiIdo=2', 'maximumDontesiIdo=2');
    const gondolat = azonosito(await fut(hely, 'gondolat', 'A HELY'), 'Létrejött:');
    if (!gondolat) return false;
    const javaslat = azonosito(await fut(hely, 'altalanos', 'A KÖZÖS ÁLLÁSPONT', gondolat), 'Általános javaslat beadva:');
    if (!javaslat) return false;
    await fut(hely, 'szavaz', javaslat, 'tamogat');
    await varj(3000);                                    // a lezárás (a születés döntési ideje 2 mp)
    const kimenet = await fut(hely, 'koinon');
    const r = {
      kiadva: /1 új tömör alak kiadva/.test(kimenet) && /1 elfogadott általános egyezmény/.test(kimenet),
      ervenyes: /tömör alak: 1 érvényes/.test(kimenet)
    };
    if (!Object.values(r).every(Boolean)) process.stdout.write('  koinon (születés) — ami bukott: ' + JSON.stringify({ r, kimenet }).slice(0, 900) + '\n');
    return Object.values(r).every(Boolean);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (③c — KO2 (A), KO6 (A)): a koinon DARABJA a valódi programban — egy SZIGORÚ (b) vendég, akinek az egyezmény szeletében
// nincs pontja (a szeletet nem is tartja), a cserében a koinon-darabján át megkapja a döntés tömör alakját (⭐⭐ D134: az
// állásfoglalás megszűnt);
// a `vallalas` kimondja (a mélység az ismert tagokból — kis koinoban 0: egy darab), és a tömörítés után is megvan (a darabom
// eseményei maradnak). Rontás: (a) a csere nem kapja meg a koinon mélységét → nem jön át → bukik; (b) a tömörítés nem tartja
// meg a darabom eseményeit → a `tomorit` után eltűnnek → bukik.
proba('⭐⭐ D130 ③c: a koinon DARABJA a cserében — a szigorú vendég az egyezmény szelete nélkül is megkapja a tömör alakot, a `vallalas` kimondja, és a tömörítés után is megvan', async() => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
  try {
    // ⚠️ nyílt koino: a zártban a csatlakozott, de be nem lépett vendég nem tag — annak a koinon nem jár (a vonal kihagyja;
    // a `koinonDarabProba.js` méri).
    await fut(a, 'koino', 'Koinon-darab', TAGOSITO, alap);
    const gondolat = azonosito(await fut(a, 'gondolat', 'A HELY', alap), 'Létrejött:');
    if (!gondolat) return false;
    await fut(a, 'ertek', gondolat, '51', '0', '2', '2', alap);
    const javaslat = azonosito(await fut(a, 'altalanos', 'A KÖZÖS ÁLLÁSPONT', gondolat, alap), 'Általános javaslat beadva:');
    if (!javaslat) return false;
    await fut(a, 'szavaz', javaslat, 'tamogat', alap);
    await varj(3000);                                    // (⭐⭐ D134: a kör egyetlen tagja szavazott — a lezárás azonnali)
    const kiadas = await fut(a, 'koinon', alap);
    const aV = await fut(a, 'vallalas', alap);
    await csereKor(a, b, 7499, alap);
    const bV = await fut(b, 'vallalas', alap);
    const bKep = await fut(b, 'allapot', alap);
    await fut(b, 'tomorit', alap);
    const bV2 = await fut(b, 'vallalas', alap);
    // ⭐⭐ D134: egy esemény — a tömör alak (az állásfoglalás megszűnt)
    const darabSor = /a koinon darabja: 0\. mélység \(\d+ ismert tag, r = 20 — egy darab: az egész koinon\) · 1 általános egyezmény, 1 esemény/;
    const r = {
      kiadva: /1 új tömör alak kiadva/.test(kiadas),
      gazda: darabSor.test(aV),
      vendeg: darabSor.test(bV),
      // a vendég a szeletet nem tartja: a javaslatot (és a gondolatot) a képe nem ismeri — csak a koinon-darab hozta át
      szeletNelkul: !bKep.includes('A KÖZÖS ÁLLÁSPONT'),
      tomorites: darabSor.test(bV2)
    };
    if (!Object.values(r).every(Boolean)) {
      const sor = (x) => (x.split('\n').find((s) => s.includes('a koinon darabja')) ?? '(nincs sor)');
      process.stdout.write('  koinon-darab — ami bukott: ' + JSON.stringify({ r, aV: sor(aV), bV: sor(bV), bV2: sor(bV2) }).slice(0, 900) + '\n');
    }
    return Object.values(r).every(Boolean);
  } finally {
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (③d — KO10 (A)): A TARTÓ DÖNTÉSE — a ③c folytatása: a szigorú vendég a `koinon` paranccsal (az őrjárat is) ellenőrzi a
// kapott tömör alakot, a javaslatot a tárába menti, és a döntés az ellenőrzött összegzésből jön — így a képében az általános egyezmény
// ott áll (a koinon pontjával, a helye nélkül). ⭐⭐ D134: az élő állását NEM ismeri (a mostani szavazatokat nem látja) — kimondja,
// nem nullát mutat. Rontás (D134): az élő állás az összegzésből jövő döntésnél is számolódik → „0 támogat” → bukik.
// Rontás: (a) a döntés nem kapja meg (az `ellenorzottOsszegzesek` a koinont kihagyja) → az egyezmény nem áll ott → bukik; (b) a
// javaslat nem kerül a tárba → bukik.
proba('⭐⭐ D130 ③d: a TARTÓ DÖNTÉSE — a szigorú vendég a kapott tömör alakot ellenőrzi, és a képében az általános egyezmény ott áll (a helye nélkül), és kimondja, hogy az élő állását nem ismeri (⭐⭐ D134)', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
  try {
    await fut(a, 'koino', 'Koinon-döntés', TAGOSITO, alap);
    const gondolat = azonosito(await fut(a, 'gondolat', 'A HELY', alap), 'Létrejött:');
    if (!gondolat) return false;
    await fut(a, 'ertek', gondolat, '51', '0', '2', '2', alap);
    const javaslat = azonosito(await fut(a, 'altalanos', 'A KÖZÖS ÁLLÁSPONT', gondolat, alap), 'Általános javaslat beadva:');
    if (!javaslat) return false;
    await fut(a, 'szavaz', javaslat, 'tamogat', alap);
    await varj(3000);                                    // (⭐⭐ D134: a kör egyetlen tagja szavazott — a lezárás azonnali)
    await fut(a, 'koinon', alap);
    await csereKor(a, b, 7447, alap);
    const elotte = await fut(b, 'allapot', alap);
    const koinon = await fut(b, 'koinon', alap);
    const utana = await fut(b, 'allapot', alap);
    const egyezmenyek = (k) => k.split('ÁLTALÁNOS EGYEZMÉNYEK')[1] ?? '';
    const r = {
      elotte: !egyezmenyek(elotte).includes('A KÖZÖS ÁLLÁSPONT'),
      ellenorizve: /1 kapott tömör alak ellenőrizve/.test(koinon) && /1 elfogadott általános egyezmény/.test(koinon),
      egyezmeny: egyezmenyek(utana).includes('A KÖZÖS ÁLLÁSPONT'),
      eloIsmeretlen: /a mostani állást nem ismeri/.test(egyezmenyek(utana)) && !/most: .*👍/.test(egyezmenyek(utana))
    };
    if (!Object.values(r).every(Boolean)) {
      process.stdout.write('  koinon-döntés — ami bukott: ' + JSON.stringify({ r, koinon: koinon.slice(0, 300),
        utana: egyezmenyek(utana).slice(0, 400) }) + '\n');
    }
    return Object.values(r).every(Boolean);
  } finally {
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐ ÉS A SZERKESZTÉSI KÖR IS — hogy a fenti ne legyen egyedi
// ===================================

proba('⭐ A SZERKESZTÉSI kör kézi útja: javaslat → szavaz → az új cím látszik', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Próba koino');
    const gondolat = azonosito(await fut(hely, 'gondolat', 'EREDETI CÍM'), 'Létrejött:');
    await fut(hely, 'ertek', gondolat, '51', '0', '3', '3');

    const javaslat = azonosito(
      await fut(hely, 'javaslat', gondolat, 'ÚJ CÍM'),
      'Szerkesztési javaslat beadva'
    );
    if (!javaslat) return false;

    await fut(hely, 'szavaz', javaslat, 'tamogat');
    await varj(3500);

    const kep = await fut(hely, 'allapot');
    // ⭐ A HARMADIK FÁZIS bizonyítéka a parancssorból: az entitás címe tényleg átíródott.
    return kep.includes('ÚJ CÍM') && kep.includes('SZERKESZTÉSI EGYEZMÉNYEK');
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

// ⭐⭐ D85/2 (Csaba, 2026-10-02): a szavazati jog a javaslaton is pontot kíván — és a `szavaz`
// parancs ezt MAGÁTÓL teljesíti (1 pont a javaslatra, a szavazat előtt). ⚠️ Ez a próba a MÁSIK
// készülék szavazatát méri: a javaslattevőét a javaslat-művelet pontozza, tehát az nem mondana
// semmit. Hálózat nincs, a kézi úton (kivisz → behoz) mennek az események; a döntést a jövőből
// kérdezzük (`allapot 1`), hogy ne az óra ütemén múljon.
proba('⭐⭐ D85/2: a MÁSIK készülék parancssori szavazata SZÁMÍT — a `szavaz` a javaslatra is pontot tesz',
  async () => {
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const oda = join(egyik, 'oda.jsonl');
    const vissza = join(masik, 'vissza.jsonl');
    try {
      await fut(egyik, 'koino', 'Próba koino');
      const gondolat = azonosito(await fut(egyik, 'gondolat', 'EREDETI CÍM'), 'Létrejött:');
      await fut(egyik, 'ertek', gondolat, '51', '0', '3600', '3600');
      const javaslat = azonosito(await fut(egyik, 'javaslat', gondolat, 'ÚJ CÍM'), 'Szerkesztési javaslat beadva');
      if (!javaslat) return false;

      await fut(egyik, 'kivisz', oda);
      await fut(masik, 'behoz', oda);
      await taggaTesziKeszulek(egyik, masik);               // D93/1: a másik TAG (különben a szavazata nem számít)
      await fut(masik, 'pont', gondolat, '10');            // a másik is tulajdonos lesz
      await fut(masik, 'szavaz', javaslat, 'ellenez');
      await fut(masik, 'kivisz', vissza);
      await fut(egyik, 'behoz', vissza);

      // 1 támogató (a javaslattevő) és 1 ellenző: 50% < 51% → ELVETVE. Ha a másik szavazata nem
      // számítana (nincs pontja a javaslaton), 1/1 támogatással ELFOGADVA lenne.
      const kep = await fut(egyik, 'allapot', '1');
      return kep.includes('ELVETVE') && /👍 1 👎 1/.test(kep);
    } finally {
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ⭐ D89/2, ⛔ D131 (Csaba, 2026-11-28: „hadjuk el a nyitottat”): a `koino` parancs ZÁRT koinot hoz létre, és az állapot fejléce
// kimondja; a `nyilt` szó (a `koino` és a `koinoverzio` parancsban) kimondott hibát ad, és koino nem születik. Rontás: (a) a `nyilt`
// szó csendben elfogadva → születik koino, nincs hiba → bukik; (b) a születés a régi `zart: !nyilt` → a fejléc más → bukik.
proba('⭐ D131: a `koino` parancs mindig ZÁRT koinot hoz létre — a `nyilt` szó kimondott hibát ad (a `koinoverzio`-ban is), és a fejléc „zárt”',
  async () => {
    const zart = await ujKeszulek();
    const nyilt = await ujKeszulek();
    try {
      await fut(zart, 'koino', 'Zárt koino', 'a leírása');
      const kepZart = await fut(zart, 'allapot');
      const hiba = await fut(nyilt, 'koino', 'Nyílt koino', 'nyilt').catch((h) => String(h?.message ?? h));
      const nincsKoino = !(await koinoNeve(nyilt));
      const verzioHiba = await fut(zart, 'koinoverzio', 'Nyílt gyermek', 'nyilt').catch((h) => String(h?.message ?? h));
      const r = {
        zart: /\(zárt ·/.test(kepZart),
        hiba: /D131: minden koino zárt/.test(hiba),
        nincsKoino,
        verzioHiba: /D131: minden koino zárt/.test(verzioHiba)
      };
      if (!Object.values(r).every(Boolean)) process.stdout.write('    (D131: ' + JSON.stringify({ r, hiba: hiba.slice(0, 200) }) + ')\n');
      return Object.values(r).every(Boolean);
    } finally {
      await rm(zart, { recursive: true, force: true });
      await rm(nyilt, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔⛔ D118/2 — A LELET A PARANCSSORON: a második születés nem veszi át a koinot (2026-10-24)
// ===================================
//
// A lelet (`docs/koltozes_atvizsgalas.md` 3.): a szabad koino-név mellett egy kívülálló egyetlen, azonos nevű
// `KoinoLetrehozas`-szal — kézi úton és a cserén is — az alapító (és így minden tag) döntéseit „nem ellenőrizhetővé” tette.
// Az új alakban a koino neve a születés lenyomata. Itt hat támadó kulccsal (hogy valamelyik a valódi alapító elé
// rendeződjön) két fajta hamis születés jön a kézi úton: a K nevet mondó régi alakú (a kapu elveti) és egy új alakú (az
// MÁSIK koino — kimarad). VISELKEDÉST mérünk: a lemezen egyetlen születés marad, a gondolat pontja számít, a név a valódi.
proba('⛔⛔ D118/2 (a lelet): a második születés a kézi úton sem veszi át a koinot — a lemezen egy születés, a pont számít',
  async () => {
    const a = await ujKeszulek();
    try {
      await fut(a, 'koino', 'Valódi koino', TAGOSITO);
      const K = await koinoNeve(a);
      if (!K) return false;
      const g = azonosito(await fut(a, 'gondolat', 'VALÓDI GONDOLAT'), 'Létrejött:');
      if (!g) return false;
      const sorok = [];
      for (let i = 0; i < 6; i++) {
        const kp = await tesztKeszulek();
        const adat = { nev: 'Hamis koino', leiras: null, alapitok: [], zart: false };
        sorok.push(JSON.stringify(await esemenyLetrehozasa({ koino: K, tipus: 'KoinoLetrehozas', adat, elozo: null, sorszam: 1 }, kp)));
        sorok.push(JSON.stringify(await esemenyLetrehozasa({ koino: '', tipus: 'KoinoLetrehozas', adat, elozo: null, sorszam: 1 }, kp)));
      }
      const f = join(a, 'hamis.jsonl');
      await writeFile(f, sorok.join('\n') + '\n', 'utf8');
      const be = await fut(a, 'behoz', f);
      const lemez = (await readFile(join(await koinoMappa(a), 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x));
      const kep = await fut(a, 'allapot');
      return lemez.filter((e) => e.tipus === 'KoinoLetrehozas').length === 1
        && /ELUTASÍTVA/.test(be) && /MÁSIK koinoé/.test(be)
        && /^Valódi koino/m.test(kep) && /VALÓDI GONDOLAT/.test(kep) && /összes pont: 100/.test(kep);
    } finally {
      await rm(a, { recursive: true, force: true });
    }
  });

// ⭐ D118/2: a CSATLAKOZÁS a koino nevével — a becenév jegyzett lesz, a csere hozza a születést és a többit (nyílt
// koinoban), és a `koino` parancs egy jegyzett becenév alá nem hoz létre második koinot.
proba('⭐ D118/2: a `csatlakoz <név>` után a csere hozza a koinot — és egy jegyzett becenév alá nem születik második koino',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    try {
      await fut(a, 'koino', 'Csatlakozás-próba', TAGOSITO);
      const K = await koinoNeve(a);
      if (!K) return false;
      const g = azonosito(await fut(a, 'gondolat', 'A KÖZÖS GONDOLAT'), 'Létrejött:');
      const masodik = await fut(a, 'koino', 'Második').catch((h) => String(h?.message ?? h));
      const nevKiiras = await fut(a, 'koino');
      await fut(b, 'csatlakoz', K);
      await csereKor(a, b, 7795);
      const bLemez = (await readFile(join(b, K, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x));
      return !!g && (await koinoNeve(b)) === K && (await koinoNeve(a)) === K
        && bLemez.some((e) => e.tipus === 'KoinoLetrehozas' && e.azonosito === K)
        && bLemez.some((e) => e.tipus === 'GondolatLetrehozas' && e.adat?.cim === 'A KÖZÖS GONDOLAT')
        && /már egy koinoé/.test(masodik) && nevKiiras.includes(K);
    } finally {
      await rm(a, { recursive: true, force: true });
      await rm(b, { recursive: true, force: true });
    }
  });

// ⭐⭐ D118/2 (①b): A KOINO SZABÁLYAI A SZÜLETÉSBEN — a parancssoron és a MÁSIK készüléken. Az alapító 500-as kerettel
// hozza létre a koinot; a csere a születéssel a szabályt is átviszi, és a másik készülék (aki semmit nem állított be) a
// saját programjával tartja be: a 600 pontot nem írja a lemezére, a 450-et igen. A határon kívüli szabállyal koino nem
// születik. Viselkedést mérünk (a két lemezt), nem feliratot. ⚠️ Rontás: ha a művelet a mai keretet nézi
// (`koinomSzabalyai` nélkül), a 600 a lemezre kerül.
proba('⭐⭐ D118/2 (①b): a születés szabályai a parancssoron — 500-as kerettel a 600 pont nem kerül a lemezre (a csere után a másik készüléken sem), a 450 igen',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const c = await ujKeszulek();
    try {
      const letrejott = await fut(a, 'koino', 'Szabály-próba', TAGOSITO, 'tudatpontKeret=500', 'elfogadasiKuszob=66');
      const K = await koinoNeve(a);
      if (!K) return false;
      const g = azonosito(await fut(a, 'gondolat', 'KERET'), 'Létrejött:');
      const sokA = await fut(a, 'pont', g, '600').catch((h) => String(h?.message ?? h));
      await fut(a, 'pont', g, '450');
      await fut(b, 'csatlakoz', K);
      await csereKor(a, b, 7797);
      const nevKiiras = await fut(b, 'koino');
      const sokB = await fut(b, 'pont', g, '600').catch((h) => String(h?.message ?? h));
      await fut(b, 'pont', g, '450');
      // A határon kívüli szabály: nincs koino, nincs jegyzett becenév.
      const rossz = await fut(c, 'koino', 'Rossz', 'tudatpontKeret=20000').catch((h) => String(h?.message ?? h));
      const lemez = async (hely) => (await readFile(join(hely, K, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
        .split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const pontjai = (esemenyek, ki) => esemenyek.filter((e) => e.tipus === 'TudatpontRendezes' && e.szerzo === ki)
        .map((e) => e.adat.pont);
      const aLemez = await lemez(a);
      const bLemez = await lemez(b);
      const aSzerzo = aLemez.find((e) => e.tipus === 'KoinoLetrehozas')?.szerzo;
      const bSzerzo = bLemez.find((e) => e.tipus === 'Belepes' || (e.tipus === 'TudatpontRendezes' && e.szerzo !== aSzerzo))?.szerzo;
      const szuletesB = bLemez.find((e) => e.tipus === 'KoinoLetrehozas' && e.azonosito === K);
      const ok = /tudatpontKeret=500/.test(letrejott) && /Kereted 500/.test(sokA) && /Kereted 500/.test(sokB)
        && !pontjai(aLemez, aSzerzo).includes(600) && pontjai(aLemez, aSzerzo).includes(450)
        && szuletesB?.adat?.szabalyok?.tudatpontKeret === 500 && szuletesB?.adat?.szabalyok?.alapKuszobok?.elfogadasiKuszob === 66
        // ⭐ A születés MINDEN szabályt hordoz (a megadottakon túl a mai értékeket is) — egy későbbi program alapértéke így
        // nem írhatja át (a 15. mérés megismétlése).
        && szuletesB.adat.szabalyok.kategoriaKorlat === 3 && szuletesB.adat.szabalyok.felhatalmazasKell === 5
        && szuletesB.adat.szabalyok.alapKuszobok.maximumDontesiIdo === 604800
        // ⭐⭐ D130 (③f): a koinon példányszáma is (a meg nem adott a mai értékkel — 20), és a szabályok sora kimondja
        && szuletesB.adat.szabalyok.koinonPeldany === 20 && /koinonPeldany=20/.test(letrejott)
        && !!bSzerzo && !pontjai(bLemez, bSzerzo).includes(600) && pontjai(bLemez, bSzerzo).includes(450)
        && /tudatpontKeret=500/.test(nevKiiras)
        && /határon kívül/.test(rossz) && (await koinoNeve(c)) === null;
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ letrejott: letrejott.slice(-200), sokA, sokB, nevKiiras, rossz,
        aPontok: pontjai(aLemez, aSzerzo), bPontok: bSzerzo ? pontjai(bLemez, bSzerzo) : null }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b, c]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D118 (②a): A GYERMEK SZÜLETÉSE a parancssoron és a MÁSIK készüléken. Az A a szülő alapítója, és létrehozza a
// gyermekét (`szulo=sajat`): a gyermek a szülő szabályait örökli (a 800-as keretet), a megadottat felülírja (66%), a
// zártságát is (a `nyilt` hibát ad). A B csatlakozik a gyermekhez, és a csere a születések láncát a gyökértől hozza (a
// lemezén előbb a szülő, aztán a gyermek); a kézi út (`kivisz` → `behoz`) egy friss készüléken ugyanígy, és a koino a lánc
// legfiatalabbja. A szülő nem tagja (aki a szülő születését egy fájlból ismeri) nem hozhat létre gyermeket (KZ2).
// Viselkedést mérünk (a lemezeket és a beceneveket).
proba('⭐⭐ D118 (②a): a gyermek születése — a szülő szabályaival és zártságával; a csere és a kézi út a láncot a gyökértől viszi; a nem tag nem hozhat létre gyermeket',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const d = await ujKeszulek();
    const n = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    try {
      // ⭐⭐ D130 (③f): a koinon példányszáma is a szülő szabálya — a gyermek örökli (lent)
      await fut(a, 'koino', 'Szülő', 'tudatpontKeret=800', 'koinonPeldany=7');
      const P = await koinoNeve(a);
      // ⭐ A létrehozó lánca a szülőben a születésen túl is tart — a gyermek születése a VÉGÉT folytatja (4.5).
      await fut(a, 'gondolat', 'ELOTTE');
      const nyiltHiba = await fut(a, 'koino', 'Nyílt gyermek', 'szulo=sajat', 'nyilt', G).catch((h) => String(h?.message ?? h));
      const kiiras = await fut(a, 'koino', 'Gyermek', 'szulo=sajat', 'elfogadasiKuszob=66', G);
      const C = await koinoNeve(a, 'gyermek');
      if (!P || !C || C === P) return false;
      const lemez = async (hely) => (await readFile(join(hely, C, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
        .split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const szuletesei = (esemenyek) => esemenyek.filter((e) => e.tipus === 'KoinoLetrehozas').map((e) => e.azonosito).join();
      const cSzul = (await lemez(a)).find((e) => e.azonosito === C);
      const pLanc = (await readFile(join(a, P, 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x))
        .filter((e) => e.szerzo === cSzul?.szerzo).sort((x, y) => x.sorszam - y.sorszam);
      // ⭐ D119 (①a): a szülőben a születés után a koino-verzió kártya következik (a szülőbeli ágon, a születés sorszámán) —
      // a születés és a kártya is a lánc-pontot folytatja (a vágás előtti utolsó szülőbeli eseményt).
      const lancPont = pLanc.find((e) => e.sorszam === cSzul?.sorszam - 1);
      const kartya = pLanc.find((e) => e.adat?.tipus === 'KoinoVerzio' && e.adat?.gyermek === C);
      const folytatja = pLanc.length >= 3 && !!lancPont && cSzul.elozo === lancPont.azonosito
        && kartya?.sorszam === cSzul.sorszam && kartya.elozo === lancPont.azonosito;
      // A B a gyermekhez csatlakozik — a csere hozza a láncot.
      await fut(b, 'csatlakoz', C, G);
      await csereKor(a, b, 7799, G);
      const bSzuletesei = szuletesei(await lemez(b));
      // A kézi út egy friss készüléken (a becenév magától a gyermeké lesz).
      await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
      await fut(d, 'behoz', join(a, 'gyermek.jsonl'));
      const dSzuletesei = szuletesei(await lemez(d));
      // A nem tag: a szülő születését egy fájlból ismeri, de nem hívta meg senki.
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(n, 'behoz', join(a, 'szulo.jsonl'));
      const nemTag = await fut(n, 'koino', 'Nem tag gyermeke', 'szulo=sajat', { KOINO_AZONOSITO: 'gy2' })
        .catch((h) => String(h?.message ?? h));
      const ok = /D131: minden koino zárt/.test(nyiltHiba) && /A szülője: /.test(kiiras) && folytatja
        && cSzul?.adat?.szulo === P && cSzul.adat.zart === true && cSzul.adat.szabalyok?.tudatpontKeret === 800
        && cSzul.adat.szabalyok?.alapKuszobok?.elfogadasiKuszob === 66 && cSzul.adat.szabalyok?.koinonPeldany === 7
        && bSzuletesei === [P, C].join() && (await koinoNeve(d)) === C && dSzuletesei === [P, C].join()
        && (await koinoNeve(n)) === P && /szülő tagja hozhat létre/.test(nemTag) && (await koinoNeve(n, 'gy2')) === null;
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ nyiltHiba, kiiras: kiiras.slice(-300), szulo: cSzul?.adat?.szulo === P,
        szabalyok: cSzul?.adat?.szabalyok, b: bSzuletesei, d: dSzuletesei, dNeve: await koinoNeve(d), nemTag }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b, d, n]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (①a): A KOINO-VERZIÓ a parancssoron és a MÁSIK készüléken. Az A a szülőben (`koinoverzio`) hozza létre a
// gyermeket: a szülő tárában a koino-verzió kártya (a gyermek beágyazott születésével, a kóddal) és a pont rá, a szülő
// fájl-tárában a kód-csomag (a jegyzék és a program minden fájlja — a koino.js a sorvég nélküli tartalmával), a gyermek
// születése a kód nevét mondja, és a `koino` kimondja, hogy a készüléken ez a program fut. A túl nagy pont ELŐRE hibát ad
// (semmi nem születik). A kártya a kézi úton a B-hez ér (a szülő tagja a vágás előtt), és a B a gyermek tára NÉLKÜL —
// csatlakozás és cserék nélkül, a kártyából — bekapcsolódik (a kézi próba 2. lelete). ⭐ Csaba döntése („(A) Nem költözik”): B az
// első kártyára is tesz pontot, A létrehoz egy második gyermeket — a születése magától elhagyja A pontját az első kártyán, B
// bekapcsolódása a B-ét, és a második gyermek képében az első kártya nem él (a B hozott gondolata igen). Viselkedést mérünk (a
// lemezeket).
proba('⭐⭐ D119 (①a): a koino-verzió — a gyermek a szülőben egy kártyával és a kód-csomaggal születik; a túl nagy pont előre hibát ad; a kártya a másik készüléken elég a bekapcsolódáshoz; a kártyára tett pont nem bekapcsolódik',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const lemez = async (hely, koino) => (await readFile(join(hely, koino, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
      .split('\n').filter(Boolean).map((x) => JSON.parse(x));
    const mappak = async (hely) => (await readdir(hely, { withFileTypes: true })).filter((d) => d.isDirectory())
      .map((d) => d.name).sort().join();
    try {
      await fut(a, 'koino', 'Verziók szülője', TAGOSITO);
      const P = await koinoNeve(a);
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo.jsonl'));
      await fut(b, 'gondolat', 'BVITTE');                        // B pontja a vágás előtt — ezt hozza a gyermekbe
      // ⚠️ A-nak is van vállalt gondolata: a gyermekben így él a szigorú (b) „nem tartott” kivétele (a D14 csak a tartottra
      // ítél) — enélkül egy elhagyott kártya szellemként sem maradhatna, és a próba vak volna rá.
      await fut(a, 'gondolat', 'AVITTE');
      // a túl nagy pont előre hibát ad — és semmi nem születik (se a gyermek mappája, se esemény a szülőben)
      const mappakElotte = await mappak(a);
      const aPElotte = (await lemez(a, P)).length;
      const tulNagy = await fut(a, 'koinoverzio', 'Túl nagy', 'pont=20000').catch((h) => String(h?.message ?? h));
      const semmi = (await mappak(a)) === mappakElotte && (await lemez(a, P)).length === aPElotte;
      const kiiras = await fut(a, 'koinoverzio', 'Új verzió', 'Az új szabályok', 'pont=70', 'becenev=uj');
      const C = await koinoNeve(a, 'uj');
      if (!P || !C || C === P) return false;
      const aP = await lemez(a, P);
      const kv = aP.find((e) => e.adat?.tipus === 'KoinoVerzio');
      const kvPont = aP.find((e) => e.tipus === 'TudatpontRendezes' && e.adat?.entitas === kv?.azonosito);
      const cSzul = (await lemez(a, C)).find((e) => e.azonosito === C);
      const kod = cSzul?.adat?.program;
      // a kód-csomag a szülő fájl-tárában: a jegyzék, és minden fájlja (a koino.js a sorvég nélküli méretével)
      const fajlok = join(a, P, 'fajlok');
      const jegyzek = kod ? JSON.parse(await readFile(join(fajlok, kod.lenyomat), 'utf8').catch(() => 'null')) : null;
      const koinoJs = jegyzek?.fajlok?.find((f) => f[0] === 'koino.js');
      const sajatKoinoJs = (await readFile(KOINO_JS, 'latin1')).replace(/\r\n/g, '\n').length;
      const megvannak = jegyzek ? (await Promise.all(jegyzek.fajlok.map((f) => readFile(join(fajlok, f[1]))
        .then((x) => x.length === f[2], () => false)))).every(Boolean) : false;
      const verzio = await fut(a, 'koino', { KOINO_AZONOSITO: 'uj' });
      // B: a kártya a kézi úton (a szülő kivitele) — és a bekapcsolódás a gyermek tára nélkül
      await fut(a, 'kivisz', join(a, 'szulo2.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo2.jsonl'));
      const bTaraElotte = (await lemez(b, C)).length;
      // ⭐ (A): B pontot tesz az első kártyára (a második gyermek vágása előtt) — ez nem bekapcsolódik
      await fut(b, 'pont', kv.azonosito.slice(0, 8), '30');
      const bekapcsolodas = await fut(b, 'bekapcsolodas', C);
      const bC = await lemez(b, C);
      const bSzerzo = bC.find((e) => e.tipus === 'Bekapcsolodas')?.szerzo;
      // a második gyermek (A), és B bekapcsolódása oda is
      await fut(a, 'koinoverzio', 'Második verzió', 'pont=10', 'becenev=uj2');
      const C2 = await koinoNeve(a, 'uj2');
      const c2Szul = (await lemez(a, C2)).find((e) => e.azonosito === C2);
      await fut(a, 'kivisz', join(a, 'szulo3.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo3.jsonl'));
      const koltozes2 = await fut(b, 'bekapcsolodas', C2);
      const bBe2 = (await lemez(b, C2)).find((e) => e.tipus === 'Bekapcsolodas');
      const bKep2 = await fut(b, { KOINO_AZONOSITO: C2 });
      // A gyermekbeli tárában ott az első kártya születése (a lánca). ⚠️ „alap” módban: a „mindent” mindent tart, ott a nem tartott
      // szelet kivétele (a szellem) nem élhetne — a próba vak volna rá.
      const aKep2 = await fut(a, { KOINO_AZONOSITO: 'uj2', KOINO_KISZOLGALAS: 'alap' });
      const ok = /csak \d+ szabad/.test(tulNagy) && semmi && /A gyermek létrejött/.test(kiiras)
        && kv?.adat?.gyermek === C && kv.adat.szuletes?.azonosito === C && kv.adat.cim === 'Új verzió' && kv.szerzo === cSzul?.szerzo
        && kvPont?.adat?.pont === 70 && !!kod && kv.adat.kod.lenyomat === kod.lenyomat && kv.adat.kod.bajt === kod.bajt
        && jegyzek?.fajta === 'koino-kod-1' && koinoJs?.[2] === sajatKoinoJs && megvannak
        && verzio.includes('A programja: ' + kod.lenyomat + ' — ezen a készüléken is ez fut')
        && bTaraElotte === 0 && /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas) && !!bSzerzo
        && bC.some((e) => e.azonosito === P) && bC.some((e) => e.azonosito === C) && bC.some((e) => e.adat?.cim === 'BVITTE')
        // ⭐ (A): a második gyermek születése A pontját, B bekapcsolódása B pontját hagyja el az első kártyán; a képben nem él
        && !!C2 && (c2Szul?.adat?.elhagy ?? []).includes(kv.azonosito) && /Bekapcsolódtál a gyermekébe/.test(koltozes2)
        && (bBe2?.adat?.elhagy ?? []).includes(kv.azonosito) && /BVITTE/.test(bKep2) && !/Új verzió/.test(bKep2)
        && /Második verzió/.test(aKep2) && /AVITTE/.test(aKep2) && !/Új verzió/.test(aKep2);
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ tulNagy, semmi, kiiras: kiiras.slice(0, 400),
        kv: !!kv, kvPont: kvPont?.adat?.pont, kod, jegyzek: jegyzek?.fajlok?.length, koinoJs, sajatKoinoJs, megvannak,
        verzio: verzio.slice(0, 600), bTaraElotte, bekapcsolodas: bekapcsolodas.slice(0, 300), bSzerzo: !!bSzerzo,
        c2Elhagy: c2Szul?.adat?.elhagy, koltozes2: koltozes2.slice(0, 300), bElhagy2: bBe2?.adat?.elhagy,
        bKep2: bKep2.slice(0, 900), aKep2: aKep2.slice(0, 900) }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D123 (PR1, PR3): A KOINO A SZÁMÍTÁS MAGJÁT NEVEZI MEG, ÉS A KÉT SZINT. A gyökér-koino és a gyermek születése a futó program
// MAGJÁT nevezi meg (a `kodCsomag.js` `sajatMag`-ja ugyanazt számolja a próbában is). Aztán ugyanazon az adaton három telepítés
// mondja ki a `koino`-ban, mit fut: (1) ez a program — a mag és a program is egyezik; (2) egy másolat, aminek csak egy NEM mag
// fájlja más (a felület része — a teljes program neve így más, a mag nem) — „a számítás ugyanaz”, nem figyelmeztet; (3) egy
// másolat, aminek egy MAG fájlja más (csak egy komment!) — „MÁS SZÁMÍTÁS”. Viselkedést mérünk: a lemezt és a kiírást.
proba('⭐⭐ D123 (PR1, PR3): a koino születése a futó program MAGJÁT nevezi meg (a gyökéré és a gyermeké is); a `koino` két szinten szól — a csak felületében más telepítés „a számítás ugyanaz”, a más magú „MÁS SZÁMÍTÁS”',
  async () => {
    const a = await ujKeszulek();
    const masolatok = await mkdtemp(join(tmpdir(), 'koino-masolat-'));
    const lemez = async (hely, koino) => (await readFile(join(hely, koino, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
      .split('\n').filter(Boolean).map((x) => JSON.parse(x));
    // Egy telepítés másolata (a koino.js és a js/ — a `koino` parancsnak más nem kell), egy fájlja végén egy sorral.
    const PROGRAM_GYOKER = dirname(KOINO_JS);
    const masolat = async (nev, fajl) => {
      const cel = join(masolatok, nev, 'koino');
      await cp(join(PROGRAM_GYOKER, 'js'), join(cel, 'js'), { recursive: true });
      await cp(KOINO_JS, join(cel, 'koino.js'));
      await writeFile(join(cel, fajl), (await readFile(join(cel, fajl), 'utf8')) + '\n// egy másik telepítés\n');
      return join(cel, 'koino.js');
    };
    const futVele = (program, hely, ...ervek) => {
      const kornyezet = (ervek.length && typeof ervek[ervek.length - 1] === 'object') ? ervek.pop() : {};
      return new Promise((t, e) => execFile(process.execPath, [program, ...ervek],
        { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...kornyezet }, timeout: 30000 },
        (hiba, ki, hk) => (hiba && !ki ? e(new Error(hiba.message + ' | ' + hk)) : t(ki + hk))));
    };
    try {
      const vart = (await sajatMag(PROGRAM_GYOKER)).hivatkozas;
      await fut(a, 'koino', 'Mag próba', TAGOSITO);
      const P = await koinoNeve(a);
      const pSzul = (await lemez(a, P)).find((e) => e.azonosito === P);
      await fut(a, 'gondolat', 'Valami');
      await fut(a, 'koinoverzio', 'Gyermek', 'pont=10', 'becenev=gy');
      const G = await koinoNeve(a, 'gy');
      const gSzul = (await lemez(a, G)).find((e) => e.azonosito === G);
      // (1) ez a program; (2) a felület más; (3) a mag más (egy komment a tagság számításában)
      const ez = await fut(a, 'koino', { KOINO_AZONOSITO: 'gy' });
      const feluletMas = await futVele(await masolat('felulet', 'js/felulet/kapu.js'), a, 'koino', { KOINO_AZONOSITO: 'gy' });
      const magMas = await futVele(await masolat('mag', 'js/allapot/tagsag.js'), a, 'koino', { KOINO_AZONOSITO: 'gy' });
      const gyokerMagMas = await futVele(join(masolatok, 'mag', 'koino', 'koino.js'), a, 'koino');
      const ok = pSzul?.adat?.mag?.lenyomat === vart.lenyomat && pSzul.adat.mag.bajt === vart.bajt && !pSzul.adat.program
        && gSzul?.adat?.mag?.lenyomat === vart.lenyomat && !!gSzul.adat.program
        && ez.includes('A számítás magja: ' + vart.lenyomat + ' — ezen a készüléken is ez fut')
        && ez.includes('A programja: ' + gSzul.adat.program.lenyomat + ' — ezen a készüléken is ez fut')
        && feluletMas.includes('A számítás magja: ' + vart.lenyomat + ' — ezen a készüléken is ez fut')
        && /A programja: \S+ — ezen a készüléken más \(a számítás ugyanaz/.test(feluletMas) && !/MÁS SZÁMÍTÁS|MÁS verzió/.test(feluletMas)
        && /⚠ ezen a készüléken MÁS SZÁMÍTÁS fut/.test(magMas) && /MÁS verzió fut/.test(magMas)
        && /⚠ ezen a készüléken MÁS SZÁMÍTÁS fut/.test(gyokerMagMas);
      if (!ok) process.stderr.write('    (' + JSON.stringify({ vart, pMag: pSzul?.adat?.mag, gMag: gSzul?.adat?.mag,
        ez: ez.slice(0, 700), feluletMas: feluletMas.slice(0, 700), magMas: magMas.slice(0, 700),
        gyokerMagMas: gyokerMagMas.slice(0, 500) }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, masolatok]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (①b): A KOINO-VERZIÓ A LAPRÓL ÉS A KÓDJA A VONALON. Az A felülete megmutatja az űrlap kiindulását (a szülő
// szabályai, a szabad pont, a futó program), a lapról születik a gyermek (a kártya és a pont a lemezen, a gyermek a saját
// szabályával és a programmal), a „Kód” fül a jegyzéket adja (mind megvan, a futó programmal egyezik). A vállalt kód túléli
// a fájl-tár takarítását (egy nem vállalt fájl nem — „alap” módban, mert a „mindent” mindent tart). A B a kártyát a kézi úton
// kapja: a tere a kártyáról ismeri a gyermeket (a tára nincs nála), és a törzs-kérelem a TELJES kódot hozza (64-nél több
// fájl — a kérő csak az elvártat). Viselkedést mérünk (a lemezeket, a felület válaszait).
proba('⭐⭐ D119 (①b): a koino-verzió a LAPRÓL és a kódja a vonalon — előnézet, lapról született gyermek, „Kód” fül, tér a kártyáról; a vállalt kód túléli a takarítást, a törzs-kérelem a teljes kódot hozza',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const port = 7867;
    let fa = null;
    let fb = null;
    let figyelo = null;
    const lemez = async (hely, koino) => (await readFile(join(hely, koino, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
      .split('\n').filter(Boolean).map((x) => JSON.parse(x));
    try {
      await fut(a, 'koino', 'Lapos szülő', TAGOSITO);
      const P = await koinoNeve(a);
      await taggaTesziKeszulek(a, b);
      fa = await feluletet(a, 7865);
      const elo = await fa.hiv('/api/koinoverzio');
      const letre = await fa.hiv('/api/koinoverzio', { method: 'POST', body: JSON.stringify({ nev: 'Lapról verzió',
        leiras: 'A lap hozta', pont: 40, szabalyok: { tudatpontKeret: 5000 } }) });
      const K = letre.adat?.gyermek ?? null;
      const kartya = letre.adat?.kartya ?? '';
      const kod = await fa.hiv('/api/kod?kartya=' + encodeURIComponent(kartya));
      const prog = await fa.hiv('/api/program');
      fa.folyamat.kill();
      fa = null;
      await varj(500);
      if (!P || !K) return false;
      const kv = (await lemez(a, P)).find((e) => e.azonosito === kartya);
      const kSzul = (await lemez(a, K)).find((e) => e.azonosito === K);
      const jegyzek = kod.adat?.jegyzek ?? [];
      // a vállalt kód túléli a fájl-tár takarítását — egy nem vállalt fájl nem
      const blobA = fajlBlobTarolo(P, a);
      const szemet = await blobA.ir(new TextEncoder().encode('nem vállalt fájl ' + Date.now()));
      await fut(a, 'tomorit', { KOINO_FAJL_ATMENETI: '0', KOINO_FAJL_FRISS: '0', KOINO_KISZOLGALAS: 'alap' });
      let aMegvan = 0;
      for (const f of jegyzek) if (await blobA.van(f[1])) aMegvan++;
      const szemetMaradt = await blobA.van(szemet.lenyomat);
      // a B a kártyát a kézi úton kapja — a tere a kártyáról ismeri a gyermeket, a törzs-kérelem a teljes kódot hozza
      await fut(a, 'kivisz', join(a, 'szulo2.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo2.jsonl'));
      fb = await feluletet(b, 7866);
      const ter = await fb.hiv('/api/ter');
      fb.folyamat.kill();
      fb = null;
      await varj(500);
      const pk = (ter.adat?.kartyak ?? []).find((x) => x.azonosito === P);
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(2000);
      const torzs = await fut(b, 'kerelem', 'torzs', kartya, '127.0.0.1', String(port));
      figyelo.kill();
      figyelo = null;
      await varj(800);
      const blobB = fajlBlobTarolo(P, b);
      let bMegvan = 0;
      for (const f of jegyzek) if (await blobB.van(f[1])) bMegvan++;
      const ok = elo.adat?.lehet === true && elo.adat?.program?.fajlok > 100 && elo.adat?.szabalyok?.tudatpontKeret === 10000
        && elo.adat?.szabadPont === 10000 && letre.adat?.success === true && letre.adat?.pont === 40
        && kv?.adat?.tipus === 'KoinoVerzio' && kSzul?.adat?.szabalyok?.tudatpontKeret === 5000
        && kSzul?.adat?.program?.lenyomat === elo.adat?.program?.lenyomat
        && jegyzek.length === elo.adat?.program?.fajlok && kod.adat?.megvan === jegyzek.length && kod.adat?.egyezik === true
        && prog.adat?.sajat?.lenyomat === elo.adat?.program?.lenyomat
        // ⭐ D123 (PR1, PR3): a gyermek a magot nevezi meg, a lap két szinten kapja (itt mindkettő egyezik), a „Kód” fül a mag fájljait
        && kSzul?.adat?.mag?.lenyomat === elo.adat?.mag?.lenyomat && prog.adat?.szint === null && prog.adat?.mag?.egyezik === true
        && kod.adat?.mag?.egyezik === true && kod.adat.mag.utak?.length >= 10 && kod.adat.mag.utak.includes('js/allapot/ketReteg.js')
        && aMegvan === jegyzek.length && !szemetMaradt
        && !!pk?.gyermekek?.some((g) => g.azonosito === K && g.kartyarol === true && g.nev === 'Lapról verzió')
        && jegyzek.length > 64 && bMegvan === jegyzek.length;
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ elo: elo.adat && { ...elo.adat, szabalyok: undefined },
        letre: letre.adat, kod: kod.adat && { ...kod.adat, jegyzek: jegyzek.length }, prog: prog.adat, kv: !!kv,
        kKeret: kSzul?.adat?.szabalyok?.tudatpontKeret, aMegvan, szemetMaradt, pk: pk?.gyermekek, bMegvan,
        torzs: torzs.slice(0, 400) }) + ')\n');
      return ok;
    } finally {
      for (const x of [fa, fb]) if (x) x.folyamat.kill();
      if (figyelo) figyelo.kill();
      await varj(500);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (③): A CSALÁDI CSERE a parancssoron és a vonalon. A és B a szülő (P) tagja, A létrehozza a gyermeket (C — a
// koino-verzió kártyával), B bekapcsolódik. A mindkét koinoba ír, és egy postaládát futtat a szülőre (`figyel`). (1) B EGY
// cserével a szülőre mindkét újat megkapja (a nyitás a családot is mondja, a közös gyermek ugyanabban a munkában jön). (2) B a
// gyermekre nyitva cserél (a két nyitott koino más — „MÁSIK koino”), és a család két közös koinoja mégis lemegy. (3) B a
// gyermekre kér (kérelem — a gyökér fejlécei), a postaláda a szülőre fut: a kérés a gyermek példányához kerül (a válasz a
// gyermek gondolatait hozza, nem a szülőéit). Viselkedést mérünk (B lemezét és a kérelem válaszát).
proba('⭐⭐ D119 (③): a családi csere — egy cserével a szülő és a gyermek is; a más koinora nyitott csere is a családot cseréli; a gyermeknek szóló kérelem a szülő postaládájánál a gyermek példányához kerül',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const port = 7873;
    let figyelo = null;
    const lemez = async (hely, koino) => (await readFile(join(hely, koino, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
      .split('\n').filter(Boolean).map((x) => JSON.parse(x));
    const cimek = async (hely, koino) => new Set((await lemez(hely, koino)).map((e) => e.adat?.cim).filter(Boolean));
    try {
      await fut(a, 'koino', 'Családi szülő', TAGOSITO);
      const P = await koinoNeve(a);
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'p1.jsonl'));
      await fut(b, 'behoz', join(a, 'p1.jsonl'));
      await fut(b, 'gondolat', 'B A SZÜLŐBEN');
      await fut(a, 'koinoverzio', 'Családi gyermek', 'pont=10', 'becenev=gy');
      const C = await koinoNeve(a, 'gy');
      await fut(a, 'kivisz', join(a, 'p2.jsonl'));
      await fut(b, 'behoz', join(a, 'p2.jsonl'));
      const bekapcsolodas = await fut(b, 'bekapcsolodas', C);
      await fut(a, 'kiszolgalas', 'mindent');
      await fut(a, 'gondolat', 'ELSŐ A SZÜLŐBEN');
      await fut(a, 'gondolat', 'ELSŐ A GYERMEKBEN', { KOINO_AZONOSITO: 'gy' });
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
      await varj(2500);
      // (1) egy csere a szülőre
      const csere1 = await fut(b, 'csere', '127.0.0.1', String(port));
      const egyP = (await cimek(b, P)).has('ELSŐ A SZÜLŐBEN');
      const egyC = (await cimek(b, C)).has('ELSŐ A GYERMEKBEN');
      // (2) a gyermekre nyitva — a postaláda a szülőre fut
      await fut(a, 'gondolat', 'MÁSODIK A SZÜLŐBEN');
      await fut(a, 'gondolat', 'MÁSODIK A GYERMEKBEN', { KOINO_AZONOSITO: 'gy' });
      const csere2 = await fut(b, 'csere', '127.0.0.1', String(port), { KOINO_AZONOSITO: C });
      const ketP = (await cimek(b, P)).has('MÁSODIK A SZÜLŐBEN');
      const ketC = (await cimek(b, C)).has('MÁSODIK A GYERMEKBEN');
      // (3) a gyermeknek szóló kérelem a szülő postaládájánál
      await fut(a, 'gondolat', 'HARMADIK A GYERMEKBEN', { KOINO_AZONOSITO: 'gy' });
      const kerelem = await fut(b, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(port), { KOINO_AZONOSITO: C });
      const ok = /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas) && egyP && egyC && /a család közös koinoi is/.test(csere1)
        && ketP && ketC && /FEJLÉCEK: a gyökér/.test(kerelem) && /HARMADIK A GYERMEKBEN/.test(kerelem)
        // ⭐ a szülő vágás utáni gondolatai nincsenek benne (a „B A SZÜLŐBEN” igen: B hozott gondolata)
        && !/ELSŐ A SZÜLŐBEN|MÁSODIK A SZÜLŐBEN/.test(kerelem) && /B A SZÜLŐBEN/.test(kerelem);
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ bekapcsolodas: bekapcsolodas.slice(0, 200), egyP, egyC,
        csere1: csere1.slice(-500), ketP, ketC, csere2: csere2.slice(-500), kerelem: kerelem.slice(0, 700) }) + ')\n');
      return ok;
    } finally {
      if (figyelo) figyelo.kill();
      await varj(500);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D120: A TÖRZS-HATÁR a parancssoron és a vonalon. A egy nyílt koinoban két képes gondolatot ír (a lapról — a „KÉPES”
// egy nagy, 5000 B-os és egy kicsi, 1500 B-os képpel; a „MÁSIK” egy 7000 B-ossal), pontot tesz rájuk, és egy koino-verzió
// kártyát (a kódjával) hoz létre. B a kézi úton kapja meg az eseményeket, és a „MÁSIK”-ra pontot tesz; a határa 3000 B
// (`KOINO_TORZS_HATAR`). B cserél A postaládájával: a szöveg-darab és a kicsi kép jön, a nagy NEM (a letöltő az első
// szeletnél megáll, és a méretét megjegyzi); a „MÁSIK” nagy képe IGEN (vállalt — pontot tett rá); a kártya jegyzéke igen, a
// kódja nem. A hivatkozás a törzs méretét mondja. A `torzs` a nagy képet és a kód-csomagot kérhetőnek mutatja; a kérés után
// a következő csere a nagy képet és a kód fájljait is hozza. Viselkedést mérünk (B fájl-tárát).
proba('⭐⭐ D120: a törzs-határ — a nagy kép és a kártya kódja nem jön magától, a vállalt igen; a fejlécen a méret; kérésre a következő csere hozza',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    let fa = null;
    let figyelo = null;
    const B_ENV = { KOINO_TORZS_HATAR: '3000', KOINO_KISZOLGALAS: 'alap' };   // a próbák alapból „mindent”-ek — az mindent hoz
    const lemez = async (hely, koino) => (await readFile(join(hely, koino, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
      .split('\n').filter(Boolean).map((x) => JSON.parse(x));
    const bajtok = (n, x) => Buffer.alloc(n, x).toString('base64');
    try {
      await fut(a, 'koino', 'Törzs-határ', TAGOSITO);
      const P = await koinoNeve(a);
      await taggaTesziKeszulek(a, b);
      fa = await feluletet(a, 7875);
      const fel = async (n, x) => (await fa.hiv('/api/feltoltes/kep', { method: 'POST', body: JSON.stringify({ adat: bajtok(n, x) }) })).adat;
      const nagy = await fel(5000, 1), kicsi = await fel(1500, 2), masik = await fel(7000, 3);
      const kep = (u) => ({ id: 'k' + u.lenyomat.slice(0, 4), tipus: 'kep', url: u.url });
      await fa.hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'KÉPES', kezdoTudatpont: 10,
        szoveg: [{ id: 'b1', tipus: 'szoveg', tartalom: 'Két kép' }, kep(nagy), kep(kicsi)] }) });
      await fa.hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'MÁSIK', kezdoTudatpont: 10,
        szoveg: [{ id: 'b1', tipus: 'szoveg', tartalom: 'Egy kép' }, kep(masik)] }) });
      fa.folyamat.kill();
      fa = null;
      await varj(500);
      await fut(a, 'koinoverzio', 'Kódos gyermek', 'pont=5', 'becenev=gy');
      await fut(a, 'kivisz', join(a, 'p.jsonl'));
      await fut(b, 'behoz', join(a, 'p.jsonl'));
      const aP = await lemez(a, P);
      const kepes = aP.find((e) => e.adat?.cim === 'KÉPES');
      const masikG = aP.find((e) => e.adat?.cim === 'MÁSIK');
      const kv = aP.find((e) => e.adat?.tipus === 'KoinoVerzio');
      await fut(b, 'pont', masikG.azonosito.slice(0, 8), '10');
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', '7877'], {
        env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
      await varj(2500);
      const bFajlok = join(b, P, 'fajlok');
      const megvan = async (l) => !!(await readFile(join(bFajlok, l)).catch(() => null));
      await fut(b, 'csere', '127.0.0.1', '7877', B_ENV);
      const jegyzek = kv?.adat?.kod;
      const elso = { szoveg: await megvan(kepes.adat.szoveg.lenyomat), kicsi: await megvan(kicsi.lenyomat),
        nagy: await megvan(nagy.lenyomat), masik: await megvan(masik.lenyomat), jegyzek: jegyzek ? await megvan(jegyzek.lenyomat) : false };
      const kodFajl = JSON.parse(await readFile(join(bFajlok, jegyzek.lenyomat), 'utf8').catch(() => '{"fajlok":[]}')).fajlok?.[0]?.[1];
      elso.kod = kodFajl ? await megvan(kodFajl) : false;
      // a lista: a nagy kép (a méretével) és a kód-csomag
      const lista = await fut(b, 'torzs', B_ENV);
      // a kérés, és a következő csere hozza
      const keres1 = await fut(b, 'torzs', kepes.azonosito.slice(0, 8), B_ENV);
      const keres2 = await fut(b, 'torzs', kv.azonosito.slice(0, 8), 'kod', B_ENV);
      await fut(b, 'csere', '127.0.0.1', '7877', B_ENV);
      const utana = { nagy: await megvan(nagy.lenyomat), kod: kodFajl ? await megvan(kodFajl) : false };
      const ok = elso.szoveg && elso.kicsi && !elso.nagy && elso.masik && elso.jegyzek && !elso.kod
        // ⭐ a fejlécen a méret (a hivatkozás `torzs`-a: a darab + a két kép)
        && kepes.adat.szoveg.torzs === kepes.adat.szoveg.bajt + 6500 && Number.isSafeInteger(jegyzek?.torzs)
        && /KÉPES/.test(lista) && /4\.9 KB/.test(lista) && /a kód-csomag/.test(lista)       // 5000 B = 4,9 KB
        && /Kérve: 1 elem/.test(keres1) && /Kérve: 1 elem/.test(keres2) && utana.nagy && utana.kod;
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ elso, utana, torzs: kepes?.adat?.szoveg, jegyzek,
        lista: lista.slice(0, 600), keres1: keres1.slice(0, 200), keres2: keres2.slice(0, 200) }) + ')\n');
      return ok;
    } finally {
      if (fa) fa.folyamat.kill();
      if (figyelo) figyelo.kill();
      await varj(500);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (④): A KÖR A CSALÁDRA. A a szülő (P) alapítója és a gyermek (C) létrehozója; D csak a gyermek tagja, és a gyermekre
// postaládát futtat. A a GYERMEKBEN egy cím nélküli (függő) fejléc-kérelmet vesz fel, aminek egyetlen célja D — D-t aztán
// leveszi az induló címek közül (így D-t csak a gyermek függő kérelme ismeri). A őrjárata a SZÜLŐRE indul. ⭐ A kör a gyermek
// céljai közül is kopog (④b), a gyermek munkája (a családi munka közös koinoja, a saját állapotával) a függő kérelmét viszi
// (④c), és a kérelem lemegy (A gyermekbeli `kerelmek.json`-jában „megjött”); a gyermek háztartása is fut (④d — a
// címjegyzék-kör sora a gyermek jelével a naplóban). Viselkedést mérünk (A lemezét és naplóját).
proba('⭐⭐ D119 (④): a kör a családra — a gyermek függő kérelmének célja a szülő őrjáratában hívódik, a kérelem a gyermek munkájával lemegy, a gyermek háztartása fut',
  async () => {
    const a = await ujKeszulek();
    const d = await ujKeszulek();
    const PA = 7887, PD = 7889;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const futok = [];
    let naplo = '';
    try {
      await fut(a, 'koino', 'Kör-szülő', TAGOSITO);
      await fut(a, 'koinoverzio', 'Kör-gyermek', 'pont=10', 'becenev=gy');
      const C = await koinoNeve(a, 'gy');
      const GY = { KOINO_AZONOSITO: 'gy' };
      // D csak a gyermek tagja
      await fut(d, 'csatlakoz', C);
      const horgony = teljesAzonosito(await fut(d, 'belep'));
      await fut(d, 'kivisz', join(d, 'be.jsonl'), horgony);
      await fut(a, 'behoz', join(d, 'be.jsonl'), GY);
      await fut(a, 'meghiv', horgony, GY);
      await fut(a, 'kivisz', join(a, 'c.jsonl'), GY);
      await fut(d, 'behoz', join(a, 'c.jsonl'));
      await fut(d, 'gondolat', 'D A GYERMEKBEN');
      // A függő kérelme a gyermekben — az egyetlen célja D (az induló címből), aztán D kikerül az induló címek közül
      await fut(a, 'tars', '127.0.0.1', String(PD), 'D');
      const felvetel = await fut(a, 'kerelem', 'fejlecek', 'gyoker', { ...GY, ...helyben });
      await fut(a, 'tars', 'torol', '127.0.0.1', String(PD));
      const fuggoElotte = JSON.parse(await readFile(join(a, C, 'kerelmek.json'), 'utf8').catch(() => '{}'));
      futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PD)],
        { env: { ...process.env, KOINO_ADAT: d, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' }));
      await varj(1500);
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
      o.stdout.on('data', (x) => { naplo += x; });
      futok.push(o);
      let kesz = null;
      for (let i = 0; i < 80 && !kesz; i++) {
        await varj(500);
        const ny = JSON.parse(await readFile(join(a, C, 'kerelmek.json'), 'utf8').catch(() => '{}'));
        kesz = (ny.kesz ?? []).find((x) => x.fajta === 'fejlecek' && /^megjött/.test(String(x.eredmeny))) ?? null;
      }
      // ⚠️ A gyermek háztartásának sora a címjegyzék-kör VÉGÉN jön (a háttérben — D115; DHT nélkül a munkamenet a saját idejéig
      // próbálkozik) — ezért a sorra várunk (legfeljebb 20 mp), nem egy rögzített ideig. ⛔ Mérve (2026-10-31): a kérelem után
      // 1,5–2,1 mp-cel jön; a korábbi rögzített 1 mp a HEAD-en is 6 futásból kétszer bukott (a teljes soron egyszer).
      const jel = '[' + C.slice(0, 8);
      const haztartasSor = () => naplo.replace(/\x1b\[[0-9;]*m/g, '').split('\n').some((s) => s.includes(jel) && /címjegyzék/.test(s));
      const vartIndul = Date.now();
      for (let i = 0; i < 40 && !haztartasSor(); i++) await varj(500);
      const haztartasVart = Date.now() - vartIndul;
      const tiszta = naplo.replace(/\x1b\[[0-9;]*m/g, '');
      const jo = {
        fuggoVolt: (fuggoElotte.fuggo ?? []).some((x) => x.fajta === 'fejlecek' && (x.celok ?? []).some((c) => c.port === PD)),
        kesz: !!kesz,
        haztartas: haztartasSor()
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (a kör a családra: ' + JSON.stringify({ ...jo, haztartasVart, felvetel: felvetel.slice(0, 200) })
        + ')\n'
        + '    (A napló: ' + tiszta.replace(/\s+/g, ' ').slice(-900) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(800);
      for (const h of [a, d]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (④a): A D99 A CSALÁDRA. A a szülő (P) alapítója és a gyermek (C) létrehozója, B mindkettő tagja (bekapcsolódott).
// Két valódi őrjárat a szülőre, 30 mp-es körrel; B órája 10 mp-cel előbbre jár — B köre így 10 mp-cel A köre ELŐTT hívja A-t
// (a fél körön belül: A kihagyhatja B-t), A köre 20 mp-cel B köre előtt (azon kívül: B mindig hív). ⭐ Viselkedést mérünk:
// (1) újdonság nélkül A kihagyja B-t (a család MINDKÉT közös koinojában nincs mondanivalója); (2) ha B hívása UTÁN a
// GYERMEKBEN születik egy gondolat, A következő köre B-t hívja (nincs „nem hívok”), és (3) a gondolat B gyermekbeli lemezén
// van, MIELŐTT B következő köre jönne (tehát A hívása vitte). Rontás: csak a fő koinot nézve a (2)–(3) bukik; a családi
// kihagyás nélkül az (1).
proba('⭐⭐ D119 (④a): a D99 a családra — a társat kihagyom, ha a közös koinok egyikében sincs újdonságom; a gyermek újdonsága miatt hívom',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7891, PB = 7893, KOR = 30000;
    const futok = [];
    const naplo = { a: '', b: '' };
    const tiszta = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(a, 'koino', 'D99-szülő', TAGOSITO);
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'p1.jsonl'));
      await fut(b, 'behoz', join(a, 'p1.jsonl'));
      await fut(a, 'koinoverzio', 'D99-gyermek', 'pont=10', 'becenev=gy');
      const C = await koinoNeve(a, 'gy');
      await fut(a, 'kivisz', join(a, 'p2.jsonl'));
      await fut(b, 'behoz', join(a, 'p2.jsonl'));
      const bekapcsolodas = await fut(b, 'bekapcsolodas', C);
      await fut(a, 'tars', '127.0.0.1', String(PB), 'B');
      await fut(b, 'tars', '127.0.0.1', String(PA), 'A');
      const indit = (hely, port, nev, kornyezet = {}) => {
        const p = spawn(process.execPath, [KOINO_JS, 'orjarat', String(KOR / 60000), String(port)], {
          env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...kornyezet }, stdio: ['ignore', 'pipe', 'pipe']
        });
        p.stdout.on('data', (d) => { naplo[nev] += d.toString(); });
        p.stderr.on('data', (d) => { naplo[nev] += d.toString(); });
        futok.push(p);
      };
      indit(b, PB, 'b', { KOINO_ORAELTOLAS: '10000' });
      indit(a, PA, 'a');
      // (1) a kihagyás újdonság nélkül — legfeljebb négy kör
      let kihagy = false;
      for (let i = 0; i < 260 && !kihagy; i++) {
        await varj(500);
        kihagy = /nem hívok/.test(naplo.a);
      }
      // (2) a gyermek újdonsága B köre (a kör 20. mp-e) UTÁN, A köre (a 30.) előtt
      await varj(((23000 - Date.now() % KOR) + KOR) % KOR);
      const elotte = naplo.a.length;
      const g = azonosito(await fut(a, 'gondolat', 'GYERMEK HÍR', { KOINO_AZONOSITO: 'gy' }), 'Létrejött:');
      const kesz = Date.now() % KOR;
      await varj(KOR - Date.now() % KOR + 7000);   // A köre lement, B következő köre (a 20.) még nem
      const utana = tiszta(naplo.a.slice(elotte));
      const bC = await readFile(join(b, C, 'esemenyek.jsonl'), 'utf8').catch(() => '');
      const jo = { bekapcsolodott: /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas), kihagy, idoben: kesz > 20000 && kesz < 28000,
        hivott: !/nem hívok/.test(utana), atjutott: !!g && bC.includes(g) };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (a D99 a családra: ' + JSON.stringify({ ...jo, kesz }) + ')\n'
        + '    (A napló utána: ' + utana.replace(/\s+/g, ' ').slice(-900) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(800);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (④a): A KISZOLGÁLÁSI KERET A CSALÁDBAN EGY. A postaládája a szülőre fut, a keretét a SZÜLŐRE állította be szűkre
// (`kiszolgalas keret 95 8` — egy társ legfeljebb 2 kérést vihet óránként); a gyermek a saját (kiinduló) beállításával él. Egy
// idegen (X) kétszer kérdez a szülőben — mindkettő átmegy —, aztán a GYERMEKBEN: ⭐ ez már „később” (a keret a készülék munkáját
// fogja meg, nem koinonként), és utána a szülőben is. Viselkedést mérünk (X kimeneteit). Rontás: koinonként külön keret → a
// gyermekbeli kérés átmegy; a határ a kérdező családtag beállításából (a mért hiba) → a gyermek kiinduló kerete a szülő szűk
// keretét felülírja, és a kérés átmegy.
// ⭐⭐ D141 (KÜ1): a figyelőnek saját függő kérelme is van X felé — a sors óta a kettő ütközése pénzfeldobás volt (mérve: a próba az esetek
// felében „Senki nem szolgálta ki”-t kapott). Itt a sors rögzítve úgy, hogy X kézi kérése MINDIG veszítsen (a figyelő „-”, X „zzz…”):
// a kézi kérés ütközés után azonnal újra kér (`keziKeresKopogasa`), és lemegy. Rontás: az ismétlés kimarad → p1 nem kapja meg → bukik.
proba('⭐⭐ D119 (④a): a kiszolgálási keret a családban egy — a szülőben elhasznált keret a gyermekbeli kérést is „később”-re teszi',
  async () => {
    const a = await ujKeszulek();
    const x = await ujKeszulek();
    const port = 7895;
    const GY = { KOINO_AZONOSITO: 'gy' };
    let figyelo = null;
    try {
      await fut(a, 'koino', 'Keret-szülő', TAGOSITO);
      const P = await koinoNeve(a);
      await fut(a, 'gondolat', 'SZÜLŐ GONDOLAT');
      await fut(a, 'koinoverzio', 'Keret-gyermek', TAGOSITO, 'pont=10', 'becenev=gy');   // nyílt: a zárt kapu ne előzze meg a keretet
      const C = await koinoNeve(a, 'gy');
      await fut(a, 'gondolat', 'GYERMEK GONDOLAT', GY);
      await fut(a, 'kiszolgalas', 'keret', '95', '8');
      await fut(x, 'csatlakoz', P);
      await fut(x, 'csatlakoz', C, GY);
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', KOINO_KERET: '', KOINO_KERET_KOTES_KOR: '0', KOINO_SORS: '-' },
          stdio: 'ignore' });
      await varj(1500);
      const kerdez = async (kornyezet = {}) => tiszta(await fut(x, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(port),
        { KOINO_SORS: 'zzzzzzzzzzzzz', ...kornyezet }).catch((h) => String(h?.message ?? h)));
      const p1 = await kerdez(), p2 = await kerdez();
      const c1 = await kerdez(GY);
      const p3 = await kerdez();
      const kapott = (s, cim) => /FEJLÉCEK: a gyökér/.test(s) && s.includes(cim);
      const kesobb = (s) => /A tartó most nem szolgál ki/.test(s) && /mp múlva/.test(s);
      const jo = { szulo: kapott(p1, 'SZÜLŐ GONDOLAT') && kapott(p2, 'SZÜLŐ GONDOLAT'), gyermek: kesobb(c1), utana: kesobb(p3) };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (a keret a családban: ' + JSON.stringify({ ...jo, p1: p1.slice(0, 120), p2: p2.slice(0, 120),
        c1: c1.slice(0, 300), p3: p3.slice(0, 200) }) + ')\n');
      return ok;
    } finally {
      if (figyelo) figyelo.kill();
      await varj(800);
      for (const h of [a, x]) await rm(h, { recursive: true, force: true });
    }
  });

// ⛔ D119 (⑤): A TÁBLA-KULCS EGY KÉSZÜLÉKEN EGY — akkor is, ha több folyamat egyszerre hozná létre. A ⑤ próbáján mérve: két
// független család postaládája egy friss készüléken egyszerre indult, mindkettő „nincs még” választ kapott, és mindkettő
// saját tábla-kulcsot írt — a társ a készüléket KÉT társnak látta. Négy egyszerre induló `tabla` parancs, a verseny ablaka
// kitágítva (`KOINO_TABLA_KESLELTETES` — a kulcs elkészülte és a kiírás között); mind ugyanazt a rekesznevet mondja, és az a
// fájlé. Rontás: a kizárólagos írás helyett a régi felülíró → négy különböző név.
proba('⛔ D119 (⑤): a tábla-kulcs egy készüléken egy — több egyszerre induló folyamat sem hoz létre kettőt', async () => {
  const a = await ujKeszulek();
  try {
    await fut(a, 'koino', 'Tábla-verseny', TAGOSITO);
    const kimenetek = await Promise.all([0, 1, 2, 3].map(() => fut(a, 'tabla', { KOINO_TABLA_KESLELTETES: '700' })));
    const nevek = kimenetek.map((k) => /a rekeszem neve: ([A-Za-z0-9_-]{12})/.exec(k)?.[1] ?? null);
    const fajl = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8')).alairoNyilvanos?.slice(0, 12);
    const ok = nevek.every((n) => n && n === fajl);
    if (!ok) process.stderr.write('    (a tábla-kulcs versenye: ' + JSON.stringify({ nevek, fajl }) + ')\n');
    return ok;
  } finally {
    await rm(a, { recursive: true, force: true });
  }
});

// ⭐⭐ D119 (⑤): A FÜGGETLEN CSALÁDOK — A KÖTÉS A CSALÁDÉ, ÉS A MÁSIK CSALÁD KAPUJA NEM ELÉRÉS. A és B két FÜGGETLEN koinoban
// is együtt van (P és Q — nem közös a gyökerük); B mindkettőre külön postaládát futtat, két porton (CS4). (1) ⑤c: A kézzel
// cserél B-vel mindkettőben — a P-beli csere a P családjának jegyzékébe kerül (csak a P-porttal), a Q-beli a Q-éba (csak a
// Q-porttal); a készülék-szintű jegyzék nem marad. (2) ⑤a: egy RÉGI programtól örökölt, készülék-szintű jegyzék (`kotesek.json`
// — a két család kötése egy sorban) B-t mindkét portjával jegyzi, a Q-ét frissebbként; A az induló címek közül leveszi B-t
// (csak a kötés ismeri), a P-ben új gondolatot ír, és az őrjáratát a P-re indítja — a P családjának jegyzéke ebből indul. ⭐ A
// kör B-t előbb a Q-portján éri el („MÁSIK koinoé”) — ez nem elérés, a csoport következő címe (a P-port) jön, és a gondolat B
// P-beli lemezére ér. Viselkedést mérünk (A és B lemezét, A naplóját). Rontás: a készülék-szintű jegyzék (⑤c nélkül) → egy
// közös kötés mindkét porttal; a `masutt` nélkül a kör a Q-porton „elérte” B-t, a P-portot soha nem hívja, a gondolat nem ér át.
proba('⭐⭐ D119 (⑤): a független családok — a kötés a családé, és a másik család kapuja nem elérés (a csere a jó koinoban lemegy)',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7897, BP = 7899, BQ = 7901;
    const Q = { KOINO_AZONOSITO: 'q' };
    const futok = [];
    let naplo = '';
    try {
      await fut(a, 'koino', 'Független-P', TAGOSITO);
      const P = await koinoNeve(a);
      await fut(a, 'koino', 'Független-Q', TAGOSITO, Q);
      const QN = await koinoNeve(a, 'q');
      await fut(b, 'csatlakoz', P);
      await fut(b, 'csatlakoz', QN, Q);
      futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(BP)],
        { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '' }, stdio: 'ignore' }));
      futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(BQ)],
        { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...Q }, stdio: 'ignore' }));
      await varj(2500);
      // a kötés: előbb a P-port, aztán a Q-port (a frissebb)
      const csP = await fut(a, 'csere', '127.0.0.1', String(BP));
      const csQ = await fut(a, 'csere', '127.0.0.1', String(BQ), Q);
      await fut(a, 'tars', 'torol', '127.0.0.1', String(BP));
      await fut(a, 'tars', 'torol', '127.0.0.1', String(BQ));
      // (1) ⑤c: a két család jegyzéke a lemezen
      const csaladJegyzek = async (cs) => JSON.parse(await readFile(join(a, 'kotesek', cs + '.json'), 'utf8')
        .catch(() => '{}')).kotesek ?? [];
      const kP = await csaladJegyzek(P), kQ = await csaladJegyzek(QN);
      const regiVan = await readFile(join(a, 'kotesek.json'), 'utf8').then(() => true, () => false);
      const portok = (k) => (k[0]?.cimek ?? []).map((c) => c.port);
      const kulon = kP.length === 1 && kQ.length === 1 && kP[0].alairo === kQ[0].alairo
        && portok(kP).join() === String(BP) && portok(kQ).join() === String(BQ) && !regiVan;
      // (2) ⑤a: a régi program közös jegyzéke — B mindkét portjával, a Q-é a frissebb (a családoké még nincs meg)
      const kotes = kP[0] && kQ[0] ? [{ ...kQ[0], cimek: [...kQ[0].cimek, ...kP[0].cimek],
        talalkozasok: kP[0].talalkozasok + kQ[0].talalkozasok, eloszor: kP[0].eloszor }] : [];
      await rm(join(a, 'kotesek'), { recursive: true, force: true });
      await writeFile(join(a, 'kotesek.json'), JSON.stringify({ kotesek: kotes }), 'utf8');
      const g = azonosito(await fut(a, 'gondolat', 'P HÍR'), 'Létrejött:');
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
      o.stdout.on('data', (x) => { naplo += x; });
      futok.push(o);
      let atjutott = false;
      for (let i = 0; i < 60 && !atjutott; i++) {
        await varj(500);
        atjutott = !!g && (await readFile(join(b, P, 'esemenyek.jsonl'), 'utf8').catch(() => '')).includes(g);
      }
      const tiszta = naplo.replace(/\x1b\[[0-9;]*m/g, '');
      const cimek = (kotes[0]?.cimek ?? []).map((c) => c.port);
      const jo = { csereP: /Csere kész/.test(csP), csereQ: /Csere kész/.test(csQ), kulon, ketCim: cimek[0] === BQ && cimek.includes(BP),
        masikKapu: /MÁSIK koinoé/.test(tiszta), atjutott };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (a független család: ' + JSON.stringify({ ...jo, cimek, p: portok(kP), q: portok(kQ), regiVan })
        + ')\n'
        + '    (A napló: ' + tiszta.replace(/\s+/g, ' ').slice(-900) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(800);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (⑥): A FUTÓ ŐRJÁRAT FELVESZI A CSALÁD ÚJ KOINOJÁT — a kézi próba (⑦) útja. A a ZÁRT szülő (P) alapítója, B a tagja; A
// létrehozza a (zárt) gyermeket (C), ír benne egy gondolatot, és a családjára (P + C) postaládát futtat. B a P kivitelével (a kézi
// úton) a gyermek kártyáját kapja meg, a tárát nem; B őrjárata a P-re indul (az induló címe A postaládája). Az első csere után B
// BEKAPCSOLÓDIK a C-be (`bekapcsolodas` — a lapon ugyanez a „🌿 Bekapcsolódás…”). ⭐ B FUTÓ őrjárata a következő körében felveszi a C-t
// (újraindítás nélkül), és A C-beli gondolata B lemezére ér (a zárt kapu a bekapcsolódással tagnak veszi); a C feljegyzésébe is a
// család köre kerül — a tér ebből mondja, hogy a C-nek fut az őrjárata. Viselkedést mérünk (B lemezét és naplóját). Rontás: az
// őrjárat csak induláskor nyitja meg a családot → a gondolat nem ér át; a kör csak a fő koino feljegyzésébe → a C-nél nincs kör.
proba('⭐⭐ D119 (⑥): a futó őrjárat felveszi a család új koinoját — a zárt gyermekbe bekapcsolódás után a gyermek magától cserél, újraindítás nélkül',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7903, PB = 7905;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const futok = [];
    let naplo = '';
    try {
      await fut(a, 'koino', 'Hat-szülő');
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'p1.jsonl'));
      await fut(b, 'behoz', join(a, 'p1.jsonl'));
      await fut(a, 'koinoverzio', 'Hat-gyermek', 'pont=10', 'becenev=gy');
      const C = await koinoNeve(a, 'gy');
      const g = azonosito(await fut(a, 'gondolat', 'A GYERMEKBEN', { KOINO_AZONOSITO: 'gy' }), 'Létrejött:');
      await fut(a, 'kivisz', join(a, 'p2.jsonl'));
      await fut(b, 'behoz', join(a, 'p2.jsonl'));
      const taraNemVolt = !!C && !(await readFile(join(b, C, 'esemenyek.jsonl'), 'utf8').then(() => true, () => false));
      futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' }));
      await fut(b, 'tars', '127.0.0.1', String(PA), 'A');
      await varj(1500);
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PB)],
        { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
      o.stdout.on('data', (x) => { naplo += x; });
      futok.push(o);
      // az első csere (a P) — a C ekkor még nincs a készüléken
      const P = await koinoNeve(b);
      let elsoCsere = false;
      for (let i = 0; i < 60 && !elsoCsere; i++) {
        await varj(500);
        elsoCsere = !!JSON.parse(await readFile(join(b, P, 'csere.json'), 'utf8').catch(() => '{}')).csere;
      }
      const bekapcsolodas = await fut(b, 'bekapcsolodas', C);
      let atjutott = false;
      for (let i = 0; i < 60 && !atjutott; i++) {
        await varj(500);
        atjutott = !!g && (await readFile(join(b, C, 'esemenyek.jsonl'), 'utf8').catch(() => '')).includes(g);
      }
      await varj(1500);
      const cKor = JSON.parse(await readFile(join(b, C, 'csere.json'), 'utf8').catch(() => '{}')).kor ?? null;
      const ter = (await fut(b, 'ter')).replace(/\x1b\[[0-9;]*m/g, '');
      const cResz = ter.slice(ter.indexOf(C ?? '#')).split('\n').slice(0, 6).join('\n');
      const tiszta = naplo.replace(/\x1b\[[0-9;]*m/g, '');
      const jo = { taraNemVolt, elsoCsere, bekapcsolodott: /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas), felvette: /a családból új koino/.test(tiszta),
        atjutott, kor: cKor?.port === PB, terFut: /az őrjárata fut \(7905-es port/.test(cResz) };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (a család új koinoja: ' + JSON.stringify({ ...jo, cKor }) + ')\n'
        + '    (B napló: ' + tiszta.replace(/\s+/g, ' ').slice(-900) + ')\n'
        + '    (B tér: ' + cResz.replace(/\s+/g, ' ').slice(0, 400) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(800);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (⑥): A LAP — CSATLAKOZÁS ÉS TÁRS, egy FRISS készüléken. A a nyílt P alapítója, P-nek egy nyílt gyermeke (C) van; A a P-ben
// és a C-ben is ír egy gondolatot, és a családjára postaládát futtat. B felülete VÉGIG FUT (a valóságban egy nyitott lap mögött). (1)
// B tere üres, és a lap a felület becenevét („sajat”) szabadnak mondja. (2) B a LAPON csatlakozik a P-hez (`POST /api/csatlakozas`, a
// „sajat” becenévvel): a válasz újraindítást kér, a tér a P-t „a születése még nem jött meg”-ként mutatja, és kimondja, hogy nem fut
// őrjárata — a parancs a „sajat” becenévvel (KOINO_AZONOSITO nélkül). (3) B a LAPON felveszi A címét (`POST /api/tarsak`). (4) B a
// sima `orjarat`-tal (a saját próba-portján) őrjáratot indít: A P-beli gondolata B lemezére ér, és a FUTÓ felület tere a P-nél most
// „fut”-at mond (a porttal). (5) A lap kérésére B újraindítja a felületet: a tér a C-t a kártyáról mutatja, és B a LAPON csatlakozik
// hozzá — a válasz szerint a családja őrjárata fut (az felveszi); a futó őrjárat a C-t felveszi, és A C-beli gondolata B lemezére ér.
// (6) a levétel a lapon. Rontás: a lap nem veszi fel a társat → a gondolat nem ér át; a lap nem jegyzi a becenevet → a sima őrjárat a
// régi (üres) koinot futtatja; a csatlakozás nem nyitja meg a kártyáról a gyermeket → a C gondolata nem ér át.
proba('⭐⭐ D119 (⑥): a lap — csatlakozás egy koinohoz és társ felvétele egy friss készüléken, aztán a gyermekhez a kártyáról; a tér kimondja, fut-e az őrjárat',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7909, PB = 7911, FB = 7913, FB2 = 7915;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const futok = [];
    let fb = null;
    try {
      await fut(a, 'koino', 'Lap-szülő', TAGOSITO);
      const P = await koinoNeve(a);
      const g = azonosito(await fut(a, 'gondolat', 'A LAP HOZZA'), 'Létrejött:');
      await fut(a, 'koinoverzio', 'Lap-gyermek', TAGOSITO, 'pont=10', 'becenev=gy');
      const C = await koinoNeve(a, 'gy');
      const gc = azonosito(await fut(a, 'gondolat', 'A GYERMEKBEN IS', { KOINO_AZONOSITO: 'gy' }), 'Létrejött:');
      futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' }));
      fb = await feluletet(b, FB, helyben);
      // (1) a friss készülék
      const ter0 = await fb.hiv('/api/ter');
      const elo = await fb.hiv('/api/csatlakozas');
      // (2) a csatlakozás a lapon
      const rossz = await fb.hiv('/api/csatlakozas', { method: 'POST', body: JSON.stringify({ koino: 'nem-egy-nev' }) });
      const cs = await fb.hiv('/api/csatlakozas', { method: 'POST', body: JSON.stringify({ koino: P, becenev: 'sajat' }) });
      const ter1 = await fb.hiv('/api/ter');
      const kP1 = (ter1.adat.kartyak ?? []).find((k) => k.azonosito === P) ?? null;
      // ⛔ D131 (minden koino zárt): a lap csatlakozása után B a valódi úton tag lesz (a csatlakozás nem tagság)
      await tagTesz(b, P, helyben);
      // (3) a társ a lapon
      const tf = await fb.hiv('/api/tarsak', { method: 'POST', body: JSON.stringify({ hoszt: '127.0.0.1', port: PA, nev: 'A' }) });
      const tl = await fb.hiv('/api/tarsak');
      // (4) az őrjárat — a lap parancsa a sima `orjarat` (a próba a saját portján indítja)
      const parancs = kP1?.orjarat?.parancs ?? '';
      futok.push(spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PB)],
        { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' }));
      const megvan = async (k, az) => !!az && (await readFile(join(b, k, 'esemenyek.jsonl'), 'utf8').catch(() => '')).includes(az);
      let atjutott = false;
      for (let i = 0; i < 60 && !atjutott; i++) { await varj(500); atjutott = await megvan(P, g); }
      await varj(1000);
      const ter2 = await fb.hiv('/api/ter');
      const kP2 = (ter2.adat.kartyak ?? []).find((k) => k.azonosito === P) ?? null;
      // (5) a felület újraindítása (a lap kérte) — a tér a gyermeket a kártyáról mutatja, és a lapon csatlakozunk hozzá
      fb.folyamat.kill();
      await varj(800);
      fb = await feluletet(b, FB2, helyben);
      const ter3 = await fb.hiv('/api/ter');
      const kP3 = (ter3.adat.kartyak ?? []).find((k) => k.azonosito === P) ?? null;
      const gyK = (kP3?.gyermekek ?? []).find((x) => x.azonosito === C) ?? null;
      const csC = await fb.hiv('/api/csatlakozas', { method: 'POST', body: JSON.stringify({ koino: C }) });
      // ⛔ D131: a gyermekben is tag lesz (a szülőbe a gyermek születése UTÁN lépett — bekapcsolódni nem tud, meghívás kell)
      await tagTesz(b, C, { ...helyben, KOINO_AZONOSITO: C });
      let atjutottC = false;
      for (let i = 0; i < 60 && !atjutottC; i++) { await varj(500); atjutottC = await megvan(C, gc); }
      // (6) a levétel
      const tt = await fb.hiv('/api/tarsak/torol', { method: 'POST', body: JSON.stringify({ hoszt: '127.0.0.1', port: PA }) });
      const tl2 = await fb.hiv('/api/tarsak');
      const jo = {
        ures: ter0.adat.koinok === 0, szabad: elo.adat.szabad === true && elo.adat.sajatBecenev === 'sajat',
        rossz: rossz.allapot === 400, csatlakozott: cs.allapot === 200 && cs.adat.koino === P && cs.adat.ujraindit === true,
        nemJottMeg: !!kP1 && kP1.nev == null, nemFut: kP1?.orjarat?.fut === false,
        parancs: /orjarat/.test(parancs) && !/KOINO_AZONOSITO/.test(parancs),
        tarsFelveve: tf.allapot === 200 && (tl.adat.tarsak ?? []).some((t) => t.port === PA && t.nev === 'A'),
        atjutott, fut: kP2?.orjarat?.fut === true && kP2?.orjarat?.port === PB,
        kartyarol: gyK?.kartyarol === true, csatlakozottC: csC.allapot === 200 && csC.adat.kartyarol === true
          && csC.adat.orjarat?.fut === true && csC.adat.orjarat?.csaladbol === true,
        atjutottC, levett: tt.adat.torolt === 1 && !(tl2.adat.tarsak ?? []).some((t) => t.port === PA)
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (a lap: ' + JSON.stringify({ ...jo, parancs, cs: cs.adat, csC: csC.adat, kP1: kP1?.orjarat,
        kP2: kP2?.orjarat, gyermekek: kP3?.gyermekek }) + ')\n');
      return ok;
    } finally {
      if (fb) fb.folyamat.kill();
      for (const f of futok) f.kill();
      await varj(800);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ FL1 (Csaba, 2026-10-31: (B)): A FELÜLET A BELÉPETT KOINOBAN IS TELJESEN DOLGOZIK — a D100 háza a gyermekben. A a nyílt P-ben
// létrehozza a nyílt gyermeket (C), és a C-ben a LAPJÁRÓL ír egy gondolatot és alá egy gyereket. B a P-hez csatlakozik, a kézi úton
// megkapja (a kártyát is), a kártyáról a C-hez is csatlakozik, és egy cserén („alap” mód — a szigorú (b)) a C-ből csak a gondolat
// születését kapja. ⭐ B felülete a P-vel indul (az a fő koinoja), és a téren BELÉP a C-be: a lap a gondolatot nem tartottként,
// ismeretlen össz-ponttal mutatja, a hiányzót a C mappájába függő kérelemként beírja, és „betöltés”-t jelez; B családi őrjárata (a
// P-re indul, a C a családja) elhozza, és UGYANAZ a futó felület a gyereket és az ismert össz-pontot mutatja, betöltés nélkül; a
// csere-állapot a C tudását is mondja, és a C-ben felderítés indítható (a jegyzék a C mappájában). Viselkedést mérünk (B lemezét és
// a futó felület válaszait). Rontás: a nézet a nem fő koinoban tartott szeletek nélkül (a régi) → nem kér; a lap a fő koino
// példányával kér (a régi) → a kérelem nem a C-é; az olvasó az átmeneti tár nélkül → a megjött gyerek nem látszik; a felderítés
// csak a fő koinoban (a régi őr) → 400.
proba('⭐⭐ FL1: a felület a belépett koinoban is teljesen dolgozik — a gyermekben elkéri, ami hiányzik, a család őrjárata elhozza, és a futó lap mutatja',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7917, PB = 7919, FA = 7921, FB = 7923;
    const alap = { KOINO_KISZOLGALAS: 'alap', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const futok = [];
    let fa = null;
    let fb = null;
    try {
      await fut(a, 'koino', 'Fl1-szülő', TAGOSITO);
      const P = await koinoNeve(a);
      await fut(a, 'koinoverzio', 'Fl1-gyermek', TAGOSITO, 'pont=10', 'becenev=gy');
      const C = await koinoNeve(a, 'gy');
      // A gondolat és a gyereke A lapjáról, a C-ben (a parancssor nem ad szülőt)
      fa = await feluletet(a, FA, { KOINO_AZONOSITO: 'gy' });
      const g = (await fa.hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'A HÁZTETŐ' }) })).adat?.data?._id ?? null;
      await fa.hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'A GERENDA', szuloId: g, kezdoTudatpont: 10 }) });
      fa.folyamat.kill();
      fa = null;
      await varj(500);
      await fut(b, 'csatlakoz', P);
      await fut(a, 'kivisz', join(a, 'p.jsonl'));
      await fut(b, 'behoz', join(a, 'p.jsonl'));
      await fut(b, 'csatlakoz', C, 'becenev=gy');   // a kártyáról (a „sajat” a P-é)
      await fut(b, 'tars', '127.0.0.1', String(PA), 'A');
      await csereKor(a, b, PA, alap);
      // B felülete a P-vel indul, és a téren belép a C-be
      fb = await feluletet(b, FB, alap);
      const valt = await fb.hiv('/api/ter/valt', { method: 'POST', body: JSON.stringify({ koino: C }) });
      // ⭐⭐ D129: a gondolatot NEVEZVE kérjük — a „legerősebb gyökér” holtversenyben (a még ismeretlen pontú gondolat és a 0 pontos
      // kézikönyv) az azonosító szerint dőlne el; a kézikönyv kártyáira ugyanaz a szabály (Csaba, 2026-11-19)
      const pakliG = '/api/pakli/hierarchikus?entitas=' + encodeURIComponent(g ?? '');
      const elotte = (await fb.hiv(pakliG)).adat ?? {};
      const kerelmek = JSON.parse(await readFile(join(b, C, 'kerelmek.json'), 'utf8').catch(() => '{}'));
      futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' }));
      await varj(1500);
      futok.push(spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(PB)],
        { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' }));
      // ⭐ UGYANAZ a felület-folyamat kérdez (a lap csendes újrakérdezése), amíg a gyerek meg nem jön
      let utana = null;
      for (let i = 0; i < 90; i++) {
        await varj(500);
        utana = (await fb.hiv(pakliG)).adat ?? null;
        if ((utana?.pakli ?? []).some((k) => k.cim === 'A GERENDA') && utana?.betoltes === false) break;
      }
      const tudas = (await fb.hiv('/api/csere-allapot')).adat?.adatok?.tudas ?? null;
      const fd = await fb.hiv('/api/felderites', { method: 'POST', body: JSON.stringify({ ag: 'gyoker', k: 10 }) });
      const fJegyzek = await readFile(join(b, C, 'felderitesek.json'), 'utf8').catch(() => '');
      const kartya = (x) => (x?.pakli ?? []).find((k) => k.azonosito === g) ?? null;
      const jo = {
        valtott: !!C && valt.adat?.data?.aktiv === C,
        latja: kartya(elotte)?.tartom === false && kartya(elotte)?.osszPontForras === 'ismeretlen',
        kerte: elotte.betoltes === true && (kerelmek.fuggo ?? []).some((x) => x.fajta === 'fejlecek'),
        elhozta: ['szamolt', 'ellenorzott'].includes(kartya(utana)?.osszPontForras) && kartya(utana)?.agazatiPont === 100 + 10,
        gyerek: !(elotte.pakli ?? []).some((k) => k.cim === 'A GERENDA') && (utana?.pakli ?? []).some((k) => k.cim === 'A GERENDA'),
        kesz: utana?.betoltes === false,
        tudas: typeof tudas === 'string',
        felderites: fd.allapot === 200 && /"ag":"gyoker"/.test(fJegyzek)
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        const k = (x) => (kartya(x) ? { f: kartya(x).osszPontForras, t: kartya(x).tartom, p: kartya(x).agazatiPont } : null);
        process.stderr.write('    (FL1: ' + JSON.stringify({ ...jo, elotte: { betoltes: elotte.betoltes, hianyzik: elotte.hianyzik, k: k(elotte) },
          utana: { betoltes: utana?.betoltes, hianyzik: utana?.hianyzik, k: k(utana), cimek: (utana?.pakli ?? []).map((x) => x.cim) },
          kerelmek: (kerelmek.fuggo ?? []).map((x) => x.fajta), fd: fd.adat }) + ')\n');
      }
      return ok;
    } finally {
      if (fa) fa.folyamat.kill();
      if (fb) fb.folyamat.kill();
      for (const f of futok) f.kill();
      await varj(1000);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ A ⑦ TEREPI PRÓBA LELETE (2026-11-01) — AZ ÜTKÖZÉS két őrjárat között. A terepen (laptop + telefon, a gyermek koinoban) a két
// „alap” készülék mindegyike a másiknál lévőt kérte, és egy munkában mindkettő a kérelmét választotta: fél órán át kétpercenként
// „a másik fél nem válaszol” (a tétlenségi óra), egyik kérelem sem ment le. Itt A és B ugyanannak a koinonak a tagja, MINDKETTŐ
// függő fejléc-kérelmet vesz fel (a célja a másik őrjárata), és a két őrjárat egymásra kopog. ⭐ Viselkedést mérünk (a két lemez
// `kerelmek.json`-ja): mindkét kérelem lemegy, és a naplók egyike kimondja az ütközést („a társ is kért”). Rontás (a `vonal.js`
// KERELEM-ága nélkül a kérőnél): mindkét fél a tétlenségi óráig vár, és a kétperces jel miatt a próba ideje alatt egyik sem megy le.
proba('⭐⭐ a ⑦ lelete: az ÜTKÖZÉS két őrjárat között — mindkettő a másiktól kér ugyanabban a munkában, és mindkét kérelem lemegy',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7925, PB = 7927;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const futok = [];
    const naplo = { a: '', b: '' };
    const tiszta = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(a, 'koino', 'Ütközés', TAGOSITO);
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'p.jsonl'));
      await fut(b, 'behoz', join(a, 'p.jsonl'));
      await fut(a, 'tars', '127.0.0.1', String(PB), 'B');
      await fut(b, 'tars', '127.0.0.1', String(PA), 'A');
      await fut(a, 'kerelem', 'fejlecek', 'gyoker', helyben);
      await fut(b, 'kerelem', 'fejlecek', 'gyoker', helyben);
      const kerelmek = async (hely) => JSON.parse(await readFile(join(await koinoMappa(hely), 'kerelmek.json'), 'utf8').catch(() => '{}'));
      const elotte = { a: (await kerelmek(a)).fuggo?.length ?? 0, b: (await kerelmek(b)).fuggo?.length ?? 0 };
      for (const [hely, port, k] of [[a, PA, 'a'], [b, PB, 'b']]) {
        const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(port)],
          { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
        o.stdout.on('data', (x) => { naplo[k] += x; });
        futok.push(o);
      }
      const megjott = async (hely) => ((await kerelmek(hely)).kesz ?? [])
        .some((x) => x.fajta === 'fejlecek' && /^megjött/.test(String(x.eredmeny)));
      let kesz = { a: false, b: false };
      const indul = Date.now();
      for (let i = 0; i < 80 && !(kesz.a && kesz.b); i++) {
        await varj(500);
        kesz = { a: await megjott(a), b: await megjott(b) };
      }
      const jo = { fuggoVolt: elotte.a === 1 && elotte.b === 1, a: kesz.a, b: kesz.b,
        utkozes: /a társ is kért/.test(tiszta(naplo.a) + tiszta(naplo.b)) };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (ütközés: ' + JSON.stringify({ ...jo, ido: Date.now() - indul }) + ')\n'
        + '    (A napló: ' + tiszta(naplo.a).replace(/\s+/g, ' ').slice(-700) + ')\n'
        + '    (B napló: ' + tiszta(naplo.b).replace(/\s+/g, ' ').slice(-700) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(800);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐ A ⑦ TEREPI PRÓBA LELETE (2026-11-01) — a függő kérelem célja a KÖTÉS mostani címe is. A terepen a telefon a wifin új címet
// kapott; a laptop kötése követte, a függő kérelmeinek célja (az induló cím) nem. Itt A egy kézi cserével kötést szerez B-vel (B
// postaládát futtat), aztán B-t leveszi az induló címek közül; az ezután felvett függő kérelem célja B MOSTANI címe a
// tábla-aláírójával (a választáskor ebből illik rá a társ a régi címén is — a modul-próba méri). Viselkedést mérünk (A lemezét).
// Rontás (a kötések nélkül a felvételben): a kérelemnek nincs célja → bukik.
proba('⭐ a ⑦ lelete: a függő kérelem célja a KÖTÉS mostani címe — a tábla-aláírójával, akkor is, ha az induló címek közt nincs',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PB = 7929;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    let f = null;
    try {
      await fut(a, 'koino', 'Kötés-cél', TAGOSITO);
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'p.jsonl'));
      await fut(b, 'behoz', join(a, 'p.jsonl'));
      f = spawn(process.execPath, [KOINO_JS, 'figyel', String(PB)],
        { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' });
      await varj(1500);
      await fut(a, 'tars', '127.0.0.1', String(PB), 'B');
      const csere = await fut(a, 'csere', helyben);
      await fut(a, 'tars', 'torol', '127.0.0.1', String(PB));
      const kotes = (await kotesekLemezen(a)).find((k) => (k.cimek ?? []).some((c) => c.port === PB)) ?? null;
      const felvetel = await fut(a, 'kerelem', 'fejlecek', 'gyoker', helyben);
      const ny = JSON.parse(await readFile(join(await koinoMappa(a), 'kerelmek.json'), 'utf8').catch(() => '{}'));
      const fk = (ny.fuggo ?? []).find((x) => x.fajta === 'fejlecek') ?? null;
      const jo = { kotes: !!kotes, cel: !!fk && fk.celok.some((c) => c.port === PB && c.alairo === kotes?.alairo) };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (kötés-cél: ' + JSON.stringify({ ...jo, celok: fk?.celok ?? null, csere: csere.slice(-200),
        felvetel: felvetel.slice(0, 200) }) + ')\n');
      return ok;
    } finally {
      if (f) f.kill();
      await varj(800);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D122: A MEGHÍVÁS A LAPON — „egy bemásolás, és a következő csere után bent vagy”. A egy ZÁRT koino alapítója, felülete és
// őrjárata fut (egy próba-értesítővel); B egy friss készülék (kulcs és koino nélkül), csak a felülete. A a LAPJÁN kiállít egy
// meghívót (`POST /api/meghivo` — a meghívott teljes neve és a nyilatkozat kötelező: nélkülük 400); a „Meghívóim” listája
// (`/api/meghivo/sajat`) a meghívottnak küldendő EGY sort adja (a telepítő sor a meghívóval). B a LAPJÁN beilleszti az egész sort
// (`POST /api/csatlakozas`), B elindítja az őrjáratát. ⭐ Viselkedést mérünk: B MAGÁTÓL tag lesz (`/api/tagsagom` — A semmit nem
// nyom meg), A listáján a meghívó „Felhasznált” (B-vel), az aláírt meghívás a nyilatkozatot hordozza, A készüléke értesít („belépett
// a meghívóddal”), B lemezén a jelentkezés (MH6 — a cél nélküli kérelem A készülék-témájának kopogtatójával), és B profil-űrlapja a
// meghívó által beírt névvel töltődik elő, a mentés után a profiljában. Rontás: a kapu nem igazol → B nem lesz tag; a bizonyíték
// nélkül (a belépő nem küldi) → nem lesz tag; az automatikus meghívás nélkül → nem lesz tag; a nyilatkozat kimarad a meghívásból
// → bukik; az értesítés nélkül → bukik.
proba('⭐⭐ D122: a meghívás a lapon — A kiállítja a meghívót, B a lapján beilleszti, és A gépe MAGÁTÓL meghívja; B tag lesz, a profilja előtöltve',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7933, PB = 7935, FA = 7937, FB = 7939;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const futok = [];
    let fa = null, fb = null;
    const naplo = { a: '', b: '' };
    try {
      const ertNaplo = join(a, 'ertesitesek-naplo.txt');
      const ertSzkript = join(a, 'ertesito.mjs');
      await writeFile(ertSzkript, "import { appendFileSync } from 'node:fs';\nappendFileSync(" + JSON.stringify(ertNaplo)
        + ", process.argv[2] + '|' + process.argv[3] + '\\n');\n", 'utf8');
      await fut(a, 'koino', 'Meghívó-próba', helyben);
      const oa = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', KOINO_ERTESITO: ertSzkript, ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
      oa.stdout.on('data', (x) => { naplo.a += x; });
      futok.push(oa);
      fa = await feluletet(a, FA, helyben);
      fb = await feluletet(b, FB, helyben);
      await fa.hiv('/api/ertesitesi-beallitasok/globalis', { method: 'PUT',
        body: JSON.stringify({ ertesitesTipusok: [], emailErtesites: true, emailMod: 'azonnal' }) });
      // a nyilatkozat és a név kötelező
      const nyilatkozatNelkul = await fa.hiv('/api/meghivo', { method: 'POST', body: JSON.stringify({ meghivottNev: 'Kovács Anna' }) });
      const nevNelkul = await fa.hiv('/api/meghivo', { method: 'POST', body: JSON.stringify({ tanusitva: true, meghivottNev: ' ' }) });
      // megvárjuk, hogy az őrjárat első köre feljegyezze a kapu portját (a meghívó címei ebből)
      for (let i = 0; i < 30; i++) {
        if (JSON.parse(await readFile(join(await koinoMappa(a), 'csere.json'), 'utf8').catch(() => '{}'))?.kor?.port) break;
        await varj(500);
      }
      const kiadas = await fa.hiv('/api/meghivo', { method: 'POST', body: JSON.stringify({ tanusitva: true, meghivottNev: 'Kovács Anna' }) });
      const lista = (await fa.hiv('/api/meghivo/sajat')).adat?.meghivok ?? [];
      const sor = lista[0]?.szoveg ?? '';
      const csat = await fb.hiv('/api/csatlakozas', { method: 'POST', body: JSON.stringify({ meghivo: 'Szia! ' + sor }) });
      const koino = csat.adat?.koino;
      const aAlairo = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
      const bKerelmek = JSON.parse(await readFile(join(b, String(koino), 'kerelmek.json'), 'utf8').catch(() => '{}'));
      const jelentkezes = (bKerelmek.fuggo ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === koino
        && (x.celok ?? []).length === 0 && (x.kopogtatok ?? []).some((k) => k.fajta === 'keszulek' && k.kulcs === aAlairo));
      const ob = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PB)],
        { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
      ob.stdout.on('data', (x) => { naplo.b += x; });
      futok.push(ob);
      let tag = null;
      for (let i = 0; i < 60 && !tag?.tag; i++) {
        await varj(500);
        tag = (await fb.hiv('/api/tagsagom')).adat;
      }
      let ertesites = '';
      for (let i = 0; i < 20 && !/belépett a meghívóddal/.test(ertesites); i++) {
        ertesites = await readFile(ertNaplo, 'utf8').catch(() => '');
        if (!/belépett a meghívóddal/.test(ertesites)) await varj(500);
      }
      const utana = (await fa.hiv('/api/meghivo/sajat')).adat?.meghivok ?? [];
      const meghivasok = (await readFile(join(await koinoMappa(a), 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n')
        .filter((l) => l.includes('"Meghivas"')).map((l) => JSON.parse(l));
      // B profilja: az előtöltés a meghívóból, a mentés után a profiljában
      const profilElotte = (await fb.hiv('/api/profil')).adat;
      const nevElotte = (await fb.hiv('/api/eember/sajat-adatok')).adat?.eemberNev ?? '';
      const mentes = await fb.hiv('/api/profil', { method: 'POST', body: JSON.stringify({ mezok: { nev: 'Kovács Anna', becenev: 'Panni',
        telepules: 'Pécs' } }) });
      const profilUtana = (await fb.hiv('/api/profil')).adat;
      // az alsó sáv neve: előtte a kulcs rövid alakja, a mentés után a becenév
      const nevUtana = (await fb.hiv('/api/eember/sajat-adatok')).adat?.eemberNev ?? '';
      const jo = {
        kotelezo: nyilatkozatNelkul.allapot === 400 && nevNelkul.allapot === 400,
        kiadas: kiadas.allapot === 200 && sor.includes('telepit.sh koino-meghivo:2:') && lista[0]?.statusz === 'Aktiv',
        csatlakozas: csat.allapot === 200 && csat.adat?.ujBelepes === true && csat.adat?.meghivo?.meghivottNev === 'Kovács Anna',
        jelentkezes: !!aAlairo && jelentkezes,
        tag: tag?.tag === true,
        felhasznalt: utana[0]?.statusz === 'Felhasznalt' && !!utana[0]?.felhasznaloEemberId,
        egyMeghivas: meghivasok.length === 1 && meghivasok[0].adat?.nyilatkozat === true && meghivasok[0].entitas === csat.adat?.horgony,
        ertesites: /belépett a meghívóddal/.test(ertesites) && ertesites.includes('Kovács Anna'),
        // ⭐⭐ D128 (⑤): a belépett készülék a kezelője az azonosságának — a lap felkínálja az űrlapot (`kezelo`)
        profil: profilElotte?.elotoltes?.nev === 'Kovács Anna' && profilElotte.mezok === null && profilElotte.kezelo === true
          && mentes.allapot === 200
          && profilUtana?.mezok?.nev === 'Kovács Anna' && profilUtana.mezok.telepules === 'Pécs',
        alsoSavNev: /…/.test(nevElotte) && nevUtana === 'Panni'
      };
      const ok = Object.values(jo).every(Boolean);
      const tiszta = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ');
      if (!ok) process.stderr.write('    (D122: ' + JSON.stringify({ ...jo, csat: csat.adat, tag, utana, meghivasok: meghivasok.length }).slice(0, 1400) + ')\n'
        + '    (A napló: ' + tiszta(naplo.a).slice(-600) + ')\n    (B napló: ' + tiszta(naplo.b).slice(-600) + ')\n');
      return ok;
    } finally {
      if (fa) fa.folyamat.kill();
      if (fb) fb.folyamat.kill();
      for (const f of futok) f.kill();
      await varj(1000);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D122 (és D121 MH7 (A)): A MEGHÍVÁS NYÍLT KOINOBAN, „ALAP” KÉSZÜLÉKEKKEL — és a meghívó KULCS: egyszer használható, a
// visszavont és a meghamisított nem nyit. A egy NYÍLT koino alapítója (őrjárat fut); a parancssorban három meghívót állít ki (M1, M2,
// M3), az M2-t visszavonja. B az M1-gyel csatlakozik — tag lesz (nyílt koinoban: a kapu elkéri a személyét, a belépését a kérelem
// hozza); C UGYANAZZAL az M1-gyel — nem lesz tag (felhasznált); D a visszavont M2-vel — nem; E a még aktív M3 meghamisított titkával —
// nem, és az M3 aktív marad (a valódi meghívottja még használhatja). Viselkedést
// mérünk (a `tagsag` és A meghívóinak listája). Rontás: a felhasználtság nincs nézve → C is tag; a visszavonás nincs nézve → D is
// tag; a bizonyíték nincs ellenőrizve → E is tag; a nyílt kapu nem kéri a személyt → B sem.
proba('⭐⭐ D122: a meghívó kulcs — nyílt koinoban is, egyszer használható; a felhasznált, a visszavont és a meghamisított nem nyit',
  async () => {
    const a = await ujKeszulek();
    const tobbi = { b: await ujKeszulek(), c: await ujKeszulek(), d: await ujKeszulek(), e: await ujKeszulek() };
    const PA = 7943, PORT = { b: 7945, c: 7947, d: 7949, e: 7951 };
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const futok = [];
    const inditas = (hely, port) => {
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(port)],
        { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' });
      futok.push(o);
    };
    const tagE = async (hely) => /✔ tag/.test(await fut(hely, 'tagsag', helyben));
    try {
      await fut(a, 'koino', 'Zárt meghívó-próba', helyben);
      const K = await koinoNeve(a);
      inditas(a, PA);
      await varj(3000);
      const m1 = ((await fut(a, 'meghivo', 'Béla', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      const m2ki = await fut(a, 'meghivo', 'Dóra', 'kijelentem', helyben);
      const m2 = (m2ki.match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      const m2az = ((await fut(a, 'meghivok', helyben)).match(/^\s+([A-Za-z0-9_-]{16})\s+Dóra/m) ?? [])[1] ?? '';
      const visszavon = await fut(a, 'meghivo', 'visszavon', m2az, helyben);
      // a meghamisított: egy még AKTÍV meghívó (M3) titkának egy jele más — a felhasználtság itt nem fog meg semmit, csak a bizonyíték
      const m3 = ((await fut(a, 'meghivo', 'Edit', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      const j = JSON.parse(Buffer.from(m3.slice('koino-meghivo:2:'.length), 'base64url').toString('utf8'));
      j.s = (j.s[0] === 'A' ? 'B' : 'A') + j.s.slice(1);
      const hamis = 'koino-meghivo:2:' + Buffer.from(JSON.stringify(j), 'utf8').toString('base64url');
      await fut(tobbi.b, 'csatlakoz', m1, helyben);
      inditas(tobbi.b, PORT.b);
      let bTag = false;
      for (let i = 0; i < 40 && !bTag; i++) { await varj(1000); bTag = await tagE(tobbi.b); }
      await fut(tobbi.c, 'csatlakoz', m1, helyben);
      await fut(tobbi.d, 'csatlakoz', m2, helyben);
      await fut(tobbi.e, 'csatlakoz', hamis, helyben);
      for (const k of ['c', 'd', 'e']) inditas(tobbi[k], PORT[k]);
      // ⭐ (2026-12-10 — Éva Lea meghívóját kapta): az elfogyott meghívó KIMONDVA, mindkét oldalon — C (a felhasznált M1) és D (a
      // visszavont M2) `tagsag`-a megmondja, hogy kérjen sajátot; A listáján Béla meghívója mellett: egy MÁSIK belépő is próbálkozott
      // (C — B nem számít, az övé; D a visszavont meghívó saját meghívottja lehet: nem idegen). E (a hamis bizonyíték) semmit nem kap.
      const ELFOGYOTT = /már más felhasználta/;
      let cKi = '', dKi = '';
      for (let i = 0; i < 40 && !(ELFOGYOTT.test(cKi) && ELFOGYOTT.test(dKi)); i++) {
        await varj(1000);
        cKi = await fut(tobbi.c, 'tagsag', helyben);
        dKi = await fut(tobbi.d, 'tagsag', helyben);
      }
      await varj(3000);
      const lista = await fut(a, 'meghivok', helyben);
      const eKi = await fut(tobbi.e, 'tagsag', helyben);
      // ⭐ (Csaba, 2026-12-10: „nem szeretném, ha a háttérben dolgozzon feleslegessen egy koino”): C jelentkezése lezárult
      let cKer = null;
      try { cKer = JSON.parse(await readFile(join(tobbi.c, K ?? '', 'kerelmek.json'), 'utf8')); } catch { /* nincs */ }
      const jo = {
        b: bTag,
        visszavonva: /visszavontad/.test(visszavon),
        c: !/✔ tag/.test(cKi),
        d: !/✔ tag/.test(dKi),
        e: !/✔ tag/.test(eKi),
        lista: /Béla · felhasznált/.test(lista) && /Dóra · visszavont/.test(lista) && /Edit · aktív/.test(lista),
        cElfogyott: ELFOGYOTT.test(cKi),
        dElfogyott: ELFOGYOTT.test(dKi),
        eNem: !ELFOGYOTT.test(eKi),
        cLezarva: (cKer?.kesz ?? []).some((x) => x.eredmeny === 'a meghívó elfogyott')
          && !(cKer?.fuggo ?? []).some((x) => x.fajta === 'szelet' && (x.kopogtatok ?? []).length > 0),
        masik: /Béla · felhasznált[^\n]* · ⚠ 1 másik belépő is ezzel próbálkozott/.test(lista)
          && !/(Dóra|Edit) ·[^\n]*másik belépő/.test(lista)
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D122 kulcs: ' + JSON.stringify({ ...jo, lista: undefined, listaSzoveg: lista.slice(0, 300) }) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(1000);
      for (const h of [a, ...Object.values(tobbi)]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ A WINDOWSOS INDÍTÓ (elágazás 232 — a terepi lelet: a Termux-sor egy windowsos laptopon az első szónál megállt): a meghívó
// windowsos sora a letöltés után a `windows/telepit.ps1`-et, az pedig a `windows/indit.ps1`-et hívja a meghívóval. Itt az INDÍTÓT
// mérjük egy valódi meghívóval (a telepítő a Node-ot és az asztali ikont intézi — azt a gépen kézzel járjuk végig). A egy NYÍLT
// koino alapítója (őrjárat fut), kiállít egy meghívót; B-n az `indit.ps1 <meghívó>` fut (a böngésző nélkül): csatlakozik, elindítja
// a felületet és az őrjáratot (ugyanabban a konzolban), és A gépe MAGÁTÓL meghívja. A tagságot B-n UGYANAZ az indító kérdezi
// (`indit.ps1 tagsag` — az argumentumos út, ugyanazzal az adat-mappával). Viselkedést mérünk: B koinoja A-é, B tag, a felület és
// az őrjárat kimondta, hogy fut. Rontás: az indító nem csatlakozik a meghívóval → B-nek nincs koinoja, nem tag; nem indítja az
// őrjáratot → B nem tag; az argumentumos út nem a program parancsa → a tagság kérdése nem felel.
proba('⭐⭐ (Windowson) az indit.ps1 a meghívóval csatlakozik, elindítja a felületet és az őrjáratot — és A gépe magától meghívja',
  async () => {
    if (process.platform !== 'win32') { process.stdout.write('    (nem Windows — kihagyva)\n'); return true; }
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7957, PB = 7959, FB = 7973;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const INDITO = join(dirname(KOINO_JS), 'windows', 'indit.ps1');
    const bKornyezet = { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...helyben, KOINO_ORJARAT_PORT: String(PB),
      KOINO_FELULET_PORT: String(FB), KOINO_KOR: '0.05', KOINO_BONGESZO: 'nem',
      PATH: dirname(process.execPath) + ';' + (process.env.PATH ?? process.env.Path ?? '') };
    const psErvek = (...e) => ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', INDITO, ...e];
    let orjaratA = null;
    let inditoB = null;
    let bKimenet = '';
    try {
      await fut(a, 'koino', 'Windowsos indító-próba', helyben);
      orjaratA = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' });
      await varj(3000);
      const m = ((await fut(a, 'meghivo', 'Tábori Éva', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      inditoB = spawn('powershell.exe', psErvek(m), { env: bKornyezet, windowsHide: true });
      inditoB.stdout.on('data', (d) => { bKimenet += d; });
      inditoB.stderr.on('data', (d) => { bKimenet += d; });
      const tagsagB = () => new Promise((teljesul) => execFile('powershell.exe', psErvek('tagsag'),
        { env: bKornyezet, timeout: 30000, windowsHide: true }, (h, ki, hk) => teljesul(String(ki) + String(hk))));
      let tag = false;
      let utolso = '';
      for (let i = 0; i < 45 && !tag; i++) {
        await varj(1000);
        utolso = await tagsagB();
        tag = /✔ tag/.test(utolso);
      }
      const nevA = await koinoNeve(a);
      const jo = {
        koino: !!nevA && nevA === await koinoNeve(b),
        felulet: new RegExp('A felület fut\\. Nyisd meg ezt a címet:\\r?\\n  http://127\\.0\\.0\\.1:' + FB + '/\\?kulcs=').test(bKimenet),
        orjarat: new RegExp('Az őrjárat fut \\(' + PB + '-es kapu').test(bKimenet),
        tag
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        process.stderr.write('    (windowsos indító: ' + JSON.stringify({ ...jo, kimenet: bKimenet.slice(0, 900),
          tagsag: utolso.slice(0, 300) }) + ')\n');
      }
      return ok;
    } finally {
      // ⚠️ a fát kell leállítani: az indító a két program-folyamatot maga indítja (egy konzolban), a PowerShell leállítása nem
      // vinné magával őket
      if (inditoB?.pid) {
        await new Promise((t) => execFile('taskkill', ['/PID', String(inditoB.pid), '/T', '/F'], { windowsHide: true }, () => t()));
      }
      orjaratA?.kill();
      await varj(1500);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D122: A MEGHÍVÓ BIZONYÍTÉKA A KÉRELEM ÚTJÁN IS — két hálózat között a belépő első munkája a jelentkezés (MH6), egy
// KÉRELEM (a koino születése — ezt nem tagnak is kiadjuk), nem csere; a böngésző-próbán (2026-11-03) a belépő lapjának függő
// kérelmei is így vitték el az első munkákat. A egy ZÁRT koino alapítója (őrjárat fut), meghívót állít ki Ferencnek; F csatlakozik
// a meghívóval, a belépését kézi úton A-hoz juttatja (`kivisz` / `behoz`), és őrjárat NÉLKÜL egyetlen kérelmet küld A-nak (`hozd <a
// koino> <cím> <port>` — a zárt kapu `KELL`-t mond, F a `TAGSAG`-ban felel). Utána A-nál a meghívó azonnal felhasznált (a kérelem
// után A aláírja a meghívást — a belépése már nála van), és F őrjáratával tag lesz. Viselkedést mérünk (A meghívóinak listája, F
// `tagsag`-a). Ugyanígy G, aki a lapja kérését küldi (a gyökér fejléceit — ezt nem tagnak a zárt kapu elutasítja): a meghívása
// mégis aláíródik. Rontás: a `KELL`-re adott válasz nem viszi a bizonyítékot, a kiszolgáló kérelem-ága nem adja a kapunak, a
// szelet-kérelem nem kapja meg → a meghívó aktív marad; a kiszolgált szelet-kérelem, illetve az elutasított kérelem után nincs
// aláírás → igazolt marad (A háztartása 5 perces körrel csak az indulásakor írna alá).
// ⭐ (2026-12-10 — Éva Lea meghívóját kapta): AZ ELFOGYOTT MEGHÍVÓ A KÉRELEM ÚTJÁN. Utána H Gizella (már felhasznált) meghívójával
// kér: A elutasítja, és a `KESZ` megmondja neki, hogy a meghívó elfogyott (H `tagsag`-a kimondja), A listáján pedig Gizella sora
// mellett: „1 másik belépő”. J a SAJÁT meghívójával kétszer kér, a belépése nélkül (A-nál „igazolt” marad): a második kérése nem
// idegen próbálkozás — J nem kap „elfogyott”-at, és a listán nem jegyződik. Rontás: a `KESZ` nem viszi a jelet → H nem tudja meg;
// a saját meghívott nincs kivéve → J-t idegennek veszi.
proba('⭐⭐ D122: a meghívó bizonyítéka a kérelem útján is — egy kérelem (a jelentkezés) után a meghívás aláírva, csere nélkül',
  async () => {
    const a = await ujKeszulek();
    const f = await ujKeszulek();
    const g = await ujKeszulek();
    const h = await ujKeszulek();
    const jj = await ujKeszulek();
    const PA = 7953, PF = 7955;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const futok = [];
    // ⚠️ A őrjárata 5 perces körrel: a háztartása (ami szintén aláír) így csak az indulásakor fut — a kérelem utáni aláírás mérhető
    const inditas = (hely, port, perc = '0.05') => {
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', perc, String(port)],
        { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' });
      futok.push(o);
    };
    try {
      await fut(a, 'koino', 'Zárt kérelem-próba', helyben);
      const K = await koinoNeve(a);
      inditas(a, PA, '5');
      await varj(3000);
      const m = ((await fut(a, 'meghivo', 'Ferenc', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      const mg = ((await fut(a, 'meghivo', 'Gizella', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      const mj = ((await fut(a, 'meghivo', 'Jenő', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      for (const [hely, mh] of [[f, m], [g, mg]]) {
        await fut(hely, 'csatlakoz', mh, helyben);
        await fut(hely, 'kivisz', join(hely, 'belepes.jsonl'), 'sajat', helyben);
        await fut(a, 'behoz', join(hely, 'belepes.jsonl'), helyben);
      }
      const elotte = await fut(a, 'meghivok', helyben);
      // F: a jelentkezés alakja (a koino születése — kiszolgálják); G: a lap kérése (a gyökér fejlécei — nem tagnak elutasítják)
      // ⛔ külön-külön mérve: G kérelme után az aláírás F igazolt meghívását is aláírná (elfedné, ha F kérelme után nem írna alá)
      const hozd = await fut(f, 'hozd', K ?? '', '127.0.0.1', String(PA), helyben);
      await varj(1500);
      const kozben = await fut(a, 'meghivok', helyben);
      const gKer = await fut(g, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(PA), helyben);
      await varj(1500);
      const utana = await fut(a, 'meghivok', helyben);
      // ⭐ H Gizella felhasznált meghívójával; J a sajátjával kétszer (a belépése nélkül — „igazolt” marad)
      await fut(h, 'csatlakoz', mg, helyben);
      await fut(jj, 'csatlakoz', mj, helyben);
      const hKer = await fut(h, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(PA), helyben).catch((x) => String(x?.message ?? x));
      for (let i = 0; i < 2; i++) {
        await fut(jj, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(PA), helyben).catch(() => '');
        await varj(500);
      }
      await varj(1000);
      const elfogyas = await fut(a, 'meghivok', helyben);
      const hKi = await fut(h, 'tagsag', helyben);
      const jKi = await fut(jj, 'tagsag', helyben);
      inditas(f, PF);
      let fTag = false;
      for (let i = 0; i < 40 && !fTag; i++) { await varj(1000); fTag = /✔ tag/.test(await fut(f, 'tagsag', helyben)); }
      const jo = {
        nev: !!K,
        elotte: /Ferenc · aktív/.test(elotte) && /Gizella · aktív/.test(elotte),
        felhasznalt: /Ferenc · felhasznált/.test(kozben) && /Gizella · aktív/.test(kozben),
        elutasitottUtan: /Gizella · felhasznált/.test(utana),
        tag: fTag,
        hElfogyott: /már más felhasználta/.test(hKi),
        jNem: !/már más felhasználta/.test(jKi),
        lista: /Gizella · felhasznált[^\n]* · ⚠ 1 másik belépő is ezzel próbálkozott/.test(elfogyas)
          && /Jenő · igazolt/.test(elfogyas) && !/Jenő[^\n]*másik belépő/.test(elfogyas)
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D122 kérelem-út: ' + JSON.stringify({ ...jo, kozben: kozben.slice(0, 300), utana: utana.slice(0, 300), hozd: hozd.slice(0, 200),
        gKer: gKer.slice(0, 200), elfogyas: elfogyas.slice(0, 400), hKer: hKer.slice(0, 200), hKi: hKi.slice(0, 200) }) + ')\n');
      return ok;
    } finally {
      for (const o of futok) o.kill();
      await varj(1000);
      for (const x of [a, f, g, h, jj]) await rm(x, { recursive: true, force: true });
    }
  });

// ⭐ (2026-12-10 — Csaba: „azt sem szeretném, hogy ha ugyan azt az eszközt használná, több e-ember is, akkor azzok szabotálják
// egymást”): EGY KÉSZÜLÉK, EGY E-EMBER EGY KOINOBAN. A alapít, két meghívót állít ki (Béla, Dóra). X Béla meghívójával csatlakozik
// (belép, vár); utána Dóráéval: a program kérdez, és terminál nélkül nem ír felül (X meghívója Béláé marad); az `en-voltam`-mal
// Dóráéra cserél. Ugyanaz a meghívó újra (a telepítő sor ismét): nincs kérdés. A (az alapító, tag) bemásolja Béla meghívóját: nem
// használja fel (kimondva — A-nál nem íródik meghívó-fájl). Viselkedést mérünk (a kimenet és X meghívó-fájlja). Rontás: a kérdés
// kimarad → X meghívója kérdés nélkül cserélődik; a tag-védelem kimarad → A-nál meghívó-fájl íródik; az „ugyanaz a meghívó” kivétel
// kimarad → az újra bemásolt meghívó is kérdez.
proba('⭐ Egy készülék, egy e-ember egy koinoban — más meghívó csak kérdés után, tagnál nem használódik fel', async () => {
  const a = await ujKeszulek();
  const x = await ujKeszulek();
  const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
  const meghivom = async (h, k) => { try { return JSON.parse(await readFile(join(h, k, 'meghivom.json'), 'utf8')); } catch { return null; } };
  try {
    await fut(a, 'koino', 'Egy készülék próba', helyben);
    const K = await koinoNeve(a);
    const kiad = async (nev) => ((await fut(a, 'meghivo', nev, 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
    const mb = await kiad('Béla');
    const md = await kiad('Dóra');
    const elso = await fut(x, 'csatlakoz', mb, helyben);
    const masodik = await fut(x, 'csatlakoz', md, helyben);
    const masodikUtan = await meghivom(x, K);
    const harmadik = await fut(x, 'csatlakoz', md, 'en-voltam', helyben);
    const harmadikUtan = await meghivom(x, K);
    const ujra = await fut(x, 'csatlakoz', md, helyben);
    const aKi = await fut(a, 'csatlakoz', mb, helyben);
    const jo = {
      nev: !!K,
      elso: /Csatlakoztál/.test(elso),
      kerdez: /Te voltál\?/.test(masodik) && /Béla” meghívójával/.test(masodik) && !/Csatlakoztál/.test(masodik),
      nemIrtFelul: masodikUtan?.nev === 'Béla',
      enVoltam: harmadikUtan?.nev === 'Dóra' && /Csatlakoztál/.test(harmadik),
      ujraNemKerdez: /Csatlakoztál/.test(ujra) && !/Te voltál/.test(ujra),
      tagNem: /NEM használtam fel/.test(aKi) && (await meghivom(a, K)) === null
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (egy készülék: ' + JSON.stringify({ ...jo, masodik: masodik.slice(0, 300), harmadik: harmadik.slice(0, 200),
      ujra: ujra.slice(0, 200), aKi: aKi.slice(0, 200) }) + ')\n');
    return ok;
  } finally {
    for (const h of [a, x]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ M5 (a belépő megtalálása — a 2026-11-04-i terep lelete): AZ ÜTKÖZÉS ÚTJÁN JÖTT BIZONYÍTÉK. A terepen a meghívó és a belépő
// egy munkában egymástól kért; a meghívó engedett és kiszolgált (`kerelemAtvetele` — a ⑦ ütközés-javítása), a belépő ezen az úton
// bizonyította a meghívóját — és a belépő útja (a belépés elkérése, az automatikus meghívás) kimaradt, a meghívás két percet várt.
// Itt A egy zárt koino alapítója (őrjárat 5 perces körrel: a háztartása a próba alatt nem ír alá), meghívót állít ki Ferencnek; F
// csatlakozik, a belépését kézi úton A-hoz juttatja. A-nak FÜGGŐ törzs-kérelme van F felé; F őrjárat nélkül egy szelet-kérelmet
// küld A-nak (`hozd`). A munkában mindketten kérnek: F kérelme megy elöl (⭐⭐ D141 (KÜ1) óta a sors dönt — itt rögzítve: A „zzzz”, F „aaaa”), A enged
// és kiszolgál, F a `KELL` → `TAGSAG` körben bizonyítja a meghívót. ⭐ Viselkedést mérünk: A naplója kimondja az ütközést, és a
// meghívó a kérelem után azonnal FELHASZNÁLT (a meghívás aláírva). Rontás: a `kerelemAtvetele` nem futtatja a belépő útját → a
// meghívó „igazolt” marad.
proba('⭐⭐ M5: a meghívó bizonyítéka az ütközés útján — a meghívó enged, kiszolgál, és ugyanabban a munkában meg is hív',
  async () => {
    const a = await ujKeszulek();
    const f = await ujKeszulek();
    const PA = 7977, PF = 7979;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    let orjaratA = null;
    let naplo = '';
    try {
      await fut(a, 'koino', 'Ütközés-meghívó', helyben);
      const K = await koinoNeve(a);
      orjaratA = spawn(process.execPath, [KOINO_JS, 'orjarat', '5', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben, KOINO_SORS: 'zzzz' }, stdio: ['ignore', 'pipe', 'pipe'] });
      orjaratA.stdout.on('data', (x) => { naplo += x; });
      await varj(3000);
      const m = ((await fut(a, 'meghivo', 'Ferenc', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      await fut(f, 'csatlakoz', m, helyben);
      await fut(f, 'kivisz', join(f, 'belepes.jsonl'), 'sajat', helyben);
      await fut(a, 'behoz', join(f, 'belepes.jsonl'), helyben);
      // A függő törzs-kérelme F felé (az induló címéből) — a munkában A is kér
      await fut(a, 'tars', '127.0.0.1', String(PF), 'F', helyben);
      const felvetel = await fut(a, 'kerelem', 'torzs', K ?? '', helyben);
      const elotte = await fut(a, 'meghivok', helyben);
      const hozd = await fut(f, 'hozd', K ?? '', '127.0.0.1', String(PA), { ...helyben, KOINO_SORS: 'aaaa' });
      await varj(1500);
      const utana = await fut(a, 'meghivok', helyben);
      const tiszta = naplo.replace(/\x1b\[[0-9;]*m/g, '');
      const jo = {
        nev: !!K,
        fuggo: /FÜGGŐ KÉRELEM: torzs/.test(felvetel),
        elotte: /Ferenc · aktív/.test(elotte),
        utkozes: /a társ is kért \(torzs/.test(tiszta),
        felhasznalt: /Ferenc · felhasznált/.test(utana)
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (M5: ' + JSON.stringify({ ...jo, utana: utana.slice(0, 300), hozd: hozd.slice(0, 200) }) + ')\n'
        + '    (A napló: ' + tiszta.replace(/\s+/g, ' ').slice(-600) + ')\n');
      return ok;
    } finally {
      orjaratA?.kill();
      await varj(1000);
      for (const h of [a, f]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D141 (KÜ2 — Csaba, 2026-12-15: „már majden fél órája próbálják a kapcsolódást, és a beléptetést. … tudunk ezen valahogy
// gyórsítani?”): A BERAGADÓ ÜTKÖZÉS ÉS A GYORS KÖVETÉS. A terepen a telefon (a belépő) minden körben egy olyan kérést küldött a laptopnak,
// amit az nem szolgálhat ki, amíg a telefon nem tag (a lapja a gyökér fejléceit kérte), a laptop pedig a telefon belépését kérte — a két
// kör egyszerre indult (az órához igazítva), és a régi szabállyal a „fejlecek” mindig megelőzte a „szelet”-et: a laptop kérelme minden
// körben várt, a telefoné sosem teljesült. Itt a mag: A és B egy koino tagjai, mindkettő őrjárata ugyanazzal a kör-ütemmel fut (15 mp),
// és egymásra kopognak. B-nek egy KISZOLGÁLHATATLAN függő kérelme van A felé (egy nem létező törzs — minden körben újra kéri; a két perces
// újrapróbálás itt 8 mp, a kör alatt, mint élesben a két perc az öt alatt), A-nak egy kiszolgálható (a gyökér fejlécei B-től). A sorsa
// rögzítve úgy, hogy A MINDIG veszítsen (A „zzzz”, B „aaaa” — a terep esete). Viselkedést mérünk: A kérelme lemegy (a lemezén „megjött”)
// még az első két körben, a naplója kimondja az ütközést és a követést. Rontás: a követés kimarad (`kovetesKerese` azonnal visszatér) →
// A kérelme minden körben vár, a próba ideje alatt nem megy le → bukik.
proba('⭐⭐ D141 (KÜ2): a beragadó ütközés — B minden körben kiszolgálhatatlan kérelemmel nyit, A mindig veszít; a gyors követés a kör nélkül elviszi A kérelmét',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 8181, PB = 8183;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KERELEM_UJRAPROBA: '8000' };
    const futok = [];
    const naplo = { a: '', b: '' };
    const tiszta = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ');
    try {
      await fut(a, 'koino', 'Követés-próba', TAGOSITO);
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'p.jsonl'));
      await fut(b, 'behoz', join(a, 'p.jsonl'));
      await fut(a, 'tars', '127.0.0.1', String(PB), 'B');
      await fut(b, 'tars', '127.0.0.1', String(PA), 'A');
      for (const [hely, port, k, sors] of [[a, PA, 'a', 'zzzz'], [b, PB, 'b', 'aaaa']]) {
        const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.25', String(port)],
          { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben, KOINO_SORS: sors }, stdio: ['ignore', 'pipe', 'pipe'] });
        o.stdout.on('data', (x) => { naplo[k] += x; });
        futok.push(o);
      }
      // ⚠️ Mérve: az őrjárat ELSŐ köre az induláskor fut (nem az órához igazítva) — egy ütközés után a következő, már igazított kör
      // néha két másodpercen belül jött, és elvitte a kérelmet a követés nélkül is. Ezért a kérelmek csak az első körök után születnek
      // (a kör a kérelmek jegyzékét minden munkánál újraolvassa), és az igazított körök ütközését mérjük.
      await varj(20000);
      const kerelmek = async (hely) => JSON.parse(await readFile(join(await koinoMappa(hely), 'kerelmek.json'), 'utf8').catch(() => '{}'));
      // B kiszolgálhatatlan kérelme: egy nem létező entitás törzse (A nem tartja — minden körben újra)
      await fut(b, 'kerelem', 'torzs', 'N'.repeat(43), helyben);
      await fut(a, 'kerelem', 'fejlecek', 'gyoker', helyben);
      const elotte = { a: (await kerelmek(a)).fuggo?.length ?? 0, b: (await kerelmek(b)).fuggo?.length ?? 0 };
      const megjott = async () => ((await kerelmek(a)).kesz ?? []).some((x) => x.fajta === 'fejlecek' && /^megjött/.test(String(x.eredmeny)));
      const UTKOZES = /a társ is kért \(fejlecek/;
      const indul = Date.now();
      let kesz = false, utkozesMikor = null, keszMikor = null;
      for (let i = 0; i < 100 && !kesz; i++) {   // legfeljebb ~50 mp — három kör
        await varj(500);
        if (utkozesMikor === null && UTKOZES.test(tiszta(naplo.a))) utkozesMikor = Date.now();
        kesz = await megjott();
        if (kesz) keszMikor = Date.now();
      }
      await varj(5000);   // a követés sora (a kérelem lemehetett előtte is — a követés akkor is kopog, és a naplóba ír)
      const ta = tiszta(naplo.a);
      const utan = utkozesMikor !== null && keszMikor !== null ? Math.round((keszMikor - utkozesMikor) / 1000) : null;
      const jo = {
        fuggoVolt: elotte.a === 1 && elotte.b === 1,
        kesz,
        utkozes: utkozesMikor !== null,
        // ⭐ a lényeg: az ütközés után még a következő kör (15 mp) ELŐTT — nem a következő körben
        gyors: utan !== null && utan < 12,
        kovetes: /↻ \S+ követés: [\d.]+:\d+ — a kérelmünk az ütközésben várt/.test(ta)
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (D141 KÜ2: ' + JSON.stringify({ ...jo, utan, ido: Math.round((Date.now() - indul) / 1000) })
        + ')\n    (A napló: ' + ta.slice(-2500) + ')\n    (B napló: ' + tiszta(naplo.b).slice(-1200) + ')\n');
      else process.stdout.write('    (A kérelme az ütközés után ' + utan + ' mp-cel lement — a kör 15 mp)\n');
      return ok;
    } finally {
      for (const x of futok) x.kill();
      await varj(1000);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ M7 (a belépő megtalálása — Csaba, 2026-11-04: „a meghívott felületén értesítse a meghívottat, hogy a készüléke éppen próbálja
// felvenni az első kapcsolatot, és jelezhetné a próbálkozásokat is”): A BELÉPŐ SÁVJA. A egy zárt koino alapítója; az őrjárata
// elindul (a kapu portja a meghívóba kerül), A kiállít egy meghívót Ferencnek, aztán az őrjárata LEÁLL (a meghívó készüléke nem
// fut — mint a terepen, amíg a laptop alszik). F felülete beilleszti a meghívót: a sáv (`/api/csere-allapot` → `belepes`) azonnal
// „elfogadva”. F őrjárata elindul (egy próba-értesítővel, a beállítását nem érintjük — egy friss belépőnek nincs): amíg A nem fut,
// körönként egy próbálkozás („kopog”, legalább kettő, kapcsolat nélkül), és a címjegyzék-kör a meghívó készülék-témáján jelentkezett
// (a DHT itt nem érhető el: 0 gép — de az ideje feljegyezve). A őrjárata újra elindul ugyanazon a porton: F sávja előbb „kapcsolat”
// (a munka a meghívó készülékének tábla-aláírójával), aztán „tag” — és F készüléke értesít („Bent vagy”). ⭐ Viselkedést mérünk (F
// felületének válaszát és az értesítő naplóját). ⭐ És a KÉRELEM ÚTJA (a böngésző-próba lelete: az első munka a lap kérése volt, és a
// kérelem útján a társ tábla-kulcsát nem kapjuk meg): G a második meghívóval csatlakozik (parancsból), egy függő kérelmet vesz fel (a
// gyökér fejlécei — a zárt kapu nem tagnak elutasítja), és egy kézi `csere` ezt viszi A-hoz: G lemezén a kapcsolat feljegyezve, csere
// nélkül (a meghívó címéről ismerte fel). Rontás: (a) az elfogadás nem jegyez → a sáv üres; (b) a kör nem számol → nincs „kopog”;
// (c) a munka nem jegyzi a kapcsolatot → a kapcsolat ideje a tagságé (a tagság pótolja) → bukik; (d) a háztartás nem követi a
// belépést → nincs „tag”, nincs értesítés; (e) a jelentkezés nem jegyez → bukik; (f) a kérelem munkája nem jegyez → G-nél nincs
// kapcsolat; (g) a meghívó címei nem kerülnek a feljegyzésbe → ugyanígy. ⭐⭐ És az M4 (B4 (a)): F lemezén a jelentkezés kérelme a
// meghívó lejáratáig él (`meddig`), és a tagsággal lezárul. Rontás: (h) a `meddig` nem megy át → bukik; (i) a tagság nem zárja le
// → a jelentkezés függőben marad → bukik.
proba('⭐⭐ M7: a belépő sávja — elfogadva, kopog (amíg a meghívó készüléke nem fut), kapcsolat, bent vagy; és a készülék értesít',
  async () => {
    const a = await ujKeszulek();
    const f = await ujKeszulek();
    const g = await ujKeszulek();
    const PA = 7983, PF = 7985, FF = 7987;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const futok = [];
    let ff = null;
    const naplo = { a: '', f: '' };
    const orjaratA = () => {
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
      o.stdout.on('data', (x) => { naplo.a += x; });
      futok.push(o);
      return o;
    };
    try {
      const ertNaplo = join(f, 'ertesitesek-naplo.txt');
      const ertSzkript = join(f, 'ertesito.mjs');
      await writeFile(ertSzkript, "import { appendFileSync } from 'node:fs';\nappendFileSync(" + JSON.stringify(ertNaplo)
        + ", process.argv[2] + '|' + process.argv[3] + '\\n');\n", 'utf8');
      await fut(a, 'koino', 'Belépő-sáv próba', helyben);
      const elsoA = orjaratA();
      for (let i = 0; i < 30; i++) {
        if (JSON.parse(await readFile(join(await koinoMappa(a), 'csere.json'), 'utf8').catch(() => '{}'))?.kor?.port) break;
        await varj(500);
      }
      const m = ((await fut(a, 'meghivo', 'Ferenc', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      const mg = ((await fut(a, 'meghivo', 'Gizella', 'kijelentem', helyben)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      elsoA.kill();
      await varj(1500);
      ff = await feluletet(f, FF, helyben);
      const csat = await ff.hiv('/api/csatlakozas', { method: 'POST', body: JSON.stringify({ meghivo: m }) });
      const kep = async () => (await ff.hiv('/api/csere-allapot')).adat?.adatok?.belepes ?? null;
      const elfogadva = await kep();
      // M4: a jelentkezés kérelme a meghívó lejáratáig
      const fKerelmek = async () => JSON.parse(await readFile(join(f, String(csat.adat?.koino), 'kerelmek.json'), 'utf8').catch(() => '{}'));
      const jelentkezesE = (x) => x.fajta === 'szelet' && x.kulcs === csat.adat?.koino;
      const jelElotte = ((await fKerelmek()).fuggo ?? []).find(jelentkezesE) ?? null;
      const of = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PF)],
        { env: { ...process.env, KOINO_ADAT: f, KOINO_NAPLO: '', KOINO_ERTESITO: ertSzkript, ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
      of.stdout.on('data', (x) => { naplo.f += x; });
      futok.push(of);
      let kopog = null;
      for (let i = 0; i < 120; i++) {
        await varj(500);
        const k = await kep();
        if (k?.allapot === 'kopog' && k.kopogas?.szam >= 2 && k.jelentkezes) { kopog = k; break; }
      }
      // a meghívó készüléke újra fut — F sávja: kapcsolat, aztán bent
      orjaratA();
      // G: a kérelem útja — a második meghívóval csatlakozik, egy függő kérelem, és egy kézi csere viszi A-hoz
      await fut(g, 'csatlakoz', mg, helyben);
      await varj(2000);
      await fut(g, 'kerelem', 'fejlecek', 'gyoker', helyben);
      const gCsere = await fut(g, 'csere', helyben);
      const gAllapot = JSON.parse(await readFile(join(await koinoMappa(g), 'csere.json'), 'utf8').catch(() => '{}'));
      let bent = null;
      const latott = new Set();
      for (let i = 0; i < 120; i++) {
        await varj(500);
        const k = await kep();
        if (k?.allapot) latott.add(k.allapot);
        if (k?.allapot === 'tag') { bent = k; break; }
      }
      let ertesites = '';
      for (let i = 0; i < 20 && !/Bent vagy a koinoban/.test(ertesites); i++) {
        ertesites = await readFile(ertNaplo, 'utf8').catch(() => '');
        if (!/Bent vagy a koinoban/.test(ertesites)) await varj(500);
      }
      const jelUtana = await fKerelmek();
      const jo = {
        meghivo: m.length > 20 && csat.allapot === 200,
        elfogadva: elfogadva?.allapot === 'elfogadva' && Number.isFinite(elfogadva.elfogadva) && elfogadva.kopogas?.szam === 0
          && Number.isFinite(elfogadva.lejar),
        kopog: !!kopog && kopog.kapcsolat === null && Number.isFinite(kopog.kopogas.utolso),
        jelentkezett: !!kopog?.jelentkezes && Number.isFinite(kopog.jelentkezes.ido) && kopog.jelentkezes.gepek === 0,
        bent: !!bent && Number.isFinite(bent.kapcsolat) && bent.kapcsolat < bent.tag,
        ertesites: /koino — bent vagy\|Bent vagy a koinoban/.test(ertesites),
        kerelemUtja: Number.isFinite(gAllapot.belepes?.kapcsolat) && !gAllapot.belepes?.tag && !gAllapot.csere,
        m4meddig: !!jelElotte && jelElotte.meddig === elfogadva?.lejar,
        m4lezarva: !(jelUtana.fuggo ?? []).some(jelentkezesE) && (jelUtana.kesz ?? []).some((x) => jelentkezesE(x))
      };
      const ok = Object.values(jo).every(Boolean);
      const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ');
      if (!ok) process.stderr.write('    (M7: ' + JSON.stringify({ ...jo, elfogadva, kopog, bent, latott: [...latott], csat: csat.adat, g: gAllapot,
        jelElotte, jelUtana,
        gCsere: tiszta(gCsere).slice(-300) }).slice(0, 2000)
        + ')\n    (A napló: ' + tiszta(naplo.a).slice(-500) + ')\n    (F napló: ' + tiszta(naplo.f).slice(-700) + ')\n');
      return ok;
    } finally {
      if (ff) ff.folyamat.kill();
      for (const x of futok) x.kill();
      await varj(1000);
      for (const h of [a, f, g]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ M8 (a belépő megtalálása — a 87. mérés: a BEP 5 cetli elvész és hamisítódik, a BEP 44 megtalálható): A MEGHÍVÓ REKESZE. Két
// készülék egy hamis DHT-n (12 gép). A egy zárt koino alapítója, az őrjárata fut (a rekesz keresése 2 mp-enként — `KOINO_REKESZ_KOZ`),
// meghívót állít ki Ferencnek. ⭐ F a meghívót úgy kapja, hogy a meghívó címei egy halott címre mutatnak (mint két hálózat között: F nem
// éri el A-t), és a hamis DHT a BEP 5 bejelentéseket elnyeli (`bep5Elvesz` — a 87. mérés lelete: „tárolta”, de soha nem adja vissza;
// e nélkül a két gép a közös kereső-régió és gyökér-darab hirdetőiként is megtalálta egymást — a (c) rontás mérte) — A tehát CSAK a
// rekeszből találhatja meg F-et. F őrjárata a címjegyzék-körében kiírja a címeit a meghívó rekeszébe; A megtalálja, rákopog, a csere után
// meghívja. Viselkedést mérünk: F tag lesz; A meghívói között a rekesz feljegyezve (mikor jelentkezett); A felülete (`/api/meghivo/sajat`)
// a lapnak is kimondja (`koinoBelepes.jelentkezett`); F sávjának jelentkezése a rekesz gépeit mondja. Rontás: (a) F nem ír a rekeszbe;
// (b) A nem keresi; (c) A megtalálja, de nem veszi a kör céljai közé → F nem lesz tag; (d) az API nem adja → bukik.
proba('⭐⭐ M8: a meghívó rekesze — a belépő a BEP 44-en jelentkezik, a meghívó gépe megtalálja és rákopog; F tag lesz',
  () => meghivoRekeszProbaja());

// ⭐⭐ D124 ⑤: UGYANEZ AZ ÁTMENETBEN — F egy kitalált [1,2] alakú program (`KOINO_PROBAALAK=10`: a rekesz 2-es és 1-es, a meghívó
// 3-as és 2-es), A a mai (a rekesz 1-es, a meghívó 2-es). F a mai A 2-es meghívóját olvassa (a régit — a dátumig), és a rekesz
// MINDKÉT alakjába ír; A a régi (1-es) rekeszben találja meg — az éles úton (az őrjárat címjegyzék-köre és a rekesz-kör). Rontás:
// (a) a belépő csak a legújabb alakú rekeszbe ír → A nem találja, F nem lesz tag → bukik; (b) a meghívó-olvasó csak a legújabbat
// olvassa → F nem csatlakozik → bukik.
proba('⭐⭐ D124 ⑤: a meghívó rekesze az átmenetben — a kitalált [1,2] belépő a mai meghívó 2-es meghívóját olvassa, és a rekesz mindkét alakjába ír: a mai meghívó gép a régi alakúban találja meg; F tag lesz',
  () => meghivoRekeszProbaja({ portok: [8041, 8043, 8045], fKornyezet: { KOINO_PROBAALAK: '10' } }));

// ⭐⭐ D124 ⑤: ÉS FORDÍTVA — A, a meghívó gép a kitalált [1,2] (a rekeszt a 2-esben és az 1-esben is nézi), F a mai (csak az 1-esbe
// ír): A a régi alakúban találja meg. ⚠️ A meghívót a program csak a LEGÚJABB alakban írja (A-é a 3-as — a telepítő sor a
// legújabb programot hozza); a mai F a 3-ast nem olvasná („újabb programmal készült — frissíts”), ezért a próba a meghívó előtagját a
// mai alakra írja át (a kitalált 3-as törzse ugyanaz). Rontás: a meghívó gép csak a legújabb alakú rekeszt nézi → nem találja F-et,
// F nem lesz tag → bukik.
proba('⭐⭐ D124 ⑤: a meghívó rekesze az átmenetben, fordítva — a kitalált [1,2] meghívó gép a mai belépőt a régi alakú rekeszben találja meg; F tag lesz',
  () => meghivoRekeszProbaja({ portok: [8047, 8049, 8051], aKornyezet: { KOINO_PROBAALAK: '10' }, fElotag: 'koino-meghivo:2:' }));

/**
 * ⭐ M8 (és a D124 ⑤ átmenete): a meghívó rekeszének próbája — `aKornyezet` a meghívó gép, `fKornyezet` a belépő folyamataié (a
 * kitalált alakhoz); `fElotag`: a belépőnek adott meghívó előtagja (alapból amit A kiírt).
 */
async function meghivoRekeszProbaja({ portok = [7989, 7991, 7993], aKornyezet = {}, fKornyezet = {}, fElotag = null } = {}) {
  {
    const { hamisHalozat } = await import('./dhtProba.js');
    const a = await ujKeszulek();
    const f = await ujKeszulek();
    const [PA, PF, FA] = portok;
    const halo = await hamisHalozat(12, { bep5Elvesz: true });
    const helyben = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap',
      KOINO_REKESZ_KOZ: '2000' };
    const aHelyben = { ...helyben, ...aKornyezet };
    const fHelyben = { ...helyben, ...fKornyezet };
    const futok = [];
    let fa = null;
    const naplo = { a: '', f: '' };
    const inditas = (hely, port, kulcs) => {
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(port)],
        { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...(kulcs === 'f' ? fHelyben : aHelyben) },
          stdio: ['ignore', 'pipe', 'pipe'] });
      o.stdout.on('data', (x) => { naplo[kulcs] += x; });
      futok.push(o);
    };
    try {
      await fut(a, 'koino', 'Rekesz-próba', aHelyben);
      const K = await koinoNeve(a);
      inditas(a, PA, 'a');
      for (let i = 0; i < 30; i++) {
        if (JSON.parse(await readFile(join(await koinoMappa(a), 'csere.json'), 'utf8').catch(() => '{}'))?.kor?.port) break;
        await varj(500);
      }
      const m = ((await fut(a, 'meghivo', 'Ferenc', 'kijelentem', aHelyben)).match(/koino-meghivo:\d+:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      // F nem éri el A-t: a meghívó címei egy halott címre cserélve (a meghívó nem aláírt — a bizonyíték a titok)
      const ELOTAG = (m.match(/^koino-meghivo:\d+:/) ?? ['koino-meghivo:2:'])[0];
      const j = m ? JSON.parse(Buffer.from(m.slice(ELOTAG.length), 'base64url').toString('utf8')) : {};
      const vak = (fElotag ?? ELOTAG) + Buffer.from(JSON.stringify({ ...j, c: [['127.0.0.1', 9]] }), 'utf8').toString('base64url');
      await fut(f, 'csatlakoz', vak, fHelyben);
      // a régi (BEP 5) jelentkezés megvan — de a hamis DHT elnyeli (fent)
      const ny = JSON.parse(await readFile(join(await koinoMappa(f), 'kerelmek.json'), 'utf8').catch(() => '{}'));
      const voltJelentkezes = (ny.fuggo ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === K);
      inditas(f, PF, 'f');
      let tag = false;
      for (let i = 0; i < 90 && !tag; i++) {
        await varj(1000);
        tag = /✔ tag/.test(await fut(f, 'tagsag', fHelyben));
      }
      const meghivok = JSON.parse(await readFile(join(await koinoMappa(a), 'meghivok.json'), 'utf8').catch(() => '[]'));
      const rekesz = meghivok.find((x) => x.nev === 'Ferenc')?.rekesz ?? null;
      const fAllapot = JSON.parse(await readFile(join(await koinoMappa(f), 'csere.json'), 'utf8').catch(() => '{}'));
      fa = await feluletet(a, FA, aHelyben);
      const lista = (await fa.hiv('/api/meghivo/sajat')).adat?.meghivok ?? [];
      const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ');
      const jo = {
        meghivo: !!K && m.length > 20 && voltJelentkezes,
        tag,
        rekesz: Number.isFinite(rekesz?.talalt) && rekesz.cimek >= 1,
        aNaplo: /Ferenc jelentkezett a meghívóm rekeszében — kopogok rá/.test(tiszta(naplo.a)),
        fNaplo: /a meghívóm rekeszébe kiírtam a címeimet \([1-9]\d* gép tárolta\)/.test(tiszta(naplo.f)),
        lap: Number.isFinite(lista.find((x) => x.meghivottNev === 'Ferenc')?.koinoBelepes?.jelentkezett),
        fSav: (fAllapot.belepes?.jelentkezes?.gepek ?? 0) > 0
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (M8: ' + JSON.stringify({ ...jo, rekesz, lista: lista.slice(0, 2), fBelepes: fAllapot.belepes }).slice(0, 1600)
        + ')\n    (A napló: ' + tiszta(naplo.a).slice(-700) + ')\n    (F napló: ' + tiszta(naplo.f).slice(-700) + ')\n');
      return ok;
    } finally {
      if (fa) fa.folyamat.kill();
      for (const x of futok) x.kill();
      halo.bezar();
      await varj(1000);
      for (const h of [a, f]) await rm(h, { recursive: true, force: true });
    }
  }
}

// ⭐⭐ M3 (a) (B3 — a 87. mérés után: „csak a kudarc-számláló”): A KOPOGTATÓK ZAJA. A 2026-11-04-i terepen a meghívó készülék-témáján
// a DHT szinte csak zajt adott (a bejelentést figyelő gépek címét), és a meghívó minden körben rájuk is kopogott. Itt A egy koino
// alapítója egy hamis DHT-n (12 gép), és egy „figyelő” a készülék-témáján bejelent egy halott címet (127.0.0.1:9). A őrjárata a
// címjegyzék-körben megtalálja („kérő vár rám”), körönként rákopog — és ⭐ 3 sikertelen kör után 6 órára kihagyja. Viselkedést mérünk:
// A csere-állapotában a kör céljainak száma 1-ről 0-ra esik (más célja nincs), és a napló kimondja. Rontás: a kör eredménye nem jut
// el a számlálóig → a cél marad → bukik.
proba('⭐⭐ M3 (a): a kopogtatók zaja — a 3 kör óta néma kopogtató címet az őrjárat 6 óráig kihagyja',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const { dhtKliens } = await import('../js/csere/dht.js');
    const { keszulekKopogtatoTemaja } = await import('../js/csere/cimjegyzek.js');
    const a = await ujKeszulek();
    const PA = 7995;
    const halo = await hamisHalozat(12);
    const helyben = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    let oa = null;
    let naplo = '';
    try {
      await fut(a, 'koino', 'Zaj-próba', helyben);
      const K = await koinoNeve(a);
      await fut(a, 'tabla', helyben);   // a tábla-kulcs (a készülék-téma ebből)
      const alairo = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
      // a „figyelő”: egy halott cím a készülék-témán
      const kliens = await dhtKliens({ belepok: [halo.belepo(0)] });
      let bejelentve = 0;
      try { bejelentve = (await kliens.bejelent(keszulekKopogtatoTemaja(K, alairo), 9)).tarolta ?? 0; } finally { kliens.bezar(); }
      oa = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
      oa.stdout.on('data', (x) => { naplo += x; });
      const celok = [];
      let kiesett = false;
      for (let i = 0; i < 80 && !kiesett; i++) {
        await varj(500);
        const k = JSON.parse(await readFile(join(await koinoMappa(a), 'csere.json'), 'utf8').catch(() => '{}'))?.kor;
        if (k && Number.isInteger(k.celok) && k.vege && (celok.at(-1)?.vege !== k.vege)) celok.push({ vege: k.vege, celok: k.celok });
        kiesett = celok.some((c) => c.celok === 1) && /kopogtató címen 3 kör óta nem nyílt rés/.test(naplo)
          && celok.at(-1).celok === 0;
      }
      const tiszta = naplo.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ');
      const jo = {
        elokeszites: !!K && !!alairo && bejelentve > 0,
        kero: /1 kérő vár rám/.test(tiszta),
        kopogott: celok.filter((c) => c.celok === 1).length >= 1,
        kiesett
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (M3 (a): ' + JSON.stringify({ ...jo, celok: celok.slice(-8) }) + ')\n    (A napló: '
        + tiszta.slice(-700) + ')\n');
      return ok;
    } finally {
      oa?.kill();
      halo.bezar();
      await varj(1000);
      await rm(a, { recursive: true, force: true });
    }
  });

// ⭐⭐ D118 (②b): A KAPU KOINO-SZABÁLYA a parancssoron és a cserén. Az A a szülőben ír egy gondolatot a gyermek születése
// ELŐTT és egyet UTÁNA; a szülő kivitele a gyermekbe behozva csak az elsőt adja (a második a szülő jelene — „másik koinoé”),
// és a csere (két „mindent” készülék) ugyanígy viszi tovább a B-nek. Viselkedést mérünk (a két lemezt). ⚠️ A számítás még
// nem veszi figyelembe a múltat (a ③) — itt csak az, hogy a múlt odaér, a jelen nem.
proba('⭐⭐ D118 (②b): a szülő vágás előtti múltja a gyermek tárába kerül — a kézi úton és a cserén is —, a vágás utáni nem',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    try {
      await fut(a, 'koino', 'Nyílt szülő', TAGOSITO);
      await fut(a, 'gondolat', 'ELOTTE');
      await fut(a, 'koino', 'Nyílt gyermek', 'szulo=sajat', TAGOSITO, G);
      const C = await koinoNeve(a, 'gyermek');
      if (!C) return false;
      await fut(a, 'gondolat', 'UTANA');
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      const behozas = await fut(a, 'behoz', join(a, 'szulo.jsonl'), G);
      await fut(a, 'kiszolgalas', 'mindent', G);
      await fut(b, 'csatlakoz', C, G);
      await fut(b, 'kiszolgalas', 'mindent', G);
      await csereKor(a, b, 7800, G);
      const cimek = async (hely) => (await readFile(join(hely, C, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n')
        .filter(Boolean).map((x) => JSON.parse(x)).filter((e) => e.tipus === 'GondolatLetrehozas').map((e) => e.adat?.cim);
      const aCimek = await cimek(a);
      const bCimek = await cimek(b);
      const ok = aCimek.includes('ELOTTE') && !aCimek.includes('UTANA') && /MÁSIK koinoé/.test(behozas)
        && bCimek.includes('ELOTTE') && !bCimek.includes('UTANA');
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ aCimek, bCimek, behozas: behozas.slice(-300) }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D118 (③): A KÉT RÉTEG a parancssoron. A szülőben A (az alapító) és B (meghívott tag) ír egy-egy gondolatot; A
// létrehozza a gyermeket, és a szülő múltját behozza. A gyermek képében A gondolata él (a létrehozó a születésével bekapcsolódik
// — a pontja vele jön), B-é nem (nem bekapcsolódott: a súlya nem jön — D118/1); és A új pontja a gyermekben átmegy (a bemondott
// összege a hozott pontjait is tartalmazza). Viselkedést mérünk: a gyermek kiszámolt állapotát (a gondolatok listáját) és a
// lemezt, nem a kiírt üzenetet.
proba('⭐⭐ D118 (③): a gyermek képe — a létrehozó hozott pontja él, a nem bekapcsolódóé nem; a létrehozó új pontja a hozottakkal együtt számít',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    try {
      await fut(a, 'koino', 'Két réteg', TAGOSITO);
      await taggaTesziKeszulek(a, b);
      const x = azonosito(await fut(a, 'gondolat', 'XALAP'), 'Létrejött:');
      await fut(a, 'gondolat', 'WALAP');   // ⚠️ egy második hozott pont — enélkül a régi (csak gyermekbeli) szűrő is 150-et mondana
      await fut(b, 'gondolat', 'YNEMK');
      await fut(b, 'kivisz', join(b, 'b.jsonl'), 'sajat');
      await fut(a, 'behoz', join(b, 'b.jsonl'));
      const szuloAllapot = await fut(a);
      await fut(a, 'koino', 'Két réteg gyermeke', 'szulo=sajat', TAGOSITO, G);
      const C = await koinoNeve(a, 'gyermek');
      // ⭐ ④b: a létrehozó a születésével bekapcsolódik — a hozott múltja (az első kitöltés) azonnal a gyermekben
      const kozvetlenul = await fut(a, G);
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(a, 'behoz', join(a, 'szulo.jsonl'), G);
      const elotte = await fut(a, G);
      const pont = await fut(a, 'pont', x, '150', G).catch((h) => String(h?.message ?? h));
      const utana = await fut(a, G);
      const lemez = (await readFile(join(a, C, 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean).map((l) => JSON.parse(l));
      const ujPont = lemez.filter((e) => e.tipus === 'TudatpontRendezes' && esemenyKoinojaSzerint(e) === C).at(-1);
      const ok = /XALAP/.test(szuloAllapot) && /YNEMK/.test(szuloAllapot) && /XALAP/.test(kozvetlenul)
        && lemez.some((e) => e.adat?.cim === 'YNEMK')            // a múltja odaért (②b) …
        && /XALAP/.test(elotte) && !/YNEMK/.test(elotte)      // … de a súlya nem (③)
        && /Tudatpont beállítva: 150/.test(pont) && ujPont?.adat?.pont === 150 && ujPont.adat.kiosztva === 250
        && /XALAP/.test(utana);
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ szuloAllapot: szuloAllapot.slice(0, 600),
        elotte: elotte.slice(0, 600), pont, ujPont: ujPont?.adat }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D118 (④b): A BEKAPCSOLÓDÁS a parancssoron, két készüléken. B (a szülő meghívott tagja) a szülőben ír egy gondolatot; A
// létrehozza a gyermeket; B a gyermek születését fájlból kapja, és bekapcsolódik (`bekapcsolodas`): ⭐ D127 — a szülőben semmi nem
// íródik (ott megmarad a teljes súlyával, és tovább dolgozik — KÖ3), a gyermekben a bekapcsolódás és a hozott múlt. A csere után A gyermekbeli képe is látja B gondolatát B pontjával (a súly a bekapcsolódással
// jött), B a gyermekben tag. A nem tag nem bekapcsolódhat; a kisebb keretbe (50) a hozott 100 pont elhagyás nélkül nem fér (KZ3).
// Viselkedést mérünk: a két lemezt és a másik készülék kiszámolt állapotát.
proba('⭐⭐ D118 (④b), D127: a bekapcsolódás két készüléken — a szülőben B megmarad (a pontjával, és tovább ír), a gyermekben a bekapcsolódás és a hozott múlt; a csere után a másik készülék is B súlyával számol',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const c = await ujKeszulek();
    const e = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    try {
      await fut(a, 'koino', 'Bekapcsolódó szülő');   // ⛔ D131: zárt — a próba maga intézi a tagságot (B, E tag; C szándékosan nem)
      const P = await koinoNeve(a);
      await taggaTesziKeszulek(a, b);
      await taggaTesziKeszulek(a, e, 'e');                      // ⑤b: E a szülő tagja — nem bekapcsolódik
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo.jsonl'));            // B a szülő születését is ismeri (a tagsága így bizonyítható)
      const y = azonosito(await fut(b, 'gondolat', 'YBTOL'), 'Létrejött:');
      // ⭐ A is pontot tesz Y-ra (a vágás előtt): az ő pont-eseménye Y szeletében van, de nem B láncában — B gyermekbeli
      // tárába csak a SZELET kitöltése hozhatja (a próba ettől nem vak a szelet-kitöltésre).
      await fut(b, 'kivisz', join(b, 'b.jsonl'), 'sajat');
      await fut(a, 'behoz', join(b, 'b.jsonl'));
      await fut(a, 'pont', y, '50');
      await fut(a, 'kivisz', join(a, 'szulo2.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo2.jsonl'));
      // C a szülőben belép (a vágás előtt), de senki nem hívja meg — nem tag
      await fut(c, 'behoz', join(a, 'szulo.jsonl'));
      await fut(c, 'belep');
      await fut(a, 'koino', 'Bekapcsolódó gyermek', 'szulo=sajat', G);
      const K = await koinoNeve(a, 'gyermek');
      await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
      await fut(b, 'behoz', join(a, 'gyermek.jsonl'), G);       // a becenév magától a gyermeké
      // a nem tag (C) a szülő születését ismeri, de nem bekapcsolódhat
      await fut(c, 'behoz', join(a, 'gyermek.jsonl'), G);
      const nemTag = await fut(c, 'bekapcsolodas', 'gyermek').catch((h) => String(h?.message ?? h));
      // ⭐ ⑤b: E nem bekapcsolódik, a gyermekben belép (a szülőbeli múltja a gyermek tárában is ott van): a gyermekbeli lánca 1-ről
      // indul — és utána nem bekapcsolódhat (a bekapcsolódás a láncának első eseménye lenne)
      await fut(e, 'behoz', join(a, 'szulo.jsonl'));
      await fut(e, 'behoz', join(a, 'gyermek.jsonl'), G);
      await fut(e, 'kivisz', join(e, 'e-szulo.jsonl'), 'sajat');
      await fut(e, 'behoz', join(e, 'e-szulo.jsonl'), G);
      await fut(e, 'belep', G);
      const eBekapcsolodas = await fut(e, 'bekapcsolodas', 'gyermek').catch((h) => String(h?.message ?? h));
      // a kisebb keretű gyermekbe (50) B hozott 100-a nem fér (A, a létrehozó, 50-et hoz — az még befér)
      await fut(a, 'koino', 'Kicsi gyermek', 'szulo=sajat', 'tudatpontKeret=50', { KOINO_AZONOSITO: 'kicsi' });
      await fut(a, 'kivisz', join(a, 'kicsi.jsonl'), { KOINO_AZONOSITO: 'kicsi' });
      await fut(b, 'behoz', join(a, 'kicsi.jsonl'), { KOINO_AZONOSITO: 'kicsi' });
      const kicsi = await fut(b, 'bekapcsolodas', 'kicsi').catch((h) => String(h?.message ?? h));
      // B bekapcsolódik
      const bekapcsolodas = await fut(b, 'bekapcsolodas', 'gyermek', join(b, 'bekapcsolodas.jsonl'));   // a kézi út: fájlba is
      // ⚠️ A szelet kitöltése a CSERE ELŐTT mérve (a csere A saját kitöltéséből is elhozná A pontját).
      const bKElotte = (await readFile(join(b, await koinoNeve(a, 'gyermek'), 'esemenyek.jsonl'), 'utf8').catch(() => ''))
        .split('\n').filter(Boolean).map((x) => JSON.parse(x));
      await fut(a, 'kiszolgalas', 'mindent', G);
      await fut(b, 'kiszolgalas', 'mindent', G);
      await csereKor(a, b, 7801, G);
      const lemez = async (hely, koino) => (await readFile(join(hely, koino, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n')
        .filter(Boolean).map((x) => JSON.parse(x));
      const bP = await lemez(b, P);
      const bK = await lemez(b, K);
      const aK = await lemez(a, K);
      const bSzerzo = bK.find((e) => e.tipus === 'Bekapcsolodas')?.szerzo;
      const aSzerzo = aK.find((e) => e.tipus === 'KoinoLetrehozas' && e.azonosito === K)?.szerzo;
      const aAllapot = await fut(a, G);
      // a kézi út: egy harmadik készülék a fájlból (a gyermek születés-lánca, a kitöltés, a bekapcsolódás)
      const d = await ujKeszulek();
      await fut(d, 'behoz', join(b, 'bekapcsolodas.jsonl'));
      const dK = await lemez(d, K);
      await rm(d, { recursive: true, force: true });
      const bTagsag = await fut(b, 'tagsag', G);
      const eK = await lemez(e, K);
      const eBe = eK.find((x) => x.tipus === 'Belepes' && x.koino === K);
      // ⭐ ⑤a: B a hozott gondolatát a gyermekben TARTJA (a vállalása a hozott pontjaiból — nincs „nem tartod”)
      const bAllapot = await fut(b, G);
      const bY = (bAllapot.match(/YBTOL[^\n]*\n[^\n]*/) ?? [''])[0];
      // ⭐ ⑤a: a hozott gondolat kereső-bejegyzése (az ős eseményeivel) — B felajánlja fájlban, A a kereső-tárába veszi
      const felajanl = await fut(b, 'kereso', 'felajanl', join(b, 'kereso.jsonl'), G);
      const keresoBe = await fut(a, 'kereso', 'behoz', join(b, 'kereso.jsonl'), G);
      // ⭐⭐ D127 (KÖ3): B a SZÜLŐBEN megmaradt — a pontja ott is áll, és tovább dolgozhat (egy új gondolat a szülőben)
      const bSzuloElotte = await fut(b);
      const utana = await fut(b, 'gondolat', 'UTANA a szuloben');
      const bSzuloUtana = await fut(b);
      if (!/YBTOL[\s\S]*?a tiéd: 100/.test(bSzuloElotte) || !/UTANA a szuloben/.test(bSzuloUtana)) {
        process.stderr.write('    (KÖ3 — a szülőben: ' + JSON.stringify({ elotte: bSzuloElotte.slice(0, 600), utana: utana.slice(-200) }) + ')\n');
      }
      const ok = /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas) && /megmaradsz/.test(bekapcsolodas) && !!bSzerzo
        && bP.every((e) => e.tipus !== 'Kikoltozes')
        && /YBTOL[\s\S]*?a tiéd: 100/.test(bSzuloElotte) && /UTANA a szuloben/.test(bSzuloUtana)
        && bK.some((e) => e.adat?.cim === 'YBTOL') && aK.some((e) => e.tipus === 'Bekapcsolodas' && e.szerzo === bSzerzo)
        && bKElotte.some((e) => e.tipus === 'TudatpontRendezes' && e.szerzo === aSzerzo && e.adat?.pont === 50)   // a szelet kitöltése
        && aK.some((e) => e.adat?.cim === 'YBTOL')
        && /YBTOL[\s\S]*?összes pont: 150/.test(aAllapot)
        && /bekapcsolódott/.test(bTagsag) && dK.some((e) => e.tipus === 'Bekapcsolodas' && e.szerzo === bSzerzo)
        && /összes pont/.test(bY) && !/nem tartod/.test(bY)
        && /gondolataim [1-9]\d* bejegyzése/.test(felajanl) && /[1-9]\d* új bejegyzés/.test(keresoBe) && !/ELUTASÍTVA/.test(keresoBe)
        && dK.some((e) => e.adat?.cim === 'YBTOL')
        && /tagságod itt nem bizonyítható/.test(nemTag) && (await lemez(c, K)).every((e) => e.tipus !== 'Bekapcsolodas')
        && /nem férnek a gyermek keretébe/.test(kicsi)
        && eBe?.sorszam === 1 && (eBe?.elozo ?? null) === null
        && eK.some((x) => x.tipus === 'Belepes' && x.koino === P && x.szerzo === eBe?.szerzo)   // a múlt ott van (nem vak)
        && /már van saját láncod/.test(eBekapcsolodas);
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ bekapcsolodas, nemTag, kicsi, aAllapot: aAllapot.slice(0, 700),
        bTagsag: bTagsag.slice(0, 200), bY, felajanl, keresoBe, eBekapcsolodas, eBe: eBe ? [eBe.sorszam, eBe.elozo] : null }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b, c, e]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D132 (KV1 (A)): A SZÜLŐ MINDEN TAGJA BEKAPCSOLÓDHAT — a születés után felvett is
// ===================================
//
// A létrehozza a gyermeket; UTÁNA F a szülő tagja lesz (A meghívja). F a paranccsal bekapcsolódik: a lánc-pontja nincs (a vágás
// előtt nem volt eseménye a szülőben) — a gyermekbeli lánca elölről indul (1. sorszám, előző nélkül, `lanc: null`), a gyermekben
// tag; a cserén A is tagnak ismeri (a felmutatott bekapcsolódással), és A tárába átjut a bekapcsolódása.
// Rontás: a régi hiba vissza (`bekapcsolodasElokeszitese`: „A vágáskor még nem voltál a szülőben”) → F nem kapcsolódhat be → bukik.
proba('⭐⭐ D132 (KV1 (A)): a gyermek születése UTÁN felvett e-ember a paranccsal bekapcsolódik — lánc-pont nélkül, a gyermekben tag, a cserén a másik is annak ismeri',
  async () => {
    const a = await ujKeszulek();
    const f = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    try {
      await fut(a, 'koino', 'Késő szülő');
      const P = await koinoNeve(a);
      await fut(a, 'gondolat', 'ELOTTE a szuloben');
      await fut(a, 'koino', 'Késő gyermek', 'szulo=sajat', G);
      const K = await koinoNeve(a, 'gyermek');
      // F a gyermek születése UTÁN lesz a szülő tagja
      await varj(20);
      await taggaTesziKeszulek(a, f, 'f');
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(f, 'behoz', join(a, 'szulo.jsonl'));
      await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
      await fut(f, 'behoz', join(a, 'gyermek.jsonl'), G);
      const bekapcsolodas = await fut(f, 'bekapcsolodas', 'gyermek').catch((h) => String(h?.message ?? h));
      const lemez = async (hely, koino) => (await readFile(join(hely, koino, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n')
        .filter(Boolean).map((x) => JSON.parse(x));
      const fBek = (await lemez(f, K)).find((e) => e.tipus === 'Bekapcsolodas');
      const fTagsag = await fut(f, 'tagsag', G);
      await fut(a, 'kiszolgalas', 'mindent', G);
      await fut(f, 'kiszolgalas', 'mindent', G);
      await csereKor(a, f, 7807, G);
      const aK = await lemez(a, K);
      const ok = /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas) && /a gyermekbeli láncod elölről indul/.test(bekapcsolodas)
        && !!fBek && fBek.sorszam === 1 && (fBek.elozo ?? null) === null && fBek.adat?.lanc === null && fBek.adat?.szulo === P
        && /bekapcsolódott/.test(fTagsag)
        && aK.some((e) => e.tipus === 'Bekapcsolodas' && e.azonosito === fBek.azonosito);
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ bekapcsolodas: bekapcsolodas.slice(-500),
        fBek: fBek ? [fBek.sorszam, fBek.elozo, fBek.adat?.lanc] : null, fTagsag: fTagsag.slice(0, 300),
        aBek: aK.filter((e) => e.tipus === 'Bekapcsolodas').length }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, f]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D132 (KV8 (A)): a profilt kérő szülőből (név, település) a profilt kérő gyermekbe (név): B a szülőben profillal, A
// tanúsításával tag; a bekapcsolódása a szülő kötelező mezőit viszi (`szuloProfil`), így a gyermekben tanúsítás nélkül tag.
// Rontás: a program a `szuloProfil`-t nem írja → a gyermekben B nem tag (a gyermek profilt kér, a fedés nem látszik) → bukik.
proba('⭐⭐ D132 (KV8 (A)): profilt kérő szülőből profilt kérő gyermekbe — a bekapcsolódás a szülő mezőit viszi, a szülőbeli tanúsítás átjön, a gyermekben tag',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(a, 'koino', 'Profilos szülő', 'profil=nev,telepules');
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo.jsonl'));
      const horgony = teljesAzonosito(await fut(b, 'belep'));
      await fut(b, 'profil', 'nev=Béla Bekapcsoló', 'telepules=Pécs');
      await fut(b, 'kivisz', join(b, 'b.jsonl'), horgony);
      await fut(a, 'behoz', join(b, 'b.jsonl'));
      await fut(a, 'meghiv', horgony);
      await fut(a, 'kivisz', join(a, 'meghivas.jsonl'), horgony);
      await fut(b, 'behoz', join(a, 'meghivas.jsonl'));
      const bSzulo = tiszta(await fut(b, 'tagsag'));
      await fut(a, 'koino', 'Profilos gyermek', 'szulo=sajat', 'profil=nev', G);
      const K = await koinoNeve(a, 'gyermek');
      await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
      await fut(b, 'behoz', join(a, 'gyermek.jsonl'), G);
      const bekapcsolodas = await fut(b, 'bekapcsolodas', 'gyermek').catch((h) => String(h?.message ?? h));
      const bBek = (await readFile(join(b, K, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x)).find((e) => e.tipus === 'Bekapcsolodas');
      const tagsag = tiszta(await fut(b, 'tagsag', G));
      const ok = /✔ tag/.test(bSzulo) && /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas)
        && JSON.stringify(bBek?.adat?.szuloProfil ?? null) === '["nev","telepules"]' && /✔ tag\s+bekapcsolódott/.test(tagsag);
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ bSzulo: bSzulo.slice(0, 200),
        bekapcsolodas: bekapcsolodas.slice(-300), szuloProfil: bBek?.adat?.szuloProfil ?? null, tagsag: tagsag.slice(0, 300) }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D132 (KV8 (A), ①c1): a profilt NEM kérő szülőből a profilt kérő gyermekbe. B bekapcsolódik — a parancs előre kimondja, hogy
// tanúsítás kell, és B a gyermekben még nem tag; B megadja ott a profilját, A (a gyermek tagja) kiállít neki egy meghívót (D122), B
// beilleszti — a meghívás a BEKAPCSOLÓDÁSÁRA szól (nem ír új belépést) —, és a futó őrjáratok cseréjén A gépe magától meghívja: B tag.
// Rontás: a meghívó beillesztése mindig új belépést ír (a `belepesHaNincs` a meglévő horgonyt nem nézi) → a bekapcsolódás mellett egy
// második horgony születik → bukik.
proba('⭐⭐ D132 (KV8 (A), ①c1): a profilt kérő gyermekben a bekapcsolódót egy tag meghívója tanúsítja — előre kimondva, a meghívás a bekapcsolódására szól, B tag lesz',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const G = { KOINO_AZONOSITO: 'gyermek', ...helyben };
    const futok = [];
    const inditas = (hely, port) => {
      futok.push(spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(port)],
        { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' }));
    };
    const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(a, 'koino', 'Tanúsító szülő', helyben);
      await taggaTesziKeszulek(a, b, 'b');
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo.jsonl'));
      await fut(a, 'koino', 'Tanúsító gyermek', 'szulo=sajat', 'profil=nev', G);
      const K = await koinoNeve(a, 'gyermek');
      await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
      await fut(b, 'behoz', join(a, 'gyermek.jsonl'), G);
      const bekapcsolodas = tiszta(await fut(b, 'bekapcsolodas', 'gyermek', helyben).catch((h) => String(h?.message ?? h)));
      const elotte = tiszta(await fut(b, 'tagsag', G));
      await fut(b, 'profil', 'nev=Béla Bekapcsoló', G);
      // A őrjárata előbb (a meghívó a köre portját viszi), aztán a meghívó a gyermekben
      inditas(a, 7809);
      await varj(3000);
      const m = ((await fut(a, 'meghivo', 'Béla Bekapcsoló', 'kijelentem', G)).match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
      // ⭐ (2026-12-10): B-nek itt már van e-embere (a bekapcsolódás) — a program megkérdezi, ő-e (terminál nélkül: `en-voltam`)
      await fut(b, 'csatlakoz', m, 'en-voltam', G);
      inditas(b, 7811);
      let tag = '';
      for (let i = 0; i < 60 && !/✔ tag/.test(tag); i++) { await varj(1000); tag = tiszta(await fut(b, 'tagsag', G)); }
      const bK = (await readFile(join(b, K, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const horgonyok = bK.filter((e) => (e.tipus === 'Belepes' || e.tipus === 'Bekapcsolodas') && e.koino === K);
      const ok = /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas) && /A gyermek profilt kér \(nev\)/.test(bekapcsolodas)
        && /✘ nem tag/.test(elotte) && /KV8/.test(elotte) && !!m
        && /✔ tag/.test(tag) && /tag hívta be/.test(tag)
        && horgonyok.length === 1 && horgonyok[0].tipus === 'Bekapcsolodas';
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ bekapcsolodas: bekapcsolodas.slice(-400), elotte: elotte.slice(0, 200),
        m: !!m, tag: tag.slice(0, 200), horgonyok: horgonyok.map((e) => e.tipus) }) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(1000);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D132 (①c (A) — Csaba: „bekapcsolódjon”): A SZÜLŐ TAGJA A GYERMEK MEGHÍVÓJÁVAL BEKAPCSOLÓDIK, NEM BELÉP
// ===================================

/** A közös előkészítés: A létrehozza a szülőt, B tag; B a szülőben a születés előtt pontot tesz; A létrehozza a gyermeket. */
async function meghivosGyermek(a, b, { szuloNev, gyermekNev, helyben = {}, gyermekSzuleteseBnel = true }) {
  const G = { KOINO_AZONOSITO: 'gyermek', ...helyben };
  await fut(a, 'koino', szuloNev, helyben);
  const P = await koinoNeve(a);
  await taggaTesziKeszulek(a, b, 'b');
  await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
  await fut(b, 'behoz', join(a, 'szulo.jsonl'));
  const y = azonosito(await fut(b, 'gondolat', 'BELOL'), 'Létrejött:');
  await fut(b, 'pont', y, '30');
  await fut(a, 'koino', gyermekNev, 'szulo=sajat', G);
  const K = await koinoNeve(a, 'gyermek');
  if (gyermekSzuleteseBnel) {
    await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
    await fut(b, 'behoz', join(a, 'gyermek.jsonl'), G);
  }
  return { P, K, G };
}

const meghivoSzovege = async (a, G) => ((await fut(a, 'meghivo', 'Béla Bekapcsoló', 'kijelentem', G))
  .match(/koino-meghivo:2:[A-Za-z0-9_-]+/) ?? [])[0] ?? '';
const horgonyaiK = async (hely, K) => (await readFile(join(hely, K, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n')
  .filter(Boolean).map((x) => JSON.parse(x)).filter((e) => (e.tipus === 'Belepes' || e.tipus === 'Bekapcsolodas') && e.koino === K);
const szines = (x) => String(x).replace(/\x1b\[[0-9;]*m/g, '');

// Rontás: a beillesztés a szülő tagját nem ismeri fel (`meghivoBekapcsolodasa` → null) → új belépés íródik, a pontja nem jön → bukik;
// a meghívó a szülőt nem nevezi meg → ugyanígy.
proba('⭐⭐ D132 (①c (A)): a szülő tagja a gyermek meghívóját beillesztve belépés helyett bekapcsolódik — a meghívó a szülőt is megnevezi, a pontja jön',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    try {
      const { P, K, G } = await meghivosGyermek(a, b, { szuloNev: 'Meghívós szülő', gyermekNev: 'Meghívós gyermek' });
      const m = await meghivoSzovege(a, G);
      const sz = m ? JSON.parse(Buffer.from(m.slice('koino-meghivo:2:'.length), 'base64url').toString('utf8')).sz ?? null : null;
      const ki = szines(await fut(b, 'csatlakoz', m, G).catch((h) => String(h?.message ?? h)));
      const h = await horgonyaiK(b, K);
      const tagsag = szines(await fut(b, 'tagsag', G));
      const kep = szines(await fut(b, G));
      const ok = sz === P && /belépés helyett bekapcsolódtál/.test(ki) && h.length === 1 && h[0].tipus === 'Bekapcsolodas'
        && /✔ tag\s+bekapcsolódott/.test(tagsag) && /BELOL[\s\S]*?összes pont: 30/.test(kep);
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ sz: sz === P, ki: ki.slice(0, 500), h: h.map((e) => e.tipus),
        tagsag: tagsag.slice(0, 200), kep: (kep.match(/BELOL[^\n]*\n[^\n]*/) ?? [''])[0] }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// Rontás: a halasztott bekapcsolódás nem fut az őrjárat körében → B soha nem lesz tag → bukik; a beillesztés halasztás helyett
// belép → egy belépés-horgony születik → bukik.
proba('⭐⭐ D132 (①c (A)): ha a gyermek születése még nincs meg, a beillesztés belépés nélkül vár — az első csere hozza, és az őrjárat magától bekapcsolódik',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const futok = [];
    const inditas = (hely, port, k = {}) => {
      futok.push(spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(port)],
        { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben, ...k }, stdio: 'ignore' }));
    };
    try {
      const { K, G } = await meghivosGyermek(a, b, { szuloNev: 'Halasztó szülő', gyermekNev: 'Halasztó gyermek', helyben,
        gyermekSzuleteseBnel: false });
      inditas(a, 7815);
      await varj(3000);
      const m = await meghivoSzovege(a, G);
      const ki = szines(await fut(b, 'csatlakoz', m, G).catch((h) => String(h?.message ?? h)));
      const h0 = await horgonyaiK(b, K);
      const varakozik = szines(await fut(b, 'tagsag', G));
      inditas(b, 7817, { KOINO_AZONOSITO: 'gyermek' });
      let tag = '';
      for (let i = 0; i < 60 && !/✔ tag/.test(tag); i++) { await varj(1000); tag = szines(await fut(b, 'tagsag', G)); }
      const h = await horgonyaiK(b, K);
      const ok = /születése még nincs meg/.test(ki) && h0.length === 0 && /születésére vár/.test(varakozik)
        && /✔ tag\s+bekapcsolódott/.test(tag) && h.length === 1 && h[0].tipus === 'Bekapcsolodas';
      if (!ok) process.stderr.write('    (a kimenetek: ' + JSON.stringify({ ki: ki.slice(0, 400), h0: h0.map((e) => e.tipus),
        varakozik: varakozik.slice(0, 200), tag: tag.slice(0, 200), h: h.map((e) => e.tipus) }) + ')\n');
      return ok;
    } finally {
      for (const f of futok) f.kill();
      await varj(1000);
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// Rontás: a lap útja a kérdés nélkül bekapcsolódik (a `bekapcsolodas` jelzőt nem várja) → az első hívás már ír → bukik.
proba('⭐⭐ D132 (①c (A)): a lapon a szülő tagjának a meghívó beillesztése előbb KÉRDEZ (semmi nem íródik), az igennel bekapcsolódik',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    let f = null;
    try {
      const { P, K, G } = await meghivosGyermek(a, b, { szuloNev: 'Lapos szülő', gyermekNev: 'Lapos gyermek' });
      const m = await meghivoSzovege(a, G);
      f = await feluletet(b, 7813);
      const elso = await f.hiv('/api/csatlakozas', { method: 'POST', body: JSON.stringify({ meghivo: m, becenev: 'gyermek' }) });
      const h1 = await horgonyaiK(b, K);
      const masodik = await f.hiv('/api/csatlakozas', { method: 'POST',
        body: JSON.stringify({ meghivo: m, becenev: 'gyermek', bekapcsolodas: true }) });
      const h2 = await horgonyaiK(b, K);
      const ok = elso.adat?.kerdes === 'bekapcsolodas' && elso.adat?.szulo === P && elso.adat?.szuloNev === 'Lapos szülő'
        && h1.length === 0 && masodik.allapot === 200 && masodik.adat?.bekapcsolodas?.halasztva === false
        && masodik.adat?.bekapcsolodas?.hozottOsszeg === 30 && h2.length === 1 && h2[0].tipus === 'Bekapcsolodas';
      if (!ok) process.stderr.write('    (' + JSON.stringify({ elso: elso.adat, h1: h1.map((e) => e.tipus), masodik: masodik.adat,
        h2: h2.map((e) => e.tipus) }) + ')\n');
      return ok;
    } finally {
      if (f) { f.folyamat.kill(); await varj(500); }
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D132 (KV2 (A)): A KÉSŐN BEKAPCSOLÓDÓ A MOSTANI PONTJAIT HOZZA — a gyermek születése előtti entitásokra
// ===================================
//
// B a születés előtt: YMOST 40 (a létrehozásakor 100, átrendezve), WMOST 100 (a létrehozásakor); A: VMOST (100). A gyermek születése
// után B a szülőben: YMOST 0, WMOST 70, VMOST 20, és egy új ZMOST (a születés utáni: nem jön). C a születés UTÁN lesz a szülő tagja, és
// VMOST-ra 15-öt tesz. Mindketten bekapcsolódnak: B-nél a gyermekben WMOST 70, VMOST 120 (A 100-a és B 20-a), YMOST nincs (0 pont),
// ZMOST-ra nincs pontrendezés; C-nél VMOST 115 (A 100-a és C 15-e).
// Rontás: a pontrendezés nem íródik → B-nél WMOST és VMOST pontja hiányzik (a születéskori elhagyva) → bukik; a születés utáni entitás is
// jönne → ZMOST-ra pontrendezés a gyermekben → bukik; a lánc-pontig számolt (a régi) kiosztás → WMOST 100, YMOST 40 → bukik.
proba('⭐⭐ D132 (KV2 (A)): a későn bekapcsolódó a MOSTANI pontjait hozza — a születés előtti entitásokra; a születés utáni nem jön, a születés után belépett is hozza',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const c = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    const sor = (kep, cim) => (kep.match(new RegExp(cim + '[^\\n]*\\n[^\\n]*')) ?? [''])[0];
    try {
      await fut(a, 'koino', 'Mostani szülő');
      await taggaTesziKeszulek(a, b, 'b');
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo.jsonl'));
      const y = azonosito(await fut(b, 'gondolat', 'YMOST'), 'Létrejött:');
      const w = azonosito(await fut(b, 'gondolat', 'WMOST'), 'Létrejött:');
      await fut(b, 'pont', y, '40');
      await fut(b, 'kivisz', join(b, 'b1.jsonl'), 'sajat');
      await fut(a, 'behoz', join(b, 'b1.jsonl'));
      const v = azonosito(await fut(a, 'gondolat', 'VMOST'), 'Létrejött:');
      await fut(a, 'kivisz', join(a, 'szulo2.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo2.jsonl'));
      await fut(a, 'koino', 'Mostani gyermek', 'szulo=sajat', G);
      const K = await koinoNeve(a, 'gyermek');
      await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
      // ----- a születés után, a szülőben -----
      await varj(20);
      await fut(b, 'pont', y, '0');
      await fut(b, 'pont', w, '70');
      await fut(b, 'pont', v, '20');
      const z = azonosito(await fut(b, 'gondolat', 'ZMOST'), 'Létrejött:');
      await fut(b, 'behoz', join(a, 'gyermek.jsonl'), G);
      const bKi = szines(await fut(b, 'bekapcsolodas', 'gyermek').catch((h) => String(h?.message ?? h)));
      const bKep = szines(await fut(b, G));
      const bK = (await readFile(join(b, K, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      // ----- C: a születés után lesz a szülő tagja, VMOST-ra tesz -----
      await taggaTesziKeszulek(a, c, 'c');
      await fut(a, 'kivisz', join(a, 'szulo3.jsonl'));
      await fut(c, 'behoz', join(a, 'szulo3.jsonl'));
      await fut(c, 'pont', v, '15');
      await fut(c, 'behoz', join(a, 'gyermek.jsonl'), G);
      const cKi = szines(await fut(c, 'bekapcsolodas', 'gyermek').catch((h) => String(h?.message ?? h)));
      const cKep = szines(await fut(c, G));
      const jo = {
        bKi: /a hozott pontjaid: 90 \(2 entitáson/.test(bKi) && /a mostaniak/.test(bKi),
        w: /összes pont: 70\b/.test(sor(bKep, 'WMOST')),
        v: /összes pont: 120\b/.test(sor(bKep, 'VMOST')),
        y: !/YMOST/.test(bKep),
        z: !!z && !/ZMOST/.test(bKep) && !bK.some((e) => e.tipus === 'TudatpontRendezes' && e.koino === K && String(e.adat?.entitas).startsWith(z)),
        cKi: /lánc-pontod: nincs/.test(cKi) && /a hozott pontjaid: 15 \(1 entitáson/.test(cKi),
        c: /összes pont: 115\b/.test(sor(cKep, 'VMOST'))
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (KV2: ' + JSON.stringify({ ...jo, bKi: bKi.slice(0, 400), W: sor(bKep, 'WMOST'), V: sor(bKep, 'VMOST'),
        cKi: cKi.slice(0, 300), cV: sor(cKep, 'VMOST') }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b, c]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D132 (③a — KV5, CS5 (B)): A FELÜLET INDÍTJA A HIÁNYZÓ ŐRJÁRATOKAT
// ===================================
//
// A készüléken két független koino: a „sajat” (P — az őrjáratát a próba indítja, mint a telefonos indító) és a „masik” (Q — nincs
// őrjárata). A felület (rövid várakozással) Q-nak elindít egyet — szabad portot keresve —, P-nek nem; a tér Q kártyáján az őrjárat fut;
// a felület „kemény” leállítása után (a kilövés nem futtat leállító kódot) Q őrjárata a felület PID-jét figyelve maga is leáll.
// Rontás: a felület nem néz rá (nincs időzítő) → Q-nak nincs őrjárata → bukik; az őrjárat nem figyeli a felületét → a felület
// leállítása után tovább fut → bukik; a futó családot is indítja → két „elindítottam” → bukik.
proba('⭐⭐ D132 (③a — KV5): a felület magától elindítja a hiányzó őrjáratot (a futóét nem), és vele együtt áll le — kemény leállításnál is',
  async () => {
    const a = await ujKeszulek();
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const futok = [];
    let f = null;
    let pid = null;
    try {
      await fut(a, 'koino', 'Fő koino', helyben);
      await fut(a, 'koino', 'Másik koino', { KOINO_AZONOSITO: 'masik', ...helyben });
      const P = await koinoNeve(a);
      const Q = await koinoNeve(a, 'masik');
      futok.push(spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7819'],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' }));
      await varj(3000);
      f = await feluletet(a, 7821, { KOINO_ORJARAT_INDITAS: 'be', KOINO_ORJARAT_KESES: '2000', KOINO_ORJARAT_NEZES: '2000', ...helyben });
      let ter = null;
      let qO = null;
      for (let i = 0; i < 40 && !qO?.fut; i++) {
        await varj(1000);
        ter = await f.hiv('/api/ter');
        qO = (ter.adat?.kartyak ?? []).find((k) => k.azonosito === Q)?.orjarat ?? null;
      }
      const pO = (ter?.adat?.kartyak ?? []).find((k) => k.azonosito === P)?.orjarat ?? null;
      const naplo = f.kimenet();
      pid = Number((naplo.match(/elindítottam a\(z\) „masik” őrjáratát \(\d+-es port, pid (\d+)/) ?? [])[1]) || null;
      const csakEgy = (naplo.match(/elindítottam/g) ?? []).length === 1;
      // ----- a felület kemény leállítása → Q őrjárata is leáll -----
      f.folyamat.kill('SIGKILL');
      f = null;
      let el = !!pid;
      for (let i = 0; i < 20 && el; i++) {
        await varj(1000);
        try { process.kill(pid, 0); } catch { el = false; }
      }
      // ----- ⚠️ a PID-figyelés KÖZVETLENÜL: Windowson a Node (libuv) a nem leválasztott gyermeket egy job objectbe teszi, amit a
      // szülő halálakor az OS zár le — ott a fenti leállás a figyelés nélkül is megtörténne (a rontás mérte); a telefonon (Linux) nincs
      // ilyen. Ezért egy álszülő PID-jével indított őrjárat: az álszülő kilépése után neki is ki kell lépnie.
      const alszulo = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 2500)'], { stdio: 'ignore' });
      const figyelo = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7823'], { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '',
        KOINO_AZONOSITO: 'masik', KOINO_FELULET_PID: String(alszulo.pid), ...helyben }, stdio: 'ignore', detached: true });
      futok.push(figyelo);
      let figyeloEl = true;
      figyelo.on('exit', () => { figyeloEl = false; });
      for (let i = 0; i < 20 && figyeloEl; i++) await varj(1000);
      const ok = qO?.fut === true && pO?.fut === true && !!pid && csakEgy && !el && !figyeloEl;
      if (!ok) process.stderr.write('    (KV5: ' + JSON.stringify({ qO, pO, pid, csakEgy, el, figyeloEl, naplo: naplo.slice(-600) }) + ')\n');
      return ok;
    } finally {
      for (const x of futok) x.kill();
      if (f) f.folyamat.kill();
      if (pid) { try { process.kill(pid); } catch { /* már nem fut */ } }
      await varj(1000);
      await rm(a, { recursive: true, force: true });
    }
  });

// ⭐ (2026-12-02 — a ④ kézi próbájának lelete): A HALOTT ŐRJÁRAT FRISS ÉLETJELE NEM TARTJA VISSZA A FELÜLETET. Egy kipróbálás után a
// régi őrjárat a felületével együtt leállt, de az életjele (5 perces ütemnél ~12 percig) frissnek látszott, és az új felület addig nem
// indított újat. Most az életjel a pid-et is mondja: (1) friss jel egy KILÉPETT folyamat pid-jével → a felület a várakozása után
// elindítja az őrjáratot; (2) a kontroll: friss jel egy ÉLŐ pid-del (a próba sajátja) → nem indít. Rontás: a felület a pid-et nem
// nézi (`koinokOrjaratai` `el` nélkül) → (1) nem indít → bukik; a kép mindig halottnak mondja → (2) is indít → bukik.
proba('⭐ a felület a HALOTT őrjárat friss életjele mellett is elindítja az újat (a beírt pid szerint) — az élő pid mellett nem',
  async () => {
    const a = await ujKeszulek();
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const inditas = { KOINO_ORJARAT_INDITAS: 'be', KOINO_ORJARAT_KESES: '1500', KOINO_ORJARAT_NEZES: '1500', ...helyben };
    const leallitando = [];
    let f = null;
    try {
      await fut(a, 'koino', 'Életjel-próba', helyben);
      const csereFajl = join(await koinoMappa(a), 'csere.json');
      const jel = (pid) => { const most = Date.now(); return JSON.stringify({ kor: { perc: 5, port: 7831, fut: false, kezdet: most, vege: most,
        kovetkezo: most + 5 * 60000, frissitve: most, sikeres: 0, celok: 0, uj: 0, pid }, csere: null, belepes: null }); };
      const indult = async (port) => {
        f = await feluletet(a, port, inditas);
        for (let i = 0; i < 24 && !/elindítottam/.test(f.kimenet()); i++) await varj(500);
        const n = f.kimenet();
        const pid = Number((n.match(/elindítottam a\(z\) „[^”]*” őrjáratát \(\d+-es port, pid (\d+)/) ?? [])[1]) || null;
        if (pid) leallitando.push(pid);
        f.folyamat.kill();
        f = null;
        await varj(1500);
        return { indult: /elindítottam/.test(n), pid, naplo: n.slice(-300) };
      };
      // (1) friss jel, HALOTT pid (egy már kilépett folyamaté)
      const halott = spawn(process.execPath, ['-e', '0'], { stdio: 'ignore' });
      await new Promise((kesz) => halott.on('exit', kesz));
      await writeFile(csereFajl, jel(halott.pid));
      const h = await indult(7833);
      for (const p of leallitando) { try { process.kill(p); } catch { /* már nem fut */ } }
      await varj(1500);
      // (2) a kontroll: friss jel, ÉLŐ pid (a próba saját folyamata)
      await writeFile(csereFajl, jel(process.pid));
      const e = await indult(7835);
      const ok = h.indult && !!h.pid && !e.indult;
      if (!ok) process.stderr.write('    (életjel: ' + JSON.stringify({ h, e }) + ')\n');
      return ok;
    } finally {
      if (f) f.folyamat.kill();
      for (const p of leallitando) { try { process.kill(p); } catch { /* már nem fut */ } }
      await varj(1000);
      await rm(a, { recursive: true, force: true });
    }
  });

// ⭐ (2026-12-03 — egy második teszt koino a terep mellett): A FELÜLET INDÍTOTTA ŐRJÁRAT A BEÁLLÍTOTT PORTTÓL KERES. Eddig mindig a
// 7373-tól (az alapport) — egy második adat-mappa koinoja a terep mellett a 7377-et kapta, amit a próbák is használnak. Egy koino
// őrjárat nélkül; a felület `KOINO_ORJARAT_PORT=7425`-tel: a 7425-ön indítja. Rontás: a keresés az alapporttól → más port → bukik.
proba('⭐ a felület indította őrjárat a beállított őrjárat-porttól keres (`KOINO_ORJARAT_PORT`), nem az alapporttól', async () => {
  const a = await ujKeszulek();
  const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  let f = null;
  let pid = null;
  try {
    await fut(a, 'koino', 'Port-próba', helyben);
    f = await feluletet(a, 7429, { KOINO_ORJARAT_INDITAS: 'be', KOINO_ORJARAT_KESES: '1500', KOINO_ORJARAT_NEZES: '1500',
      KOINO_ORJARAT_PORT: '7425', ...helyben });
    for (let i = 0; i < 24 && !/elindítottam/.test(f.kimenet()); i++) await varj(500);
    const n = f.kimenet();
    const m = n.match(/elindítottam a\(z\) „[^”]*” őrjáratát \((\d+)-es port, pid (\d+)/);
    pid = m ? Number(m[2]) : null;
    const ok = Number(m?.[1]) === 7425;
    if (!ok) process.stderr.write('    (a port: ' + JSON.stringify({ port: m?.[1] ?? null, naplo: n.slice(-300) }) + ')\n');
    return ok;
  } finally {
    if (f) f.folyamat.kill();
    if (pid) { try { process.kill(pid); } catch { /* már nem fut */ } }
    await varj(1000);
    await rm(a, { recursive: true, force: true });
  }
});

// ⭐ (2026-12-02 — a ④ kézi próbájának lelete): A LAP AZ UTOLJÁRA VÁLASZTOTT KOINOBAN NYÍLIK MEG. Csaba a visszaállás után az üres
// „sajat”-ban találta magát: a lap választása (`ter/valt`) csak a folyamatban élt, és a lapról létrehozott koino a saját becenevét
// kapja. Két koino egy készüléken (a „sajat” P és a „masik” Q): (1) a lap Q-ba lép; (2) a felület újraindul — becenév nélkül: Q-ban
// nyílik meg, és kimondja; (3) a kontroll: a kifejezetten megadott becenév (`KOINO_AZONOSITO=sajat`) nyer — P. Rontás: a váltás nem
// jegyzi fel → (2) P → bukik; a kifejezett becenevet nem nézi → (3) Q → bukik.
proba('⭐ a lap újraindulás után az utoljára választott koinoban nyílik meg — a kifejezetten megadott becenév nyer', async () => {
  const a = await ujKeszulek();
  const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  let f = null;
  const aktivja = async () => (await f.hiv('/api/ter')).adat?.aktiv ?? null;
  const leallit = async () => { if (f) f.folyamat.kill(); f = null; await varj(1000); };
  try {
    await fut(a, 'koino', 'Első koino', helyben);
    await fut(a, 'koino', 'Második koino', { KOINO_AZONOSITO: 'masik', ...helyben });
    const P = await koinoNeve(a);
    const Q = await koinoNeve(a, 'masik');
    // (1) a lap Q-ba lép
    f = await feluletet(a, 7837, helyben);
    const elso = await aktivja();
    const valt = await f.hiv('/api/ter/valt', { method: 'POST', body: JSON.stringify({ koino: Q }) });
    await leallit();
    // (2) újraindulás — becenév nélkül
    f = await feluletet(a, 7839, helyben);
    const ujra = await aktivja();
    const naplo = f.kimenet();
    await leallit();
    // (3) a kontroll: kifejezett becenévvel
    f = await feluletet(a, 7841, { KOINO_AZONOSITO: 'sajat', ...helyben });
    const kifejezett = await aktivja();
    await leallit();
    const ki = { elso: elso === P, valt: valt.allapot === 200, ujra: ujra === Q, kimondta: /utoljára választott koinoban/.test(naplo),
      kifejezett: kifejezett === P };
    const ok = Object.values(ki).every(Boolean);
    if (!ok) process.stderr.write('    (az utolsó koino: ' + JSON.stringify({ ki, P, Q, elso, ujra, kifejezett, naplo: naplo.slice(-300) }) + ')\n');
    return ok;
  } finally {
    await leallit();
    await rm(a, { recursive: true, force: true });
  }
});

// ⭐⭐ D132 (③b — KV4 (A)): „🌱 Új koino…” a lapról — egy FÜGGETLEN koino (új család): a lap útja létrehozza (a név, a becenév, a
// profil-kérés jelölője), a koino zárt, szülő nélküli, a kötelező mezőkkel; a létrehozó tag; a foglalt és a rossz becenevet elveti;
// és a felület az új család őrjáratát magától elindítja (③a). Rontás: a jelölő nem jut a születésbe → profil nélkül → bukik; a
// felület az új koino után nem néz rá (és a rendszeres nézés is ritka) → nincs őrjárata → bukik.
proba('⭐⭐ D132 (③b — KV4 (A)): a lapról egy FÜGGETLEN koino — zárt, szülő nélkül, a kért profil-mezőkkel; a létrehozó tag, és az őrjáratát a felület indítja',
  async () => {
    const a = await ujKeszulek();
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
    const futok = [];
    let f = null;
    try {
      await fut(a, 'koino', 'Fő koino', helyben);
      futok.push(spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7825'],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...helyben }, stdio: 'ignore' }));
      await varj(3000);
      // ⚠️ a rendszeres nézés ritka (60 mp) — az új koino utáni nézés (a várakozás 2 mp) indítja
      f = await feluletet(a, 7827, { KOINO_ORJARAT_INDITAS: 'be', KOINO_ORJARAT_KESES: '2000', KOINO_ORJARAT_NEZES: '60000', ...helyben });
      // ⚠️ az első (időzített) nézés UTÁN — különben az indítaná el, nem a létrehozás utáni (a rontás mérte)
      await varj(4000);
      const uj = await f.hiv('/api/ujkoino', { method: 'POST',
        body: JSON.stringify({ nev: 'Kertbarát kör', leiras: 'a kert ügyei', becenev: 'kertbarat-kor', profil: true }) });
      const foglalt = await f.hiv('/api/ujkoino', { method: 'POST', body: JSON.stringify({ nev: 'Még egy', becenev: 'kertbarat-kor' }) });
      const rossz = await f.hiv('/api/ujkoino', { method: 'POST', body: JSON.stringify({ nev: 'Rossz', becenev: 'két szó' }) });
      const Q = uj.adat?.koino;
      const becenevek = JSON.parse(await readFile(join(a, 'becenevek.json'), 'utf8').catch(() => '{}'));
      const sz = (await readFile(join(a, Q ?? 'x', 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x)).find((e) => e.tipus === 'KoinoLetrehozas' && e.azonosito === Q);
      const tagsag = szines(await fut(a, 'tagsag', { KOINO_AZONOSITO: 'kertbarat-kor', ...helyben }));
      let qO = null;
      for (let i = 0; i < 40 && !qO?.fut; i++) {
        await varj(1000);
        qO = ((await f.hiv('/api/ter')).adat?.kartyak ?? []).find((k) => k.azonosito === Q)?.orjarat ?? null;
      }
      const jo = {
        uj: uj.allapot === 200 && uj.adat?.success === true && !!Q && becenevek['kertbarat-kor'] === Q,
        szuletes: !!sz && sz.adat?.nev === 'Kertbarát kör' && sz.adat?.zart === true && sz.adat?.szulo === undefined
          && JSON.stringify(sz.adat?.profil) === '["nev","telepules"]',
        foglalt: foglalt.allapot === 400 && /már egy másik koinoé/.test(foglalt.adat?.hiba ?? ''),
        rossz: rossz.allapot === 400 && /becenév/.test(rossz.adat?.hiba ?? ''),
        tag: /✔ tag/.test(tagsag),
        orjarat: qO?.fut === true
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (KV4: ' + JSON.stringify({ ...jo, uj: uj.adat, profil: sz?.adat?.profil, tagsag: tagsag.slice(0, 120), qO,
        naplo: f.kimenet().slice(-400) }) + ')\n');
      return ok;
    } finally {
      for (const x of futok) x.kill();
      if (f) f.folyamat.kill();
      await varj(1500);
      await rm(a, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D118 (⑥): A BEKAPCSOLÓDÁS A LAPRÓL — az előnézet, a bekapcsolódás, a tér családfája
// ===================================
//
// B a szülő tagja, a vágás előtt egy gondolatára 40 pontot tett; A létrehozza a gyermeket. ⭐ Viselkedést mérünk: B felülete
// az előnézetben a gyermeket és a hozott 40 pontot mutatja (a gondolat címével), a lapról indított bekapcsolódás után B lemezén a
// gyermekben ott a bekapcsolódása, a szülőben semmi (D127 — ott megmaradt); a tér a családfát (a gyermek szülője, a szülő gyermeke) és a
// bekapcsolódást mutatja; másodszor a lap már nem enged („már bekapcsolódtál”). A felület VÉGIG fut.
proba('⭐⭐ D118 (⑥): a bekapcsolódás a LAPRÓL — az előnézet a gyermeket és a hozott pontokat mutatja, a bekapcsolódás után a lemezen a ki- és a bekapcsolódás, a téren a családfa; másodszor nem enged',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    let f = null;
    try {
      await fut(a, 'koino', 'Lap szülő');   // ⛔ D131: zárt — a próba maga intézi a tagságot (bekapcsolódás)
      const P = await koinoNeve(a);
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo.jsonl'));
      const y = azonosito(await fut(b, 'gondolat', 'LAPROL'), 'Létrejött:');
      await fut(b, 'pont', y, '40');
      await fut(a, 'koino', 'Lap gyermek', 'szulo=sajat', G);
      const K = await koinoNeve(a, 'gyermek');
      await fut(a, 'kivisz', join(a, 'gyermek.jsonl'), G);
      await fut(b, 'behoz', join(a, 'gyermek.jsonl'), G);
      f = await feluletet(b, 7861);
      const elotte = await f.hiv('/api/bekapcsolodas');
      const g = (elotte.adat?.gyermekek ?? []).find((x) => x.azonosito === K);
      const bekapcsolodas = await f.hiv('/api/bekapcsolodas', { method: 'POST', body: JSON.stringify({ gyermek: K }) });
      const masodszor = await f.hiv('/api/bekapcsolodas', { method: 'POST', body: JSON.stringify({ gyermek: K }) });
      const ter = await f.hiv('/api/ter');
      const kk = (ter.adat?.kartyak ?? []).find((x) => x.azonosito === K);
      const pk = (ter.adat?.kartyak ?? []).find((x) => x.azonosito === P);
      const lemez = async (koino) => (await readFile(join(b, koino, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n')
        .filter(Boolean).map((x) => JSON.parse(x));
      const bK = await lemez(K);
      const bP = await lemez(P);
      const ok = !!g && g.lehet === true && g.hozottOsszeg === 40 && g.pontok?.[0]?.cim === 'LAPROL'
        && bekapcsolodas.allapot === 200 && bekapcsolodas.adat?.success === true && bekapcsolodas.adat?.hozottOsszeg === 40
        && bK.some((e) => e.tipus === 'Bekapcsolodas') && bP.every((e) => e.tipus !== 'Kikoltozes')
        && masodszor.allapot === 400 && /már bekapcsolódtál/i.test(masodszor.adat?.hiba ?? '')
        && kk?.szulo === P && kk?.szuloNev === 'Lap szülő' && kk?.enBekapcsolodtam === true && kk?.enTagVagyok === true
        && pk?.gyermekek?.some((x) => x.azonosito === K) && pk?.bekapcsolodtam?.includes(K) && pk?.enTagVagyok === true;
      if (!ok) process.stderr.write('    (' + JSON.stringify({ g, bekapcsolodas: bekapcsolodas.adat, masodszor: masodszor.adat,
        kk: kk && { szulo: kk.szulo, nev: kk.szuloNev, be: kk.enBekapcsolodtam, tag: kk.enTagVagyok },
        pk: pk && { gy: pk.gyermekek, bek: pk.bekapcsolodtam, tag: pk.enTagVagyok } }) + ')\n');
      return ok;
    } finally {
      if (f) { f.folyamat.kill(); await varj(500); }
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔ D118 (a kézi próba 4. lelete, 2026-10-25): A ZÁRT GYERMEKBE BEKAPCSOLÓDÁS UTÁNI ELSŐ CSERE MINDENT VISZ
// ===================================
//
// A kézi próba mérte: a zárt gyermek kapuja a csere ELEJÉN (a TAGSAG körben) ítéli meg a tagságot, a bekapcsolódó bekapcsolódása
// viszont épp abban a cserében érkezik — és a bekapcsolódó nem ad ki tagsági csomagot (a horgonya maga a bizonyíték). A nem
// tagnak csak az azonosság-szelete ment át; a hozott gondolata csak a következő cserén. ⭐ Viselkedést mérünk: a bekapcsolódás
// után EGY csere, és A gyermek-tárában ott a hozott gondolat. Rontás: a bekapcsolódó nem mutatja fel a bekapcsolódását → nem jön át.
proba('⛔ D118 (kézi próba, 4.): a zárt gyermekbe bekapcsolódás utáni ELSŐ csere mindent visz — a kapu a felmutatott bekapcsolódással tagnak ismeri',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const G = { KOINO_AZONOSITO: 'gyermek' };
    try {
      await fut(a, 'koino', 'Zárt szülő');                     // ⚠️ zárt — alapból
      await taggaTesziKeszulek(a, b);
      await fut(a, 'kivisz', join(a, 'szulo.jsonl'));
      await fut(b, 'behoz', join(a, 'szulo.jsonl'));
      await fut(b, 'gondolat', 'ZARTBA');                        // B gondolata, magától 100 ponttal — a vágás előtt
      await fut(a, 'koino', 'Zárt gyermek', 'szulo=sajat', G);   // zárt szülőnek csak zárt gyermeke
      const K = await koinoNeve(a, 'gyermek');
      await fut(a, 'kiszolgalas', 'mindent', G);
      // B a gyermek születését a cserén kapja (a zárt kapu a nem tagnak is kiadja), aztán bekapcsolódik.
      await csereKor(a, b, 7863, G);
      const bekapcsolodas = await fut(b, 'bekapcsolodas', 'gyermek').catch((h) => String(h?.message ?? h));
      // ⭐ EGYETLEN csere a bekapcsolódás után.
      await csereKor(a, b, 7864, G);
      const aK = (await readFile(join(a, K, 'esemenyek.jsonl'), 'utf8').catch(() => '')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x));
      const ok = /Bekapcsolódtál a gyermekébe/.test(bekapcsolodas) && aK.some((e) => e.tipus === 'Bekapcsolodas')
        && aK.some((e) => e.tipus === 'GondolatLetrehozas' && e.adat?.cim === 'ZARTBA');
      if (!ok) process.stderr.write('    (' + JSON.stringify({ bekapcsolodas: bekapcsolodas.slice(0, 200),
        aK: aK.map((e) => e.tipus + (e.adat?.cim ? ':' + e.adat.cim : '')) }) + ')\n');
      return ok;
    } finally {
      for (const h of [a, b]) await rm(h, { recursive: true, force: true });
    }
  });

/** Egy esemény koinoja a nyers lemez-sorból (a születésé a saját lenyomata — D118/2). */
function esemenyKoinojaSzerint(e) {
  return e.koino === '' && e.tipus === 'KoinoLetrehozas' ? e.azonosito : e.koino;
}

// ===================================
// ⭐⭐ B/1–B/2: A `hozd` AZ ÁTMENETI TÁRBA — és a pontom után a tartósba lép elő (2026-10-03)
// ===================================
//
// A gazda `figyel`-lel kiszolgál; a vendég (csak a koino születését kapta meg) elkér egy gondolatot. ⭐ Mivel
// nem vállalja, az ÁTMENETI tárba kerül (eldobható) — a tartós tár (`esemenyek.jsonl`) nem tartalmazza, az
// állapot „nem tartod”-ot mond, a `vallalas` egy átmeneti szeletet mutat. Ha pontot tesz rá, a következő
// parancs indulásakor ELŐLÉP: a teste a tartós tárba kerül, az átmenetiből elmegy. Viselkedést mérünk (a
// lemezt és az állapotot), nem feliratot.
proba('⭐⭐ B/1–B/2: a `hozd` a nem vállalt gondolatot az ÁTMENETI tárba hozza — a pontom után a tartósba lép elő',
  async () => {
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const port = 7641;
    let figyelo = null;
    try {
      await fut(gazda, 'koino', 'Hozd-próba');
      const g = azonosito(await fut(gazda, 'gondolat', 'MESSZI'), 'Létrejött:');
      if (!g) return false;
      await fut(gazda, 'kivisz', join(gazda, 'mind.jsonl'));
      const esemenyek = (await readFile(join(gazda, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x));
      const gTeljes = esemenyek.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const koinoTeljes = esemenyek.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      await fut(gazda, 'kivisz', join(gazda, 'k.jsonl'), koinoTeljes);
      await fut(vendeg, 'behoz', join(gazda, 'k.jsonl'));      // a vendég csak a koino születését ismeri
      await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(2000);
      const hozva = await fut(vendeg, 'hozd', gTeljes, '127.0.0.1', String(port));
      figyelo.kill();
      figyelo = null;
      await varj(800);

      // A koino mappája a vendégnél (az egyetlen, amiben tár van).
      const kMappa = await koinoMappa(vendeg);   // ⭐ D118/2: a koino mappája a neve (a lenyomat)
      const tartosban = async () => (await readFile(join(kMappa, 'esemenyek.jsonl'), 'utf8')).includes(gTeljes);
      const atmenetiben = async () => (await readdir(join(kMappa, 'atmeneti'))).includes(gTeljes + '.jsonl');

      const elotte = { tartos: await tartosban(), atmeneti: await atmenetiben() };
      const kep = await fut(vendeg, 'allapot');
      const vallalas1 = await fut(vendeg, 'vallalas');
      await fut(vendeg, 'pont', g, '10');
      const vallalas2 = await fut(vendeg, 'vallalas');     // az indulásakor lép elő
      const utana = { tartos: await tartosban(), atmeneti: await atmenetiben() };

      const ki = {
        hozva: /átmeneti tárba/.test(hozva),
        elotte: !elotte.tartos && elotte.atmeneti,
        kep: kep.includes('MESSZI') && /nem tartod/.test(kep),
        vallalas1: /ÁTMENETI TÁR \(csak láttam — eldobható\): 1 szelet/.test(vallalas1),
        vallalas2: /1 tudatpontos/.test(vallalas2) && /ÁTMENETI TÁR \(csak láttam — eldobható\): 0 szelet/.test(vallalas2),
        utana: utana.tartos && !utana.atmeneti
      };
      if (!Object.values(ki).every(Boolean)) process.stdout.write('  hozd — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
      return Object.values(ki).every(Boolean);
    } finally {
      if (figyelo) figyelo.kill();
      await varj(500);
      await rm(gazda, { recursive: true, force: true });
      await rm(vendeg, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D95/1, D95/3: A KÉT FOKÚ VÁLLALÁS A VALÓDI CSERÉBEN (2026-10-05)
// ===================================
//
// Kicsinyített küszöbbel (4 esemény) három készülék: A a koino alapítója és „mindent” tart (a teljes tartó, az önkéntes),
// B és C tag és tulajdonos egy gondolaton (G), amire A javaslatot tesz. A és B szavaz, C nem — de C tulajdonos, tehát a
// részvétel nevezőjében benne van: 2 / 3 < 70% → a javaslat ELVETVE (ez a teljes tudás). B-hez C pontja nem jut el (G nála
// NAGY, összegezve tartja), tehát a saját eseményeiből 2 / 2-t látna → ELFOGADVA. ⭐ A lezárás után A kiadja a lezárási
// összegzést, és egy valódi csere (`figyel` / `csere`, első találkozás, zárt koino) után B a mintákkal ellenőrzött
// összegzésből ugyanazt dönti, mint A — miközben G többi eseménye nem jön át hozzá (nem egyezteti halmazként), a SAJÁT új
// eseménye viszont a csak küldő úton eljut A-hoz. Viselkedést mérünk: a két lemezt és a döntést.
proba('⭐⭐ D95/1, D95/3: a NAGY szeletet B összegezve tartja — a lezárási összegzésből A-val egyezően dönt, G többi eseménye nem jön át, a sajátja eljut',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const c = await ujKeszulek();
    const port = 7654;
    // ⚠️ B a szigorú (b) szerint („alap”); A a `kiszolgalas mindent` beállítással (a fájl felülírja a környezetet).
    const kf = { KOINO_KETFOK_KUSZOB: '4', KOINO_KETFOK_VISSZA: '3', KOINO_KISZOLGALAS: 'alap' };
    const DONTESI_IDO = 14;
    const lemez = async (hely) => {
      await fut(hely, 'kivisz', join(hely, 'lemez.jsonl'));
      return (await readFile(join(hely, 'lemez.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
    };
    const vitel = async (honnan, hova, ...hatokor) => {
      const f = join(honnan, 'vitel-' + Math.random().toString(36).slice(2) + '.jsonl');
      await fut(honnan, 'kivisz', f, ...hatokor);
      await fut(hova, 'behoz', f);
    };
    try {
      await fut(a, 'koino', 'Két fok');
      const g = azonosito(await fut(a, 'gondolat', 'NAGY'), 'Létrejött:');
      if (!g) return false;
      await fut(a, 'ertek', g, '51', '70', String(DONTESI_IDO), String(DONTESI_IDO));
      await vitel(a, b);
      await vitel(a, c);
      await taggaTesziKeszulek(a, b, 'b');
      await taggaTesziKeszulek(a, c, 'c');
      await fut(b, 'pont', g, '5');
      await vitel(b, a, 'sajat');

      const jKezdet = Date.now();
      const javaslat = azonosito(await fut(a, 'javaslat', g, 'NAGY2'), 'Szerkesztési javaslat beadva');
      if (!javaslat) return false;
      await vitel(a, b);
      await fut(b, 'szavaz', javaslat, 'tamogat');
      await vitel(b, a, 'sajat');
      await fut(c, 'pont', g, '4');          // C tulajdonos (a nevezőben), de nem szavaz — B ezt nem látja
      await vitel(c, a, 'sajat');
      await fut(a, 'kiszolgalas', 'mindent');

      // A lezárás után: A kiadja az összegzést; A új pontja (8) és B új pontja (6) — a cserében B-hez nem jöhet A-é.
      await varj(Math.max(0, jKezdet + (DONTESI_IDO + 2) * 1000 - Date.now()));
      const kiadas = await fut(a, 'osszegzes', kf);
      await fut(a, 'pont', g, '8');
      await fut(b, 'pont', g, '6');
      const bElotte = await fut(b, 'allapot');
      await csereKor(a, b, port, kf);

      const aEsemenyek = await lemez(a);
      const bEsemenyek = await lemez(b);
      const pontEsemeny = (lista, pont) => lista.some((e) => e.tipus === 'TudatpontRendezes' && e.adat?.pont === pont
        && e.entitas?.startsWith(g));
      const kMappa = await koinoMappa(b);   // ⭐ D118/2: a koino mappája a neve (a lenyomat)
      const t = JSON.parse(await readFile(join(kMappa, 'osszegzesek.json'), 'utf8'));
      const gTeljes = Object.keys(t.szeletek).find((k) => k.startsWith(g));
      const aKep = await fut(a, 'allapot');
      const bKep = await fut(b, 'allapot');
      const vallalas = await fut(b, 'vallalas', kf);
      const ki = {
        kiadva: /^1 új lezárási összegzés/m.test(kiadas.replace(/\x1b\[[0-9;]*m/g, '')),
        osszegzo: t.szeletek[gTeljes]?.fok === 'osszegzo' && t.szeletek[gTeljes]?.osszPont > 0,
        lezaras: Object.keys(t.lezarasok).some((k) => k.endsWith('|' + gTeljes)),
        aElvetve: aKep.includes('ELVETVE'),
        bElotteElfogadva: bElotte.includes('ELFOGADVA'),
        bElvetve: bKep.includes('ELVETVE') && !bKep.includes('ELFOGADVA'),
        cPontjaNemJott: !pontEsemeny(bEsemenyek, 4),
        aPontjaNemJott: !pontEsemeny(bEsemenyek, 8),
        bPontjaEljutott: pontEsemeny(aEsemenyek, 6),
        vallalas: /összegezve \(ellenőrzött gyökér/.test(vallalas)
      };
      // A bukás megnevezi magát (a `console.log` a próbák alatt néma).
      if (!Object.values(ki).every(Boolean)) {
        process.stdout.write('  két fok — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
      }
      return Object.values(ki).every(Boolean);
    } finally {
      await rm(a, { recursive: true, force: true });
      await rm(b, { recursive: true, force: true });
      await rm(c, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D95/2: A TAGSÁGI KÍSÉRŐK A KÉZI ÚTON (2026-10-05)
// ===================================
//
// A gondolatot (G) az alapító (A) hozza létre, C tag (A hívta meg), és pontot tesz G-re. A kiviszi G-t (`kivisz <fájl> <G>`),
// egy friss készülék (D) behozza — semmi mást. ⭐ A kivitel a döntési események szerzőinek tagsági kísérőit is viszi (C
// tagsági lánca, A-nál nincs csomagja), tehát D-nél C pontja SZÁMÍT: nincs „⏳ … nem számít” sor, és G össz-pontja ugyanaz,
// mint A-nál. Viselkedést mérünk (D állapotát), nem feliratot.
proba('⭐⭐ D95/2: az entitás kivitele a szerzők tagsági kísérőit is viszi — a friss készüléken C pontja számít',
  async () => {
    const a = await ujKeszulek();
    const c = await ujKeszulek();
    const d = await ujKeszulek();
    const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(a, 'koino', 'Kísérő');
      const g = azonosito(await fut(a, 'gondolat', 'KÍSÉRT'), 'Létrejött:');
      if (!g) return false;
      await fut(a, 'kivisz', join(a, 'mind.jsonl'));
      await fut(c, 'behoz', join(a, 'mind.jsonl'));
      await taggaTesziKeszulek(a, c, 'c');
      await fut(c, 'pont', g, '7');
      await fut(c, 'kivisz', join(c, 'sajat.jsonl'), 'sajat');
      await fut(a, 'behoz', join(c, 'sajat.jsonl'));
      const esemenyekA = (await readFile(join(a, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const gTeljes = esemenyekA.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const koinoTeljes = esemenyekA.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      // D a koino születését ismeri (enélkül nem volna mihez mérnie a tagságot), aztán G-t kapja.
      await fut(a, 'kivisz', join(a, 'k.jsonl'), koinoTeljes);
      await fut(d, 'behoz', join(a, 'k.jsonl'));
      const ki = tiszta(await fut(a, 'kivisz', join(a, 'g.jsonl'), gTeljes));
      await fut(d, 'behoz', join(a, 'g.jsonl'));
      const pontja = (kep) => Number((tiszta(kep).match(/összes pont: (\d+)/) ?? [])[1] ?? NaN);
      const aKep = await fut(a, 'allapot');
      const dKep = await fut(d, 'allapot');
      const eredmeny = {
        kiserok: /tagsági kísérő/.test(ki),
        nincsFuggo: !/nem számít, amíg a szerzője tagsága/.test(tiszta(dKep)),
        ugyanannyi: pontja(dKep) === pontja(aKep) && pontja(aKep) > 7
      };
      if (!Object.values(eredmeny).every(Boolean)) {
        process.stdout.write('  kísérő — ami bukott: ' + Object.keys(eredmeny).filter((k) => !eredmeny[k]).join(', ') + '\n');
      }
      return Object.values(eredmeny).every(Boolean);
    } finally {
      await rm(a, { recursive: true, force: true });
      await rm(c, { recursive: true, force: true });
      await rm(d, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D95/3: A CSAK KÜLDŐ ÚT A VALÓDI CSERÉBEN (2026-10-05)
// ===================================
//
// A (az alapító) meghívja B-t: a meghívás B azonosság-szeletébe kerül, amit A nem vállal. Az első cserén (zárt koino, első
// találkozás — a kapu még nem döntött) A a csak küldő úton felajánlja, B átveszi, és A feljegyzi, hogy kézbesült
// (`kezbesites.json`) — a következő cserén már nem ajánlja fel. ⚠️ Mai módban a meghívás a szelet-cserével is átmenne,
// ezért a megkülönböztető viselkedés a KÉZBESÍTÉS feljegyzése A lemezén (és hogy a második cserén a `vallalas` már nem
// mutat kézbesítésre várót).
proba('⭐⭐ D95/3: a meghívás a csak küldő úton megy — A feljegyzi a kézbesítést, és többé nem ajánlja fel',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const port = 7655;
    const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(a, 'koino', 'Küldő');
      await fut(b, 'csatlakoz', await koinoNeve(a));      // ⭐ D118/2: a belépés a koino nevére szól
      const horgony = teljesAzonosito(await fut(b, 'belep'));
      await fut(b, 'kivisz', join(b, 'be.jsonl'), horgony);
      await fut(a, 'behoz', join(b, 'be.jsonl'));
      await fut(a, 'meghiv', horgony);
      const varoElotte = tiszta(await fut(a, 'vallalas'));
      await fut(a, 'kivisz', join(a, 'mind.jsonl'));
      const meghivas = (await readFile(join(a, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x))
        .find((e) => e.tipus === 'Meghivas').azonosito;
      await csereKor(a, b, port);
      const aMappa = await koinoMappa(a);
      let kezbesites = {};
      try { kezbesites = JSON.parse(await readFile(join(aMappa, 'kezbesites.json'), 'utf8')).kezbesitve ?? {}; } catch { /* nincs */ }
      await fut(b, 'kivisz', join(b, 'mind.jsonl'));
      const bNal = (await readFile(join(b, 'mind.jsonl'), 'utf8')).includes(meghivas);
      const varoUtana = tiszta(await fut(a, 'vallalas'));
      const eredmeny = {
        vartElotte: /saját eseményem vár kézbesítésre/.test(varoElotte),
        bNal,
        feljegyezve: !!kezbesites[meghivas],
        nemVarUtana: !/saját eseményem vár kézbesítésre/.test(varoUtana)
      };
      if (!Object.values(eredmeny).every(Boolean)) {
        process.stdout.write('  csak küldő — ami bukott: ' + Object.keys(eredmeny).filter((k) => !eredmeny[k]).join(', ') + '\n');
      }
      return Object.values(eredmeny).every(Boolean);
    } finally {
      await rm(a, { recursive: true, force: true });
      await rm(b, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ A BEKAPCSOLÁS (D97): A SZIGORÚ (b) A VALÓDI CSERÉBEN (2026-10-08)
// ===================================
//
// „Alap” beállítással egy készülék csak abban vesz részt, amit vállal (a pozitív pontú szeleteiben). A két gondolatot (G,
// H) A hozza létre; B csak G-re tesz pontot. A csere után B megkapja A új G-beli eseményét, H-ét NEM (H-ból csak a
// születés jut el hozzá, a gyökér darabján). ⭐ Viselkedést mérünk: B lemezét. Rontás: „mindent” módban H is átjön.
const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
const lemezen = async (hely) => {
  await fut(hely, 'kivisz', join(hely, 'lemez.jsonl'));
  return (await readFile(join(hely, 'lemez.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
};

proba('⭐⭐ D97: az „alap” készülék csak a VÁLLALT gondolat eseményeit kapja meg — a másikét nem („mindent” módban igen)',
  async () => {
    const futas = async (mod, port) => {
      const a = await ujKeszulek();
      const b = await ujKeszulek();
      const kornyezet = { KOINO_KISZOLGALAS: mod };
      try {
        await fut(a, 'koino', 'Szigorú', 'próba', TAGOSITO);
        const g = azonosito(await fut(a, 'gondolat', 'GE'), 'Létrejött:');
        const h = azonosito(await fut(a, 'gondolat', 'HA'), 'Létrejött:');
        const elso = await lemezen(a);
        const gT = elso.find((e) => e.tipus === 'GondolatLetrehozas' && e.azonosito.startsWith(g)).azonosito;
        const kT = elso.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
        await fut(a, 'kivisz', join(a, 'k.jsonl'), kT);
        await fut(b, 'behoz', join(a, 'k.jsonl'));
        await fut(a, 'kivisz', join(a, 'g.jsonl'), gT);
        await fut(b, 'behoz', join(a, 'g.jsonl'));
        await fut(b, 'pont', g, '5');                       // B csak G-t vállalja
        await fut(a, 'pont', g, '7');
        await fut(a, 'pont', h, '7');
        const ujak = (await lemezen(a)).filter((e) => e.tipus === 'TudatpontRendezes' && e.adat?.pont === 7);
        const ujG = ujak.find((e) => e.entitas?.startsWith(g)).azonosito;
        const ujH = ujak.find((e) => e.entitas?.startsWith(h)).azonosito;
        await csereKor(a, b, port, kornyezet);
        const bNal = new Set((await lemezen(b)).map((e) => e.azonosito));
        return { g: bNal.has(ujG), h: bNal.has(ujH) };
      } finally {
        await rm(a, { recursive: true, force: true });
        await rm(b, { recursive: true, force: true });
      }
    };
    const alap = await futas('alap', 7656);
    const mindent = await futas('mindent', 7657);
    const ki = { alapG: alap.g, alapNemH: !alap.h, mindentH: mindent.h };
    if (!Object.values(ki).every(Boolean)) process.stdout.write('  szigorú — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
    return Object.values(ki).every(Boolean);
  });

// A B2 a valódi cserében: C tag, és pontot tesz G-re; B (alap) csak G-t vállalja — C azonosság-szeletében nem vesz részt.
// A csere G-ből C pontját hozza, a tagsági kör pedig C tagságát (A-nál C-nek nincs csomagja: a láncát adja). ⭐ B
// állapotában C pontja SZÁMÍT (nincs „nem számít, amíg a szerzője tagsága…” sor). Rontás: lásd a próba utáni sort.
proba('⭐⭐ D95/2 a cserében: az „alap” B-nél C pontja számít — a tagsági kör hozza C tagságát (az azonosság-szeletét nem egyezteti)',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const c = await ujKeszulek();
    const port = 7658;
    const kornyezet = { KOINO_KISZOLGALAS: 'alap' };
    try {
      await fut(a, 'koino', 'Kísérő-csere', 'próba', TAGOSITO);
      const g = azonosito(await fut(a, 'gondolat', 'GE'), 'Létrejött:');
      const elso = await lemezen(a);
      const gT = elso.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const kT = elso.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      for (const x of [b, c]) {
        await fut(a, 'kivisz', join(a, 'k.jsonl'), kT);
        await fut(x, 'behoz', join(a, 'k.jsonl'));
        await fut(a, 'kivisz', join(a, 'g.jsonl'), gT);
        await fut(x, 'behoz', join(a, 'g.jsonl'));
      }
      await taggaTesziKeszulek(a, b, 'b');
      await taggaTesziKeszulek(a, c, 'c');
      await fut(b, 'pont', g, '3');
      await fut(c, 'pont', g, '4');
      await fut(c, 'kivisz', join(c, 'sajat.jsonl'), 'sajat');
      await fut(a, 'behoz', join(c, 'sajat.jsonl'));
      await csereKor(a, b, port, kornyezet);
      const bKep = tiszta(await fut(b, 'allapot'));
      const aKep = tiszta(await fut(a, 'allapot'));
      const pontja = (kep) => Number((kep.match(/összes pont: (\d+)/) ?? [])[1] ?? NaN);
      const ki = { nincsFuggo: !/nem számít, amíg a szerzője tagsága/.test(bKep), ugyanannyi: pontja(bKep) === pontja(aKep) };
      if (!Object.values(ki).every(Boolean)) process.stdout.write('  kísérő a cserében — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
      return Object.values(ki).every(Boolean);
    } finally {
      await rm(a, { recursive: true, force: true });
      await rm(b, { recursive: true, force: true });
      await rm(c, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D97/2: A RAJ A KÖRBEN — az őrjárat a vállalt szeletem tartóját is felkeresi (2026-10-09)
// ===================================
//
// A és B (mindkettő „alap”) vállalja G-t. Egy csere után A a raj-jegyzékében B-t G tartójaként tartja számon; aztán A
// elfelejti a kötéseit és a friss címeit — B-t CSAK a raj-jegyzékből ismeri. A új pontot tesz G-re, és elindítja az
// őrjáratot: a kör raj-céljai közt ott B, tehát a változás eljut hozzá. ⭐ Viselkedést mérünk: B lemezén A új eseménye.
// Rontás: raj-célok nélkül A-nak nincs kire kopognia.
proba('⭐⭐ D97/2: az őrjárat a vállalt szeletem TARTÓJÁT is felkeresi (a raj-jegyzékből) — a változás eljut hozzá',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const PA = 7660, PB = 7659;
    const kornyezet = { KOINO_KISZOLGALAS: 'alap' };
    let figyelo = null, orjarat = null;
    try {
      await fut(a, 'koino', 'Raj-kör', 'próba', TAGOSITO);
      const g = azonosito(await fut(a, 'gondolat', 'GE'), 'Létrejött:');
      const elso = await lemezen(a);
      const gT = elso.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const kT = elso.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      await fut(a, 'kivisz', join(a, 'k.jsonl'), kT);
      await fut(b, 'behoz', join(a, 'k.jsonl'));
      await fut(a, 'kivisz', join(a, 'g.jsonl'), gT);
      await fut(b, 'behoz', join(a, 'g.jsonl'));
      await fut(b, 'pont', g, '5');
      await csereKor(b, a, PB, kornyezet);              // A hívja B-t (B figyel): A megtanulja B-t G tartójaként
      const raj = JSON.parse(await readFile(join(a, 'szeletcimek.json'), 'utf8')).szeletek ?? [];
      const tanulta = raj.some((x) => x.entitas === gT && x.port === PB);
      for (const f of ['kotesek.json', 'kotesek', 'udpcimek.json', 'indulocimek.json']) await rm(join(a, f), { recursive: true, force: true });
      await fut(a, 'pont', g, '9');
      const uj = (await lemezen(a)).find((e) => e.tipus === 'TudatpontRendezes' && e.adat?.pont === 9).azonosito;
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(PB)], {
        env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...kornyezet }, stdio: 'ignore' });
      await varj(1500);
      orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)], {
        env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...kornyezet }, stdio: 'ignore' });
      let megjott = false;
      for (let i = 0; i < 40 && !megjott; i++) {
        await varj(500);
        megjott = (await readFile(join(await koinoMappa(b), 'esemenyek.jsonl'), 'utf8').catch(() => '')).includes(uj);
      }
      const ki = { tanulta, megjott };
      if (!Object.values(ki).every(Boolean)) process.stdout.write('  raj a körben — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
      return Object.values(ki).every(Boolean);
    } finally {
      for (const f of [orjarat, figyelo]) if (f) f.kill();
      await varj(800);
      await rm(a, { recursive: true, force: true });
      await rm(b, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D98/1 (F): A TÁRSANKÉNTI EMLÉKEZET A VALÓDI CSERÉBEN (2026-10-09)
// ===================================
//
// Két készülék kétszer cserél (`figyel` + `csere`), aztán A új gondolatot ír, és harmadszor is cserélnek. ⭐ Viselkedést
// mérünk: a két készülék lemezén ott a társ alatti feljegyzés (`emlekezet.json` — a tár állása a csere végén: annyi, ahány
// esemény a saját tárában van), és a harmadik csere után B-nél ott A új gondolata, a feljegyzés pedig előrébb lépett.
// Rontás: a `koino.js` nem adja át a tárolót → nincs `emlekezet.json`.
proba('⭐⭐ D98/1: a csere végén a társ alatt feljegyződik a tár állása — és a következő cserén a változás átjön, a feljegyzés előrelép',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    try {
      await fut(a, 'koino', 'Emlékezet', 'próba', TAGOSITO);
      await fut(a, 'kivisz', join(a, 'mind.jsonl'));
      await fut(b, 'behoz', join(a, 'mind.jsonl'));
      await csereKor(a, b, 7961);
      await csereKor(a, b, 7961);
      const feljegyzes = async (h) => {
        try { return Object.values(JSON.parse(await readFile(join(await koinoMappa(h), 'emlekezet.json'), 'utf8')).tarsak ?? {}); }
        catch { return []; }
      };
      const sorok = async (h) => (await readFile(join(await koinoMappa(h), 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean).length;
      const aElotte = await feljegyzes(a), bElotte = await feljegyzes(b);
      const g = azonosito(await fut(a, 'gondolat', 'Az emlékezet után'), 'Létrejött:');
      await csereKor(a, b, 7961);
      const aUtana = await feljegyzes(a), bUtana = await feljegyzes(b);
      const bTar = await readFile(join(await koinoMappa(b), 'esemenyek.jsonl'), 'utf8');
      const ki = {
        elotteFeljegyezve: aElotte.length === 1 && bElotte.length === 1 && bElotte[0].n === (await sorok(b)) - 2,
        megjott: !!g && bTar.includes(g),
        elorelepett: aUtana.length === 1 && bUtana.length === 1 && bUtana[0].n === await sorok(b) && aUtana[0].n === await sorok(a)
          && bUtana[0].n > bElotte[0].n
      };
      if (!Object.values(ki).every(Boolean)) {
        process.stdout.write('  emlékezet — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
          + ' · ' + JSON.stringify({ aElotte, bElotte, aUtana, bUtana, sorokA: await sorok(a), sorokB: await sorok(b) }) + '\n');
      }
      return Object.values(ki).every(Boolean);
    } finally {
      await rm(a, { recursive: true, force: true });
      await rm(b, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D99: TÁRSANKÉNT EGY CSERE A FÉL KÖRÖN BELÜL, HA NINCS ÚJDONSÁG (2026-10-10)
// ===================================
//
// Két valódi őrjárat, 6 mp-es körrel, B órája 2 mp-cel előbbre jár (a terep alakja: a két kör közel, de nem egyszerre).
// ⭐ Viselkedést mérünk: A a saját körében kihagyja B-t (B már hívta ebben a fél körben, és A-nak nincs újdonsága) —
// egyetlen csere sem bukik el; és ha A-nál új gondolat születik, az eljut B lemezére. Rontás: a kihagyás nélkül A minden
// körében hív (egyetlen „nem hívok” sincs).
proba('⭐⭐ D99: a társ, akivel a fél körön belül már cseréltünk, és nincs újdonságunk, nem hívódik újra — az újdonság mégis átjut', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const futok = [];
  try {
    await fut(a, 'koino', 'D99', 'próba', TAGOSITO);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'));
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(a, 'tars', '127.0.0.1', '7967', 'B');
    await fut(b, 'tars', '127.0.0.1', '7966', 'A');
    const naplo = { a: '', b: '' };
    const indit = (hely, port, nev, kornyezet = {}) => {
      const p = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)], {
        env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...kornyezet }, stdio: ['ignore', 'pipe', 'pipe']
      });
      p.stdout.on('data', (d) => { naplo[nev] += d.toString(); });
      p.stderr.on('data', (d) => { naplo[nev] += d.toString(); });
      futok.push(p);
    };
    indit(a, 7966, 'a');
    indit(b, 7967, 'b', { KOINO_ORAELTOLAS: '2000' });
    await varj(26000);
    const kihagyasA = (naplo.a.match(/nem hívok/g) ?? []).length;
    const g = azonosito(await fut(a, 'gondolat', 'D99 újdonság'), 'Létrejött:');
    await varj(14000);
    const bTar = await readFile(join(await koinoMappa(b), 'esemenyek.jsonl'), 'utf8');
    const elbukott = (naplo.a + naplo.b).match(/elbukott/g)?.length ?? 0;
    const ki = { kihagy: kihagyasA >= 2, nincsElakadas: elbukott === 0, atjutott: !!g && bTar.includes(g) };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  D99 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · kihagyás A-nál: ' + kihagyasA + ', elbukott: ' + elbukott + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const p of futok) p.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⛔ A 72. MÉRÉS LELETE: AZ „ALAP” KÉSZÜLÉK A CSAK SZÜLETÉSÉBŐL ISMERT GONDOLATOT IS VÁLLALHATJA (2026-10-09)
// ===================================
//
// Terepen a telefon (alap mód) a laptop új gondolatának csak a születését kapta meg (a gyökér-darabján át), a pontjait nem
// — és a D14 eltüntette: a `pont` „Nincs ilyen azonosító”-t mondott, a szigorú (b) alatt egy új gondolatot nem lehetett
// felvenni. ⭐ Viselkedést mérünk: B a cserén csak A gondolatának születését kapja; a `pont` sikerül, és a következő cserén
// A-nál ott B pontja, B-nél pedig A pontja (a szelet egészében átjött). Rontás: a D14 a nem tartott szeletre is ítél →
// a `pont` elbukik, A-hoz nem jut el semmi.
proba('⛔ az „alap” készülék a csak születéséből ismert gondolatot is látja („pontjai ismeretlenek”) és vállalhatja — utána a szelet átjön', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  try {
    await fut(a, 'koino', 'Vállalás', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Csak a születése jön'), 'Létrejött:');
    await csereKor(a, b, 7965, alap);
    const olvas = async (m) => (await readFile(join(await koinoMappa(m), 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean)
      .map((x) => JSON.parse(x));
    const bElotte = await olvas(b);
    const aPontja = (await olvas(a)).find((e) => e.tipus === 'TudatpontRendezes');
    const allapot = await fut(b, 'allapot', alap);
    const pont = await fut(b, 'pont', g, '5', alap);
    await csereKor(a, b, 7965, alap);
    const aUtana = await olvas(a);
    const bUtana = await olvas(b);
    const ki = {
      csakSzuletes: bElotte.some((e) => e.tipus === 'GondolatLetrehozas' && e.azonosito.startsWith(g))
        && !bElotte.some((e) => e.azonosito === aPontja?.azonosito),
      latja: /ismeretlenek/.test(allapot),
      pontSikerult: !/Nincs ilyen azonosító/.test(pont),
      aMegkapta: aUtana.some((e) => e.tipus === 'TudatpontRendezes' && e.szerzo !== aPontja?.szerzo && e.adat?.entitas?.startsWith(g)),
      bMegkapta: bUtana.some((e) => e.azonosito === aPontja?.azonosito)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  vállalás — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⛔ A 72. MÉRÉS LELETE: A HOSSZAN FUTÓ VENDÉG A MEGKAPOTT SZÜLETÉST AZONNAL ISMERI (2026-10-09)
// ===================================
//
// Terepen a telefon (a vendég) őrjárata a „még nem ismerem a koino születését” választ 10 percig megjegyezte — a
// cserében megkapott születést addig nem vette figyelembe, és a laptop minden körben (~6 KB-ért) újraküldte. ⭐ Viselkedést
// mérünk: a vendég `figyel`-je EGY folyamat; a gazda kétszer cserél vele — a második cserén már nem küld semmit.
// Rontás: a „nincs” emlék a tár változásától függetlenül 10 percig él → a második cserén „küldtem 1”.
proba('⛔ a hosszan futó vendég a cserében megkapott koino-születést azonnal ismeri — a gazda nem küldi újra', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  let figyelo = null;
  try {
    await fut(gazda, 'koino', 'Születés', 'próba');   // ⛔ D131: zárt — a nem tag vendég is megkapja a születést (ez a próba tárgya)
    await fut(vendeg, 'csatlakoz', await koinoNeve(gazda));   // ⭐ D118/2
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', '7964'], {
      env: { ...process.env, KOINO_ADAT: vendeg, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(2000);
    const elso = await fut(gazda, 'csere', '127.0.0.1', '7964');
    await varj(500);
    const masodik = await fut(gazda, 'csere', '127.0.0.1', '7964');
    const kuldott = (k) => Number((/küldtem (\d+)/.exec(k) ?? [])[1] ?? -1);
    if (kuldott(elso) !== 1 || kuldott(masodik) !== 0) {
      process.stdout.write('  születés — küldtem: első ' + kuldott(elso) + ', második ' + kuldott(masodik) + '\n');
    }
    return kuldott(elso) === 1 && kuldott(masodik) === 0;
  } finally {
    figyelo?.kill();
    await varj(1000);
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D98/2–4: A LÁNC-KÖR A VALÓDI CSERÉBEN — a két ágú szerző (2026-10-09)
// ===================================
//
// ⭐⭐ D128: az elágazás ma csak úgy keletkezik, ha ugyanaz a KÉSZÜLÉKKULCS két gépen van (a `keszulek.json` átmásolva) — az
// azonosság kulcsának visszatöltése a második gépen SAJÁT készülékkulcsot ad (külön lánc, nincs elágazás: ezt a D128 oldotta meg).
// X (az alapító) két készüléken ugyanazzal a kulccsal ír (A1, A2): a közös előtag után A1 a G-re tesz pontot (a 6.
// esemény), A2 a G2-re (az ő 6.-a) és a G-re (a 7.). H („alap” módban) csak a G-t vállalja: A1-től megkapja X 6. eseményét,
// A2-től a 7.-et — a két ág eseményei KÜLÖNBÖZŐ sorszámon találkoznak nála (az észlelő ezt nem látja). ⭐ A lánc-kör A2-t
// kérdezi: a 7. esemény láncán a 6. helyen MÁS áll, mint ami H-nál van — A2 kiadja a sajátját, és H bejelenti az
// elágazást X azonosság-szeletébe. Viselkedést mérünk: H lemezén ott az `Ellentmondas` (elágazás, X ellen), és a
// lánc-ellenőrzés feljegyzése. Rontás: a `koino.js` nem köti be a lánc-kört → nincs bizonyíték.
proba('⭐⭐ D98/2–4: a két ágú szerző eseményei egy harmadik készüléken különböző sorszámon találkoznak — a lánc-kör bizonyítja az elágazást',
  async () => {
    const a1 = await ujKeszulek();
    const a2 = await ujKeszulek();
    const h = await ujKeszulek();
    const alap = { KOINO_KISZOLGALAS: 'alap' };
    try {
      await fut(a1, 'koino', 'Lánc', 'próba', TAGOSITO);
      // ⛔ D131 (minden koino zárt): H előbb tag lesz — a meghívása így a KÖZÖS előtagba kerül (az elágazás előtt), és a két ág
      // sorszámai nem tolódnak el
      await fut(h, 'csatlakoz', await koinoNeve(a1));
      const g = azonosito(await fut(a1, 'gondolat', 'G'), 'Létrejött:');
      const g2 = azonosito(await fut(a1, 'gondolat', 'G2'), 'Létrejött:');
      await fut(a1, 'pont', g, '5');
      await fut(a1, 'pont', g2, '5');
      await fut(a1, 'kivisz', join(a1, 'mind.jsonl'));
      await fut(a1, 'mentes', join(a1, 'kulcs-mentes.json'));
      await fut(a2, 'visszatolt', join(a1, 'kulcs-mentes.json'), 'felulir');
      await copyFile(join(a1, 'keszulek.json'), join(a2, 'keszulek.json'));   // ⭐⭐ D128: ugyanaz a készülékkulcs is
      await fut(a2, 'behoz', join(a1, 'mind.jsonl'));
      await fut(h, 'behoz', join(a1, 'mind.jsonl'));
      await fut(h, 'pont', g, '3');                          // H a G-t vállalja (a G2-t nem)
      await fut(a1, 'pont', g, '7');                         // az A ág: X 6. eseménye
      await fut(a2, 'pont', g2, '6');                        // a B ág: X 6. eseménye (más)
      await fut(a2, 'pont', g, '9');                         // a B ág: X 7. eseménye
      await csereKor(a1, h, 7962, alap);
      await csereKor(a2, h, 7963, alap);
      const olvas = async (m) => (await readFile(join(await koinoMappa(m), 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x));
      const esemenyek = await olvas(h);
      const x = esemenyek.find((e) => e.tipus === 'KoinoLetrehozas')?.szerzo;
      const utolso = (lista) => lista.filter((e) => e.szerzo === x).sort((p, q) => q.sorszam - p.sorszam)[0];
      const aAg = utolso(await olvas(a1));                     // az A ág utolsója (k)
      const a2Esemenyei = await olvas(a2);
      const bFej = utolso(a2Esemenyei.filter((e) => e.koino === aAg.koino && e.szerzo === x && e.adat?.entitas !== undefined
        && a2Esemenyei.some((f) => f.azonosito === e.elozo && f.sorszam === aAg.sorszam)));        // a B ág k+1.-e
      const bAg = a2Esemenyei.find((e) => e.szerzo === x && e.sorszam === aAg.sorszam && e.azonosito !== aAg.azonosito);
      const vad = esemenyek.find((e) => e.tipus === 'Ellentmondas' && e.adat?.fajta === 'elagazas' && e.adat?.kit === x);
      let feljegyzes = null;
      try { feljegyzes = JSON.parse(await readFile(join(await koinoMappa(h), 'lancellenorzes.json'), 'utf8')); } catch { feljegyzes = null; }
      const ki = {
        // H-nál X két ágának eseményei KÜLÖNBÖZŐ sorszámon: az A ág k.-a (A1-től) és a B ág k+1.-e (A2-től)
        kulonSorszamon: !!aAg && !!bFej && !!bAg && bFej.sorszam === aAg.sorszam + 1
          && esemenyek.some((e) => e.azonosito === aAg.azonosito) && esemenyek.some((e) => e.azonosito === bFej.azonosito),
        // a bizonyíték a két k. esemény (az A ágé és a B ágé) — a B ág k.-a csak a lánc-körből jöhetett
        bizonyitek: !!vad && [vad.adat.esemeny?.azonosito, vad.adat.masik?.azonosito].sort().join()
          === [aAg.azonosito, bAg.azonosito].sort().join(),
        feljegyezve: !!feljegyzes?.szerzok?.[aAg?.keszulek]   // ⭐⭐ D128: a lánc-ellenőrzés láncónként (a készülék kulcsa) jegyez
      };
      if (!Object.values(ki).every(Boolean)) {
        process.stdout.write('  lánc-kör — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
          + ' · ' + JSON.stringify({ aAg: aAg?.sorszam, bFej: bFej?.sorszam, bAg: !!bAg }) + '\n');
      }
      return Object.values(ki).every(Boolean);
    } finally {
      for (const m of [a1, a2, h]) await rm(m, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D75/1, D73 (a bekapcsolás): A VISSZAVETT VÁLLALÁS ÉS A TÁR TÖMÖRÍTÉSE (2026-10-09)
// ===================================
//
// B („alap”) vállalja G-t (megkapja az eseményeit, pontot tesz rá), aztán visszavonja a pontját. A `tomorit` után a
// tartós tárban NINCS ott A G-re tett pontja (az átmeneti tárba került), de ott marad B saját minden eseménye, a koino
// születése és G születése (a gyökér-darabja). ⭐ Viselkedést mérünk: a két tár fájlját. Rontás: a `tomorit proba` nem ír.
// ⭐ D104 (2026-10-15): a visszavett vállalás a KIFUTÁS után esik ki — a kifutás alatt a tömörítés megtartja (a szelet még
// vállalt), utána (`KOINO_KIFUTAS=0` — mintha letelt volna) viszi az átmenetibe.
proba('⭐⭐ D75/1: a visszavett vállalás a TÖMÖRÍTÉSSEL az átmeneti tárba kerül (a D104 kifutása után) — a saját eseményeim és a koino születése maradnak',
  async () => {
    const a = await ujKeszulek();
    const b = await ujKeszulek();
    const kornyezet = { KOINO_KISZOLGALAS: 'alap' };
    try {
      await fut(a, 'koino', 'Tömörítés', 'próba', TAGOSITO);
      const g = azonosito(await fut(a, 'gondolat', 'GE'), 'Létrejött:');
      await fut(a, 'kivisz', join(a, 'mind.jsonl'));
      await fut(b, 'behoz', join(a, 'mind.jsonl'));
      const aEsemenyei = (await readFile(join(a, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const aPont = aEsemenyei.find((e) => e.tipus === 'TudatpontRendezes').azonosito;
      const szul = aEsemenyei.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      const gT = aEsemenyei.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      await fut(b, 'pont', g, '5');
      await fut(b, 'pont', g, '0');                         // a vállalás visszavéve
      // ⭐ D104: a kifutás alatt a tömörítés megtartja (a szelet még vállalt) …
      await fut(b, 'tomorit', kornyezet);
      const kifutasban = await readFile(join(await koinoMappa(b), 'esemenyek.jsonl'), 'utf8');
      // … a kifutás után (mintha letelt volna) már kiviszi.
      const lejart = { ...kornyezet, KOINO_KIFUTAS: '0' };
      const proba = tiszta(await fut(b, 'tomorit', 'proba', lejart));
      const elotte = await readFile(join(await koinoMappa(b), 'esemenyek.jsonl'), 'utf8');
      const kesz = tiszta(await fut(b, 'tomorit', lejart));
      const tartos = await readFile(join(await koinoMappa(b), 'esemenyek.jsonl'), 'utf8');
      const atmeneti = (await readdir(join(await koinoMappa(b), 'atmeneti')).catch(() => []));
      let atmenetiTartalom = '';
      // ⚠️ Fájlonként sortöréssel: a `megnezett.json` végén nincs, és a következő fájl első sora különben hozzáragadna.
      for (const f of atmeneti) atmenetiTartalom += (await readFile(join(await koinoMappa(b), 'atmeneti', f), 'utf8')) + '\n';
      // ⚠️ Azonosító szerint nézzük, nem szövegként: B saját pont-eseményei a `latott` mezőben hivatkoznak A eseményére.
      const azonositok = (szoveg) => new Set(szoveg.split('\n').filter((x) => x.trim().startsWith('{"'))
        .map((x) => { try { return JSON.parse(x).azonosito; } catch { return null; } }));
      const tartosAz = azonositok(tartos);
      const aSzerzo = aEsemenyei.find((e) => e.azonosito === aPont).szerzo;
      const sajatPontok = tartos.split('\n').filter(Boolean).map((x) => JSON.parse(x)).filter((e) => e.tipus === 'TudatpontRendezes'
        && e.entitas === gT && e.szerzo !== aSzerzo).length;
      const ki = {
        kifutasbanMarad: azonositok(kifutasban).has(aPont),
        probaNemIrt: /kerülne az átmenetibe/.test(proba) && azonositok(elotte).has(aPont),
        kiirta: /Tömörítve/.test(kesz),
        tartosbolKiment: !tartosAz.has(aPont),
        atmenetibeKerult: azonositok(atmenetiTartalom).has(aPont),
        maradt: tartosAz.has(szul) && tartosAz.has(gT) && sajatPontok === 2
      };
      if (!Object.values(ki).every(Boolean)) process.stdout.write('  tömörítés — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
      return Object.values(ki).every(Boolean);
    } finally {
      await rm(a, { recursive: true, force: true });
      await rm(b, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D91: A RAJ A VALÓDI CSERÉBEN — a két tartó egymást jegyzi meg (2026-10-03)
// ===================================
//
// Mindkét készülék vállalja ugyanazt a gondolatot (pontja van rajta), és mindkettőnél van egy eseménye, ami
// a másiknál nincs — tehát a szelet eltér. ⭐ A csere után mindkettő a MÁSIKAT jegyzi tartónak a
// `szeletcimek.json`-ban, a hitelesített készülék-azonosítójával (tábla-aláíró, név nélkül). Viselkedést mérünk:
// a lemezt.
proba('⭐⭐ D91: a csere után a két tartó egymást jegyzi a raj-jegyzékben — készülék-azonosítóval, név nélkül',
  async () => {
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    try {
      await fut(egyik, 'koino', 'Raj-próba');
      const g = azonosito(await fut(egyik, 'gondolat', 'KOZOS'), 'Létrejött:');
      if (!g) return false;
      await fut(egyik, 'kivisz', join(egyik, 'mind.jsonl'));
      await fut(masik, 'behoz', join(egyik, 'mind.jsonl'));
      await taggaTesziKeszulek(egyik, masik);   // ⭐ D93/3: zárt koino — a masik TAG (különben csak a születést kapná)
      const gTeljes = (await readFile(join(egyik, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x)).find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      await fut(egyik, 'pont', g, '20');          // mindkettő vállalja, és a pont-eseményük a másiknál nincs meg
      await fut(masik, 'pont', g, '10');
      await csereKor(egyik, masik, 7651);
      const jegyzek = async (hely) => {
        try { return JSON.parse(await readFile(join(hely, 'szeletcimek.json'), 'utf8')).szeletek ?? []; }
        catch { return []; }
      };
      const jo = (lista) => lista.some((b) => b.entitas === gTeljes && /^[A-Za-z0-9_-]{43}$/.test(b.alairo ?? '')
        && !('szerzo' in b) && !('nev' in b));
      return jo(await jegyzek(egyik)) && jo(await jegyzek(masik));
    } finally {
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D92: A KÉRELEM A PARANCSSORBÓL — a fejlécek mintákkal, és a törzs (2026-10-03)
// ===================================
//
// A gazda (`figyel`) egy gondolatot tart, szöveggel; a vendég csak a koino születését ismeri. ⭐ A `kerelem fejlecek
// gyoker` után a gondolat létrehozó eseménye a vendég ÁTMENETI tárában van (a lemezén — nem a tartósban), és a
// mintákkal ellenőrizve; a `kerelem torzs` után a szöveg-darab a vendég FÁJL-TÁRÁBAN van, és az állapot kiírja a
// szöveget. Viselkedést mérünk: a vendég lemezét.
proba('⭐⭐ D92: a `kerelem fejlecek` az átmeneti tárba hozza a fejlécet (mintákkal ellenőrizve), a `kerelem torzs` a szöveget',
  async () => {
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const port = 7672;
    let figyelo = null;
    try {
      await fut(gazda, 'koino', 'Kérelem-próba');
      const g = azonosito(await fut(gazda, 'gondolat', 'TAVOLI', 'A TÁVOLI GONDOLAT SZÖVEGE'), 'Létrejött:');
      if (!g) return false;
      await fut(gazda, 'kivisz', join(gazda, 'mind.jsonl'));
      const esemenyek = (await readFile(join(gazda, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x));
      const gTeljes = esemenyek.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const szovegLenyomat = esemenyek.find((e) => e.tipus === 'GondolatLetrehozas').adat.szoveg?.lenyomat;
      const koinoTeljes = esemenyek.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      await fut(gazda, 'kivisz', join(gazda, 'k.jsonl'), koinoTeljes);
      await fut(vendeg, 'behoz', join(gazda, 'k.jsonl'));
      await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(2000);
      const fejlecek = await fut(vendeg, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(port));
      const tartosEsemenyek = await readFile(join(await koinoMappa(vendeg), 'esemenyek.jsonl'), 'utf8').catch(() => '');
      const atmenetiben = (await readdir(join(await koinoMappa(vendeg), 'atmeneti')).catch(() => [])).includes(gTeljes + '.jsonl');
      const torzs = await fut(vendeg, 'kerelem', 'torzs', gTeljes, '127.0.0.1', String(port));
      figyelo.kill();
      figyelo = null;
      await varj(800);
      const blob = fajlBlobTarolo((await koinoNeve(vendeg)) ?? 'sajat', vendeg);   // ⭐ D118/2: a mappa a koino neve
      const szovegMegvan = !!szovegLenyomat && await blob.van(szovegLenyomat);
      const kep = await fut(vendeg, 'allapot');

      const jo = {
        fejlec: /TAVOLI/.test(fejlecek) && /✓ ellenőrizve \(\d+ minta\)/.test(fejlecek),
        atmeneti: atmenetiben && !tartosEsemenyek.includes(gTeljes),
        torzs: /1\/1 fájl megvan/.test(torzs) && szovegMegvan,
        allapot: kep.includes('A TÁVOLI GONDOLAT SZÖVEGE') && /nem tartod/.test(kep)
      };
      if (!Object.values(jo).every(Boolean)) {
        process.stdout.write('    (kérelem-próba: ' + JSON.stringify(jo) + ')\n');
        return false;
      }
      return true;
    } finally {
      if (figyelo) figyelo.kill();
      await varj(500);
      await rm(gazda, { recursive: true, force: true });
      await rm(vendeg, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D92/1: A KOPOGTATÁS — a cím nélküli kérés, végig (2026-10-03)
// ===================================
//
// HAMIS DHT-n. A kérő (R) NEM tudja a tartó (H) címét: a `kerelem fejlecek gyoker` csak FÜGGŐ kérelmet vesz fel, és a
// gyökér-darab kopogtató témáján bejelenti a futó kapuja címét. ⭐ A tartó őrjárata a címjegyzék-körében ránéz a
// hirdetett darabja párjára, meglátja R-t, és a következő körben FELÉ kopog; R munkája (ismeretlen bekopogó, miközben
// kopogtatunk) a csere helyett a kérelmet futtatja. Viselkedést mérünk: R lemezén (az átmeneti tárban) ott a H
// gondolatának létrehozó eseménye, és a függő kérelem kész lett. ⚠️ A hurok-címen nincs NAT — azt, hogy a kopogtatás
// nélkül ez NEM menne, itt az mutatja meg, hogy R egyáltalán nem ismeri H címét (nincs kire kopognia).
proba('⭐⭐ D92/1: a KOPOGTATÁS végig — a cím nélküli kérés függő lesz, a tartó a kopogtató témán meglátja és felé kopog, a fejléc megjön',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const H = await ujKeszulek();
    const R = await ujKeszulek();
    const halo = await hamisHalozat(12);
    const PH = 7674, PR = 7673;
    const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
    const orjarat = (hely, port) => spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)],
      { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    let h = null, r = null;
    try {
      await fut(H, 'koino', 'Kopogtatás-próba');
      const g = azonosito(await fut(H, 'gondolat', 'KOPOGTATOTT'), 'Létrejött:');
      if (!g) return false;
      await fut(H, 'kivisz', join(H, 'mind.jsonl'));
      const esemenyek = (await readFile(join(H, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const gTeljes = esemenyek.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const koinoTeljes = esemenyek.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      await fut(H, 'kivisz', join(H, 'k.jsonl'), koinoTeljes);
      await fut(R, 'behoz', join(H, 'k.jsonl'));
      await taggaTesziKeszulek(H, R);   // ⭐ D93/3: zárt koino — a R TAG (különben csak a születést kapná)

      // 1. R kapuja fut (az őrjárat felírja a portját), és R felveszi a cím nélküli kérelmet.
      let rKimenet = '';
      r = orjarat(R, PR);
      r.stdout.on('data', (d) => { rKimenet += d; });
      for (let i = 0; i < 20 && !/ŐRJÁRAT/.test(rKimenet); i++) await varj(250);
      const felvetel = await fut(R, 'kerelem', 'fejlecek', 'gyoker', dht);

      // 2. H őrjárata: az első címjegyzék-körében ránéz a kopogtató témáira.
      let hKimenet = '';
      h = orjarat(H, PH);
      h.stdout.on('data', (d) => { hKimenet += d; });
      let megjott = false;
      for (let i = 0; i < 60 && !megjott; i++) {
        await varj(500);
        megjott = (await readdir(join(await koinoMappa(R), 'atmeneti')).catch(() => [])).includes(gTeljes + '.jsonl');
      }
      await varj(1000);
      const allas = await fut(R, 'kerelem', dht);
      const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
      const jo = {
        fuggo: /FÜGGŐ KÉRELEM: fejlecek a gyökér/.test(felvetel) && /[1-9]\d* kopogtató téma/.test(felvetel),
        tartoLatta: /kopogtatás: 1 kérő vár rám/.test(tiszta(hKimenet)),
        megjott,
        kesz: /megjött: [1-9]\d* fejléc/.test(tiszta(allas)) && /FÜGGŐ KÉRELMEK: 0/.test(tiszta(allas))
      };
      if (!Object.values(jo).every(Boolean)) {
        process.stdout.write('    (kopogtatás-próba: ' + JSON.stringify(jo) + ')\n'
          + '    (H: ' + tiszta(hKimenet).replace(/\s+/g, ' ').slice(-500) + ')\n'
          + '    (R: ' + tiszta(rKimenet).replace(/\s+/g, ' ').slice(-500) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const f of [h, r]) if (f) f.kill();
      halo.bezar();
      await varj(500);
      await rm(H, { recursive: true, force: true });
      await rm(R, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D92/1 (c), D87: A TOVÁBBADÁS — R → P → H, és a válasz lépésenként vissza (2026-10-03)
// ===================================
//
// Három őrjárat. R csak P-t ismeri (induló cím), P ismeri H-t, a szeletet egyedül H tartja. R a `kerelem szelet`-tel
// (cím nélkül) függő kérelmet vesz fel; P nem tartja, ÁTVESZI (`ATVESZEM`), a saját körében H-tól elkéri, és a választ
// R-nek viszi vissza (`VALASZ`). ⭐ Viselkedést mérünk: R lemezén (az átmeneti tárban) ott a szelet, a függő kérelem
// „megjött továbbadva”, P átvette és visszavitte — és ⛔ D87: a kérelem, amit H kiszolgál, P-től jön, R címéről soha
// (a tartó nem tudja meg, ki kérdez). ⚠️ Azt NEM állítjuk, hogy H soha nem hallja R címét: a terjedő címjegyzék (a friss
// UDP-címek, D36–D39) P-n át továbbadja — mérve (a rontás-próbánál); de az nem árulja el, hogy R kért valamit. ⚠️ Hogy P a továbbadott választ NEM teszi a tárába (K2), azt itt nem lehet mérni: a szigorú
// (b) (B/3) előtt a P–H csere úgyis mindent átvisz (mérve: P a saját cseréjében megkapta a szeletet). A K2 építőköveit
// (a tár nélküli szelet-kérés, a memóriabeli fájl-tár) a `kerelemProba.js` méri.
proba('⭐⭐ D92/1 (c): a TOVÁBBADÁS — R → P → H, a válasz lépésenként vissza; H nem tudja, ki kérdez',
  async () => {
    const H = await ujKeszulek();
    const P = await ujKeszulek();
    const R = await ujKeszulek();
    const PH = 7675, PP = 7676, PR = 7677;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const orjarat = (hely, port) => spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)],
      { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben }, stdio: ['ignore', 'pipe', 'pipe'] });
    const futok = [];
    try {
      await fut(H, 'koino', 'Továbbadás-próba');
      const g = azonosito(await fut(H, 'gondolat', 'MESSZE'), 'Létrejött:');
      if (!g) return false;
      await fut(H, 'kivisz', join(H, 'mind.jsonl'));
      const esemenyek = (await readFile(join(H, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const gTeljes = esemenyek.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const koinoTeljes = esemenyek.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      await fut(H, 'kivisz', join(H, 'k.jsonl'), koinoTeljes);
      await fut(P, 'behoz', join(H, 'k.jsonl'));
      await fut(R, 'behoz', join(H, 'k.jsonl'));
      await taggaTesziKeszulek(H, P);   // ⭐ D93/3: zárt koino — a P TAG (különben csak a születést kapná)
      await taggaTesziKeszulek(H, R);   // ⭐ D93/3: zárt koino — a R TAG (különben csak a születést kapná)
      await fut(P, 'tars', '127.0.0.1', String(PH), 'H');
      await fut(R, 'tars', '127.0.0.1', String(PP), 'P');
      await fut(R, 'kerelem', 'szelet', gTeljes, helyben);

      const naplo = { H: '', P: '', R: '' };
      const indit = (nev, hely, port) => {
        const f = orjarat(hely, port);
        f.stdout.on('data', (d) => { naplo[nev] += d; });
        futok.push(f);
      };
      // ⚠️ (2026-11-15) A SORREND: előbb P és R — és H csak akkor, amikor P már ÁTVETTE R kérését továbbadásra. Ha H vele együtt
      // indul, P a H-val folyó cseréjéből megkaphatja a szeletet, mielőtt R kérése odaér: akkor maga felel (jogosan), és nincs mit
      // továbbadni — a próba az időzítésen bukna, nem a továbbadáson (a D128 ②a óta ez a sorrend rendszeresen így alakult).
      indit('P', P, PP);
      indit('R', R, PR);
      const atvette = () => /kérelmet vettem át továbbadásra/.test(naplo.P.replace(/\x1b\[[0-9;]*m/g, ''));
      for (let i = 0; i < 60 && !atvette(); i++) await varj(500);
      indit('H', H, PH);
      let megjott = false;
      for (let i = 0; i < 90 && !megjott; i++) {
        await varj(500);
        megjott = (await readdir(join(await koinoMappa(R), 'atmeneti')).catch(() => [])).includes(gTeljes + '.jsonl');
      }
      await varj(1000);
      const allas = await fut(R, 'kerelem', helyben);
      const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
      const jo = {
        megjott,
        tovabbadva: /megjött továbbadva: [1-9]\d* esemény/.test(tiszta(allas)),
        atvette: /kérelmet vettem át továbbadásra/.test(tiszta(naplo.P)) && /válaszát visszavittem/.test(tiszta(naplo.P)),
        hNemLattaR: tiszta(naplo.H).includes('127.0.0.1:' + PP + ' egy szeletet kért tőlem')
          && !tiszta(naplo.H).includes('127.0.0.1:' + PR + ' egy szeletet kért tőlem')
      };
      if (!Object.values(jo).every(Boolean)) {
        process.stdout.write('    (továbbadás-próba: ' + JSON.stringify(jo) + ')\n'
          + '    (P: ' + tiszta(naplo.P).replace(/\s+/g, ' ').slice(-600) + ')\n'
          + '    (R: ' + tiszta(naplo.R).replace(/\s+/g, ' ').slice(-400) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const f of futok) f.kill();
      await varj(500);
      for (const h of [H, P, R]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D93: A TAGSÁG A PARANCSSORBÓL — a nem tag szavazata nem számít, a meghívás után igen (2026-10-04)
// ===================================
//
// A gazda profilt váró koinot hoz létre (`profil=nev`), javasol; a vendég (még nem tag) pontot tesz és ELLENEZ. ⭐ Amíg
// nem tag: a parancs kimondja, hogy az eseménye nem számít, és a gazda állapota ELFOGADVA-t mutat (egyedül ő számít),
// és kimondja a várakozó eseményeket. A meghívás profil nélkül NEM megy (a parancs megnevezi, mit kérj); a profil
// után igen. ⭐ A meghívás után UGYANAZ a korábbi szavazat számít (D19: függőben volt, nem elveszett) → ELVETVE (1:1).
// A vendég a tagsági csomagját kiadja. Viselkedést mérünk: a gazda állapotát.
proba('⭐⭐ D128 (②b): a `kulcscsere` parancs — a csere-kulccsal új kezelő kulcs, a név marad, a koinoba bekerül, az új csere-kulcs kiadásra megy; a régi csere-kulccsal másodszor nem megy',
  async () => {
    const H = await ujKeszulek();
    await fut(H, 'koino', 'Kulcscsere-próba');
    const elotte = JSON.parse(await readFile(join(H, 'kulcs.json'), 'utf8'));
    // A csere-kulcsot „elvitte” (egy másik helyre).
    const regiCsere = join(H, 'elvitt-csere.json');
    await copyFile(join(H, 'csere-kulcs.json'), regiCsere);
    await rm(join(H, 'csere-kulcs.json'));
    const ki = await fut(H, 'kulcscsere', regiCsere);
    const utana = JSON.parse(await readFile(join(H, 'kulcs.json'), 'utf8'));
    const ujCsere = JSON.parse(await readFile(join(H, 'csere-kulcs.json'), 'utf8').catch(() => 'null'));
    const masodszor = await fut(H, 'kulcscsere', regiCsere);
    const ok = /Kulcscsere kész/.test(ki) && /A koinoba bekerült/.test(ki) && utana.nev === elotte.nev
      && utana.privatKulcs.x !== elotte.privatKulcs.x && utana.cserek?.length === 1 && ujCsere?.mi === 'koino-csere-kulcs'
      && /nem a mostani lekötés/.test(masodszor);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ ki: ki.slice(-400), masodszor: masodszor.slice(-300) }) + ')\n');
    return ok;
  });

// ⭐⭐ D128 (②c — 16. pont, KC4 (A)): A CSERE-KULCS PAPÍRON a parancssorból. A `papir` kiírja a 14 betűcsoportot és a QR-t; a
// `papir kesz` egy elírt kódnál a fájlt MEGHAGYJA, a jónál (kisbetűvel, csoportonként) törli; a `kulcscsere` a papír kódjából
// cserél. ⭐ És a koino-n kívül (ahol az azonosságnak nincs szelete) a csere KÉSZ — nem „Nem sikerült” (a ②c előtt az volt, pedig a
// gépen a kulcs már kicserélődött, és a régi csere-kulcs elhasználódott).
proba('⭐⭐ D128 (②c): a `papir` — 14 betűcsoport és QR; a `papir kesz` az elírt kódnál meghagyja a fájlt, a jónál törli; a `kulcscsere` a papír kódjából cserél; a koino-n kívül is kimondja, hogy kész',
  async () => {
    const H = await ujKeszulek();
    const G = await ujKeszulek();
    await fut(H, 'koino', 'Papír-próba');
    const csereFajl = join(H, 'csere-kulcs.json');
    const ki = await fut(H, 'papir');
    const sorok = ki.split('\n');
    const kod = sorok.filter((l) => /^ {4}[0-9A-Z]{4}( {2}[0-9A-Z]{4}){1,3}$/.test(l)).join(' ').trim().split(/\s+/);
    const qrSorok = sorok.filter((l) => /^ {2}[█▀▄ ]{45}$/.test(l)).length;
    const elirt = [...kod];
    elirt[5] = (elirt[5][0] === 'A' ? 'B' : 'A') + elirt[5].slice(1);
    const elirtKi = await fut(H, 'papir', 'kesz', ...elirt);
    const elirtUtan = await readFile(csereFajl, 'utf8').then(() => true, () => false);
    // Egy HIBÁTLAN, de MÁSIK kulcs kódja (G-é — mintha egy régebbi papírt írna be): a fájl marad.
    await fut(G, 'kulcs');
    const gKod = (await fut(G, 'papir')).split('\n').filter((l) => /^ {4}[0-9A-Z]{4}( {2}[0-9A-Z]{4}){1,3}$/.test(l))
      .join(' ').trim().split(/\s+/);
    const masikKi = await fut(H, 'papir', 'kesz', ...gKod);
    const masikUtan = await readFile(csereFajl, 'utf8').then(() => true, () => false);
    const joKi = await fut(H, 'papir', 'kesz', ...kod.map((c) => c.toLowerCase()));
    const joUtan = await readFile(csereFajl, 'utf8').then(() => true, () => false);
    const csereKi = await fut(H, 'kulcscsere', ...kod);
    const ujCsere = JSON.parse(await readFile(csereFajl, 'utf8').catch(() => 'null'));
    // A koino-n kívül: G-nek nincs koinoja — a csere a gépen megtörténik, és ezt mondja ki.
    const kivulKi = await fut(G, 'kulcscsere', join(G, 'csere-kulcs.json'));
    const ok = kod.length === 14 && kod[0][0] === '1' && qrSorok === 23
      && /ellenőrzése nem illik/.test(elirtKi) && elirtUtan
      && gKod.length === 14 && /MÁSIK csere-kulcsé/.test(masikKi) && masikUtan
      && /A papírod jó/.test(joKi) && !joUtan
      && /Kulcscsere kész/.test(csereKi) && /A koinoba bekerült/.test(csereKi) && ujCsere?.mi === 'koino-csere-kulcs'
      && /Kulcscsere kész/.test(kivulKi) && /nincs azonosság-szeleted/.test(kivulKi) && !/Nem sikerült/.test(kivulKi);
    if (!ok) {
      process.stderr.write('    (' + JSON.stringify({ kod, qrSorok, elirtKi: elirtKi.slice(-200), masikKi: masikKi.slice(-200),
        joKi: joKi.slice(-200),
        csereKi: csereKi.slice(-300), kivulKi: kivulKi.slice(-300) }) + ')\n');
    }
    return ok;
  });

// ⭐⭐ D128 (②d — 17. pont, 9.13 5. pont): A PAPÍR VISSZAVONÁSA a parancssorból. Az alapító a koinojában 2. lépcsős (az alapító
// kör) — az állapot szól, hogy a papírt vonja vissza; a `papir visszavon <kód>` után a csere-kulcs fájlja eltűnik, a visszavonás a
// koinoba kerül, a papírral se kulcscsere, se kiírás nem megy, és az állapot nem szól többé.
proba('⭐⭐ D128 (②d): a 2. lépcsőn az állapot szól a papírért; a `papir visszavon <kód>` után a fájl eltűnik, a koinoba bekerül, a papírral se kulcscsere, se kiírás — és az állapot hallgat',
  async () => {
    const H = await ujKeszulek();
    await fut(H, 'koino', 'Visszavonás-próba');
    const elotte = await fut(H, 'allapot');
    const kod = (await fut(H, 'papir')).split('\n').filter((l) => /^ {4}[0-9A-Z]{4}( {2}[0-9A-Z]{4}){1,3}$/.test(l)).join(' ').trim()
      .split(/\s+/);
    const ki = await fut(H, 'papir', 'visszavon', ...kod);
    const fajl = await readFile(join(H, 'csere-kulcs.json'), 'utf8').then(() => true, () => false);
    const cserevel = await fut(H, 'kulcscsere', ...kod);
    const papirral = await fut(H, 'papir');
    const utana = await fut(H, 'allapot');
    const ok = kod.length === 14 && /Elérted a 2\. lépcsőt/.test(elotte)
      && /visszavontad/.test(ki) && /A koinoba bekerült/.test(ki) && !fajl
      && /már visszavontad/.test(cserevel) && /már visszavontad/.test(papirral) && !/Elérted a 2\. lépcsőt/.test(utana);
    if (!ok) {
      process.stderr.write('    (' + JSON.stringify({ kod, ki: ki.slice(-300), cserevel: cserevel.slice(-200), papirral: papirral.slice(-200),
        elotte: /Elérted/.test(elotte), utana: /Elérted/.test(utana), fajl }) + ')\n');
    }
    return ok;
  });

// ⭐⭐ D128 (②f — 17. pont, 9.13): A HELYREÁLLÍTÁS A SEGÍTŐKKEL — végig a parancssorból. Az alapító (F) a koinot úgy hozza létre, hogy
// egy tanúsítás és egy felhatalmazás elég (`tanusitasKell=1 felhatalmazasKell=1`): így két társát (H2, H3) élő tanúsítóvá teheti.
// X-et F hívta meg (ő a régi ismerős). X mindent elveszt: az ÚJ készülék (N) kérelmet állít ki; F, H2, H3 jóváhagyja (az ellenőrző
// kóddal — egy rossz kódnál a gép nem hagy jóvá); X régi készülékén az állapot szól; a várakozás (KOINO_ORAELTOLAS: 8 nap) után a
// segítők készüléke véglegesít, a harmadik beviszi; egy segítő kiadja, és N a befejezéssel UGYANAZT a nevet kapja vissza. N a befejezés
// előtt más parancsot nem futtat (különben új azonosságot kapna).
proba('⭐⭐ D128 (②f): a HELYREÁLLÍTÁS a parancssorból — kérelem az új készüléken, három segítő az ellenőrző kóddal (a rossz kód nem megy), az értesítés a régi készüléken, a várakozás után a véglegesítés és a bevitel, a kiadás, és a befejezés ugyanazzal a névvel',
  async () => {
    const [F, X, H2, H3, N] = [await ujKeszulek(), await ujKeszulek(), await ujKeszulek(), await ujKeszulek(), await ujKeszulek()];
    const fajl = (hely, nev) => join(hely, nev);
    const atad = async (honnan, hova) => {
      const ut = fajl(honnan, 'mind-' + Math.random().toString(36).slice(2) + '.jsonl');
      await fut(honnan, 'kivisz', ut);
      for (const h of hova) await fut(h, 'behoz', ut);
    };
    const sajatAtad = async (honnan, hova) => {
      const ut = fajl(honnan, 'sajat-' + Math.random().toString(36).slice(2) + '.jsonl');
      await fut(honnan, 'kivisz', ut, 'sajat');
      await fut(hova, 'behoz', ut);
    };
    const NAP8 = { KOINO_ORAELTOLAS: String(8 * 86400 * 1000) };
    const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(F, 'koino', 'Helyreállítás-próba', 'tanusitasKell=1', 'felhatalmazasKell=1');
      await atad(F, [X, H2, H3]);
      const hX = teljesAzonosito(await fut(X, 'belep'));
      const hH2 = teljesAzonosito(await fut(H2, 'belep'));
      const hH3 = teljesAzonosito(await fut(H3, 'belep'));
      for (const h of [X, H2, H3]) await sajatAtad(h, F);
      await fut(F, 'meghiv', hX);
      for (const h of [hH2, hH3]) {
        await fut(F, 'meghiv', h);
        await fut(F, 'tanusit', h);
        await fut(F, 'felhatalmaz', h);
      }
      await atad(F, [X, H2, H3]);
      // Az új készülék kérelme.
      const kerelemKi = tiszta(await fut(N, 'helyreallitas', 'kerelem'));
      const kerelem = kerelemKi.split('\n').map((l) => l.trim()).find((l) => l.startsWith('koino-helyreallitas.1.'));
      const kod = (/Az ellenőrző kód: ([0-9A-Z]{3}-[0-9A-Z]{3})/.exec(kerelemKi) ?? [])[1];
      const blokkolt = tiszta(await fut(N, 'allapot'));
      // A három segítő (F a régi ismerős).
      const fKi = tiszta(await fut(F, 'segit', hX, kerelem, kod));
      await atad(F, [H2]);
      const rosszKod = tiszta(await fut(H2, 'segit', hX, kerelem, 'AAA-AAA'));
      const h2Ki = tiszta(await fut(H2, 'segit', hX, kerelem, kod));
      await atad(H2, [H3]);
      const h3Ki = tiszta(await fut(H3, 'segit', hX, kerelem, kod));
      await atad(H3, [F, H2, X]);
      const xAllapot = tiszta(await fut(X, 'allapot'));
      // A várakozás után: a segítők készüléke véglegesít; a harmadik beviszi.
      const fV = tiszta(await fut(F, 'allapot', NAP8));
      await atad(F, [H2]);
      const h2V = tiszta(await fut(H2, 'allapot', NAP8));
      await atad(H2, [H3]);
      const h3V = tiszta(await fut(H3, 'allapot', NAP8));
      const kiadas = fajl(H3, 'helyreallitas.json');
      const kiadKi = tiszta(await fut(H3, 'segit', 'kiad', hX, kiadas));
      const befejezKi = tiszta(await fut(N, 'helyreallitas', 'befejez', kiadas));
      const nKulcs = tiszta(await fut(N, 'kulcs'));
      const xKulcs = tiszta(await fut(X, 'kulcs'));
      // ⭐⭐ (③b) a lánc a BIZONYÍTÉKKAL a kezelés-jegyzékbe került (a kulcsfájl nem őrzi — innen viszi be a koinoiba)
      const nJegyzek = JSON.parse(await readFile(join(N, 'kezeles.json'), 'utf8').catch(() => 'null'));
      const jegyzekben = !!nJegyzek?.lanc?.cserek?.length
        && nJegyzek.lanc.cserek.every((c) => c.tipus !== 'AzonossagHelyreallitas' || !!nJegyzek.lanc.bizonyitekok?.[c.jel]);
      const nev = (ki) => ki.split('\n').map((l) => l.trim()).find((l) => /^[A-Za-z0-9_-]{43}$/.test(l));
      const r = {
        kerelem: !!kerelem && !!kod, blokkolt: /helyreállításod folyamatban/.test(blokkolt),
        f: /Jóváhagytad/.test(fKi) && /új helyreállítási kérelem/.test(fKi), rosszKod: /NEM egyezik/.test(rosszKod),
        h2: /meglévő helyreállítási kérelemhez/.test(h2Ki), h3: /Elindult: 3 segítő; a várakozás 7 nap/.test(h3Ki),
        ertesites: /Valaki az azonosságod HELYREÁLLÍTÁSÁT kezdte/.test(xAllapot),
        fV: /1 véglegesítve, 0 bevíve/.test(fV), h2V: /1 véglegesítve, 0 bevíve/.test(h2V), h3V: /1 véglegesítve, 1 bevíve/.test(h3V),
        kiad: /Kiadva/.test(kiadKi), befejez: /Visszakaptad az azonosságodat/.test(befejezKi),
        ugyanazANev: !!nev(xKulcs) && nev(nKulcs) === nev(xKulcs), jegyzekben
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (②f-próba: ' + JSON.stringify({ r, nKulcs, xKulcs, fKi: fKi.slice(-300), h3Ki: h3Ki.slice(-300), fV: fV.slice(0, 300),
          h3V: h3V.slice(0, 300), kiadKi: kiadKi.slice(-300), befejezKi: befejezKi.slice(-300) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const h of [F, X, H2, H3, N]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D128 (③b — 9.12): A KEZELÉS MINDEN KOINOMBA a parancssorból. A laptop két koinot hoz létre, a telefon (ugyanaz az azonosság) az
// egyikbe csatlakozik. A telefon egy képzelt készüléket zár ki — ez az A-ban van, a laptop onnan kapja meg, és egy B-beli parancs elején
// a B-be is beviszi (a kezelés-jegyzéken át). A `kizar` a készülékeket koinonként listázza; a telefon kizárása és a kulcscsere MINDEN
// koinoba bekerül; egy készüléket kétszer nem lehet kizárni.
proba('⭐⭐ D128 (③b): a `kizar` — a készülékeim koinonként; a telefon kizárása és a kulcscsere MINDEN koinomba bekerül; amit az egyik koinoban lát (egy kizárást), azt egy parancs elején a másikba is beviszi',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const TEL = { KOINO_KESZULEK_NEV: 'telefon' };
    try {
      await fut(L, 'koino', 'Kertváros');
      await fut(L, 'koino', 'Olvasókör', { KOINO_AZONOSITO: 'b' });
      const A = await koinoNeve(L);
      const B = await koinoNeve(L, 'b');
      await copyFile(join(L, 'kulcs.json'), join(T, 'kulcs.json'));
      await fut(T, 'csatlakoz', A, TEL);
      await fut(L, 'kivisz', join(L, 'a.jsonl'));
      await fut(T, 'behoz', join(L, 'a.jsonl'), TEL);
      // A telefon egy képzelt készüléket zár ki (csak az A-t ismeri) — a laptop az A-n át kapja meg.
      const tKi = await fut(T, 'kizar', 'K'.repeat(43), TEL);
      await fut(T, 'kivisz', join(T, 't.jsonl'), TEL);
      await fut(L, 'behoz', join(T, 't.jsonl'));
      const lista = await fut(L, 'kizar');
      const bElotte = await readFile(join(L, B, 'esemenyek.jsonl'), 'utf8');
      const bParancs = await fut(L, 'allapot', { KOINO_AZONOSITO: 'b' });
      const bUtana = await readFile(join(L, B, 'esemenyek.jsonl'), 'utf8');
      // A laptop kizárja a telefont; másodszor nem megy.
      const kz = await fut(L, 'kizar', 'telefon');
      const kz2 = await fut(L, 'kizar', 'telefon');
      // A kulcscsere — mindkét koinoba.
      const kc = await fut(L, 'kulcscsere', join(L, 'csere-kulcs.json'));
      const bVegul = await readFile(join(L, B, 'esemenyek.jsonl'), 'utf8');
      const db = (szoveg, tipus) => (szoveg.match(new RegExp('"tipus":"' + tipus + '"', 'g')) ?? []).length;
      const r = {
        tKi: /A készüléket kizártad/.test(tKi) && /A koinoba bekerült/.test(tKi),
        lista: /telefon/.test(lista) && /\(ez a készülék\)/.test(lista) && /„Kertváros”: a láncán 1 esemény/.test(lista)
          && /„Olvasókör”: a láncán 1 esemény/.test(lista),
        bParancs: db(bElotte, 'Kizaras') === 0 && /kezelés: 1 kizárás bekerült ebbe a koinoba/.test(bParancs) && db(bUtana, 'Kizaras') === 1,
        kz: /A készüléket kizártad/.test(kz) && /„Kertváros”: a láncából 1 esemény marad/.test(kz) && /A koinoba bekerült/.test(kz)
          && /„Olvasókör” koinodba is bekerült/.test(kz),
        kz2: /már kizártad/.test(kz2),
        kc: /Kulcscsere kész/.test(kc) && /A koinoba bekerült/.test(kc) && /„Olvasókör” koinodba is bekerült/.test(kc)
          && /A kizárásaidat \(1\) az új kulccsal újra aláírtam/.test(kc),
        // ⭐⭐ (③f) a telefoné az új kulccsal is (a saját kizárás); a telefon képzelt kizárása nem (a gyűjtött — azt a telefon adta ki)
        bVegul: db(bVegul, 'Kizaras') === 3 && db(bVegul, 'Kulcscsere') === 1
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (③b-próba: ' + JSON.stringify({ r, tKi: tKi.slice(-300), lista: lista.slice(-500), bParancs: bParancs.slice(0, 300),
          kz: kz.slice(-400), kc: kc.slice(-400) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D128 (③c — 9.12, KH1 (A)): A SAJÁT KÉSZÜLÉK A CSERÉBEN a parancssorból. A laptop és a telefon (ugyanaz az azonosság) cserél: a
// kapu a társ személyét a KÉSZÜLÉKÉVEL köti meg (és a még semmit nem írt telefon tanúsítványát a tárba veszi), így a laptop tudja,
// hogy a társ a saját telefonja — a határig (10 000-ből 2000) átad; ha az átadás a telefonra ér (itt a kézi úton), a telefon egy
// parancs elején átveszi.
proba('⭐⭐ D128 (③c): a laptop és a telefon cseréje — a kapu a társ készülékét is megjegyzi; a laptop a határig (2000) átad; a telefon egy parancs elején átveszi',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const TEL = { KOINO_KESZULEK_NEV: 'telefon' };
    try {
      await fut(L, 'koino', 'Átfolyás-próba');
      const A = await koinoNeve(L);
      await copyFile(join(L, 'kulcs.json'), join(T, 'kulcs.json'));
      await fut(T, 'csatlakoz', A, TEL);
      await csereKor(L, T, 8017, TEL);
      const kotes = JSON.parse(await readFile(join(L, A, 'azonossagok.json'), 'utf8').catch(() => '{}'));
      const lElso = await readFile(join(L, A, 'esemenyek.jsonl'), 'utf8');
      await fut(L, 'kivisz', join(L, 'l.jsonl'));
      await fut(T, 'behoz', join(L, 'l.jsonl'), TEL);
      const tParancs = await fut(T, 'allapot', TEL);
      const tFajl = await readFile(join(T, A, 'esemenyek.jsonl'), 'utf8');
      const tKesz = JSON.parse(await readFile(join(T, 'keszulek.json'), 'utf8'));
      const sorok = (s) => s.split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const atadasok = sorok(lElso).filter((e) => e.tipus === 'KeretAtadas');
      const atvetelek = sorok(tFajl).filter((e) => e.tipus === 'KeretAtvetel');
      const r = {
        kotes: Object.values(kotes).some((k) => k.k === tKesz.tanusitvany.keszulek),
        atadas: atadasok.length === 1 && atadasok[0].adat.pont === 2000 && atadasok[0].adat.entitas === tKesz.tanusitvany.keszulek,
        atvetel: atvetelek.length === 1 && atvetelek[0].keszulek === tKesz.tanusitvany.keszulek
          && /keret: 1 átadást átvettem egy másik készülékemtől/.test(tParancs)
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (③c-próba: ' + JSON.stringify({ r, kotes, atadasok: atadasok.length, atvetelek: atvetelek.length }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐ A SZABAD PONT A LAPON: A KÉSZÜLÉKÉ (Csaba, 2026-12-06 — „A készülék sajátját”; a párosítás utáni terepi lelet: a felvett
// telefon 🌟 10 000-et mutatott, pedig csak az átvett keretét oszthatja ki). A laptop egy gondolatra 100-at tesz, a cserén a
// telefonnak a határig (2000) átad, a telefon átveszi. A két gép lapja: az alsó sáv 🌟-ja (`eember/sajat-adatok`) és a „Tudatpont
// módosítás” egyenlege (`hianyzo-felmenok`) a KÉSZÜLÉKÉ — a telefonon 2000, a laptopon 10 000 − 2000 − 100 = 7900. Rontás: az
// e-ember egészéé (a régi) → a telefonon nem 2000 → bukik; csak az egyik végpont javítva → a másik bukik.
proba('⭐ a SZABAD PONT a lapon a KÉSZÜLÉKÉ (Csaba, 2026-12-06): a felvett telefon 🌟-ja és egyenlege az átvett keret (2000), a laptopé a sajátja (7900) — nem az e-ember egészéé',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const TEL = { KOINO_KESZULEK_NEV: 'telefon' };
    const lapok = [];
    try {
      await fut(L, 'koino', 'Szabadpont-próba');
      const A = await koinoNeve(L);
      await fut(L, 'gondolat', 'Laptopé', 'a gondolat-parancs 100 pontot tesz rá');
      // a gondolat TELJES azonosítója (a végpont ezt várja — a kiírt rövid alak nem elég): a létrehozó eseményé
      const g = (await readFile(join(L, A, 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean).map((l) => JSON.parse(l))
        .find((e) => e.tipus === 'GondolatLetrehozas')?.azonosito;
      await copyFile(join(L, 'kulcs.json'), join(T, 'kulcs.json'));
      await fut(T, 'csatlakoz', A, TEL);
      await csereKor(L, T, 7713, TEL);
      await fut(L, 'kivisz', join(L, 'l.jsonl'));
      await fut(T, 'behoz', join(L, 'l.jsonl'), TEL);
      const tAllapot = await fut(T, 'allapot', TEL);
      const lapT = await feluletet(T, 7715, TEL);
      lapok.push(lapT);
      const lapL = await feluletet(L, 7717);
      lapok.push(lapL);
      const sav = async (lap) => (await lap.hiv('/api/eember/sajat-adatok')).adat?.tudatpontok;
      // (a lap útja: `tudatpont/hianyzo-felmenok/<típus>/<azonosító>` — `TudatpontModal.js`)
      const egyenleg = async (lap) => (await lap.hiv('/api/tudatpont/hianyzo-felmenok/gondolat/' + encodeURIComponent(g))).adat?.data?.eemberEgyenleg;
      const m = { tSav: await sav(lapT), tEgyenleg: await egyenleg(lapT), lSav: await sav(lapL), lEgyenleg: await egyenleg(lapL) };
      const r = {
        atvette: /keret: 1 átadást átvettem egy másik készülékemtől/.test(tAllapot),
        telefon: m.tSav === 2000 && m.tEgyenleg === 2000,
        laptop: m.lSav === 7900 && m.lEgyenleg === 7900
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (szabadpont-próba: ' + JSON.stringify({ r, m, g }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const lap of lapok) lap.folyamat.kill();
      await varj(500);
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐ A LAP A KÉSZÜLÉK KOINOJÁBAN NYÍLIK, HA A „SAJAT” NEM KOINO (2026-12-07 — a párosítás utáni terepi lelet: a párosított telefon a
// koinót a kezelő becenevével kapta, „sajat” nem volt, és a lap egy üres álkoinót mutatott — 10 000 pont, „még nem volt csere”, üres
// pakli —, miközben a valódi koino ott volt és cserélt). Egy készülék koinója csak a „kert” becenév alatt: a lap (választás nélkül)
// abban nyílik, a 🌟 a valódi (10 000 − a gondolat 100-a). Ahol a „sajat” él, ott az marad. Rontás: a fel nem oldott becenév marad →
// az aktív „sajat” → bukik (kert).
proba('⭐ a LAP a készülék KOINOJÁBAN nyílik, ha a „sajat” nem koino (2026-12-07 — a párosított telefon): nem egy üres álkoinóban; ahol a „sajat” él, ott az marad',
  async () => {
    const K = await ujKeszulek();
    const S = await ujKeszulek();
    const lapok = [];
    try {
      await fut(K, 'koino', 'Kert', { KOINO_AZONOSITO: 'kert' });
      await fut(K, 'gondolat', 'Kerti', 'a kertben', { KOINO_AZONOSITO: 'kert' });
      const kert = await koinoNeve(K, 'kert');
      await fut(S, 'koino', 'Saját');
      const sajat = await koinoNeve(S);
      const lapK = await feluletet(K, 7727);
      lapok.push(lapK);
      const lapS = await feluletet(S, 7729);
      lapok.push(lapS);
      const m = {
        kAktiv: (await lapK.hiv('/api/ter')).adat?.aktiv, kSzabad: (await lapK.hiv('/api/eember/sajat-adatok')).adat?.tudatpontok,
        sAktiv: (await lapS.hiv('/api/ter')).adat?.aktiv
      };
      const r = { kert: !!kert && m.kAktiv === kert && m.kSzabad === 9900, sajat: !!sajat && m.sAktiv === sajat };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (álkoinó-próba: ' + JSON.stringify({ r, m, kert, sajat }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const lap of lapok) lap.folyamat.kill();
      await varj(500);
      for (const h of [K, S]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D128 (③d — 9.12, KH2 (A)): A KOINO-LISTA ÉS A CSATLAKOZÁS a parancssorból. A telefon a Kertvárosban (a laptoppal közös) és az
// Olvasókörben (csak ő) tag. A cserében a két saját készülék megmondja egymásnak a koinoit (egy idegennek nem); a laptop a telefon
// kizárásakor az Olvasókört is felsorolja (a vágás a telefon listájáé), csatlakozik hozzá, és amint az eseményei megjönnek, egy ottani
// parancs elején a kizárást beviszi.
proba('⭐⭐ D128 (③d): a koino-lista a saját készülékek között (az idegennek nem); a kizárás az Olvasókört is felsorolja — a laptop csatlakozik, és amint az eseményei megjönnek, beviszi',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const S = await ujKeszulek();
    const TEL = { KOINO_KESZULEK_NEV: 'telefon' };
    try {
      await fut(L, 'koino', 'Kertváros');
      const A = await koinoNeve(L);
      await copyFile(join(L, 'kulcs.json'), join(T, 'kulcs.json'));
      await fut(T, 'csatlakoz', A, TEL);
      await fut(L, 'kivisz', join(L, 'a.jsonl'));
      await fut(T, 'behoz', join(L, 'a.jsonl'), TEL);   // a telefonnál is megvan a Kertváros születése (a kapuja így kérdez)
      await fut(T, 'koino', 'Olvasókör', { ...TEL, KOINO_AZONOSITO: 'c' });
      const C = await koinoNeve(T, 'c');
      await csereKor(L, T, 8021, TEL);
      const lListak = JSON.parse(await readFile(join(L, 'sajatkeszulekek.json'), 'utf8').catch(() => '{}'));
      const tListak = JSON.parse(await readFile(join(T, 'sajatkeszulekek.json'), 'utf8').catch(() => '{}'));
      // Egy idegen (más azonosság) a Kertvárosban: a cseréből nem tud meg semmit a koinoimról.
      await fut(S, 'csatlakoz', A);
      await csereKor(L, S, 8023);
      const sListak = JSON.parse(await readFile(join(S, 'sajatkeszulekek.json'), 'utf8').catch(() => '{}'));
      const tKesz = JSON.parse(await readFile(join(T, 'keszulek.json'), 'utf8')).tanusitvany.keszulek;
      const lista = await fut(L, 'kizar');
      const kz = await fut(L, 'kizar', 'telefon');
      const cMappa = await readdir(join(L, C)).then(() => true, () => false);
      // Az Olvasókör eseményei a laptopra (a kézi úton), és egy ottani parancs elején a kizárás bekerül.
      await fut(T, 'kivisz', join(T, 'c.jsonl'), { ...TEL, KOINO_AZONOSITO: 'c' });
      await fut(L, 'behoz', join(T, 'c.jsonl'), { KOINO_AZONOSITO: C });
      const cParancs = await fut(L, 'allapot', { KOINO_AZONOSITO: C });
      const cFajl = await readFile(join(L, C, 'esemenyek.jsonl'), 'utf8').catch(() => '');
      const r = {
        lLista: (lListak[tKesz]?.koinok ?? []).some((x) => x.k === C && x.n === 1) && (lListak[tKesz]?.koinok ?? []).some((x) => x.k === A),
        tLista: Object.values(tListak).some((x) => (x.koinok ?? []).some((y) => y.k === A)),
        idegen: Object.keys(sListak).length === 0 && !Object.values(lListak).some((x) => x === undefined) && Object.keys(lListak).length === 1,
        lista: new RegExp(C.slice(0, 8)).test(lista) && /a listája szerint 1 esemény \(ezen a készüléken nem ismert koino\)/.test(lista),
        kz: /A készüléket kizártad/.test(kz) && /csatlakoztam/.test(kz) && /a láncából 1 esemény marad/.test(kz)
          && !kz.split(/\r?\n/).some((l) => l.includes(A.slice(0, 8)) && l.includes('csatlakoztam')),   // a már ismert koinohoz nem
        cMappa,
        cBevitel: /kezelés: 1 kizárás bekerült ebbe a koinoba/.test(cParancs) && /"tipus":"Kizaras"/.test(cFajl)
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (③d-próba: ' + JSON.stringify({ r, lListak, tListak, sListak, lista: lista.slice(-600), kz: kz.slice(-600),
          cParancs: cParancs.slice(0, 400) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const h of [L, T, S]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D128 (③d — KH2 (A)): A KULCSCSERE IS CSATLAKOZIK — a telefon (a kulcscsere nem sorolja fel) koino-listájának az a koinoja,
// amelyik a laptopon nincs (az Olvasókör), a kulcscsere után ismert lesz, és amint az eseményei megjönnek, a kulcscsere oda is bekerül.
proba('⭐⭐ D128 (③d): a kulcscsere is csatlakozik — a fel nem sorolt telefon listájának koinojához; amint az eseményei megjönnek, a kulcscsere oda is bekerül',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const TEL = { KOINO_KESZULEK_NEV: 'telefon' };
    try {
      await fut(L, 'koino', 'Kertváros');
      const A = await koinoNeve(L);
      await copyFile(join(L, 'kulcs.json'), join(T, 'kulcs.json'));
      await fut(T, 'csatlakoz', A, TEL);
      await fut(L, 'kivisz', join(L, 'a.jsonl'));
      await fut(T, 'behoz', join(L, 'a.jsonl'), TEL);
      await fut(T, 'koino', 'Olvasókör', { ...TEL, KOINO_AZONOSITO: 'c' });
      const C = await koinoNeve(T, 'c');
      await csereKor(L, T, 8025, TEL);
      const kc = await fut(L, 'kulcscsere', join(L, 'csere-kulcs.json'));
      const cMappa = await readdir(join(L, C)).then(() => true, () => false);
      // ⭐⭐ (③f — KH3 (A)) a lista jelzi: a telefont egy régebbi kulcs tanúsította — kizárás nélkül a múltja nem számít
      const lista = await fut(L, 'kizar');
      await fut(T, 'kivisz', join(T, 'c.jsonl'), { ...TEL, KOINO_AZONOSITO: 'c' });
      await fut(L, 'behoz', join(T, 'c.jsonl'), { KOINO_AZONOSITO: C });
      const cParancs = await fut(L, 'allapot', { KOINO_AZONOSITO: C });
      const cFajl = await readFile(join(L, C, 'esemenyek.jsonl'), 'utf8').catch(() => '');
      const r = {
        kc: /Kulcscsere kész/.test(kc) && new RegExp(C.slice(0, 8)).test(kc) && /csatlakoztam/.test(kc), cMappa,
        regi: /telefon {2}— egy régebbi kulcs tanúsította/.test(lista),
        cBevitel: /kezelés: a kulcscsere bekerült ebbe a koinoba/.test(cParancs) && /"tipus":"Kulcscsere"/.test(cFajl)
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (③d-kulcscsere: ' + JSON.stringify({ r, kc: kc.slice(-600), cParancs: cParancs.slice(0, 300) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D128 (④a — KF1 (A), ET-3/4 (A)): AZ ÚJ KÉSZÜLÉK FELVÉTELE a parancssorból. A laptop (a kezelő) kiírja a párosító kódot és vár; a
// telefon egy átírt titkú kóddal nem kerül fel, egy idegen tábla-aláírójú kóddal (egy álkezelő) sem — a valódival igen, és a két gép
// ugyanazt az ellenőrző kódot írja ki. A telefonon az azonosság kulcsa NINCS (a kizárás kimondja, hogy a kezelőn megy); egy csere után
// a laptop a határig keretet ad, és a telefon átveszi.
proba('⭐⭐ D128 (④a): a második készülék felvétele — párosító kód a hálózaton; a rossz titok és az idegen kezelő nem megy; az ellenőrző kód egyezik; a telefonon nincs az azonosság kulcsa; a csere után a telefon keretet kap',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const TEL = { KOINO_KESZULEK_NEV: 'telefon' };
    let felvesz = null;
    try {
      await fut(L, 'koino', 'Párosítás-próba');
      const A = await koinoNeve(L);
      felvesz = spawn(process.execPath, [KOINO_JS, 'keszulek', 'felvesz'],
        { env: { ...process.env, KOINO_ADAT: L, KOINO_NAPLO: '', KOINO_PAROSITAS_VARAKOZAS: '60000' }, stdio: ['ignore', 'pipe', 'pipe'] });
      let lKi = '';
      felvesz.stdout.on('data', (d) => { lKi += d; });
      felvesz.stderr.on('data', (d) => { lKi += d; });
      const vege = new Promise((t) => felvesz.on('exit', t));
      for (let i = 0; i < 80 && !/keszulek csatlakoz koino-parosit/.test(lKi); i++) await varj(250);
      const kod = lKi.match(/keszulek csatlakoz (koino-parosit\.1\.[A-Za-z0-9_-]+)/)?.[1] ?? '';
      const kodJson = JSON.parse(Buffer.from(kod.slice('koino-parosit.1.'.length), 'base64url').toString('utf8'));
      const atirt = (m) => 'koino-parosit.1.' + Buffer.from(JSON.stringify({ ...kodJson, ...m }), 'utf8').toString('base64url');
      const rosszTitok = await fut(T, 'keszulek', 'csatlakoz', atirt({ t: 'X'.repeat(22) }), 'nev=telefon');
      const idegenKezelo = await fut(T, 'keszulek', 'csatlakoz', atirt({ a: 'Q'.repeat(43) }), 'nev=telefon');
      const rosszUtan = await readFile(join(T, 'kulcs.json'), 'utf8').then(() => true, () => false);
      const tKi = await fut(T, 'keszulek', 'csatlakoz', kod, 'nev=telefon');
      await vege;
      const tKulcs = JSON.parse(await readFile(join(T, 'kulcs.json'), 'utf8'));
      const kodja = (s) => s.match(/ellenőrző kód: (?:\x1b\[[0-9;]*m)?([0-9A-Z]{3}-[0-9A-Z]{3})/)?.[1] ?? null;
      const tKizar = await fut(T, 'kizar', 'K'.repeat(43), TEL);
      const tFelvesz = await fut(T, 'keszulek', 'felvesz', TEL);
      const masodszor = await fut(T, 'keszulek', 'csatlakoz', kod, 'nev=telefon');
      // A csere: a laptop felismeri a telefonját, és a határig ad; a KÖVETKEZŐ csere elviszi, és a telefon átveszi. ⛔ (⑤ — a terep
      // lelete) kézi út nélkül: a felvett telefon az azonossága horgonyának szeletét is vállalja (a horgonyt a laptop írta) — a
      // próba eddig kivisz/behoz-zal vitte át, és ezért nem vette észre, hogy a csere el sem küldte. ⚠️ A csere „alap” kiszolgálással
      // (mint a terepen és minden valódi készüléken): a próbák „mindent”-je kérés nélkül is odaadja a szeletet, és elfedi a hibát.
      const TEL_ALAP = { ...TEL, KOINO_KISZOLGALAS: 'alap' };
      await csereKor(L, T, 8027, TEL_ALAP);
      await csereKor(L, T, 8031, TEL_ALAP);
      const tAtvetelek = (await readFile(join(T, A, 'esemenyek.jsonl'), 'utf8')).split('\n').filter((l) => l.includes('"tipus":"KeretAtvetel"'));
      // ⭐⭐ (⑤) a vállalásom MINDEN útja ismeri a horgonyt (nem csak a cseréé — a raj, az előléptetés, a hirdetés is): a telefon
      // láncán nincs belépés, mégis 1 azonosság-szeletet tart
      const tVallalas = await fut(T, 'vallalas', TEL_ALAP);
      const lLista = await fut(L, 'kizar');
      const r = {
        rosszTitok: /titka nem stimmel/.test(rosszTitok) && !rosszUtan,
        idegenKezelo: /nem az a készülék/.test(idegenKezelo),
        felvett: /Felvettem: „telefon”/.test(lKi) && /Felvett: ez a készülék/.test(tKi),
        kod: !!kodja(lKi) && kodja(lKi) === kodja(tKi),
        kulcs: tKulcs.mi === 'koino-azonossag-keszulek' && !tKulcs.privatKulcs && tKulcs.nev === kodJson.n,
        becenev: (await koinoNeve(T)) === A,
        // a laptop a társ — az őrjárata portjával (itt nem fut őrjárat: az alap 7373), nem a bezárult párosító kapuéval
        tars: JSON.parse(await readFile(join(T, 'indulocimek.json'), 'utf8')).tarsak.some((c) => Number(c.port) === 7373)
          && !JSON.parse(await readFile(join(T, 'indulocimek.json'), 'utf8')).tarsak.some((c) => Number(c.port) === kodJson.c[0][1]),
        tKizar: /a kezelő készülékeden/.test(tKizar), tFelvesz: /csak a kezelő készüléked/.test(tFelvesz),
        masodszor: /már van azonosság/.test(masodszor),
        keret: tAtvetelek.length === 1, lista: /telefon/.test(lLista),
        vallalas: /\b1 azonosság-szelet/.test(tVallalas)
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (④a-próba: ' + JSON.stringify({ r, lKi: lKi.slice(-500), tKi: tKi.slice(-400), rosszTitok: rosszTitok.slice(-200),
          idegenKezelo: idegenKezelo.slice(-200), tVallalas: tVallalas.slice(0, 300) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      felvesz?.kill();
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D128 (④c — KH1: „ezek az értékek, személyre szabhatók lesznek majd”): A SZEMÉLYES HATÁR. A laptop a telefonnak 1000-es határt
// állít (az alap 2000 helyett): a csere után 1000-et ad; a lista kimondja a beállítást; az `alap` visszaállítja; rossz értéket nem fogad.
proba('⭐⭐ D128 (④c): a személyes határ — a laptop a telefonnak 1000-et állít, és a csere után annyit ad; a lista kimondja; az alap visszaállítja; a rossz értéket nem fogadja',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const TEL = { KOINO_KESZULEK_NEV: 'telefon' };
    try {
      await fut(L, 'koino', 'Határ-próba');
      const A = await koinoNeve(L);
      await copyFile(join(L, 'kulcs.json'), join(T, 'kulcs.json'));
      await fut(T, 'csatlakoz', A, TEL);
      const tKesz = JSON.parse(await readFile(join(T, 'keszulek.json'), 'utf8')).tanusitvany.keszulek;
      const rossz = await fut(L, 'keszulek', 'hatar', tKesz, '-5');
      const beallit = await fut(L, 'keszulek', 'hatar', tKesz, '1000');
      // a telefonnál a születés megvan: a cserében a koino-lista is megjön — a fogadása nem írhatja felül a határt
      await fut(L, 'kivisz', join(L, 'a.jsonl'));
      await fut(T, 'behoz', join(L, 'a.jsonl'), TEL);
      await csereKor(L, T, 8029, TEL);
      const listaMegjott = Object.keys(JSON.parse(await readFile(join(L, 'sajatkeszulekek.json'), 'utf8').catch(() => '{}'))[tKesz]?.koinok ?? {}).length > 0;
      const sorok = (s) => s.split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const atadasok = sorok(await readFile(join(L, A, 'esemenyek.jsonl'), 'utf8')).filter((e) => e.tipus === 'KeretAtadas');
      const lista = await fut(L, 'kizar');
      const vissza = await fut(L, 'keszulek', 'hatar', tKesz, 'alap');
      const lista2 = await fut(L, 'kizar');
      const r = {
        rossz: /nemnegatív egész/.test(rossz), beallit: /A határ: 1000 pont/.test(beallit), listaMegjott,
        atadas: atadasok.length === 1 && atadasok[0].adat.pont === 1000,
        lista: /határ: 1000 \(a te beállításod\)/.test(lista),
        vissza: /alapérték/.test(vissza) && /határ: a keret 20%-a \(alap\)/.test(lista2)
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (④c-próba: ' + JSON.stringify({ r, atadasok: atadasok.map((e) => e.adat.pont), lista: lista.slice(-400) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐ A HATÁR A FELVÉTELKOR (Csaba, 2026-12-06: „a készülékre szánt tudatpont mennyiséget sem kellett megadnom létrehozáskor” —
// „Kérdezze meg”). A parancssorból: `keszulek felvesz hatar=1000` → a telefon felkerül, a laptop a cserén 1000-et ad (nem az alap
// 2000-et); rossz határral a felvétel el sem indul. A lapon: az ablak az alapot adja a mezőbe (2000), a rossz értéket elutasítja, a
// jóval a párosítás a határral vár. Rontás: a határt a felvétel nem állítja be → 2000 megy át → bukik (atadas); a rosszat elfogadja →
// bukik (rossz, lapRossz); az alap hiányzik → bukik (lapAlap).
proba('⭐ a HATÁR a FELVÉTELKOR (Csaba, 2026-12-06): `keszulek felvesz hatar=1000` — a csere után 1000 megy át; rosszal nem indul; a lap mezője az alappal, a rossz értéket elutasítja',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    const TEL_ALAP = { KOINO_KESZULEK_NEV: 'telefon', KOINO_KISZOLGALAS: 'alap' };
    let felvesz = null;
    let lap = null;
    try {
      await fut(L, 'koino', 'Felvételi-határ-próba');
      const A = await koinoNeve(L);
      const rossz = await fut(L, 'keszulek', 'felvesz', 'hatar=-5');
      felvesz = spawn(process.execPath, [KOINO_JS, 'keszulek', 'felvesz', 'hatar=1000'],
        { env: { ...process.env, KOINO_ADAT: L, KOINO_NAPLO: '', KOINO_PAROSITAS_VARAKOZAS: '60000' }, stdio: ['ignore', 'pipe', 'pipe'] });
      let lKi = '';
      felvesz.stdout.on('data', (d) => { lKi += d; });
      felvesz.stderr.on('data', (d) => { lKi += d; });
      const vege = new Promise((t) => felvesz.on('exit', t));
      for (let i = 0; i < 80 && !/keszulek csatlakoz koino-parosit/.test(lKi); i++) await varj(250);
      const kod = lKi.match(/keszulek csatlakoz (koino-parosit\.1\.[A-Za-z0-9_-]+)/)?.[1] ?? '';
      await fut(T, 'keszulek', 'csatlakoz', kod, 'nev=telefon');
      await vege;
      await csereKor(L, T, 7721, TEL_ALAP);
      await csereKor(L, T, 7723, TEL_ALAP);
      const atadasok = (await readFile(join(L, A, 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean).map((l) => JSON.parse(l))
        .filter((e) => e.tipus === 'KeretAtadas');
      // a lap: egy másik laptop (a párosítás folyamatonként egy — itt a felület folyamatáé)
      lap = await feluletet(L, 7725);
      const lista = (await lap.hiv('/api/keszulekek')).adat;
      const lapRossz = await lap.hiv('/api/keszulek/felvetel', { method: 'POST', body: JSON.stringify({ hatar: 'sok' }) });
      const lapJo = await lap.hiv('/api/keszulek/felvetel', { method: 'POST', body: JSON.stringify({ hatar: 1500 }) });
      await lap.hiv('/api/keszulek/felvetel/megse', { method: 'POST', body: '{}' });
      const r = {
        rossz: /nemnegatív egész/.test(rossz) && !/ÚJ KÉSZÜLÉK FELVÉTELE/.test(rossz),
        felvett: /Felvettem: „telefon”/.test(lKi) && /A határa: 1000 pont/.test(lKi),
        atadas: atadasok.length === 1 && atadasok[0].adat.pont === 1000,
        lapAlap: lista?.alapHatar === 2000,
        lapRossz: lapRossz.allapot === 400 && /nemnegatív egész/.test(lapRossz.adat?.hiba ?? ''),
        lapJo: lapJo.allapot === 200 && lapJo.adat?.allapot === 'var' && lapJo.adat?.hatar === 1500
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (felvételi-határ-próba: ' + JSON.stringify({ r, rossz: rossz.slice(-200), lKi: lKi.slice(-300),
          atadasok: atadasok.map((e) => e.adat?.pont), alap: lista?.alapHatar, lapRossz, lapJo: { ...lapJo, adat: { ...lapJo.adat, qr: undefined } } }) + ')\n');
        return false;
      }
      return true;
    } finally {
      felvesz?.kill();
      lap?.folyamat.kill();
      await varj(500);
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D128 (④b): A „📱 KÉSZÜLÉKEIM” A LAPON. A laptop lapja: a lista (a kezelő); az „Új készülék felvétele” párosítást indít (a lap a
// telepítő sort és a QR-t kapja — benne a párosító kód); a telefon a kóddal felkerül, és a lap a felvett készüléket és az ellenőrző kódot
// mondja (ugyanaz, mint a telefoné); a határ a lapról állítható; a kizárás a lapról megy. A menüpont és az ablak a lapon van.
proba('⭐⭐ D128 (④b): a „📱 Készülékeim” a lapon — a lista, a felvétel (telepítő sor + QR, az ellenőrző kód egyezik), a határ, a kizárás; a menüpont és az ablak kiszolgálva',
  async () => {
    const L = await ujKeszulek();
    const T = await ujKeszulek();
    let fl = null;
    let ft = null;
    try {
      await fut(L, 'koino', 'Lap-próba');
      fl = await feluletet(L, 7869);
      const elso = await fl.hiv('/api/keszulekek');
      const indit = await fl.hiv('/api/keszulek/felvetel', { method: 'POST', body: '{}' });
      const ujra = await fl.hiv('/api/keszulek/felvetel', { method: 'POST', body: '{}' });   // ugyanaz a párosítás
      const megse = await fl.hiv('/api/keszulek/felvetel/megse', { method: 'POST', body: '{}' });
      const indit2 = await fl.hiv('/api/keszulek/felvetel', { method: 'POST', body: '{}' });   // a Mégse után új
      const kod = (indit2.adat.telepitoSor ?? '').match(/(koino-parosit\.1\.[A-Za-z0-9_-]+)/)?.[1] ?? '';
      const tKi = await fut(T, 'keszulek', 'csatlakoz', kod, 'nev=telefon');
      let allas = null;
      for (let i = 0; i < 40; i++) {
        allas = (await fl.hiv('/api/keszulek/felvetel')).adat;
        if (allas.allapot !== 'var') break;
        await varj(250);
      }
      const tKesz = JSON.parse(await readFile(join(T, 'keszulek.json'), 'utf8')).tanusitvany.keszulek;
      const hatar = await fl.hiv('/api/keszulek/hatar', { method: 'POST', body: JSON.stringify({ keszulek: tKesz, hatar: 1500 }) });
      const rosszHatar = await fl.hiv('/api/keszulek/hatar', { method: 'POST', body: JSON.stringify({ keszulek: tKesz, hatar: -1 }) });
      const lista = (await fl.hiv('/api/keszulekek')).adat;
      const telefon = lista.keszulekek.find((d) => d.k === tKesz);
      const kizar = await fl.hiv('/api/keszulek/kizar', { method: 'POST', body: JSON.stringify({ keszulek: tKesz }) });
      const utana = (await fl.hiv('/api/keszulekek')).adat.keszulekek.find((d) => d.k === tKesz);
      const sajatKizar = await fl.hiv('/api/keszulek/kizar', { method: 'POST', body: JSON.stringify({ keszulek: lista.sajat }) });
      // ⭐⭐ (⑤ — a terep lelete) „Az adataid” űrlapot a lap magától csak a kezelőn kínálja fel: a felvett telefon nem tudhatja
      // biztosan, van-e már profilom (a laptop írta, a csere később hozza) — `kezelo: false`; a laptopé `kezelo: true`
      ft = await feluletet(T, 7871);
      const tProfil = (await ft.hiv('/api/profil')).adat;
      const lProfil = (await fl.hiv('/api/profil')).adat;
      const meghivasJs = await fetch('http://127.0.0.1:7869/js/koinoMeghivas.js').then((v) => v.text());
      // a lap fájljai: a menüpont és az ablak
      const menu = await fetch('http://127.0.0.1:7869/js/foMenu.js').then((v) => v.text());
      const ablak = await fetch('http://127.0.0.1:7869/js/koinoKeszulekek.js').then((v) => v.status);
      const css = await fetch('http://127.0.0.1:7869/css/components/koinoKeszulekek.css').then((v) => v.status);
      const tKod = tKi.match(/ellenőrző kód: (?:\x1b\[[0-9;]*m)?([0-9A-Z]{3}-[0-9A-Z]{3})/)?.[1];
      const r = {
        elso: elso.allapot === 200 && elso.adat.kezelo === true && elso.adat.keszulekek.some((d) => d.sajat) && elso.adat.felvetel.allapot === 'nincs',
        indit: indit.allapot === 200 && indit.adat.allapot === 'var' && /^<svg/.test(indit.adat.qr ?? '') && !!kod
          && ujra.adat.telepitoSor === indit.adat.telepitoSor && /powershell/.test(indit.adat.windowsSor ?? ''),
        megse: megse.adat.allapot === 'megszakitva' && indit2.adat.allapot === 'var' && indit2.adat.telepitoSor !== indit.adat.telepitoSor,
        felvett: allas?.allapot === 'kesz' && allas.felvett?.nev === 'telefon' && !!tKod && allas.felvett.ellenorzo === tKod,
        hatar: hatar.allapot === 200 && rosszHatar.allapot === 400 && telefon?.hatar === 1500 && telefon?.nev === 'telefon',
        kizar: kizar.allapot === 200 && utana?.kizarva === true && sajatKizar.allapot === 400,
        lap: menu.includes("felirat: 'Készülékeim'") && ablak === 200 && css === 200,
        profil: tProfil?.kezelo === false && tProfil.mezok === null && lProfil?.belepve === true && lProfil.kezelo === true
          && lProfil.mezok === null && /allapot\?\.belepve && allapot\.kezelo && allapot\.mezok === null/.test(meghivasJs)
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (④b-próba: ' + JSON.stringify({ r, allas, hatar: hatar.adat, kizar: kizar.adat, tKi: tKi.slice(-300), tProfil, lProfil })
          + ')\n');
        return false;
      }
      return true;
    } finally {
      fl?.folyamat.kill();
      ft?.folyamat.kill();
      for (const h of [L, T]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D129 (②): A KÉZIKÖNYV A PARANCSSORBÓL. Egy új koino kézikönyves (a program szövegeivel); a pont, az érték javaslat és a
// javaslat a NEVET is elfogadja, és a döntés minden eseménye viszi (a kézikönyv szeletébe — MA4 (B)); a módosítás után a lista
// „a közösség módosította”-t mond; a törlés tilos (MA7 (A)). Az MA5 (A) útja egy „újabb program” alap-tartalmával
// (`KOINO_KEZIKONYV_ALAP`): a program felkínálja az új szövegét, egy e-ember elindítja, és utána már nem kínálja.
proba('⭐⭐ D129 (②): a kézikönyv a parancssorból — a nevek az eseményeken, a módosítás, a törlés tilalma; egy újabb program új szövegét a program javasolja, és elindítható',
  async () => {
    const L = await ujKeszulek();
    try {
      await fut(L, 'koino', 'Kézikönyv-próba');
      const A = await koinoNeve(L);
      const MENU = 'kezikonyv/menu';
      const elso = await fut(L, 'kezikonyv');
      await fut(L, 'pont', MENU, '10');
      await fut(L, 'ertek', MENU, '51', '0', '1', '604800');
      const javaslatKi = await fut(L, 'javaslat', MENU, 'A menü (a ☰ gomb)', 'érthetőbb');
      // a kézi szavazat is (a `szavazas` művelet útja — a javaslattevő automatikus szavazata egy másik út)
      await fut(L, 'szavaz', javaslatKi.match(/\(Modositas\): ([A-Za-z0-9_-]{8})/)?.[1] ?? 'x', 'tamogat');
      await varj(1500);
      const modositva = await fut(L, 'kezikonyv');
      await fut(L, 'torol', MENU, 'próba');
      const torolve = await fut(L, 'allapot');
      // ⭐ MA5 (A): egy „újabb program” — ugyanaz az alap-tartalom, de a menü magyarázata más
      const alap = JSON.parse(await readFile(join(dirname(KOINO_JS), 'js', 'kezikonyv', 'alapTartalom.json'), 'utf8'));
      alap.bejegyzesek = alap.bejegyzesek.map((b) => (b.nev === MENU ? { ...b, cim: 'A menü — az új program szövege' } : b));
      await writeFile(join(L, 'uj-alap.json'), JSON.stringify(alap), 'utf8');
      const UJ = { KOINO_KEZIKONYV_ALAP: join(L, 'uj-alap.json') };
      const ujProgram = await fut(L, 'kezikonyv', UJ);
      const javasol = await fut(L, 'kezikonyv', 'javasol', MENU, UJ);
      await varj(1500);
      const utana = await fut(L, 'kezikonyv', UJ);
      const sorok = (await readFile(join(L, A, 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean).map((l) => JSON.parse(l));
      const nevvel = (tipus) => sorok.some((e) => e.tipus === tipus && (e.adat?.rendszer ?? []).includes(MENU));
      const menuSor = (s) => s.split(/\r?\n/).find((l) => l.includes(MENU + ' ')) ?? '';
      const r = {
        // ⭐⭐ (a koinon) a lista a közösség pontjait mondja: a meg nem érintetten a koinon 1 pontja nem látszik „pont”-ként
        elso: /A KÉZIKÖNYV \(\d+ bejegyzés\)/.test(elso) && /„A menü” · a program szövege/.test(menuSor(elso)) && !/ pont/.test(menuSor(elso)),
        modositva: /„A menü \(a ☰ gomb\)” · a közösség módosította · 10 pont/.test(menuSor(modositva)),
        nevek: ['TudatpontRendezes', 'ErtekJavaslat', 'Javaslat', 'Szavazat'].every(nevvel)
          // MINDEN szavazat (az automatikus és a kézi is) a nevet viszi
          && sorok.filter((e) => e.tipus === 'Szavazat').length >= 2
          && sorok.filter((e) => e.tipus === 'Szavazat').every((e) => (e.adat?.rendszer ?? []).includes(MENU))
          // a javaslatra tett pont (D85/2) is a nevet viszi
          && sorok.some((e) => e.tipus === 'TudatpontRendezes' && e.adat?.entitas !== undefined
            && sorok.some((j) => j.tipus === 'Javaslat' && j.azonosito === e.adat.entitas) && (e.adat.rendszer ?? []).includes(MENU))
          && sorok.some((e) => e.tipus === 'Javaslat' && typeof e.adat?.alapLenyomatok?.[MENU] === 'string'),
        torles: /kézikönyv-entitáson nem indítható Torles/.test(torolve),
        ujProgram: /⭐ a program új szöveget javasol: node koino.js kezikonyv javasol kezikonyv\/menu/.test(menuSor(ujProgram)),
        javasol: /A program által megírt szerkesztési javaslat elindítva/.test(javasol)
          && sorok.some((e) => e.tipus === 'Javaslat' && e.adat?.programJavaslata === true),
        utana: /„A menü — az új program szövege” · a közösség módosította/.test(menuSor(utana)) && !/⭐/.test(menuSor(utana))
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (D129 ②: ' + JSON.stringify({ r, elso: menuSor(elso), modositva: menuSor(modositva),
          ujProgram: menuSor(ujProgram), javasol: javasol.slice(-300), utana: menuSor(utana), torolve: torolve.slice(0, 400) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      await rm(L, { recursive: true, force: true });
    }
  });

// ⭐⭐ D129 (③): A KÉZIKÖNYV A LAPON. Egy új koino lapján a pakli „A koino kézikönyve”-t mutatja (a program alap-tartalmából, MA6 (A)),
// az ⓘ buborékja a bejegyzést kéri (a részeivel), az ismeretlen név 404; az alsó sáv számaiba a kézikönyv nem számít; a lap betölti
// az ⓘ réteget (a modul, a stílusa, az indítása).
proba('⭐⭐ D129 (③): a kézikönyv a lapon — a pakliban a gyökere, az ⓘ bejegyzése a részeivel (az ismeretlen 404), a számokba nem számít; az ⓘ réteg kiszolgálva',
  async () => {
    const L = await ujKeszulek();
    let fl = null;
    try {
      await fut(L, 'koino', 'Lap-kézikönyv');
      fl = await feluletet(L, 7879);
      const pakli = (await fl.hiv('/api/pakli/hierarchikus')).adat;
      const sav = await fl.hiv('/api/kezikonyv/bejegyzes?nev=' + encodeURIComponent('kezikonyv/also-sav'));
      const nincs = await fl.hiv('/api/kezikonyv/bejegyzes?nev=' + encodeURIComponent('kezikonyv/nincs-ilyen'));
      const stat = (await fl.hiv('/api/platform/statisztika')).adat;
      const index = await fetch('http://127.0.0.1:7879/').then((v) => v.text());
      const modul = await fetch('http://127.0.0.1:7879/js/koinoMagyarazat.js').then((v) => v.status);
      const css = await fetch('http://127.0.0.1:7879/css/components/koinoMagyarazat.css').then((v) => v.status);
      const mainCss = await fetch('http://127.0.0.1:7879/css/main.css').then((v) => v.text());
      const r = {
        pakli: (pakli.pakli ?? []).some((k) => k.cim === 'A koino kézikönyve'),
        sav: sav.allapot === 200 && sav.adat.cim === 'Az alsó sáv' && sav.adat.forras === 'program'
          && (sav.adat.gyerekek ?? []).some((g) => g.nev === 'kezikonyv/also-sav/tudatpont') && /^[A-Za-z0-9_-]{43}$/.test(sav.adat.azonosito)
          // ⭐⭐ a koinon pontja külön: a buborék a közösség pontjait mondja (itt 0)
          && sav.adat.koinonPont === 1 && sav.adat.osszesPont === 1
          // ⭐ D129 (④b): a szöveg a kártya alakjában — bekezdésenként egy szöveg-blokk (az alsó sávé több bekezdés)
          && Array.isArray(sav.adat.szoveg) && sav.adat.szoveg.length >= 2 && sav.adat.szoveg.every((b) => b.tipus === 'szoveg'),
        nincs: nincs.allapot === 404,
        szamok: (stat?.data?.gondolatokSzama ?? stat?.gondolatokSzama) === 0,
        lap: /magyarazatInditasa\(\)/.test(index) && modul === 200 && css === 200 && /koinoMagyarazat\.css/.test(mainCss)
      };
      if (!Object.values(r).every(Boolean)) {
        process.stderr.write('    (D129 ③: ' + JSON.stringify({ r, sav: sav.adat, stat, pakli: (pakli.pakli ?? []).map((k) => k.cim) }) + ')\n');
        return false;
      }
      return true;
    } finally {
      fl?.folyamat.kill();
      await rm(L, { recursive: true, force: true });
    }
  });

proba('⭐⭐ D93: a NEM TAG szavazata nem számít (és ezt kimondja) — a profilos meghívás után ugyanaz a szavazat számít',
  async () => {
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const f = (nev) => join(gazda, nev);
    try {
      await fut(gazda, 'koino', 'Tagság-próba', 'profil=nev');
      const g = azonosito(await fut(gazda, 'gondolat', 'EREDETI'), 'Létrejött:');
      await fut(gazda, 'ertek', g, '51', '0', '3600', '3600');
      const j = azonosito(await fut(gazda, 'javaslat', g, 'UJ CIM'), 'Szerkesztési javaslat beadva');
      if (!g || !j) return false;
      await fut(gazda, 'kivisz', f('oda.jsonl'));
      await fut(vendeg, 'behoz', f('oda.jsonl'));
      const pontKi = await fut(vendeg, 'pont', g, '10');
      const szavazKi = await fut(vendeg, 'szavaz', j, 'ellenez');
      const horgony = teljesAzonosito(await fut(vendeg, 'belep'));
      await fut(vendeg, 'kivisz', join(vendeg, 'v1.jsonl'), 'sajat');
      await fut(gazda, 'behoz', join(vendeg, 'v1.jsonl'));
      const elotte = await fut(gazda, 'allapot', '1');

      // A meghívás profil nélkül nem megy — a parancs megnevezi, mit kérj.
      const profilNelkul = await fut(gazda, 'meghiv', horgony).catch((h) => String(h.message ?? h));
      await fut(vendeg, 'profil', 'nev=Vendég Vera');
      await fut(vendeg, 'kivisz', join(vendeg, 'v2.jsonl'), horgony);
      await fut(gazda, 'behoz', join(vendeg, 'v2.jsonl'));
      await fut(gazda, 'meghiv', horgony);
      const utana = await fut(gazda, 'allapot', '1');
      await fut(gazda, 'kivisz', f('meghivas.jsonl'), horgony);
      await fut(vendeg, 'behoz', f('meghivas.jsonl'));
      const tagsag = await fut(vendeg, 'tagsag');

      const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
      const jo = {
        figyelmeztet: /Nem vagy \(ellenőrzött\) tag/.test(tiszta(pontKi)) && /Nem vagy \(ellenőrzött\) tag/.test(tiszta(szavazKi)),
        elotteElfogadva: /ELFOGADVA/.test(elotte) && /nem számít, amíg a szerzője tagsága/.test(tiszta(elotte)),
        profilKell: /profilt vár/.test(profilNelkul),
        utanaElvetve: /ELVETVE/.test(utana) && /👍 1 👎 1/.test(utana),
        tagsag: /✔ tag/.test(tiszta(tagsag)) && /kiadva \(1\. szint/.test(tiszta(tagsag))
      };
      if (!Object.values(jo).every(Boolean)) {
        process.stdout.write('    (D93-próba: ' + JSON.stringify(jo) + ')\n');
        return false;
      }
      return true;
    } finally {
      await rm(gazda, { recursive: true, force: true });
      await rm(vendeg, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D93/3: A ZÁRT KOINO A KÉZFOGÁSBAN — a nem tag csak a születést és az azonosság-szeleteket kapja (2026-10-04)
// ===================================
//
// A gazda zárt koinot hoz létre (az alapérték) és egy gondolatot; a vendég belép, és egy csere-kört fut vele. ⭐ Amíg nem
// tag: a koino születését megkapja, a gondolatot NEM — a gazda viszont megkapja a vendég belépését (az ő azonosság-
// szelete jár neki), tehát meghívhatja. A meghívás utáni csere-körben a vendég mindent megkap (a gazda a tábla-kulcsáról
// már ismeri: a személyét az első körben a kézfogásban bizonyította). A gazda ismert címeit is csak tagként kapja meg.
// (⛔ D131: a régi nyílt ellenpróba kimaradt — nyílt koino nincs.) Viselkedést mérünk: a vendég lemezét.
proba('⭐⭐ D93/3: ZÁRT KOINO — a nem tag csak a születést kapja, a gazda az ő belépését; a meghívás után mindent',
  async () => {
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const lemezen = async (hely, szoveg) => (await readFile(join(await koinoMappa(hely), 'esemenyek.jsonl'), 'utf8').catch(() => ''))
      .includes(szoveg);
    try {
      await fut(gazda, 'koino', 'Zárt próba');
      await fut(gazda, 'gondolat', 'TITKOS GONDOLAT');
      // A gazda ismer egy friss címet (mintha az imént fúrt volna) — a koino hálózata is a koino tartalma.
      const idegenCim = () => writeFile(join(gazda, 'udpcimek.json'), JSON.stringify({
        cimek: [{ hoszt: '203.0.113.55', port: 41555, mikor: Date.now() }] }), 'utf8');
      const cimetKapott = async () => (await readFile(join(vendeg, 'udpcimek.json'), 'utf8').catch(() => ''))
        .includes('203.0.113.55');
      await idegenCim();
      await fut(vendeg, 'csatlakoz', await koinoNeve(gazda));   // ⭐ D118/2
      const horgony = teljesAzonosito(await fut(vendeg, 'belep'));
      await csereKor(gazda, vendeg, 7691);
      const elotte = {
        szuletes: await lemezen(vendeg, 'Zárt próba'),
        gondolat: await lemezen(vendeg, 'TITKOS GONDOLAT'),
        belepesAGazdanal: await lemezen(gazda, horgony),
        cimElotte: await cimetKapott()
      };
      const meghivas = await fut(gazda, 'meghiv', horgony);
      await idegenCim();
      await csereKor(gazda, vendeg, 7691);
      const utana = await lemezen(vendeg, 'TITKOS GONDOLAT');
      const cimUtana = await cimetKapott();

      // ⛔ D131 (minden koino zárt): a régi ellenpróba (egy NYÍLT koino belépés nélküli vendége mindent megkap) kimaradt — nyílt koino
      // nincs. ⚠️ Próba nélkül: egy régi, `zart: false` születésű koino zárt kezelése (a kapu nyílt ága megszűnt).
      const jo = { ...elotte, meghivva: !/Hiba|hiba/.test(meghivas), utana, cimUtana };
      const elvart = jo.szuletes && !jo.gondolat && jo.belepesAGazdanal && !jo.cimElotte && jo.meghivva && jo.utana
        && jo.cimUtana;
      if (!elvart) process.stdout.write('    (zárt koino: ' + JSON.stringify(jo) + ')\n');
      return elvart;
    } finally {
      for (const h of [gazda, vendeg]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐ A TAGSÁGI CSOMAG A KÉZFOGÁSBAN: két tag, akik egymás láncát NEM tartják (mindkettőjüket az alapító hívta be, a kézi úton,
// csak a saját szeletükkel) — az első csere-körben a tagsági csomagjukkal bizonyítanak, és B gondolata D-hez ér. ⛔ Rontás:
// csomag nélkül D nem tudná ellenőrizni B-t (és fordítva), és a gondolat nem érne át.
proba('⭐⭐ D93/3: A TAGSÁGI CSOMAG A KÉZFOGÁSBAN — két tag, aki a másik láncát nem tartja, az első körben bizonyít, és a gondolat átér',
  async () => {
    const A = await ujKeszulek();
    const B = await ujKeszulek();
    const D = await ujKeszulek();
    const lemezen = async (hely, szoveg) => (await readFile(join(await koinoMappa(hely), 'esemenyek.jsonl'), 'utf8').catch(() => ''))
      .includes(szoveg);
    try {
      await fut(A, 'koino', 'Csomag-próba');
      await fut(A, 'kivisz', join(A, 'szuletes.jsonl'));          // csak a születés (még semmi más nincs)
      await fut(B, 'behoz', join(A, 'szuletes.jsonl'));
      await fut(D, 'behoz', join(A, 'szuletes.jsonl'));
      await taggaTesziKeszulek(A, B, 'b');
      await taggaTesziKeszulek(A, D, 'd');
      const tagsagB = await fut(B, 'tagsag');                       // kiadja a csomagját
      await fut(D, 'tagsag');
      await fut(B, 'gondolat', 'B GONDOLATA');
      await csereKor(B, D, 7693);
      const atert = await lemezen(D, 'B GONDOLATA');
      const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
      const jo = { csomag: /kiadva \(1\. szint/.test(tiszta(tagsagB)), atert };
      if (!(jo.csomag && jo.atert)) process.stdout.write('    (csomag-próba: ' + JSON.stringify(jo) + ')\n');
      return jo.csomag && jo.atert;
    } finally {
      for (const h of [A, B, D]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D93/6: A KONTRASZT-JELZÉS KÉRÉSRE — egy harmadik készülék, aki CSAK a tanúsító szeletét kapta meg (2026-10-04)
// ===================================
//
// Az alapító behív és tanúsít egy embert, akinek nincs önálló élete. ⭐ Egy harmadik készülék csak az alapító
// azonosság-szeletét kapja meg (`kivisz <horgony>` — a szelet egyeztetett halmaza, a hozzá bejelentett állításokkal):
// a `jelzes <horgony>` mégis tudja, kit tanúsított (a bejelentésből), és megnevezi, kinek a szelete hiányzik (a `hozd`
// parancsával). Az alapító a sajátjáról teljes számot lát. Viselkedést mérünk: a parancs kimenetét a két készüléken.
proba('⭐⭐ D93/6: a `jelzes` a tanúsító szeletéből tudja, kit tanúsított — és megnevezi a hiányzó szeletet',
  async () => {
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const harmadik = await ujKeszulek();
    const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
    try {
      await fut(gazda, 'koino', 'Jelzés-próba');
      const gazdaHorgony = teljesAzonosito(await fut(gazda, 'belep'));     // az alapítónál a koino létrehozása
      const vHorgony = await taggaTesziKeszulek(gazda, vendeg);
      await fut(gazda, 'tanusit', vHorgony);
      const sajat = tiszta(await fut(gazda, 'jelzes'));
      await fut(gazda, 'kivisz', join(gazda, 'szelet.jsonl'), gazdaHorgony);
      await fut(harmadik, 'behoz', join(gazda, 'szelet.jsonl'));
      const masik = tiszta(await fut(harmadik, 'jelzes', gazdaHorgony));
      const jo = {
        sajat: /akiket tanúsított: 1 · ebből önálló élet nélkül: 1/.test(sajat),
        masikTudja: /akiket tanúsított: 1 · ebből önálló élet nélkül: 0/.test(masik) && /1 szelete hiányzik/.test(masik),
        hozd: masik.includes('hozd ' + vHorgony),
        nemItelet: /SZÁM, nem ítélet/.test(masik)
      };
      if (!Object.values(jo).every(Boolean)) {
        process.stdout.write('    (jelzés-próba: ' + JSON.stringify(jo) + ')\n    (gazda: '
          + sajat.replace(/\s+/g, ' ').slice(0, 400) + ')\n    (harmadik: '
          + masik.replace(/\s+/g, ' ').slice(0, 400) + ')\n');
        return false;
      }
      return true;
    } finally {
      for (const h of [gazda, vendeg, harmadik]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D91/3: A CÍMJEGYZÉK A DHT-N — a hirdetés, a vakítás, és a `hozd` cím nélkül (2026-10-03)
// ===================================
//
// HAMIS DHT-n (a tábla-próba mintája: a valódi hálózat hangulatát nem mérjük). A gazda vállal egy gondolatot
// (pontja van rajta), és hirdet. ⭐ Négy ág, hogy a próba ne legyen vak: (1) a beállítás NÉLKÜL a szelet nem
// megy ki (a vendég nem találja), csak a gyökér-darab; (2) a `cimjegyzek hirdetes 1` után a szelet is kint van;
// (3) más koino azonosítójával a vendég SEMMIT nem talál (a vakítás); (4) a `hozd` CÍM ÉS TÁRS NÉLKÜL a DHT-ról
// tudja meg, kit kérdezzen, és a gondolat TÉNYLEG megérkezik (a vendég lemezén, az átmeneti tárban).
proba('⭐⭐ D91/3: a címjegyzék a DHT-n — csak a beállítással hirdet szeletet, vakít, és a `hozd` cím nélkül is elhoz',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const halo = await hamisHalozat(12);
    const port = 7653;
    const dht = { KOINO_DHT_BELEPOK: halo.belepo(0) };
    let figyelo = null;
    try {
      await fut(gazda, 'koino', 'Címjegyzék-próba');
      const g = azonosito(await fut(gazda, 'gondolat', 'TAVOLI'), 'Létrejött:');
      if (!g) return false;
      await fut(gazda, 'kivisz', join(gazda, 'mind.jsonl'));
      const esemenyek = (await readFile(join(gazda, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean)
        .map((x) => JSON.parse(x));
      const gTeljes = esemenyek.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
      const koinoTeljes = esemenyek.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      await fut(gazda, 'kivisz', join(gazda, 'k.jsonl'), koinoTeljes);
      await fut(vendeg, 'behoz', join(gazda, 'k.jsonl'));      // a vendég csak a koino születését ismeri
      await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

      // (1) Alapból csak a gyökér-darab megy ki.
      const hirdetes1 = await fut(gazda, 'cimjegyzek', 'hirdet', String(port), dht);
      const keres1 = await fut(vendeg, 'cimjegyzek', 'keres', gTeljes, dht);
      const gyoker1 = await fut(vendeg, 'cimjegyzek', 'gyoker', dht);
      // (2) A beállítás után a vállalt szelet is.
      await fut(gazda, 'cimjegyzek', 'hirdetes', '1');
      const hirdetes2 = await fut(gazda, 'cimjegyzek', 'hirdet', String(port), dht);
      const keres2 = await fut(vendeg, 'cimjegyzek', 'keres', gTeljes, dht);
      // (3) Más koino azonosítójával ugyanaz a szelet más téma — nem található.
      const keresMas = await fut(vendeg, 'cimjegyzek', 'keres', gTeljes, { ...dht, KOINO_AZONOSITO: 'masik-koino' });

      // (4) A `hozd` cím és társ nélkül: a DHT mondja meg, kit kérdezzen.
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' }, stdio: 'ignore'
      });
      await varj(2000);
      const hozva = await fut(vendeg, 'hozd', gTeljes, dht);
      figyelo.kill();
      figyelo = null;
      await varj(800);
      // ⚠️ NÉV SZERINT (az alapértelmezett koino, `sajat`): a (3) ág a vendégnél egy `masik-koino` mappát is nyitott.
      const vMappa = await koinoMappa(vendeg);   // ⭐ D118/2: a mappa a koino neve
      const megjott = (await readdir(join(vMappa, 'atmeneti')).catch(() => [])).includes(gTeljes + '.jsonl');

      const cim = new RegExp('127\\.0\\.0\\.1 ' + port);
      const jo = {
        egy: /✓ gyoker 0:0/.test(hirdetes1) && !/szelet/.test(hirdetes1.split('HIRDETÉS')[1] ?? '')
          && !cim.test(keres1) && cim.test(gyoker1),
        ketto: /✓ szelet/.test(hirdetes2) && cim.test(keres2),
        harom: !cim.test(keresMas),
        negy: /a DHT-n 1 hirdető/.test(hozva) && megjott
      };
      if (!Object.values(jo).every(Boolean)) {
        process.stdout.write('    (címjegyzék-próba: ' + JSON.stringify(jo) + ')\n'
          + (jo.negy ? '' : '    (a `hozd` kimenete: ' + hozva.replace(/\x1b\[[0-9;]*m/g, '').trim().slice(0, 600) + ')\n'));
        return false;
      }
      return true;
    } finally {
      if (figyelo) figyelo.kill();
      halo.bezar();
      await varj(500);
      await rm(gazda, { recursive: true, force: true });
      await rm(vendeg, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D85 T3, a (B): A DÖNTÉSI CSOMAG A KÉZI ÚTON (2026-10-03)
// ===================================
//
// A egyesítést javasol (G1 + G2), B — a G2 másik tulajdonosa — ellenzi: a G2-es rész elbukik, a javaslat
// ELVETVE. A `csomag` parancs a lezárás után kiadja a csomagokat a töredékekbe. ⭐ Egy harmadik készülék, C,
// csak a G1 szeletét és a G1-es töredékét kapja (ahogy egy G1-es szavazó tartja a szigorú (b) alatt): a
// csomaggal ő is ELVETVE-t lát. ⭐ A csomagot A ŐRJÁRATA adja ki magától (a bekötés próbája), a `csomag`
// parancs utána már nem talál pótolnivalót. ⛔ Egy negyedik, D, csak a G1 szeletét kapja — ő a G2-es részből csak A
// szavazatát látja, ezért NEM jut ugyanarra — „NEM ISMERT”-et mond, és nem hajt végre semmit (ez az, amiért a
// csomag kell, és amiért a döntés ismerete). Viselkedést mérünk: a
// kivitt töredék-szeletben ott a csomag, és a másik készülék ÁLLAPOTA mondja ki a döntést.
proba('⭐⭐ D85 T3 (B): a `csomag` a töredékbe ír, és a csak-G1-tartó a csomaggal ugyanazt a döntést látja',
  async () => {
    const A = await ujKeszulek();
    const B = await ujKeszulek();
    const C = await ujKeszulek();
    const D = await ujKeszulek();
    const f = (nev) => join(A, nev);
    let orjarat = null;
    try {
      await fut(A, 'koino', 'Csomag-próba');
      // ⭐ D93/1: B TAG — a javaslat ELŐTT (a döntés 6–8 mp alatt lezárul); a csomag a tagsági láncát is viszi C-nek.
      await fut(A, 'kivisz', f('szuletes.jsonl'));
      await fut(B, 'behoz', f('szuletes.jsonl'));
      await taggaTesziKeszulek(A, B);
      const g1 = azonosito(await fut(A, 'gondolat', 'ELSO'), 'Létrejött:');
      const g2 = azonosito(await fut(A, 'gondolat', 'MASIK'), 'Létrejött:');
      if (!g1 || !g2) return false;
      for (const g of [g1, g2]) {
        await fut(A, 'pont', g, '10');
        // ⚠️ A döntés 6–8 mp alatt zárul le (2026-10-10-ig 1–2 mp volt: B négy parancsa — kivisz, behoz, pont, szavaz —
        // ~2 mp, és B szavazata „késői szavazat” lett: ELFOGADVA az ELVETVE helyett. A próba időzítése volt szoros.)
        await fut(A, 'ertek', g, '51', '0', '6', '8');
      }
      const j = azonosito(await fut(A, 'egyesit', g1 + ',' + g2, 'EGYESITETT'), 'Szerkesztési javaslat beadva');
      if (!j) return false;

      await fut(A, 'kivisz', f('oda.jsonl'));
      await fut(B, 'behoz', f('oda.jsonl'));
      await fut(B, 'pont', g2, '10');
      await fut(B, 'szavaz', j, 'ellenez');
      await fut(B, 'kivisz', f('vissza.jsonl'));
      await fut(A, 'behoz', f('vissza.jsonl'));
      await varj(9000);                                   // a lezárás után (legfeljebb 8 mp a javaslattól)

      // ⭐ A ŐRJÁRATA egy kört fut (társ nélkül is lefut a háztartás) — és kiadja a csomagot.
      // ⚠️ A DHT-belépő nélkül (mint a többi őrjárat-próba): a valódi DHT-ra kopogás a teljes sor terhelése
      // alatt kitolta az első kört a várakozásból (szeszélyes bukás volt, 2026-10-03).
      orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7611'], {
        env: { ...process.env, KOINO_ADAT: A, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' }
      });
      let orKimenet = '';
      orjarat.stdout.on('data', (d) => { orKimenet += d; });
      const orKezdet = Date.now();
      for (let i = 0; i < 80 && !/döntési csomag a töredékekbe/.test(orKimenet); i++) await varj(250);
      // ⭐ A bukás megnevezi magát: ha az őrjárat nem adta ki a csomagot, kimondjuk, mennyi ideig vártunk.
      if (!/döntési csomag a töredékekbe/.test(orKimenet)) {
        process.stdout.write('    (az őrjárat ' + Math.round((Date.now() - orKezdet) / 1000)
          + ' mp alatt nem adta ki a csomagot; utolsó kimenete: '
          + orKimenet.replace(/\x1b\[[0-9;]*m/g, '').slice(-300) + ')' + String.fromCharCode(10));
      }
      orjarat.kill();
      orjarat = null;
      await varj(500);
      const kiadas = await fut(A, 'csomag');
      // A teljes azonosítók a kivitt fájlból (a töredék kulcsához kellenek).
      await fut(A, 'kivisz', f('mind.jsonl'));
      const esemenyek = (await readFile(f('mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x));
      const g1Teljes = esemenyek.find((e) => e.tipus === 'GondolatLetrehozas' && e.azonosito.startsWith(g1)).azonosito;
      const jTeljes = esemenyek.find((e) => e.tipus === 'Javaslat' && e.azonosito.startsWith(j)).azonosito;
      // A koino születése is (azt minden tag ismeri — a saját szeletében él, nem a G1-ében).
      const koinoTeljes = esemenyek.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
      await fut(A, 'kivisz', f('k.jsonl'), koinoTeljes);
      await fut(A, 'kivisz', f('g1.jsonl'), g1Teljes);
      await fut(A, 'kivisz', f('t1.jsonl'), toredekAzonosito(jTeljes, g1Teljes));
      const toredekben = (await readFile(f('t1.jsonl'), 'utf8')).includes('"DontesiCsomag"');
      const csomagok = esemenyek.filter((e) => e.tipus === 'DontesiCsomag').length;

      for (const hely of [C, D]) await fut(hely, 'behoz', f('k.jsonl'));
      await fut(C, 'behoz', f('g1.jsonl'));
      await fut(C, 'behoz', f('t1.jsonl'));
      await fut(D, 'behoz', f('g1.jsonl'));
      const kepA = await fut(A, 'allapot');
      const kepC = await fut(C, 'allapot');
      const kepD = await fut(D, 'allapot');
      // Az őrjárat kiadta mindkét csomagot (a tárban), a parancs már nem talál pótolnivalót.
      const ki = {
        ketCsomag: csomagok === 2, nincsPotolnivalo: /1 lezárt döntés · 0 új csomag/.test(kiadas), toredekben,
        aElvetve: kepA.includes('ELVETVE'), cElvetve: kepC.includes('ELVETVE'),
        // ⭐ D85 T3: D a G2-es részt nem ismeri — „NEM ISMERT”, és a G1-e nem olvadt be (a régi címe áll)
        dNemIsmert: kepD.includes('NEM ISMERT') && !kepD.includes('ELVETVE'), dRegiCim: kepD.includes('„ELSO"')
      };
      if (!Object.values(ki).every(Boolean)) {
        process.stdout.write('  csomag — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
          + ' · csomagok: ' + csomagok + '\n');
      }
      return Object.values(ki).every(Boolean);
    } finally {
      if (orjarat) orjarat.kill();
      await varj(300);
      for (const hely of [A, B, C, D]) await rm(hely, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ A SZAKASZ 4 KÉZI ÚTJA — az identitás (2026-09-12)
// ===================================
//
// ⛔⛔ MIÉRT SZÜLETETT: a két lépcsős beléptető (D54–D63) **52 önpróbával** megépült, zöld
// volt — és **senki nem érte el**. A `koino.js` a `muveletek.js` tizenhat műveletéből
// kilencet importált; az `identitas.js` és a `jelzesek.js` egyetlen importálója a **saját
// próbája** volt. *Modul-próbával ezt nem lehet elkapni: azok épp a modult hívják.*

proba('⭐⭐⭐ A TELJES IDENTITÁS-KÖR KÉZZEL: belep → csere → meghiv → csere → TAG', async () => {
  const alapito = await ujKeszulek();
  const ujonc = await ujKeszulek();
  try {
    await fut(alapito, 'koino', 'Próba koino');

    // ⭐ Az újonc MEGNYITJA a saját azonosság-szeletét. Ez még NEM tagság. ⭐ D118/2: előbb megtudja a koino nevét.
    await fut(ujonc, 'csatlakoz', await koinoNeve(alapito));
    const horgony = teljesAzonosito(await fut(ujonc, 'belep'));
    if (!horgony) return false;

    // Az alapítónak meg kell ismernie az újonc horgonyát — ez a csere dolga.
    // ⚠️ És az újonc is csak ezután ismeri a koinot: addig az állapot a fejlécnél
    // visszafordul, tehát a „még nem tag" képet CSAK a csere után lehet felvenni.
    await csereKor(alapito, ujonc, 7931);

    const elotte = await fut(ujonc, 'allapot');
    if (!/✘ tag/.test(elotte)) return false;      // a kiindulás: ismeri a koinot, de nem tag

    await fut(alapito, 'meghiv', horgony);
    await csereKor(alapito, ujonc, 7932);

    const utana = await fut(ujonc, 'allapot');
    // ⭐ A BIZONYÍTÉK: ugyanaz a készülék, ugyanaz a parancs — más válasz.
    return /✔ tag/.test(utana) && /tag hívta be/.test(utana);
  } finally {
    await rm(alapito, { recursive: true, force: true });
    await rm(ujonc, { recursive: true, force: true });
  }
});

proba('⭐ AZ AZONOSSÁG LÁTSZIK az állapotban — és a „nem" INDOKOLT (D19)', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Próba koino');
    const kep = await fut(hely, 'allapot');
    // ⭐ Az alapító mindhárom kérdésre igen — ő a rekurzió alapesete (D56).
    return kep.includes('AZONOSSÁG')
      && /✔ tag/.test(kep) && /✔ tanúsíthat/.test(kep) && /✔ 2\. lépcsős/.test(kep)
      && /bízták rád a tanúsítást/.test(kep);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⛔ HORGONY NÉLKÜL nem lehet állítani másról — a művelet megnevezi, mi hiányzik', async () => {
  const hely = await ujKeszulek();
  try {
    // ⚠️ Szándékosan NINCS `koino` és NINCS `belep`: nincs saját horgony.
    const kimenet = await fut(hely, 'meghiv', 'akarmi');
    return /Nincs ilyen azonosító|horgony/i.test(kimenet);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⭐ A „MEGBÍZÁS, NEM PONTSZÁM" (D60) a kiírásban is így jelenik meg', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Próba koino');
    const kep = await fut(hely, 'allapot');
    // ⛔ Soha nem „becsületesség: N" — a jellem-szám hírnév-rendszerré romlana (D18/1, D49/b).
    return /bízták rád a tanúsítást/.test(kep) && !/becsületesség/i.test(kep);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⛔⛔ A KÉZI ÚT HÁLÓZAT NÉLKÜL: kivisz → behoz (4. szabály)
// ===================================
//
// ⭐ EZ A PRÓBA A SZABÁLY MAGA. A 4. szabály azt mondja, minden automatikus cseréhez
// tartozzon fájlba mentés / fájlból olvasás — *„ha egy funkció csak online tud működni,
// az fojtópont"*. A modul-próba (`fajlCsereProba.js`) azt méri, hogy a **könyvtár** tudja;
// ez azt, hogy a **kéz is eléri**. A kettő nem ugyanaz: 2026-09-10-én és 09-12-én is
// pontosan ez a különbség rejtett el egy egész megépült réteget.
//
// ⚠️ Itt SEMMILYEN hálózat nincs: nincs `figyel`, nincs `csere`, nincs port. Két külön
// adat-mappa, és egy fájl közöttük — ennyi.

proba('⭐⭐⭐ A KÉZI ÚT HÁLÓZAT NÉLKÜL: kivisz → behoz, és a másik gép LÁTJA a gondolatot', async () => {
  const egyik = await ujKeszulek();
  const masik = await ujKeszulek();
  const fajl = join(egyik, 'atvitel.jsonl');
  try {
    await fut(egyik, 'koino', 'Próba koino');
    await fut(egyik, 'gondolat', 'KÖZÖS KÚT');

    const ki = await fut(egyik, 'kivisz', fajl);
    if (!/Kivíve/.test(ki)) return false;

    // ⛔ A MÁSIK KÉSZÜLÉK SOHA NEM BESZÉLT AZ ELSŐVEL. Csak ezt az egy fájlt kapta meg.
    const be = await fut(masik, 'behoz', fajl);
    if (!/új esemény/.test(be)) return false;

    // ⭐ És a bizonyíték nem a „behozva" szó, hanem hogy az ÁLLAPOTÁBAN ott a gondolat.
    const kep = await fut(masik, 'allapot');
    return /KÖZÖS KÚT/.test(kep);
  } finally {
    await rm(egyik, { recursive: true, force: true });
    await rm(masik, { recursive: true, force: true });
  }
});

proba('⛔⛔ A FÁJLBAN ÁTÍRT gondolat nem jut be — a parancs KIMONDJA, hogy elutasította', async () => {
  const egyik = await ujKeszulek();
  const masik = await ujKeszulek();
  const fajl = join(egyik, 'atvitel.jsonl');
  const hamis = join(egyik, 'hamis.jsonl');
  try {
    await fut(egyik, 'koino', 'Próba koino');
    await fut(egyik, 'gondolat', 'KÖZÖS KÚT');
    await fut(egyik, 'kivisz', fajl);

    // ⚠️ Amit egy szövegszerkesztővel bárki megtehet, mielőtt továbbadja a pendrive-ot.
    const szoveg = await readFile(fajl, 'utf8');
    await writeFile(hamis, szoveg.replace('KÖZÖS KÚT', 'AZ ÉN KUTAM'), 'utf8');

    const be = await fut(masik, 'behoz', hamis);
    const kep = await fut(masik, 'allapot');

    // A kimenet megnevezi az elutasítást (D19), és a hamis cím sehol nem jelenik meg.
    return /ELUTASÍTVA/.test(be) && !/AZ ÉN KUTAM/.test(kep);
  } finally {
    await rm(egyik, { recursive: true, force: true });
    await rm(masik, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D73 (2026-09-27): A MUTATÓ PILLANATKÉPE AZ ÉLES ÚTON
// ===================================
//
// A modul-próbák (tarProba) mérik a mutatót; ez azt, hogy a PROGRAM is így nyitja a tárat:
// ezer esemény fölött a megnyitás megírja a pillanatképet, a következő abból nyit, a kép utáni
// eseményeket is látja, és egy elrontott kép helyett a fájlból számol — és mindezt úgy, hogy a
// kiírt TUDÁS és ÁLLAPOT ugyanaz, mint egy pillanatkép nélkül számoló másik készüléken.

/** Egy eseményfájl a kézi út alakjában (soronként egy esemény). */
async function esemenyFajl(fajl, esemenyek) {
  await writeFile(fajl, esemenyek.map((e) => JSON.stringify(e)).join('\n') + '\n');
}

/** A kiírt két ujjlenyomat (TUDÁS, ÁLLAPOT) — ezek a 43 jelű szavak a kimenetben. */
const ujjlenyomatai = (kimenet) => (kimenet.match(/[A-Za-z0-9_-]{43}/g) ?? []).join(' ');

proba('⭐⭐ A PROGRAM A PILLANATKÉPPEL NYIT — és ugyanazt számolja, mint nélküle (D73)', async () => {
  const { ujEember } = await import('./probaFuttato.js');
  const egyik = await ujKeszulek();
  const masik = await ujKeszulek();
  try {
    // ----- EZER FÖLÖTTI ESEMÉNY (a pillanatkép küszöbe) — egy koino, 40 e-ember -----
    const alapito = await ujEember('sajat');
    const nagy = [await alapito.tesz('KoinoLetrehozas', { nev: 'Mutató-próba', leiras: null, alapitok: [] })];
    for (let i = 0; i < 40; i++) {
      const ember = await ujEember('sajat');
      for (let j = 0; j < 13; j++) {
        const g = await ember.tesz('GondolatLetrehozas', { cim: 'G' + i + '-' + j, meret: 10 });
        nagy.push(g, await ember.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 1 }));
      }
    }
    const kesobbi = [];
    const utolso = await ujEember('sajat');
    for (let j = 0; j < 2; j++) {
      const g = await utolso.tesz('GondolatLetrehozas', { cim: 'Később ' + j, meret: 10 });
      kesobbi.push(g, await utolso.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 2 }));
    }
    const nagyFajl = join(egyik, 'nagy.jsonl');
    const kesobbiFajl = join(egyik, 'kesobbi.jsonl');
    await esemenyFajl(nagyFajl, nagy);
    await esemenyFajl(kesobbiFajl, kesobbi);
    const kep = join(await koinoMappa(egyik), 'mutato.json');
    const vanKep = () => readFile(kep, 'utf8').then(() => true, () => false);

    await fut(egyik, 'behoz', nagyFajl);
    const elso = ujjlenyomatai(await fut(egyik, 'ujjlenyomat'));    // a fájlból → megírja a képet
    const kepMegvan = await vanKep();
    const fedett = async () => JSON.parse(await readFile(kep, 'utf8')).fedett;
    const elsoFedett = kepMegvan ? await fedett() : -1;
    const masodik = ujjlenyomatai(await fut(egyik, 'ujjlenyomat')); // a képből
    await fut(egyik, 'behoz', kesobbiFajl);                          // a kép UTÁN írt események
    const harmadik = ujjlenyomatai(await fut(egyik, 'ujjlenyomat'));
    // ⭐ A HASZNÁLAT BIZONYÍTÉKA A LEMEZEN: a képből nyitó program csak a rövid véget olvasta, tehát
    // nem írt új képet. ⛔ Ha a teljes fájlt olvasná (ezer fölött), újraírná — és a `fedett` nőne.
    const kepNemIrodottUjra = (await fedett()) === elsoFedett;
    // ⛔ Egy elrontott kép: a program a fájlból számol, és új, ép képet ír a helyére.
    await writeFile(kep, '{ez nem pillanatkép');
    const negyedik = ujjlenyomatai(await fut(egyik, 'ujjlenyomat'));
    // ⚠️ Nem egy rögzített változat-számot nézünk (a kép alakja 2026-09-27-én már egyszer
    // változott, a C 7. pontjával — és ez a próba ezen bukott el), hanem hogy ÉP, teljes kép lett.
    const ujKep = JSON.parse(await readFile(kep, 'utf8'));
    const ujraIrva = Number.isInteger(ujKep.v) && Array.isArray(ujKep.e) && ujKep.e.length > 1000;

    // ⭐ A MÉRCE: egy másik készülék, ugyanazokkal az eseményekkel, pillanatkép nélkül számolva.
    // ⚠️ A második `behoz` megnyitása ott is képet írna — a mérce előtt eldobjuk.
    await fut(masik, 'behoz', nagyFajl);
    await fut(masik, 'behoz', kesobbiFajl);
    await rm(join(await koinoMappa(masik), 'mutato.json'), { force: true });
    const masikLatja = ujjlenyomatai(await fut(masik, 'ujjlenyomat'));

    // ⭐ A BUKÁS MEGNEVEZI MAGÁT: melyik feltétel nem teljesült (egyszer a teljes sorban bukott,
    // külön futtatva nem — ezért kell tudni, melyik).
    const feltetelek = {
      kepMegvan, ketUjjlenyomat: elso.length === 87, masodikUgyanaz: elso === masodik,
      aKepUtaniLatszik: harmadik !== masodik, rontottKepUgyanaz: harmadik === negyedik,
      masikGepUgyanaz: harmadik === masikLatja, kepNemIrodottUjra, ujraIrva
    };
    const nemTeljesult = Object.entries(feltetelek).filter(([, v]) => !v).map(([k]) => k);
    if (nemTeljesult.length) {
      throw new Error('nem teljesült: ' + nemTeljesult.join(', ') + ' · első: ' + elso.slice(0, 20)
        + '… második: ' + masodik.slice(0, 20) + '… harmadik: ' + harmadik.slice(0, 20)
        + '… negyedik: ' + negyedik.slice(0, 20) + '… másik: ' + masikLatja.slice(0, 20) + '…');
    }
    return true;
  } finally {
    await rm(egyik, { recursive: true, force: true });
    await rm(masik, { recursive: true, force: true });
  }
});

// ===================================
// ⭐ A BELÉPŐ TÉR KÉZI ÚTJA (5.6)
// ===================================

// ===================================
// ⭐⭐ D78: A LÁNC-GYÖKÉR AZ ÉLES ÚTON (2026-09-27 este)
// ===================================
//
// A modul-próba (`lancGyokerProba.js`) a művelet-réteget hívja; ez azt méri, hogy a PROGRAM is így
// ír: külön folyamatokban futó kézi parancsok eseményei a láncból újraszámolt gyökeret viselik —
// ⭐ és minden parancs ÚJ folyamat, tehát a második-harmadik a FÁJL-gyorsítótárból (`lanc.json`)
// folytat. Viselkedést mérünk: a lemezen álló eseményeket, nem feliratot.
proba('⭐⭐ A LÁNC-GYÖKÉR AZ ÉLES ÚTON — a kézi parancsok eseményei a láncból újraszámolt gyökeret viselik (D78)', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Lanc proba');
    const elso = await fut(hely, 'gondolat', 'Elso');
    await fut(hely, 'pont', azonosito(elso, 'Létrejött:'), '30');
    await fut(hely, 'gondolat', 'Masodik');
    await fut(hely, 'pont', azonosito(elso, 'Létrejött:'), '12');
    const sorok = (await readFile(join(await koinoMappa(hely), 'esemenyek.jsonl'), 'utf8'))
      .split('\n').filter((s) => s.trim()).map((s) => JSON.parse(s)).sort((a, b) => a.sorszam - b.sorszam);
    const gyorsitotar = JSON.parse(await readFile(join(await koinoMappa(hely), 'lanc.json'), 'utf8'));
    for (let i = 0; i < sorok.length; i++) {
      if (!sorok[i].lancGyoker || !azonosLancGyoker(sorok[i].lancGyoker, await lancGyokerLancbol(sorok.slice(0, i)))) {
        console.log('    (hibás gyökér a(z) ' + sorok[i].sorszam + '. eseményben)');
        return false;
      }
    }
    // ⭐ A gyorsítótár a folyamatok között él: az utolsó esemény ELŐTTI állapotot fedi le.
    return sorok.length >= 5 && sorok.filter((e) => e.tipus === 'TudatpontRendezes').length >= 2
      && gyorsitotar.sorszam === sorok.length - 1;
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D80: AZ ELLENTMONDÁS BIZONYÍTÉKA A KÉZI ÚTON (2026-09-27 este)
// ===================================
//
// A modul-próba (`ellentmondasProba.js`) a kaput közvetlenül hívja; ez azt méri, hogy a PROGRAM kézi
// útja (`behoz`) is ugyanazon a kapun engedi át — az ép vádat a lemezre, a hamisat nem. Viselkedést
// mérünk: a másik készülék lemezét.
proba('⭐⭐ AZ ELLENTMONDÁS A KÉZI ÚTON — az ép vád a másik készülék lemezére kerül, a hamis nem (D80)', async () => {
  const csalo = await ujKeszulek();
  const vevo = await ujKeszulek();
  try {
    // ----- A csaló: egy kis élet, és egy hazug bemondás (helyes gyökérrel, rossz összeggel) -----
    const tar = await esemenyTarNyitasa('sajat', csalo);
    const kulcs = async () => {
      const kulcspar = await tesztKeszulek();
      return { kulcspar, szerzo: kulcspar.azonossag };
    };
    const k = { koino: 'sajat', tar, darabTar: fajlBlobTarolo('sajat', csalo), ...await kulcs() };
    await koinoLetrehozasa(k, 'Csalo koino');
    const g = await gondolatLetrehozasa(k, { cim: 'Egy gondolat' });
    await tudatpontRendezese(k, g.azonosito, 30);
    let lanc = await sajatLancEsemenyei(tar, k.kulcspar.keszulek);
    const utolso = lanc[lanc.length - 1];
    // ⭐ D81: a helyes lánc-gyökérrel és bizonyítékkal — csak a bemondás hazug (a kapu így beengedi).
    const { lancGyoker, bizonyitek } = await lancUjEsemenyhez(tar, 'sajat', k.kulcspar.keszulek, utolso.sorszam + 1, null, g.azonosito);
    const hazug = await esemenyLetrehozasa({ koino: 'sajat', tipus: 'TudatpontRendezes', entitas: g.azonosito,
      entitasSorszam: 9, adat: { entitas: g.azonosito, pont: 80, szerep: 'aktiv', kiosztva: 5, bizonyitek },
      elozo: utolso.azonosito, sorszam: utolso.sorszam + 1, lancGyoker }, k.kulcspar);
    await esemenyMentese(tar, hazug);
    lanc = await sajatLancEsemenyei(tar, k.kulcspar.keszulek);

    // ----- A vád: ép és hamis (a hamis egy becsületes pont-eseményt vádol) — D81: az esemény elég -----
    const bejelento = await kulcs();
    const vadEsemeny = async (adat) => esemenyLetrehozasa({ koino: 'sajat', tipus: 'Ellentmondas',
      entitas: lanc[0].azonosito, entitasSorszam: 1, adat, elozo: null, sorszam: 1 }, bejelento.kulcspar);
    const ep = await vadEsemeny({ kit: k.szerzo, fajta: 'bemondas', vadpont: hazug.sorszam, esemeny: hazug });
    const becsuletes = lanc.find((e) => e.tipus === 'TudatpontRendezes');
    const hamis = await vadEsemeny({ kit: k.szerzo, fajta: 'bemondas', vadpont: becsuletes.sorszam, esemeny: becsuletes });

    // ----- A kézi út: a csaló lánca + a vádak EGY fájlban, a valódi `behoz`-zal -----
    const fajl = join(vevo, 'bizonyitek.jsonl');
    await writeFile(fajl, [...lanc, ep, hamis].map((e) => JSON.stringify(e)).join('\n') + '\n');
    const kimenet = await fut(vevo, 'behoz', fajl);
    const lemezen = new Set((await readFile(join(await koinoMappa(vevo), 'esemenyek.jsonl'), 'utf8'))
      .split('\n').filter((x) => x.trim()).map((x) => JSON.parse(x).azonosito));
    return lemezen.has(hazug.azonosito) && lemezen.has(ep.azonosito) && !lemezen.has(hamis.azonosito)
      && kimenet.includes('Behozva');
  } finally {
    await rm(csalo, { recursive: true, force: true });
    await rm(vevo, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D82: AZ ÉSZLELŐ AZ ÉLES ÚTON — a kézi út és a csere után MAGÁTÓL jelent (2026-09-27 este)
// ===================================
//
// A modul-próba (`eszleloProba.js`) az észlelőt közvetlenül hívja; ez azt méri, hogy a PROGRAM is
// meghívja: a `behoz` és a csere után a készülék magától bejelenti a nála bizonyítható ellentmondást
// (a vádolt azonosság-szeletébe), és az `ellenoriz` nem ismétli. Viselkedés: a lemez.

/** Egy csaló koinoja a lemezen: alapítás, egy gondolat, egy pont — és egy hazug bemondás (D81). */
async function csaloKoino(hely, beallitas = {}, alapitok = undefined) {
  const tar = await esemenyTarNyitasa('sajat', hely);
  const kulcspar = await tesztKeszulek();
  const k = { koino: 'sajat', tar, darabTar: fajlBlobTarolo('sajat', hely), kulcspar,
    szerzo: kulcspar.azonossag };
  await koinoLetrehozasa(k, 'Csalo koino', undefined, alapitok, beallitas);
  const g = await gondolatLetrehozasa(k, { cim: 'Egy gondolat' });
  await tudatpontRendezese(k, g.azonosito, 30);
  const lanc = await sajatLancEsemenyei(tar, k.kulcspar.keszulek);
  const utolso = lanc[lanc.length - 1];
  const { lancGyoker, bizonyitek } = await lancUjEsemenyhez(tar, 'sajat', k.kulcspar.keszulek, utolso.sorszam + 1, null, g.azonosito);
  const hazug = await esemenyLetrehozasa({ koino: 'sajat', tipus: 'TudatpontRendezes', entitas: g.azonosito,
    entitasSorszam: 9, adat: { entitas: g.azonosito, pont: 80, szerep: 'aktiv', kiosztva: 5, bizonyitek },
    elozo: utolso.azonosito, sorszam: utolso.sorszam + 1, lancGyoker }, kulcspar);
  await esemenyMentese(tar, hazug);
  return { lanc: [...lanc, hazug], hazug };
}

/** A lemezen álló `Ellentmondas` események. */
async function ellentmondasokALemezen(hely) {
  return (await readFile(join(await koinoMappa(hely), 'esemenyek.jsonl'), 'utf8')).split('\n').filter((x) => x.trim())
    .map((x) => JSON.parse(x)).filter((e) => e.tipus === 'Ellentmondas');
}

proba('⭐⭐ AZ ÉSZLELŐ A KÉZI ÚTON — a `behoz` után magától bejelenti, az `ellenoriz` nem ismétli (D82)', async () => {
  const csalo = await ujKeszulek();
  const vevo = await ujKeszulek();
  try {
    const { lanc, hazug } = await csaloKoino(csalo);
    const fajl = join(vevo, 'csalo.jsonl');
    await writeFile(fajl, lanc.map((e) => JSON.stringify(e)).join('\n') + '\n');
    await fut(vevo, 'behoz', fajl);
    const utana = await ellentmondasokALemezen(vevo);
    const ellenoriz = await fut(vevo, 'ellenoriz');
    const vegul = await ellentmondasokALemezen(vevo);
    return utana.length === 1 && utana[0].adat.kit === hazug.szerzo && utana[0].adat.fajta === 'bemondas'
      && utana[0].entitas === lanc[0].azonosito                       // a csaló azonosság-szeletébe (alapító)
      && vegul.length === 1 && ellenoriz.includes('0 új bejelentés');
  } finally {
    await rm(csalo, { recursive: true, force: true });
    await rm(vevo, { recursive: true, force: true });
  }
});

proba('⭐⭐ AZ ÉSZLELŐ A CSERE UTÁN — egy valódi `figyel` + `csere` kör után a fogadó magától jelent (D82)', async () => {
  const csalo = await ujKeszulek();
  const vevo = await ujKeszulek();
  try {
    // ⛔ D131 (minden koino zárt): a csaló koinója zárt, a vevő ALAPÍTÓ (a születés megnevezi, a belépése erre hivatkozik — a
    // tagság alapesete): az első kör a születést hozza (azt a nem tag is megkapja), a második a csaló eseményeit — az észlelő a tárgy.
    // a vevő szerző-azonosítója (az azonossága — D128): a kulcsfájl születéséből, esemény nélkül (a lánca első eseménye így a
    // belépése marad — az hozza a készülék tanúsítványát)
    await fut(vevo, 'tagsag');   // a vevő kulcsa létrejön
    const { azonossagNeve } = await import('../js/kulcs/azonossag.js');
    const vevoAz = await azonossagNeve(JSON.parse(await readFile(join(vevo, 'kulcs.json'), 'utf8')).szuletes);
    const { lanc } = await csaloKoino(csalo, {}, [vevoAz]);
    const szuletesAz = lanc.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
    const horgony = teljesAzonosito(await fut(vevo, 'belep', szuletesAz));
    // ⚠️ Mérve: a cserében jött belépés a csalónál csak az ÁTMENETI tárba kerül (a vevő azonosság-szeletét nem tartja), a kapu
    // tagság-ítélete pedig a fő tárat nézi; a társ-alapító (0. szint) csomagot sem ad ki — az alapító vevő így nem bizonyít (a mai
    // program társ-alapítót nem ad meg: rejtett hézag). A belépése ezért fájlon át megy (a fő tárba), mint a
    // `taggaTesziKeszulek`-ben. (A lelet: `koino_verzio_atvizsgalas.md` KV3.)
    await fut(vevo, 'kivisz', join(vevo, 'be.jsonl'), horgony);
    await fut(csalo, 'behoz', join(vevo, 'be.jsonl'));
    await csereKor(csalo, vevo, 7981);
    await csereKor(csalo, vevo, 7981);
    const nala = await ellentmondasokALemezen(vevo);
    return nala.length === 1 && nala[0].adat.fajta === 'bemondas';
  } finally {
    await rm(csalo, { recursive: true, force: true });
    await rm(vevo, { recursive: true, force: true });
  }
});

proba('⭐⭐ A BELÉPŐ TÉR KÉZZEL: két koino egy készüléken, mindkettő megjelenik', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Falukozosseg');
    // ⚠️ A második koino MÁS azonosítóval — ettől lesz két mappa egy készüléken.
    await new Promise((teljesul, elakad) => {
      execFile(process.execPath, [KOINO_JS, 'koino', 'Kozossegi kert'],
        { env: { ...process.env, KOINO_ADAT: hely, KOINO_AZONOSITO: 'kert', KOINO_NAPLO: '' },
          timeout: 30000 },
        (hiba, ki, hibaKi) => (hiba && !ki) ? elakad(new Error(hiba.message)) : teljesul(ki + hibaKi));
    });

    const ter = await fut(hely, 'ter');

    // ⛔ A HATÁR KIMONDVA (D19) — enélkül a lap némán teljességet ígérne.
    return /Falukozosseg/.test(ter) && /Kozossegi kert/.test(ter)
      && /2 koino/.test(ter) && /EZ A KÉSZÜLÉK ismer/.test(ter);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⭐ A tér HÁROM SZÁMOT mutat, nem egyet — a létszám súlya látszik', async () => {
  const hely = await ujKeszulek();
  try {
    await fut(hely, 'koino', 'Falukozosseg');
    const ter = await fut(hely, 'ter');
    // ⛔ Sosem puszta „létszám: N" — a tag/belépő kettőse az, amitől a szám ér valamit.
    return /tag/.test(ter) && /belépő/.test(ter);
  } finally {
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A TÉR A FELÜLETEN (5.6) — és a KOINO-VÁLTÁS
// ===================================
//
// ⛔⛔ EZ A SZAKASZ 5.6 SZERKEZETI ÁLLÍTÁSA, ezért méri próba. A parancssor egy koinora
// szól (a `KOINO_AZONOSITO` indításkor eldől), a felület viszont a koinok FÖLÖTT áll: a
// lap belép az egyikbe, majd egy másikba, **újraindítás nélkül**.
//
// ⚠️ Modul-próba ezt nem tudja megfogni: a végpontok a `koino.js` egy záródásában élnek,
// nem exportált függvényben. Ezért indul itt valódi kiszolgáló, és megy rá valódi kérés.

/** Elindít egy `felulet` kiszolgálót, és visszaadja a címét + a jelszavát. (`kornyezet`: pl. `KOINO_KISZOLGALAS`.) */
async function feluletet(hely, port, kornyezet = {}) {
  const folyamat = spawn(process.execPath, [KOINO_JS, 'felulet', String(port)], {
    env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', KOINO_ORJARAT_INDITAS: 'ki', ...kornyezet },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  // A jelszót a kiírt címből olvassuk ki — ugyanúgy, ahogy egy ember tenné.
  // ⚠️ (2026-10-19) A teljes sor terhelése alatt egyszer nem írt ki semmit 15 mp alatt (a ⑦b próbája; magában zöld) — a
  // bukás most megnevezi magát: a hibakimenet (stderr), a kilépési kód és az eltelt idő is benne van.
  let kimenet = '';
  let hibaKimenet = '';
  let kilepett = null;
  const indult = Date.now();
  folyamat.stderr.on('data', (d) => { hibaKimenet += d; });
  folyamat.on('exit', (kod) => { kilepett = kod; });
  const kulcs = await new Promise((teljesul, elakad) => {
    const ido = setTimeout(() => elakad(new Error('a felület nem indult el ' + Math.round((Date.now() - indult) / 1000)
      + ' mp alatt' + (kilepett !== null ? ' (kilépett: ' + kilepett + ')' : ' (még fut)') + ': „' + kimenet.slice(-300)
      + '” · stderr: „' + hibaKimenet.slice(-500) + '”')), 15000);
    folyamat.stdout.on('data', (d) => {
      kimenet += d;
      const talalat = kimenet.match(/kulcs=([A-Za-z0-9_-]+)/);
      if (talalat) { clearTimeout(ido); teljesul(talalat[1]); }
    });
  });

  const hiv = async (utvonal, beallitas = {}) => {
    const valasz = await fetch('http://127.0.0.1:' + port + utvonal, {
      ...beallitas,
      headers: { 'Content-Type': 'application/json', 'X-Koino-Kulcs': kulcs, ...beallitas.headers }
    });
    return { allapot: valasz.status, adat: await valasz.json() };
  };

  // ⭐ D132 (③a): a felület kimenete (a naplósorai — pl. az elindított őrjáratok) a próbáknak
  return { folyamat, hiv, kulcs, port, kimenet: () => kimenet };
}

// ===================================
// ⭐⭐ A HÁZ (D100): A LAP HIERARCHIKUS PAKLIJA ELKÉRI, AMI HIÁNYZIK — és az őrjárat elhozza (2026-10-10)
// ===================================
//
// A egy gondolatot ír; B („alap” mód — a szigorú (b)) a cserén csak a születését kapja. ⭐ Viselkedést mérünk: B lapja a
// gondolatot „ismeretlen” össz-ponttal mutatja, a hiányzó részeket (a gyökér szintje, a gondolat gyerekei) függő
// kérelemként beírja (B lemezén: `kerelmek.json`), és „betöltés”-t jelez; B őrjárata a kérelmeket A-tól elhozza, és utána a
// lap az össz-pontot ISMERTEN mutatja (A 100 pontja — a kérelem az aláírt pont-mintákat is hozza), betöltés nélkül. Rontás: a lap nem kér el semmit → a kérelmek
// nincsenek meg, az össz-pont ismeretlen marad. ⭐ A felület VÉGIG FUT (mint a valóságban egy nyitott lap mögött): az őrjárat
// egy MÁSIK folyamat, ami az átmeneti tárba ír — ezt a futó felület is lássa (a böngészős próba mérte, hogy nem látta;
// rontás: az átmeneti tár `frissit`-je nem olvas → a gondolat gyereke nem jelenik meg).
proba('⭐⭐ D100: a lap hierarchikus paklija elkéri, ami hiányzik — az őrjárat elhozza, és a lap ismert össz-pontot mutat', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  let feluletKulcs = null;
  const feluletInditasa = async (port, hely = b) => {
    const folyamat = spawn(process.execPath, [KOINO_JS, 'felulet', String(port)], {
      env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', KOINO_ORJARAT_INDITAS: 'ki', ...alap }, stdio: ['ignore', 'pipe', 'pipe']
    });
    futok.push(folyamat);
    let kimenet = '';
    feluletKulcs = await new Promise((teljesul, elakad) => {
      const ido = setTimeout(() => elakad(new Error('a felület nem indult el: ' + kimenet)), 15000);
      folyamat.stdout.on('data', (d) => {
        kimenet += d;
        const talalat = kimenet.match(/kulcs=([A-Za-z0-9_-]+)/);
        if (talalat) { clearTimeout(ido); teljesul(talalat[1]); }
      });
    });
    return folyamat;
  };
  const lekeres = async (port, entitas = null) => {
    const valasz = await fetch('http://127.0.0.1:' + port + '/api/pakli/hierarchikus' + (entitas ? '?entitas=' + entitas : ''),
      { headers: { 'X-Koino-Kulcs': feluletKulcs } });
    return valasz.json();
  };
  try {
    await fut(a, 'koino', 'Ház', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'A háztető'), 'Létrejött:');
    // A háztetőnek egy gyereke is van (A felületéről — a parancssor nem ad szülőt): B lapja ezt csak a kérelem után látja
    // (a szigorú (b) alatt a csere csak a legfelső szintű születéseket hozza — a gyökér darabjában).
    const aFelulet = await feluletInditasa(7972, a);
    const aLista = await (await fetch('http://127.0.0.1:7972/api/pakli', { headers: { 'X-Koino-Kulcs': feluletKulcs } })).json();
    const gTeljes = (aLista.kartyak ?? []).find((k) => k.azonosito.startsWith(g))?.azonosito;
    await fetch('http://127.0.0.1:7972/api/gondolat', { method: 'POST',
      headers: { 'X-Koino-Kulcs': feluletKulcs, 'Content-Type': 'application/json' },
      body: JSON.stringify({ cim: 'A gerenda', szuloId: gTeljes, kezdoTudatpont: 10 }) });
    aFelulet.kill();
    await varj(500);
    await fut(b, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(b, 'tars', '127.0.0.1', '7968', 'A');
    await csereKor(a, b, 7968, alap);
    await feluletInditasa(7970);
    // ⭐⭐ D129: a háztetőt NEVEZVE kérjük — a pakli alapból a legerősebb gyökérrel nyílik, és az most a kézikönyv (a koinon pontjaival
    // erősebb egy még ismeretlen pontú gondolatnál — Csaba: „a paklinak ugyan úgy a legerősebb győkér entitást kell mutatnia”)
    const elotte = await lekeres(7970, gTeljes);
    const kerelmek = JSON.parse(await readFile(join(await koinoMappa(b), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    // A figyel, B őrjárata (6 mp-es körrel) elhozza a függő kérelmeket.
    const figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', '7968'], { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
    futok.push(figyelo);
    await varj(1500);
    const orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7969'], { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(orjarat);
    await varj(25000);
    orjarat.kill();
    figyelo.kill();
    await varj(1000);
    // ⭐ UGYANAZ a felület-folyamat kérdez, ami az őrjárat előtt is futott.
    const utana = await lekeres(7970, gTeljes);
    const elsoKartya = (x) => (x?.pakli ?? []).find((k) => k.azonosito.startsWith(g));
    const ki = {
      latja: !!elsoKartya(elotte) && elsoKartya(elotte).tartom === false && elsoKartya(elotte).osszPontForras === 'ismeretlen',
      kerte: elotte.betoltes === true && (kerelmek.fuggo ?? []).some((x) => x.fajta === 'fejlecek'),
      // ⭐ a kérelem a fejlécet és az aláírt pont-mintákat is elhozza — így az össz-pont ismert (számolt), vagy ha csak a
      // bemondás jött, ellenőrzött
      elhozta: ['szamolt', 'ellenorzott'].includes(elsoKartya(utana)?.osszPontForras) && elsoKartya(utana)?.agazatiPont === 100 + 10,
      // ⭐ a gyerek az átmeneti tárba jött (az őrjárat írta) — a futó felület is látja
      gyerek: !(elotte.pakli ?? []).some((k) => k.cim === 'A gerenda') && (utana.pakli ?? []).some((k) => k.cim === 'A gerenda'),
      kesz: utana.betoltes === false
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ház — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · előtte: ' + JSON.stringify({ betoltes: elotte.betoltes, hianyzik: elotte.hianyzik, k: elsoKartya(elotte) ? { f: elsoKartya(elotte).osszPontForras, t: elsoKartya(elotte).tartom } : null })
        + ' · utána: ' + JSON.stringify({ betoltes: utana.betoltes, hianyzik: utana.hianyzik, k: elsoKartya(utana) ? { f: elsoKartya(utana).osszPontForras, p: elsoKartya(utana).agazatiPont } : null }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const p of futok) p.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ⭐ (Csaba, 2026-11-20: „szerintem az vólna a jó, ha megnyitáskór, még csak a kérelem tőrténne meg, és a csere/cserék hozná el, a
// friss adatokat, és ezt a modal jelezné”): A egy gondolatot ír (ponttal és érték javaslattal); B (a szigorú (b)) a cserén csak a
// születését kapja. B lapja a RÉSZLETES ADATOKNÁL a szeletet függő kérelemként beírja, és kimondja („⏳ … az őrjárat hozza”,
// `betoltes`); B őrjárata elhozza, és utána UGYANAZ a felület a pontokat (A hozzájárulását) és A küszöbét is mutatja, betöltés nélkül
// (a megjegyzés: „a tartójától nemrég elkért másolat”). Rontás: a kezelő nem kér (`nemTartom` mindig hamis) → nincs kérelem, nincs
// megjegyzés, a pontok sem jönnek → bukik; a kérelem fajtája `fejlecek` (nem a szelet) → a pontok és a küszöb nem jönnek → bukik.
proba('⭐ (Csaba, 2026-11-20) a RÉSZLETES ADATOK a nem tartott gondolatnál: megnyitáskor csak a kérelem, a megjegyzés kimondja — az őrjárat elhozza, és utána a pontok és a küszöb is látszanak', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  let kulcs = null;
  try {
    await fut(a, 'koino', 'Részletek', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Kis tető'), 'Létrejött:');   // ⚠️ rövid szavak: a segéd 8 betűt keres
    await fut(a, 'ertek', g, '77', '0', '3', '3');
    await fut(b, 'csatlakoz', await koinoNeve(a));
    await fut(b, 'tars', '127.0.0.1', '7992', 'A');
    await csereKor(a, b, 7992, alap);
    const felulet = spawn(process.execPath, [KOINO_JS, 'felulet', '7975'], {
      env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', KOINO_ORJARAT_INDITAS: 'ki', ...alap }, stdio: ['ignore', 'pipe', 'pipe'] });
    futok.push(felulet);
    let kimenet = '';
    kulcs = await new Promise((teljesul, elakad) => {
      const ido = setTimeout(() => elakad(new Error('a felület nem indult el: ' + kimenet)), 15000);
      felulet.stdout.on('data', (d) => {
        kimenet += d;
        const t = kimenet.match(/kulcs=([A-Za-z0-9_-]+)/);
        if (t) { clearTimeout(ido); teljesul(t[1]); }
      });
    });
    const kerd = async (ut) => (await fetch('http://127.0.0.1:7975' + ut, { headers: { 'X-Koino-Kulcs': kulcs } })).json();
    const lista = await kerd('/api/pakli?rendezes=ido&irany=csokkeno&darab=50');
    const gTeljes = (lista.kartyak ?? []).find((k) => k.cim === 'Kis tető' && k.azonosito.startsWith(g))?.azonosito;
    const elotte = await kerd('/api/gondolat/' + gTeljes + '/reszletek');
    const kuszobElotte = await kerd('/api/ertekJavaslat/reszletek/Gondolat/' + gTeljes);
    const kerelmek = JSON.parse(await readFile(join(await koinoMappa(b), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', '7992'], { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
    futok.push(figyelo);
    await varj(1500);
    const orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7982'], { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(orjarat);
    let utana = null;
    for (let i = 0; i < 30; i++) {
      await varj(2000);
      utana = await kerd('/api/gondolat/' + gTeljes + '/reszletek');
      if ((utana?.data?.hozzajarulokSzama ?? 0) > 0 && utana.betoltes === false) break;
    }
    const kuszobUtana = await kerd('/api/ertekJavaslat/reszletek/Gondolat/' + gTeljes);
    const ki = {
      nemTudta: !!gTeljes && (elotte?.data?.hozzajarulokSzama ?? 0) === 0 && kuszobElotte?.aktualisErtekek?.javaslatElfogadasiKuszob !== 77,
      kerte: elotte?.betoltes === true && String(elotte?.koinoMegjegyzes ?? '').startsWith('⏳')
        && (kerelmek.fuggo ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === gTeljes),
      elhozta: (utana?.data?.hozzajarulokSzama ?? 0) === 1 && (utana?.data?.osszesPont ?? 0) > 0
        && kuszobUtana?.aktualisErtekek?.javaslatElfogadasiKuszob === 77,
      kesz: utana?.betoltes === false && String(utana?.koinoMegjegyzes ?? '').includes('nemrég elkért másolat')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (részletek — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        elotte: { b: elotte?.betoltes, m: elotte?.koinoMegjegyzes, h: elotte?.data?.hozzajarulokSzama },
        utana: { b: utana?.betoltes, m: utana?.koinoMegjegyzes, h: utana?.data?.hozzajarulokSzama, p: utana?.data?.osszesPont },
        kuszob: [kuszobElotte?.aktualisErtekek?.javaslatElfogadasiKuszob, kuszobUtana?.aktualisErtekek?.javaslatElfogadasiKuszob],
        fuggo: (kerelmek.fuggo ?? []).map((x) => [x.fajta, String(x.kulcs).slice(0, 6)]) }).slice(0, 900) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const p of futok) p.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (③e, KO5 (B), KO9 (A)): a kézikönyv a koinon darabjaiban — két ismert tag és r = 1 mellett két darab van: A vállalása a
// bejegyzéseknek csak egy részét tartja (nem mindet, nem semmit), és a buborék a darabján KÍVÜLI bejegyzésnél a darabot kéri el (a
// kérelem a darab-kulcsra szól), és kimondja („⏳ … az őrjárat hozza”); a darabjába esőnél nem kér, és nem szól. Egy darabnál (amíg A csak
// magát ismeri) mindet tartja. ⭐⭐ D130 (③f, KO4 (A)): az r = 1 a koino SZÜLETÉSÉBEN (`koinonPeldany=1`) — a valódi úton, környezeti
// kapcsoló nélkül; a `vallalas` sora kimondja. Rontás: a vállalás az egész kézikönyvet tartja (a darab-szűrés nélkül) → nincs kívüli →
// bukik; a buborék a bejegyzés szeletét kéri (nem a darabját) → a kérelem kulcsa nem darab-kulcs → bukik; ③f: a mélység a születés
// helyett az alapértékkel (20) számol → két tagnál egy darab → bukik.
proba('⭐⭐ D130 (③e, ③f): a KÉZIKÖNYV A DARABOKBAN — a születés r = 1-e mellett két darabnál a vállalás a bejegyzések egy részét tartja; a darabon kívüli bejegyzés buboréka a darabot kéri el, és kimondja; egy darabnál mindet tartja', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const ketDarab = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  try {
    await fut(a, 'koino', 'Darabos kézikönyv', 'próba', TAGOSITO, 'koinonPeldany=1');
    // amíg A csak magát ismeri (egy tag < 2r): egy darab — az egész koinon
    const egyDarabV = await fut(a, 'vallalas', { KOINO_KISZOLGALAS: 'alap' });
    await fut(b, 'csatlakoz', await koinoNeve(a));
    // B belép (a tagsága ezzel az eseménnyel születik — a koinon mélysége az ismert tagokból számol), és ír is valamit
    await fut(b, 'belep');
    await fut(b, 'gondolat', 'B gondolata');
    await fut(b, 'tars', '127.0.0.1', '7996', 'A');
    // „mindent” módban cserélünk: a szigorú (b) alatt A nem tartja B azonosság-szeletét, a belépése nem jönne át
    await csereKor(a, b, 7996, { KOINO_KISZOLGALAS: 'mindent' });
    // A a cserén megismerte B belépését (két ismert tag) — r = 1 mellett ez két darab
    const ketDarabV = await fut(a, 'vallalas', ketDarab);
    const szam = (ki) => Number((/· (\d+) kézikönyv-bejegyzés,/.exec(ki) ?? [])[1] ?? NaN);
    const osszes = programAlapTartalma().azonositoSzerint.size;
    await fut(a, 'tars', '127.0.0.1', '7998', 'B');
    const felulet = spawn(process.execPath, [KOINO_JS, 'felulet', '7962'], {
      env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', KOINO_ORJARAT_INDITAS: 'ki', ...ketDarab }, stdio: ['ignore', 'pipe', 'pipe'] });
    futok.push(felulet);
    let kimenet = '';
    const kulcs = await new Promise((teljesul, elakad) => {
      const ido = setTimeout(() => elakad(new Error('a felület nem indult el: ' + kimenet)), 15000);
      felulet.stdout.on('data', (d) => {
        kimenet += d;
        const t = kimenet.match(/kulcs=([A-Za-z0-9_-]+)/);
        if (t) { clearTimeout(ido); teljesul(t[1]); }
      });
    });
    const buborek = async (nev) => (await fetch('http://127.0.0.1:7962/api/kezikonyv/bejegyzes?nev=' + encodeURIComponent(nev),
      { headers: { 'X-Koino-Kulcs': kulcs } })).json();
    const kerelmekNow = async () => JSON.parse(await readFile(join(await koinoMappa(a), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    let tartott = 0, kivul = null, belul = null, buborekKerelmek = null;
    for (const [nev] of programAlapTartalma().nevSzerint) {
      const v = await buborek(nev);
      if (v.koinoMegjegyzes) {
        // az ELSŐ kívüli buborék kérelme rögtön (a többi kérés később kiszoríthatja a korai kérelmeket)
        if (!kivul) { kivul = v; buborekKerelmek = await kerelmekNow(); }
      } else { tartott++; belul ??= v; }
    }
    const buborekDarabKerelem = (buborekKerelmek?.fuggo ?? []).find((x) => x.fajta === 'szelet' && koinonDarabBol(x.kulcs));
    // a Részletes adatok ugyanerre a bejegyzésre: a darabját kéri (nem a bejegyzés szeletét — abban a szavazatok nincsenek)
    const reszletek = kivul ? await (await fetch('http://127.0.0.1:7962/api/gondolat/' + kivul.azonosito + '/reszletek',
      { headers: { 'X-Koino-Kulcs': kulcs } })).json() : null;
    const kerelmek = JSON.parse(await readFile(join(await koinoMappa(a), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const darabKerelem = (kerelmek.fuggo ?? []).find((x) => x.fajta === 'szelet' && koinonDarabBol(x.kulcs));
    const ki = {
      egyDarab: /0\. mélység \(1 ismert tag, r = 1 — egy darab/.test(egyDarabV) && szam(egyDarabV) === osszes,
      ketDarab: /1\. mélység \(2 ismert tag, r = 1 — /.test(ketDarabV) && szam(ketDarabV) > 0 && szam(ketDarabV) < osszes,
      buborekTart: tartott === szam(ketDarabV) && !!belul && belul.betoltes === false,
      buborekKer: !!kivul && kivul.betoltes === true && String(kivul.koinoMegjegyzes).startsWith('⏳') && !!buborekDarabKerelem
        && koinonDarabBol(buborekDarabKerelem.kulcs).melyseg === 1
        && !(buborekKerelmek?.fuggo ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === kivul.azonosito)
        && !!darabKerelem,
      reszletek: reszletek?.betoltes === true && !(kerelmek.fuggo ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === kivul?.azonosito)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (kézikönyv-darab — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        egy: szam(egyDarabV), ket: szam(ketDarabV), osszes, tartott, kivul: kivul?.koinoMegjegyzes ?? null,
        fuggo: (kerelmek.fuggo ?? []).map((x) => [x.fajta, String(x.kulcs).slice(-6)]),
        sor: (ketDarabV.match(/a koinon darabja:[^\n]*/) ?? [''])[0] }).slice(0, 900) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const p of futok) p.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④a — KO11 (A), `koinon_atvizsgalas.md` 11.): A KOSÁR A DHT-N. Egy hamis DHT-n (12 gép) A a koinon alapítója r = 1-gyel:
// amíg csak magát ismeri (egy darab — az egész koinon), nem hirdeti a koinont (a `vallalas` kimondja, a `cimjegyzek hirdet` nem
// mutat kosarat); B belépése után (két ismert tag → 1. mélység) a kosarát a darab-kulcs `szelet` témáján hirdeti, és a DHT-n ott a
// címe. C — társ nélkül, A-t nem ismeri — egy MÉLYEBB (2. mélységű) darabot kér cím nélkül: a kérelem a szülő-darab (A kosara)
// témáján is keres, a célja A címe lesz, és a kopogtató témái közt a szülőé is ott van. Rontás: a hirdetés kimarad → a DHT-n nincs
// A címe → bukik; a 0. mélységen is hirdet → az `egyDarab` bukik; a kérő csak a saját témáján keres → C célja üres → bukik.
proba('⭐⭐ D130 (④a): a koinon kosara a DHT-n — két ismert tag fölött (r = 1) A hirdeti a kosarát (egy darabnál nem), és a társ nélküli C egy mélyebb darab kérésénél a szülő-kosár témáján megtalálja', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { dhtKliens } = await import('../js/csere/dht.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabKulcsa, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const PA = 8081;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  try {
    await fut(a, 'koino', 'Kosár a DHT-n', 'próba', TAGOSITO, 'koinonPeldany=1');
    const K = await koinoNeve(a);
    // egy darab (A csak magát ismeri): nincs mit hirdetni
    const egyV = await fut(a, 'vallalas', dht);
    const egyH = await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht);
    // B belép, és A a cserén megismeri (két ismert tag — r = 1 mellett 1. mélység: két darab)
    await fut(b, 'csatlakoz', K);
    await fut(b, 'belep');
    await csereKor(a, b, 7996, { KOINO_KISZOLGALAS: 'mindent' });
    const ketV = await fut(a, 'vallalas', dht);
    const ketH = await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht);
    const alairo = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    const kosar = alairo ? koinonDarabKulcsai(alairo, 1)[0] : null;
    const d = kosar ? koinonDarabBol(kosar).darab : null;
    // a DHT-n a kosár témáján A címe
    let tarsak = [];
    const kliens = await dhtKliens({ belepok: [halo.belepo(0)] });
    try { if (kosar) tarsak = (await kliens.tarsakKeresese(cimjegyzekTema(K, 'szelet', kosar))).tarsak ?? []; } finally { kliens.bezar(); }
    // C társ nélkül egy mélyebb darabot kér (a 2. mélységen A kosarának egyik fele) — cím nélkül: függő kérelem, a DHT-vel
    await fut(c, 'csatlakoz', K);
    const mely = koinonDarabKulcsa(2, 2n * (d ?? 0n));
    const kerV = await fut(c, 'kerelem', 'szelet', mely, dht);
    const ny = JSON.parse(await readFile(join(await koinoMappa(c), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const f = (ny.fuggo ?? []).find((x) => x.fajta === 'szelet' && x.kulcs === mely);
    const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
    const ki = {
      egyDarab: /a koinon a DHT-n: nem hirdetem — egy darab van/.test(tiszta(egyV)) && !/koinon-kosár/.test(tiszta(egyH)),
      ketDarab: new RegExp('a koinon a DHT-n: 1 kosaramat hirdetem \\(1:' + d + ' ').test(tiszta(ketV))
        // ⭐⭐ D130 (④b): a kosár sorában a látott tartók is (zárójelben) — itt csak magát látja: 1, a cél 2
        && new RegExp('✓ koinon-kosár 1:' + d + ' \\(1 tartó látszik a DHT-n, a cél 2 — kevés\\)  · [1-9]').test(tiszta(ketH)),
      dhtn: tarsak.some((t) => Number(t.port) === PA),
      kero: !!f && (f.celok ?? []).some((x) => Number(x.port) === PA)
        && (f.kopogtatok ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === kosar)
        && (f.kopogtatok ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === mely)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④a — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        d: String(d), kosar, tarsak, f, egyV: (tiszta(egyV).match(/a koinon a DHT-n:[^\n]*/) ?? [''])[0],
        ketV: (tiszta(ketV).match(/a koinon[^\n]*/g) ?? []).join(' | '), ketH: tiszta(ketH).slice(0, 400), kerV: tiszta(kerV).slice(0, 300) })
        .slice(0, 1800) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    halo.bezar();
    await varj(500);
    for (const h of [a, b, c]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④b — KO14 (A), KO17 (A), `koinon_atvizsgalas.md` 11.): A KOSÁR LÁTOTT TARTÓI. Egy hamis DHT-n (12 gép) A egy r = 1-es
// koino alapítója, és négy tagot ismer (2. mélység — a látott cél 2). A tartói még nincsenek megszámolva (a `vallalas` kimondja). A
// próba a DHT gépeibe IDEGEN címeket ír (a helyi próbában minden a 127.0.0.1-ről jön — az A saját címe, az nem számít):
// (1) a saját kosarán senki, a SZÜLŐ-kosáron két cím → a hirdetés kevesebbet lát a célnál, a második pillantás a szülőé: 3 tartó
// (a szülő-kosáréval együtt); (2) a saját kosarán egy cím három porton → 2 tartó (címenként egyszer — magam és ő), eléri a célt,
// szülő nélkül; a `vallalas` ugyanezt mondja; (3) az őrjárat címjegyzék-köre ugyanezt számolja, és a naplóba írja. Rontás: a port is
// számít → a (2) 4-et lát → bukik; nincs második pillantás → az (1) 1-et lát → bukik; a saját címem is számít → mindkettő eggyel több.
proba('⭐⭐ D130 (④b): a kosár látott tartói — címenként egyszer, a saját címem nélkül; a cél alatt a szülő-kosárra is ránéz; a `vallalas` és az őrjárat naplója kimondja', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonKeresoKulcsai, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const tagok = [await ujKeszulek(), await ujKeszulek(), await ujKeszulek()];
  const PA = 8083, PO = 8085;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  let oa = null;
  let naplo = '';
  // idegen hirdetők a DHT minden gépébe (mintha más hálózatról hirdetnék a kosarat)
  const befecskendez = (tema, cimek) => {
    for (const g of halo.gepek) {
      g.hirdetok ??= new Map();
      const l = g.hirdetok.get(tema.toString('hex')) ?? [];
      for (const [cim, port] of cimek) l.push({ cim, port });
      g.hirdetok.set(tema.toString('hex'), l);
    }
  };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  try {
    await fut(a, 'koino', 'Kosár tartói', 'próba', TAGOSITO, 'koinonPeldany=1');
    const K = await koinoNeve(a);
    for (const t of tagok) {
      await fut(t, 'csatlakoz', K);
      await fut(t, 'belep');
      await csereKor(a, t, 7996, { KOINO_KISZOLGALAS: 'mindent' });
    }
    const elotteV = tiszta(await fut(a, 'vallalas', dht));
    const alairo = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    const kosar = alairo ? koinonDarabKulcsai(alairo, 2)[0] : null;
    const d = kosar ? koinonDarabBol(kosar) : null;
    const szulo = kosar ? koinonKeresoKulcsai(kosar)[1] : null;
    const jel = d ? d.melyseg + ':' + d.darab : '?';
    // (1) a saját kosáron senki (csak A régi hirdetése), a szülőn két idegen cím
    if (szulo) befecskendez(cimjegyzekTema(K, 'szelet', szulo), [['10.0.0.3', 1], ['10.0.0.4', 1]]);
    const egyH = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    // (2) a saját kosáron egy idegen cím három porton
    if (kosar) befecskendez(cimjegyzekTema(K, 'szelet', kosar), [['10.0.0.1', 1], ['10.0.0.1', 2], ['10.0.0.1', 3]]);
    const ketH = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    const utanaV = tiszta(await fut(a, 'vallalas', dht));
    // (3) az őrjárat címjegyzék-köre (az indulásakor fut)
    oa = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PO)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    oa.stdout.on('data', (x) => { naplo += x; });
    // ⚠️ az óra egy jeggyel is jöhet (éjfél után „1:09:18” — a teljes soron így bukott el)
    const minta = new RegExp('🧺 \\d{1,2}:\\d\\d(:\\d\\d)? a koinon-kosaram \\(' + jel + '\\): 2 tartó látszik a DHT-n, a cél 2');
    for (let i = 0; i < 60 && !minta.test(tiszta(naplo)); i++) await varj(500);
    const ki = {
      melyseg: /a koinon darabja: 2\. mélység \(4 ismert tag, r = 1/.test(elotteV) && !!kosar && !!szulo,
      nemSzamolt: new RegExp(jel + ': a tartóit még nem számoltam').test(elotteV),
      szulovel: egyH.includes('koinon-kosár ' + jel + ' (3 tartó látszik a DHT-n (a szülő-kosáréval együtt), a cél 2)'),
      cimenkent: ketH.includes('koinon-kosár ' + jel + ' (2 tartó látszik a DHT-n, a cél 2)'),
      vallalas: new RegExp(jel + ': 2 tartó látszik a DHT-n, a cél 2 \\(\\d+ perce számoltam').test(utanaV),
      orjarat: minta.test(tiszta(naplo))
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④b — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, egyH: (egyH.match(/koinon-kosár[^\n]*/) ?? [''])[0], ketH: (ketH.match(/koinon-kosár[^\n]*/) ?? [''])[0],
        elotte: (elotteV.match(/a koinon[^\n]*\n[^\n]*\n[^\n]*/) ?? [''])[0], utana: (utanaV.match(/a koinon a DHT-n[^\n]*\n[^\n]*/) ?? [''])[0],
        naplo: (tiszta(naplo).match(/[^\n]*(📇|🧺)[^\n]*/g) ?? []).join(' | ') }).slice(0, 1800) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (oa) oa.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...tagok]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④c1): A SEGÍTŐ KOSÁR a valódi programban. Egy r = 1-es (D131: zárt) koinoban két tag (P, Q) az 1. mélységen MÁS-MÁS saját kosarat
// tart (a próba addig keres új készüléket, amíg ilyeneket nem talál); mind szigorú („alap”). ⚠️ A SORREND a próba lényege: előbb
// mindenki megismeri egymást (A ↔ P, P ↔ Q — ekkor még nincs koinon-esemény), és az egyezmény csak UTÁNA születik. Különben a vendég
// az első cseréjén még csak magát ismeri (0. mélység — az egész koinon az övé), és mindent felvesz (mérve: a szerep előtt is megvolt).
// Utána A elfogad egy általános egyezményt; akinek a saját kosara az egyezményé, az a TARTÓ (T), a másik a VENDÉG (V). T az
// egyezményt A-tól kapja (A a szerző — a csak küldő úton). V csak T-vel cserél, nem A-val: a szerző a saját eseményeit annak is
// odaadja, aki a kosarat tartja — így a jel útja nem volna próbára téve. (1) Szerep nélkül V nem kapja meg (a darab-sorában 0
// általános egyezmény); (2) a `koinon segit m:d` után a `koinon kosarak` és a `vallalas` két kosarat mutat (a sajátot és a segítőt),
// és a következő cserén T-től az egyezmény tömör alakja és állásfoglalása átjön (1 általános egyezmény); (3) a tömörítés után is
// megvan; (4) a `koinon lead` után a kosár kiesik. Rontás: a csere nem kapja meg a segítőket → a (2) nem jön át → bukik; a
// tömörítés csak a saját darabot tartja → a (3) bukik; a jel nem viszi a segítőt → a (2) bukik.
proba('⭐⭐ D130 (④c1): a SEGÍTŐ kosár a valódi programban — a `koinon segit` után a vendég a nem saját kosarának egyezményét is megkapja a cserén, a tömörítés után is megvan, a `koinon lead` után kiesik', async () => {
  const { egyezmenyKoinonDarabKulcsa, koinonDarabKulcsai, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const { esemenyTarNyitasa } = await import('../js/tar/fajlTar.js');
  const { szelet: szeleteOf, KOINON_KULCS: KK } = await import('../js/esemeny/esemeny.js');
  const a = await ujKeszulek();
  const probalt = [];
  const alap = { KOINO_KISZOLGALAS: 'alap', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  const sor = (s) => (tiszta(s).match(/a koinon darabja:[^\n]*/) ?? [''])[0];
  try {
    await fut(a, 'koino', 'Segítő kosár', TAGOSITO, 'koinonPeldany=1', alap);
    const K = await koinoNeve(a);
    // két készülék, más-más saját kosárral az 1. mélységen
    const sajatja = new Map();
    for (let i = 0; i < 12 && sajatja.size < 2; i++) {
      const jelolt = await ujKeszulek();
      probalt.push(jelolt);
      await fut(jelolt, 'tabla', alap);
      const al = JSON.parse(await readFile(join(jelolt, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
      if (!al) continue;
      const k = koinonDarabKulcsai(al, 1)[0];
      if (![...sajatja.values()].includes(k)) sajatja.set(jelolt, k);
    }
    if (sajatja.size < 2) return false;
    const [p, q] = [...sajatja.keys()];
    for (const t of [p, q]) {
      await fut(t, 'csatlakoz', K, alap);
      await fut(t, 'belep', alap);
    }
    // mindenki megismeri egymást (még nincs koinon-esemény): A ↔ P kétszer (A is két tagot lát), P ↔ Q
    await csereKor(a, p, 7499, alap);
    await csereKor(a, p, 7499, alap);
    await csereKor(p, q, 7499, alap);
    // ⭐ D131 (minden koino zárt): P és Q itt valódi tagok (a meghívásukkal). A P ↔ Q cserén mindkettő látja, hogy a másik belépése
    // még nincs nála, és függő szelet-kérelmet vesz fel rá (D121 MH7 (A): a belépő azonosság-szelete). Egy `csere` futás egy munka a
    // társsal (D92/1): a következő futás a függő kérelmet vinné, nem a cserét. Mérve: így a T-csere csak a kérelmet hozta, az
    // egyezményt nem (a ④c1 első bukása a D131 ágon). Ezért a kérelmek itt lefutnak: Q-é P-nél, P-é A-nál (Q belépése A-nál van).
    // ⚠️ Mérve (három futásból egy): ha a P ↔ Q pótló cseréjén MINDKETTŐ kérne, az ütközésben (⑦) az egyiké megy elöl („a miénk a
    // következő munkában”) — melyiké, az időzítésen múlik. Ezért nem egy rögzített sorrend, hanem addig, amíg a függő lista üres.
    const fuggoDb = async (h) => (JSON.parse(await readFile(join(h, K, 'kerelmek.json'), 'utf8').catch(() => '{}')).fuggo ?? []).length;
    for (let i = 0; i < 4 && ((await fuggoDb(p)) || (await fuggoDb(q))); i++) {
      if (await fuggoDb(q)) await csereKor(p, q, 7499, alap);
      if (await fuggoDb(p)) await csereKor(a, p, 7499, alap);
    }
    if ((await fuggoDb(p)) || (await fuggoDb(q))) return false;
    // az egyezmény — most születik
    const gondolat = azonosito(await fut(a, 'gondolat', 'A HELY', alap), 'Létrejött:');
    if (!gondolat) return false;
    await fut(a, 'ertek', gondolat, '51', '0', '2', '2', alap);
    const javaslat = azonosito(await fut(a, 'altalanos', 'A KÖZÖS ÁLLÁSPONT', gondolat, alap), 'Általános javaslat beadva:');
    if (!javaslat) return false;
    await fut(a, 'szavaz', javaslat, 'tamogat', alap);
    await varj(3000);                                    // (⭐⭐ D134: a kör egyetlen tagja szavazott — a lezárás azonnali)
    await fut(a, 'koinon', alap);
    // az egyezmény kosara az 1. mélységen (a TELJES azonosítóból — a parancs csak az elejét írja ki: A tárában a koinon kulcsához
    // bejelentett esemény szelete)
    const aTar = await esemenyTarNyitasa(K, a);
    const koinonE = (await aTar.bejelentesek(KK)).find((e) => szeleteOf(e).startsWith(javaslat));
    if (!koinonE) return false;
    const x = egyezmenyKoinonDarabKulcsa(szeleteOf(koinonE), 1);
    const t = sajatja.get(p) === x ? p : q;
    const v = t === p ? q : p;
    const xd = koinonDarabBol(x);
    const jel = xd.melyseg + ':' + xd.darab;
    // T megkapja A-tól (a saját kosarában); V szerep nélkül T-vel cserél
    await csereKor(a, t, 7499, alap);
    const tSor = sor(await fut(t, 'vallalas', alap));
    await csereKor(t, v, 7499, alap);
    const nelkul = sor(await fut(v, 'vallalas', alap));
    const segitKi = tiszta(await fut(v, 'koinon', 'segit', jel, alap));
    await csereKor(t, v, 7499, alap);
    const vV = tiszta(await fut(v, 'vallalas', alap));
    await fut(v, 'tomorit', alap);
    const tomorites = sor(await fut(v, 'vallalas', alap));
    const leadKi = tiszta(await fut(v, 'koinon', 'lead', jel, alap));
    const ki = {
      tarto: /1\. mélység \(\d ismert tag, r = 1 — 2\^1 darabból egy\) · 1 általános egyezmény, 1 esemény/.test(tSor),
      nelkul: /1\. mélység \(\d ismert tag, r = 1 — 2\^1 darabból egy\) · 0 általános egyezmény, 0 esemény/.test(nelkul),
      segit: segitKi.includes('✓ a ' + jel + ' kosár segítő tartója vagyok') && /A KOSARAIM: 2/.test(segitKi)
        && segitKi.includes(jel + '  · segítő'),
      atjott: /· 1 általános egyezmény, 1 esemény/.test(sor(vV)),
      hirdet: new RegExp('a koinon a DHT-n: 2 kosaramat hirdetem \\(1:\\d, ' + jel + ' ').test(vV) && vV.includes(jel + ' (segítő — D130 ④c1)'),
      tomorites: /· 1 általános egyezmény, 1 esemény/.test(tomorites),
      lead: leadKi.includes('✓ a ' + jel + ' kosár segítő szerepét leadtam') && /A KOSARAIM: 1/.test(leadKi)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④c1 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, tSor, nelkul, segitKi: segitKi.slice(0, 400), vV: (vV.match(/a koinon[^\n]*(\n[^\n]*){0,3}/) ?? [''])[0], tomorites,
        leadKi: leadKi.slice(0, 300) }).slice(0, 1800) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const h of [a, ...probalt]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④c2): A FELKÉRÉS a valódi programban. Egy r = 1-es nyílt koinoban B két ismert taggal az 1. mélységen áll (a saját kosara
// 1:b, a másik 1:o); egy hamis DHT-n a 2:(2o+1) kosárnak két IDEGEN címről van hirdetője (a cél 2 — nincs hiány). B postaládája
// (`figyel`) fogadja A felkéréseit (`koinon felker <m:d> <cím> <port>`): (1) 1:b — „már tartja”; (2) 3:0 — „nem vállalja” (nem a
// mélységén: ±1); (3) 2:(2o+1), 2:(2o), 1:o — „megnézi” (feljegyzi). B a `koinon felkeresek`-kel megnézi őket: a 2:(2o+1)-et nem
// vállalja (nincs hiány — 2 tartó látszott), a 2:(2o)-t vállalja (sem a kosáron, sem a szülőjén nincs hirdető), az 1:o vár (óránként
// egy új szerep). A `koinon kosarak` a segítő szerepet („felkérés”) és a váró felkérést mutatja, és a vállalt kosárra függő kérelem
// van (a kosár és a szülője témáján). (4) a `koinon keret 0` után a felkérés: „nem vállalja — a keretem betelt”. Rontás: a jelölt nem
// nézi meg a hiányt → a 2:(2o+1)-et is vállalja → bukik; nincs ütem → az 1:o-t is vállalja → bukik; a gyors ellenőrzés nem nézi,
// tartja-e már → az (1) „megnézi” → bukik.
proba('⭐⭐ D130 (④c2): a FELKÉRÉS — a jelölt a gyors ellenőrzés után feljegyzi, a hiányt maga is megnézi (a DHT-n), óránként egy szerepet vállal, és a kerete fölött nem vállal', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabKulcsa, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const PB = 8087;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  let figyelo = null;
  try {
    await fut(a, 'koino', 'Felkérés', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    const K = await koinoNeve(a);
    await fut(b, 'csatlakoz', K, dht);
    await fut(b, 'belep', dht);
    await csereKor(a, b, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    const al = JSON.parse(await readFile(join(b, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    if (!al) return false;
    const bd = koinonDarabBol(koinonDarabKulcsai(al, 1)[0]).darab;
    const o = 1n - bd;
    const jel = (m, d) => m + ':' + d;
    // a 2:(2o+1) kosárnak két idegen hirdetője a DHT-n (a cél r = 1 mellett 2)
    const tema = cimjegyzekTema(K, 'szelet', koinonDarabKulcsa(2, 2n * o + 1n)).toString('hex');
    for (const g of halo.gepek) { g.hirdetok ??= new Map(); g.hirdetok.set(tema, [{ cim: '10.0.0.1', port: 1 }, { cim: '10.0.0.2', port: 1 }]); }
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(PB)],
      { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' });
    await varj(1500);
    const felker = async (m, d) => tiszta(await fut(a, 'koinon', 'felker', jel(m, d), '127.0.0.1', String(PB), dht));
    const marTartja = await felker(1, bd);
    const nemMelyseg = await felker(3, 0n);
    const f1 = await felker(2, 2n * o + 1n);
    const f2 = await felker(2, 2n * o);
    const f3 = await felker(1, o);
    const feldolgozas = tiszta(await fut(b, 'koinon', 'felkeresek', dht));
    const kosarak = tiszta(await fut(b, 'koinon', 'kosarak', dht));
    const ny = JSON.parse(await readFile(join(await koinoMappa(b), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const fk = (ny.fuggo ?? []).find((x) => x.fajta === 'szelet' && x.kulcs === koinonDarabKulcsa(2, 2n * o));
    await fut(b, 'koinon', 'keret', '0', dht);
    const keretben = await felker(2, 2n * o + 1n);
    const ki = {
      mar: marTartja.includes('már tartja'),
      melyseg: nemMelyseg.includes('nem vállalja — nem kosár a mélységemen'),
      megnezi: [f1, f2, f3].every((x) => x.includes('megnézi')),
      nincsHiany: feldolgozas.includes('a ' + jel(2, 2n * o + 1n) + ' felkérést nem vállaltam: nincs hiány (2 tartó látszott a DHT-n, a cél 2)'),
      vallalta: feldolgozas.includes('a ' + jel(2, 2n * o) + ' kosár segítő tartója lettem felkérésre (0 tartó látszott a DHT-n, a cél 2)'),
      utem: feldolgozas.includes('a ' + jel(1, o) + ' felkérés vár: óránként legfeljebb egy új szerep'),
      kosarak: kosarak.includes(jel(2, 2n * o) + '  · segítő (felkérés)') && kosarak.includes(jel(1, o) + '  · felkérés vár'),
      kerelem: !!fk && (fk.kopogtatok ?? []).some((x) => x.kulcs === koinonDarabKulcsa(2, 2n * o))
        && (fk.kopogtatok ?? []).some((x) => x.kulcs === koinonDarabKulcsa(1, o)),
      keret: keretben.includes('nem vállalja — a keretem betelt (0 MB)')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④c2 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        bd: String(bd), marTartja: marTartja.slice(0, 200), nemMelyseg: nemMelyseg.slice(0, 200), f: [f1, f2, f3].map((x) => x.slice(0, 120)),
        feldolgozas: feldolgozas.slice(0, 600), kosarak: kosarak.slice(0, 500), fk, keretben: keretben.slice(0, 200) }).slice(0, 2400) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (figyelo) figyelo.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, b]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④c3 — KO15 (A), KO16 (A)): A PÓTLÁS a valódi programban. Egy r = 1-es nyílt koinoban három tag: A, és két jelölt (B, C),
// akiknek a saját kosara az 1. mélységen NEM az A-é (a próba addig keres új készüléket, amíg ilyeneket nem talál). B a `koinon segit`-tel
// az A kosarának egyik felét is tartja (így a terhe a koinon 75%-a, C-é 50%). Egy hamis DHT-n a gyökér-darab témájának (a 0. mélységen
// egy van: 0:0) hirdetői B és C postaládája (`figyel`). A őrjáratának első címjegyzék-köre: a kosarának 1 tartó látszik (csak ő — a cél
// 2), a sorsolás 1/1 → a pótlás indul: a mintán A maga is ott van (a saját hirdetése), az kimarad — 2 jelöltet kérdez. A kérdezésre
// mindkettő „vállalná” a terhével; B nem jegyzi fel. A minta kimerült → a legkevesebbet őrző, C kapja az igazi felkérést, és
// feljegyzi; a `koinon kosarak` kimondja. C a `koinon felkeresek`-kel vállalja. Rontás: a választás a legtöbbet őrzőt veszi → B kapja
// → bukik; a kérdezést a jelölt feljegyzi → B-nél is ott van → bukik; a saját címem nem marad ki → 3 jelölt → bukik; a vonal nem
// jegyzi meg a nyitó jelet → a terhek nem látszanak → bukik.
proba('⭐⭐ D130 (④c3): a PÓTLÁS — a cél alatti kosáron a sorsolás után a DHT-minta jelöltjeit kérdezi meg (a terhükkel), és a legkevesebbet őrző kapja a felkérést', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { gyokerDarabTemaja, koinonDarabKulcsai, koinonDarabKulcsa, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const probalt = [];
  const PO = 8089, PB = 8091, PC = 8093;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  const futok = [];
  let naplo = '';
  try {
    await fut(a, 'koino', 'Pótlás', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    await fut(a, 'tabla', dht);
    const K = await koinoNeve(a);
    const alairo = async (h) => JSON.parse(await readFile(join(h, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    const aAl = await alairo(a);
    if (!aAl) { process.stdout.write('    (④c3: A tábla-kulcsa nincs meg)\n'); return false; }
    const aKosar = koinonDarabKulcsai(aAl, 1)[0];
    const ad = koinonDarabBol(aKosar).darab;
    // két jelölt, akiknek a saját kosara nem az A-é
    const jeloltek = [];
    for (let i = 0; i < 16 && jeloltek.length < 2; i++) {
      const j = await ujKeszulek();
      probalt.push(j);
      await fut(j, 'tabla', dht);
      const al = await alairo(j);
      if (al && koinonDarabKulcsai(al, 1)[0] !== aKosar) jeloltek.push(j);
    }
    if (jeloltek.length < 2) { process.stdout.write('    (④c3: nem találtam két jelöltet)\n'); return false; }
    const [b, c] = jeloltek;
    for (const t of [b, c]) {
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    await csereKor(a, b, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    // B az A kosarának egyik felét is tartja (a terhe így nagyobb)
    const fel = '2:' + (2n * ad);
    const segit = tiszta(await fut(b, 'koinon', 'segit', fel, dht));
    // ⭐⭐ ④d1: üres kosarat nem pótol — egy általános egyezmény A kosarába
    if (!(await egyezmenyKosarba(a, aKosar, 1, dht))) { process.stdout.write('    (④c3: 16 egyezményből egy sem esett A kosarába)\n'); return false; }
    // a minta: a gyökér-darab (0:0) témájának hirdetői — B és C postaládája
    const tema = gyokerDarabTemaja(K, 0, 0n).toString('hex');
    for (const g of halo.gepek) { g.hirdetok ??= new Map(); g.hirdetok.set(tema, [{ cim: '127.0.0.1', port: PB }, { cim: '127.0.0.1', port: PC }]); }
    futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PB)], { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' }));
    futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PC)], { env: { ...process.env, KOINO_ADAT: c, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' }));
    await varj(1500);
    const oa = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PO)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    futok.push(oa);
    oa.stdout.on('data', (x) => { naplo += x; });
    const vege = /megjött: felkérés: /;
    for (let i = 0; i < 120 && !vege.test(tiszta(naplo)); i++) await varj(500);
    const n = tiszta(naplo);
    const jel = '1:' + ad;
    const szerepek = async (h) => JSON.parse(await readFile(join(await koinoMappa(h), 'koinon-szerepek.json'), 'utf8').catch(() => '{}'));
    const bSz = await szerepek(b);
    const cSz = await szerepek(c);
    const kosarak = tiszta(await fut(a, 'koinon', 'kosarak', dht));
    for (const f of futok) f.kill();
    futok.length = 0;
    await varj(800);
    const cFeld = tiszta(await fut(c, 'koinon', 'felkeresek', dht));
    const ki = {
      segit: segit.includes('✓ a ' + fel + ' kosár segítő tartója vagyok'),
      indult: n.includes('pótlás (' + jel + '): a kosaramnak 1 tartó látszik (a cél 2), kisorsoltak (1/1) — 2 jelöltet kérdezek a DHT-mintáról (a 0:0 gyökér-darab hirdetői'),
      terhek: n.includes('127.0.0.1:' + PB + ' — vállalná · a koinon 75%-át őrzi') && n.includes('127.0.0.1:' + PC + ' — vállalná · a koinon 50%-át őrzi'),
      dontes: n.includes('pótlás (' + jel + '): 2 jelölt felelt; a legkevesebbet őrző (127.0.0.1:' + PC + ', a koinon 50%-át őrzi) kapta a felkérést'),
      felkerve: new RegExp('függő kérelem \\(felkeres [^)]*\\) 127\\.0\\.0\\.1:' + PC + ' — megjött: felkérés: megnézi').test(n),
      cFeljegyezte: !!cSz.fuggo?.[aKosar] && !cSz.segito?.[aKosar],
      bNem: !bSz.fuggo?.[aKosar],
      kosarak: kosarak.includes('az utolsó pótlás (' + jel + ', ') && kosarak.includes('a legkevesebbet őrző (127.0.0.1:' + PC + ', a koinon 50%-át őrzi) kapta a felkérést: megnézi'),
      vallalta: cFeld.includes('a ' + jel + ' kosár segítő tartója lettem felkérésre')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④c3 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, segit: segit.slice(0, 200), naplo: (n.match(/[^\n]*(🧺|🤝|függő kérelem)[^\n]*/g) ?? []).join(' | ').slice(0, 1800),
        bSz, cSz, kosarak: (kosarak.match(/[^\n]*pótlás[^\n]*/g) ?? []).join(' | '), cFeld: cFeld.slice(0, 300) }).slice(0, 3200) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...probalt]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 KO22 (A) (Csaba, 2026-12-06 — a 100. mérés után): A MEGERŐSÍTETT TARTÓK a valódi programban. Egy r = 1-es koinoban A és két
// tag (P, Q), mindhárom ugyanazon a gépen (127.0.0.1 — mintha egy NAT mögött volnának); P a `koinon segit`-tel A kosarát is tartja, Q
// nem. Egy hamis DHT-n A kosarának témáján P és Q postaládája, és két IDEGEN, soha nem felelő cím (a DHT zaja). (1) A régi, cím szerinti
// szám (az átmenetben): 3 tartó — magam és a két zaj-cím; P (a saját IP-mmel) láthatatlan. A számlálás kérdést küld (P, Q, a zaj).
// (2) A őrjárata a kérdést kiviszi: P „tartja (megerősítve)”, Q „nem tartja”, a zaj nem felel. (3) Az átmenet után (a próbának
// `KOINO_KOINON_VARAS=0`): 2 tartó — én és 1 megerősített; a jegyzékben P tábla-aláírója. Rontás: a szám a régi marad → a (3) 3-at
// mond → bukik; a válasz nem a megerősítések jegyzékébe megy (a pótlás útjára) → a (2) nem „tartja” → bukik; a kérdés nem kap
// `szamlalas` jelet → ugyanez.
proba('⭐⭐ D130 KO22 (A): a MEGERŐSÍTETT TARTÓK — egy címen (egy NAT mögött) a felelő tartó számít, a DHT zaja nem; az átmenet után a szám a megerősítéseké', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const probalt = [];
  const PA = 8187, PO = 8189, PP = 8191, PQ = 8193;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  const futok = [];
  let naplo = '';
  try {
    await fut(a, 'koino', 'Megerősítés', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    await fut(a, 'tabla', dht);
    const K = await koinoNeve(a);
    const alairo = async (h) => JSON.parse(await readFile(join(h, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    const aAl = await alairo(a);
    if (!aAl) { process.stdout.write('    (KO22: A tábla-kulcsa nincs meg)\n'); return false; }
    const aKosar = koinonDarabKulcsai(aAl, 1)[0];
    const ad = koinonDarabBol(aKosar).darab;
    const jel = '1:' + ad;
    // két tag, akiknek a saját kosara nem az A-é
    const tagok = [];
    for (let i = 0; i < 16 && tagok.length < 2; i++) {
      const j = await ujKeszulek();
      probalt.push(j);
      await fut(j, 'tabla', dht);
      const al = await alairo(j);
      if (al && koinonDarabKulcsai(al, 1)[0] !== aKosar) tagok.push(j);
    }
    if (tagok.length < 2) { process.stdout.write('    (KO22: nem találtam két tagot)\n'); return false; }
    const [p, q] = tagok;
    for (const t of [p, q]) {
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    await csereKor(a, p, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    const pAl = await alairo(p);
    const segit = tiszta(await fut(p, 'koinon', 'segit', jel, dht));
    // A kosarának témáján: P és Q postaládája (127.0.0.1 — A saját IP-je) és két idegen, soha nem felelő cím
    const tema = cimjegyzekTema(K, 'szelet', aKosar).toString('hex');
    for (const g of halo.gepek) {
      g.hirdetok ??= new Map();
      g.hirdetok.set(tema, [{ cim: '127.0.0.1', port: PP }, { cim: '127.0.0.1', port: PQ }, { cim: '10.0.0.8', port: 1 }, { cim: '10.0.0.9', port: 1 }]);
    }
    // (1) az átmenetben a régi szám, és a kérdés kimegy
    const elotte = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    // (2) a kérdést A őrjárata viszi ki (P és Q postaládája figyel)
    futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PP)], { env: { ...process.env, KOINO_ADAT: p, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' }));
    futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PQ)], { env: { ...process.env, KOINO_ADAT: q, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' }));
    await varj(1500);
    const oa = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PO)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    futok.push(oa);
    oa.stdout.on('data', (x) => { naplo += x; });
    const tartja = 'számlálás (' + jel + '): 127.0.0.1:' + PP + ' — tartja (megerősítve)';
    const nemTartja = 'számlálás (' + jel + '): 127.0.0.1:' + PQ + ' — nem tartja';
    for (let i = 0; i < 120 && !(tiszta(naplo).includes(tartja) && tiszta(naplo).includes(nemTartja)); i++) await varj(500);
    const n = tiszta(naplo);
    for (const f of futok) f.kill();
    futok.length = 0;
    await varj(800);
    // (3) az átmenet után (a próbának azonnal): a megerősítések száma
    const utana = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), { ...dht, KOINO_KOINON_VARAS: '0' }));
    const jegyzek = JSON.parse(await readFile(join(await koinoMappa(a), 'koinon-megerositesek.json'), 'utf8').catch(() => '{}'));
    const ki = {
      segit: segit.includes('✓ a ' + jel + ' kosár segítő tartója vagyok'),
      elotte: elotte.includes('koinon-kosár ' + jel + ' (3 tartó látszik a DHT-n, a cél 2)'),
      tartja: n.includes(tartja),
      nemTartja: n.includes(nemTartja),
      zajNemFelelt: !/számlálás \([^)]*\): 10\.0\.0\.[89]:1 — /.test(n),
      utana: utana.includes('koinon-kosár ' + jel + ' (2 tartó (én és 1 megerősített — a kérdésre „már tartom”-mal felelt), a cél 2)'),
      jegyzek: !!pAl && !!jegyzek.kosarak?.[aKosar]?.keszulekek?.[pAl]
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (KO22 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, segit: segit.slice(0, 160), elotte: (elotte.match(/koinon-kosár[^\n]*/) ?? [''])[0],
        utana: (utana.match(/koinon-kosár[^\n]*/) ?? [''])[0], naplo: (n.match(/[^\n]*(🧺|függő kérelem)[^\n]*/g) ?? []).join(' | ').slice(0, 1600),
        jegyzek: JSON.stringify(jegyzek).slice(0, 600) }).slice(0, 3000) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...probalt]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④c4 — KO18 (C), KO19 (A), `koinon_atvizsgalas.md` 12.): A KETTÉVÁLÁS, AZ ÁTADÁS ÉS A NAGYSZÜLŐ a valódi programban. Egy
// r = 1-es nyílt koinoban A az alapító; két tag belépése után az 1. mélységen áll. A általános egyezményeket hoz létre, amíg egy a saját
// 1. mélységű kosarának MÁSIK (2. mélységű) felébe nem esik (S). Egy negyedik tag után A a 2. mélységre lép: (1) a `koinon kosarak` S-t
// ÖRÖKÖLT szerepként mutatja (0/12), és a kettéválást kimondja; (2) a `vallalas` ugyanannyi általános egyezményt mutat, mint előtte (a
// saját fele + S = a régi kosár). Egy hamis DHT-n: (3) S-en csak A látszik → 0/12; két idegen hirdetővel (a látott cél 2 — nélkülem is
// megvan) egy ellenőrzés számít (a jegyzékben 5 → 6/12), a 12.-nél (11 → 12) A átadja, és a `koinon kosarak` már nem mutatja. (4) KO19:
// egy társ nélküli kérő egy 4. mélységű kosarat kér, amelynek a NAGYSZÜLŐJE A kosara: a kérelem a nagyszülő témáján is keres (a célja A
// címe, a kopogtatói közt a nagyszülőé). (5) Még négy tag után A a 3. mélységen áll: a saját kosarán és a szülőjén senki, a
// nagyszülőjén két idegen hirdető → 3 tartó (a szülő- és a nagyszülő-kosáréval együtt). Rontás: nincs kettéválás → az (1)–(2) bukik;
// az átadás nem vár a 12-re → a (3) bukik; a kérő nem keres a nagyszülőn → a (4) bukik; a számlálás nem néz a nagyszülőre → az (5) bukik.
proba('⭐⭐ D130 (④c4 — KO18 (C), KO19 (A)): a kettéválás — a másik fél örökölt szerep, 12 ellenőrzés után átadja; a kérő és a számláló a nagyszülő témáján is keres', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabKulcsa, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const tagok = [];
  const PA = 8095;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  const jel = (k) => { const d = koinonDarabBol(k); return d.melyseg + ':' + d.darab; };
  const befecskendez = (kulcs, cimek) => {
    const tema = cimjegyzekTema(K, 'szelet', kulcs).toString('hex');
    for (const g of halo.gepek) { g.hirdetok ??= new Map(); g.hirdetok.set(tema, cimek.map(([cim, port]) => ({ cim, port }))); }
  };
  const ujTag = async () => {
    const t = await ujKeszulek();
    tagok.push(t);
    await fut(t, 'csatlakoz', K, dht);
    await fut(t, 'belep', dht);
    await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    return t;
  };
  const egyezmenyek = (s) => Number((tiszta(s).match(/a koinon darabja:[^\n]*· (\d+) általános egyezmény/) ?? [, -1])[1]);
  let K = null;
  try {
    await fut(a, 'koino', 'Kettéválás', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    await fut(a, 'tabla', dht);
    K = await koinoNeve(a);
    const aAl = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    if (!aAl) { process.stdout.write('    (④c4: A tábla-kulcsa nincs meg)\n'); return false; }
    await ujTag();
    await ujTag();
    const egyV = tiszta(await fut(a, 'vallalas', dht));   // az 1. mélység (és a jegyzék is megjegyzi)
    const A2 = koinonDarabKulcsai(aAl, 2)[0];
    const d2 = koinonDarabBol(A2).darab;
    const S = koinonDarabKulcsa(2, d2 ^ 1n);
    // általános egyezmények, amíg egy S-be nem esik (négyesével, legfeljebb négyszer)
    if (!(await egyezmenyKosarba(a, S, 2, dht))) { process.stdout.write('    (④c4: 16 egyezményből egy sem esett a másik félbe)\n'); return false; }
    const elotteV = tiszta(await fut(a, 'vallalas', dht));
    // a negyedik tag: A a 2. mélységre lép — a kettéválás
    await ujTag();
    const kosarak = tiszta(await fut(a, 'koinon', 'kosarak', dht));
    const utanaV = tiszta(await fut(a, 'vallalas', dht));
    // az átadás: S-en előbb csak A, aztán két idegen hirdető; a jegyzék sorát a próba előre állítja (12 órát nem várhat)
    const h0 = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    befecskendez(S, [['10.0.0.1', 1], ['10.0.0.2', 1]]);
    const jegyzekFajl = join(await koinoMappa(a), 'koinon-tartok.json');
    const sorBeallitas = async (sor) => {
      const j = JSON.parse(await readFile(jegyzekFajl, 'utf8'));
      j.kosarak[S] = { ...(j.kosarak[S] ?? {}), sor, sorIdo: Date.now() - 2 * 60 * 60 * 1000 };
      await writeFile(jegyzekFajl, JSON.stringify(j), 'utf8');
    };
    await sorBeallitas(5);
    const h1 = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    await sorBeallitas(11);
    const h2 = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    const kosarak2 = tiszta(await fut(a, 'koinon', 'kosarak', dht));
    // KO19 — a kérő: egy társ nélküli készülék egy 4. mélységű kosarat kér, amelynek a nagyszülője A kosara (A2)
    const e = await ujKeszulek();
    tagok.push(e);
    await fut(e, 'csatlakoz', K, dht);
    const mely = koinonDarabKulcsa(4, 4n * d2);
    await fut(e, 'kerelem', 'szelet', mely, dht);
    const ny = JSON.parse(await readFile(join(await koinoMappa(e), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const f = (ny.fuggo ?? []).find((x) => x.fajta === 'szelet' && x.kulcs === mely);
    // KO19 — a számláló: még négy tag után A a 3. mélységen; a nagyszülőjén (A 1. mélységű kosarán) két idegen hirdető
    for (let i = 0; i < 4; i++) await ujTag();
    const A3 = koinonDarabKulcsai(aAl, 3)[0];
    const A1 = koinonDarabKulcsai(aAl, 1)[0];
    befecskendez(A1, [['10.0.0.3', 1], ['10.0.0.4', 1]]);
    const h3 = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    const ki = {
      egyes: /a koinon darabja: 1\. mélység/.test(egyV),
      orokolt: kosarak.includes(jel(S) + '  · örökölt (a kettéválásból — átadom, ha nélkülem is megvan: 0/12 ellenőrzés)')
        && kosarak.includes('kettéválás (a koinon-mélységem 1 → 2): 1 örökölt szerep (' + jel(S) + ')'),
      ugyanannyi: /a koinon darabja: 2\. mélység/.test(utanaV) && egyezmenyek(elotteV) > 0 && egyezmenyek(utanaV) === egyezmenyek(elotteV),
      nulla: h0.includes('koinon-kosár ' + jel(S) + ' (1 tartó látszik a DHT-n (a szülő-kosáréval együtt), a cél 2 — kevés; örökölt — nélkülem'
        + ' is megvolt 0/12'),
      egy: h1.includes('koinon-kosár ' + jel(S) + ' (3 tartó látszik a DHT-n, a cél 2; örökölt — nélkülem is megvolt 6/12')
        && !h1.includes('átadtam'),
      atadta: h2.includes('🧺 az örökölt ' + jel(S) + ' kosarat átadtam') && !kosarak2.includes(jel(S) + '  · '),
      kero: !!f && (f.celok ?? []).some((x) => Number(x.port) === PA) && (f.kopogtatok ?? []).some((x) => x.kulcs === A2),
      nagyszulo: h3.includes('koinon-kosár ' + jel(A3) + ' (3 tartó látszik a DHT-n (a szülő- és a nagyszülő-kosáréval együtt), a cél 2)')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④c4 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        S: jel(S), A2: jel(A2), egyV: (egyV.match(/a koinon darabja:[^\n]*/) ?? [''])[0], elotte: (elotteV.match(/a koinon darabja:[^\n]*/) ?? [''])[0],
        utana: (utanaV.match(/a koinon darabja:[^\n]*/) ?? [''])[0], kosarak: kosarak.slice(0, 700),
        h0: (h0.match(/koinon-kosár[^\n]*/g) ?? []).join(' | '), h1: (h1.match(/koinon-kosár[^\n]*|🧺[^\n]*/g) ?? []).join(' | '),
        h2: (h2.match(/koinon-kosár[^\n]*|🧺[^\n]*/g) ?? []).join(' | '), kosarak2: kosarak2.slice(0, 400), f,
        h3: (h3.match(/koinon-kosár[^\n]*/g) ?? []).join(' | ') }).slice(0, 3600) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    halo.bezar();
    await varj(500);
    for (const h of [a, ...tagok]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④d1 — `koinon_atvizsgalas.md` 13.): A TELJES KÖR valódi őrjáratokkal. Egy r = 1-es nyílt koinoban három tag: A és két
// jelölt (B, C — a saját kosaruk az 1. mélységen nem az A-é, így A kosarát nem kapják meg). Egy hamis DHT-n B és C őrjárata fut (a
// gyökér-darab témáján hirdetnek — ők a minta). (1) A őrjárata egy ÜRES kosárral: kevés a tartó, de pótlás nem indul (nincs mit
// őrizni). (2) Egy általános egyezmény A kosarába, és A őrjárata újra: kisorsolja a pótlást, megkérdezi B-t és C-t, a választott (X)
// igazi felkérést kap; X őrjárata a felkérést AZONNAL megnézi (nem vár 20 percet), vállalja, a kosarat megkapja (a függő kérelemmel
// A-tól, vagy a kosár cseréjében — mindkettő jó út), és hirdeti (a DHT-n X címe a kosár témáján); a tárában ott az egyezmény. A másik
// jelöltnél (Y) semmi. (3) Y kézzel
// segítő lesz ugyanerre a kosárra, adat nélkül: a `vallalas` „még nem” hirdeti, a `cimjegyzek hirdet` nem hirdeti. Rontás: üres kosarat
// is pótol → az (1) bukik; a felkérés a 20 perces körre vár → X nem vállal → bukik; a segítő adat nélkül is hirdet → a (3) bukik.
proba('⭐⭐ D130 (④d1): a TELJES KÖR valódi őrjáratokkal — a tartó pótol, a jelölt azonnal megnézi és vállalja, letölti a kosarat, és csak adattal hirdeti; üres kosarat nem pótol', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { dhtKliens } = await import('../js/csere/dht.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabBol, egyezmenyKoinonDarabKulcsa } = await import('../js/csere/cimjegyzek.js');
  const { esemenyTarNyitasa } = await import('../js/tar/fajlTar.js');
  const { szelet: szeleteOf, KOINON_KULCS: KK } = await import('../js/esemeny/esemeny.js');
  const a = await ujKeszulek();
  const probalt = [];
  const PO = 8097, PB = 8099, PC = 8101;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  const futok = [];
  const naplo = { a: '', b: '', c: '' };
  const orjarat = (hely, port, nev) => {
    const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(port)],
      { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    o.stdout.on('data', (x) => { naplo[nev] += x; });
    futok.push(o);
    return o;
  };
  const varVmire = async (fn, db = 160) => { for (let i = 0; i < db && !fn(); i++) await varj(500); return fn(); };
  try {
    await fut(a, 'koino', 'Teljes kör', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    await fut(a, 'tabla', dht);
    const K = await koinoNeve(a);
    const alairo = async (h) => JSON.parse(await readFile(join(h, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    const aAl = await alairo(a);
    if (!aAl) { process.stdout.write('    (④d1: A tábla-kulcsa nincs meg)\n'); return false; }
    const A1 = koinonDarabKulcsai(aAl, 1)[0];
    const jel = '1:' + koinonDarabBol(A1).darab;
    const jeloltek = [];
    for (let i = 0; i < 16 && jeloltek.length < 2; i++) {
      const j = await ujKeszulek();
      probalt.push(j);
      await fut(j, 'tabla', dht);
      const al = await alairo(j);
      if (al && koinonDarabKulcsai(al, 1)[0] !== A1) jeloltek.push(j);
    }
    if (jeloltek.length < 2) { process.stdout.write('    (④d1: nem találtam két jelöltet)\n'); return false; }
    const [b, c] = jeloltek;
    for (const t of [b, c]) {
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    await csereKor(a, b, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    // B és C őrjárata — az első címjegyzék-körük a gyökér-darab témáján hirdet (ők a minta)
    orjarat(b, PB, 'b');
    orjarat(c, PC, 'c');
    await varVmire(() => /📇/.test(naplo.b) && /📇/.test(naplo.c), 60);
    // (1) A őrjárata egy ÜRES kosárral
    const oa1 = orjarat(a, PO, 'a');
    await varVmire(() => /🧺/.test(tiszta(naplo.a)), 60);
    await varj(1500);
    const uresNaplo = tiszta(naplo.a);
    oa1.kill();
    await varj(1500);
    // (2) egy általános egyezmény A kosarába, és A őrjárata újra
    if (!(await egyezmenyKosarba(a, A1, 1, dht))) { process.stdout.write('    (④d1: 16 egyezményből egy sem esett A kosarába)\n'); return false; }
    naplo.a = '';
    orjarat(a, PO, 'a');
    const dontes = new RegExp('pótlás \\(' + jel + '\\): 2 jelölt felelt; a legkevesebbet őrző \\(127\\.0\\.0\\.1:(' + PB + '|' + PC + ')');
    await varVmire(() => dontes.test(tiszta(naplo.a)));
    const xPort = Number((tiszta(naplo.a).match(dontes) ?? [])[1] ?? 0);
    const [x, y, xn] = xPort === PB ? [b, c, 'b'] : [c, b, 'c'];
    // a hirdetés: amint a kosárból esemény van X tárában, a címjegyzék-kör előre jön. ⚠️ Az adat két úton jöhet (a függő kérelem A-tól
    // az átmeneti tárba, vagy a kosár cseréje — X már részt vesz benne): a próba az EREDMÉNYRE vár (X címe a kosár témáján), nem az útra.
    let tarsak = [];
    for (let i = 0; i < 90 && !tarsak.some((t) => Number(t.port) === xPort); i++) {
      await varj(1000);
      const kliens = await dhtKliens({ belepok: [halo.belepo(0)] });
      try { tarsak = (await kliens.tarsakKeresese(cimjegyzekTema(K, 'szelet', A1))).tarsak ?? []; } finally { kliens.bezar(); }
    }
    for (const f of futok) f.kill();
    futok.length = 0;
    await varj(1500);
    const szerepek = async (h) => JSON.parse(await readFile(join(await koinoMappa(h), 'koinon-szerepek.json'), 'utf8').catch(() => '{}'));
    const xSz = await szerepek(x);
    const ySz = await szerepek(y);
    const xTar = await esemenyTarNyitasa(K, x);
    const xAdat = (await xTar.bejelentesek(KK)).some((e) => egyezmenyKoinonDarabKulcsa(szeleteOf(e), 1) === A1);
    // (3) Y kézzel segítő lesz ugyanerre a kosárra — adat nélkül
    await fut(y, 'koinon', 'segit', jel, dht);
    const yV = tiszta(await fut(y, 'vallalas', dht));
    const yH = tiszta(await fut(y, 'cimjegyzek', 'hirdet', String(PB), dht));
    const n = tiszta(naplo.a);
    const ki = {
      ures: /🧺[^\n]*a koinon-kosaram/.test(uresNaplo) && !/pótlás \(/.test(uresNaplo),
      indult: n.includes('pótlás (' + jel + '): a kosaramnak 1 tartó látszik (a cél 2), kisorsoltak (1/1) — 2 jelöltet kérdezek'),
      dontes: xPort === PB || xPort === PC,
      vallalta: tiszta(naplo[xn]).includes('a ' + jel + ' kosár segítő tartója lettem felkérésre'),
      // a kosár X tárában (a függő kérelemből vagy a cseréből)
      szerep: xSz.segito?.[A1]?.ok === 'felkérés' && xAdat,
      hirdeti: tarsak.some((t) => Number(t.port) === xPort),
      yNem: !ySz.segito?.[A1] && !ySz.fuggo?.[A1],
      varo: yV.includes('segítő kosaram még nem (' + jel) && !yH.includes('koinon-kosár ' + jel + ' ')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④d1 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, xPort, ures: (uresNaplo.match(/[^\n]*(🧺|pótlás)[^\n]*/g) ?? []).join(' | ').slice(0, 400),
        a: (n.match(/[^\n]*(🧺|🤝|függő kérelem)[^\n]*/g) ?? []).join(' | ').slice(0, 1200),
        x: (tiszta(naplo[xn]).match(/[^\n]*(🧺|🤝|függő kérelem|📇)[^\n]*/g) ?? []).join(' | ').slice(0, 1200),
        xSz, ySz, tarsak, yV: (yV.match(/a koinon a DHT-n[^\n]*/) ?? [''])[0], yH: (yH.match(/koinon-kosár[^\n]*/g) ?? []).join(' | ') })
        .slice(0, 4200) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...probalt]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④d2 — `koinon_atvizsgalas.md` 11., 6. pont; 13.): A HAMIS HIRDETŐ. Egy r = 2-es nyílt koinoban A négy tagot ismer (1.
// mélység — a látott cél 3), a kosarában egy általános egyezmény. Egy hamis DHT-n: (1) EGY idegen cím öt porton hirdeti A kosarát → a
// `cimjegyzek hirdet` 2 tartót lát (címenként egyszer: magam és ő) — kevés; (2) három különböző idegen cím → A őrjárata 4 tartót lát,
// és pótlás NEM indul (sem sorsolás, sem indulás — a „pótlás (…)” sor sem); (3) a kontroll: a hamis hirdetők nélkül ugyanez az őrjárat
// kisorsolja a pótlást (a minta itt üres — „nincs jelölt” —, de a pótlás elindul). Rontás: a port is számít → az (1) 6-ot lát → bukik;
// a pótlás a látott számot nem nézi → a (2)-ben sorsol → bukik.
proba('⭐⭐ D130 (④d2): a HAMIS HIRDETŐ — egy cím sok porton egynek számít (kevés marad), elég különböző cím elnyomja a pótlást; nélkülük a pótlás elindul', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const tagok = [];
  const PA = 8111;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  let oa = null;
  try {
    await fut(a, 'koino', 'Hamis hirdető', 'próba', TAGOSITO, 'koinonPeldany=2', dht);
    await fut(a, 'tabla', dht);
    const K = await koinoNeve(a);
    const aAl = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    if (!aAl) { process.stdout.write('    (④d2 hirdető: A tábla-kulcsa nincs meg)\n'); return false; }
    for (let i = 0; i < 3; i++) {
      const t = await ujKeszulek();
      tagok.push(t);
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    const A1 = koinonDarabKulcsai(aAl, 1)[0];
    const jel = '1:' + koinonDarabBol(A1).darab;
    if (!(await egyezmenyKosarba(a, A1, 1, dht))) { process.stdout.write('    (④d2 hirdető: 16 egyezményből egy sem esett A kosarába)\n'); return false; }
    const tema = cimjegyzekTema(K, 'szelet', A1).toString('hex');
    const hirdetok = (cimek) => { for (const g of halo.gepek) { g.hirdetok ??= new Map(); g.hirdetok.set(tema, cimek.map(([cim, port]) => ({ cim, port }))); } };
    // (1) egy idegen cím öt porton
    hirdetok([1, 2, 3, 4, 5].map((p) => ['10.0.0.1', p]));
    const egyCim = tiszta(await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht));
    // (2) három különböző idegen cím — A őrjárata
    let naplo = '';
    const orjarat = () => {
      const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)],
        { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
      o.stdout.on('data', (x) => { naplo += x; });
      return o;
    };
    hirdetok([['10.0.0.1', 1], ['10.0.0.2', 1], ['10.0.0.3', 1]]);
    oa = orjarat();
    const szamlalt = new RegExp('🧺[^\\n]*a koinon-kosaram \\(' + jel + '\\): 4 tartó látszik a DHT-n, a cél 3\\b');
    for (let i = 0; i < 60 && !szamlalt.test(tiszta(naplo)); i++) await varj(500);
    await varj(3000);
    const elnyomva = tiszta(naplo);
    oa.kill();
    oa = null;
    await varj(1500);
    // (3) a kontroll: a hamis hirdetők nélkül. ⚠️ A (2)-ben A az ÖRÖKÖLT kosarát (a 0 → 1 kettéválásból — az alapító előtte az egész
    // koinont tartotta) jogosan pótolta (kevés a tartója), és ez az óránként egy pótlást elvitte: a próba a pótlás jegyzékét törli (az
    // órát nem várhatja ki).
    await rm(join(await koinoMappa(a), 'koinon-potlas.json'), { force: true });
    hirdetok([]);
    naplo = '';
    oa = orjarat();
    const indult = new RegExp('pótlás \\(' + jel + '\\): a kosaramnak 1 tartó látszik \\(a cél 3\\), kisorsoltak \\(1/1\\)');
    for (let i = 0; i < 60 && !indult.test(tiszta(naplo)); i++) await varj(500);
    const kontroll = tiszta(naplo);
    const ki = {
      egyCim: egyCim.includes('koinon-kosár ' + jel + ' (2 tartó látszik a DHT-n, a cél 3 — kevés)'),
      szamlalt: szamlalt.test(elnyomva),
      elnyomva: !elnyomva.includes('pótlás (' + jel + ')'),
      kontroll: indult.test(kontroll)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④d2 hirdető — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, egyCim: (egyCim.match(/koinon-kosár[^\n]*/g) ?? []).join(' | '),
        elnyomva: (elnyomva.match(/[^\n]*(🧺|pótlás)[^\n]*/g) ?? []).join(' | ').slice(0, 900),
        kontroll: (kontroll.match(/[^\n]*(🧺|pótlás)[^\n]*/g) ?? []).join(' | ').slice(0, 900) }).slice(0, 2600) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (oa) oa.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...tagok]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④d2 — 11., 6. pont): A HAMIS FELKÉRŐ. Egy r = 1-es nyílt koinoban B négy tagot ismer (2. mélység); B postaládája
// (`figyel`) fogadja A felkéréseit hat különböző 3. mélységű kosárra, amelyeket nem tart: (1) az első négy „megnézi”, az ötödik és a
// hatodik „nem vállalja — már 4 függő felkérésem van” (egy felkérő nem halmozhat fel tetszőleges terhet); (2) a hamis DHT-n mind a
// négynek két idegen tartója látszik (a cél 2 — nincs hiány) → a `koinon felkeresek` mind a négyet elutasítja, B semmit nem vállal; (3)
// a függők így kiürültek: az ötödik újra „megnézi”. Rontás: nincs határ a függő felkérésekre → az (1) ötödikje „megnézi” → bukik.
proba('⭐⭐ D130 (④d2): a HAMIS FELKÉRŐ — legfeljebb 4 függő felkérés; ahol nincs hiány, a jelölt semmit nem vállal, és a határ felszabadul', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabKulcsa, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const tagok = [];
  const PB = 8103;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  let figyelo = null;
  try {
    await fut(a, 'koino', 'Hamis felkérő', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    const K = await koinoNeve(a);
    for (let i = 0; i < 2; i++) {
      const t = await ujKeszulek();
      tagok.push(t);
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    await fut(b, 'csatlakoz', K, dht);
    await fut(b, 'belep', dht);
    await csereKor(a, b, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    const bV = tiszta(await fut(b, 'vallalas', dht));
    const bAl = JSON.parse(await readFile(join(b, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    if (!bAl) { process.stdout.write('    (④d2 felkérő: B tábla-kulcsa nincs meg)\n'); return false; }
    const bd = koinonDarabBol(koinonDarabKulcsai(bAl, 2)[0]).darab;
    // hat 3. mélységű kosár, ami nem B kosarában van (B a 2. mélységen: a saját kosarának két fele kimarad)
    const kosarak = [];
    for (let d = 0n; d < 8n && kosarak.length < 6; d++) if ((d >> 1n) !== bd) kosarak.push(d);
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(PB)], { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' });
    await varj(1500);
    const felker = async (d) => tiszta(await fut(a, 'koinon', 'felker', '3:' + d, '127.0.0.1', String(PB), dht));
    const valaszok = [];
    for (const d of kosarak) valaszok.push(await felker(d));
    // a négy függőnek két idegen tartója a DHT-n (nincs hiány)
    for (const d of kosarak.slice(0, 4)) {
      const tema = cimjegyzekTema(K, 'szelet', koinonDarabKulcsa(3, d)).toString('hex');
      for (const g of halo.gepek) { g.hirdetok ??= new Map(); g.hirdetok.set(tema, [{ cim: '10.0.0.1', port: 1 }, { cim: '10.0.0.2', port: 1 }]); }
    }
    const feld = tiszta(await fut(b, 'koinon', 'felkeresek', dht));
    const sz = JSON.parse(await readFile(join(await koinoMappa(b), 'koinon-szerepek.json'), 'utf8').catch(() => '{}'));
    const ujra = await felker(kosarak[4]);
    const ki = {
      melyseg: /a koinon darabja: 2\. mélység/.test(bV) && kosarak.length === 6,
      negy: valaszok.slice(0, 4).every((v) => v.includes('megnézi')),
      hatar: valaszok.slice(4).every((v) => v.includes('nem vállalja — már 4 függő felkérésem van')),
      nincsHiany: kosarak.slice(0, 4).every((d) => feld.includes('a 3:' + d + ' felkérést nem vállaltam: nincs hiány')),
      semmi: Object.keys(sz.segito ?? {}).length === 0,
      felszabadul: ujra.includes('megnézi')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④d2 felkérő — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        bd: String(bd), kosarak: kosarak.map(String), bV: (bV.match(/a koinon darabja:[^\n]*/) ?? [''])[0],
        valaszok: valaszok.map((v) => (v.match(/Felkérés[^\n]*|A felkérést[^\n]*/) ?? [v.slice(0, 120)])[0]), feld: feld.slice(0, 700), sz,
        ujra: ujra.slice(0, 200) }).slice(0, 3000) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (figyelo) figyelo.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, b, ...tagok]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④d2 — KO15 (A)): A MEGTELT JELÖLT. Mint a ④c3 próbája (A pótol, B a koinon 75%-át, C az 50%-át őrzi — mindkettő postaláda
// a gyökér-darab témáján), de C kerete 0: a kérdezésre C „nem vállalná: a keretem betelt”, és a felkérést a kisebb terhű C helyett B
// kapja (a legkevesebbet őrző a VÁLLALÓK közül). Rontás: a választás az elutasítókat is nézi → C kapja → bukik; a jelölt nem nézi a
// keretét → C „vállalná”, és ő kapja → bukik.
proba('⭐⭐ D130 (④d2): a MEGTELT JELÖLT — a keretén túli jelölt a kérdezésre nemet mond, és a felkérést a következő (a nagyobb terhű, de vállaló) kapja', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { gyokerDarabTemaja, koinonDarabKulcsai, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const probalt = [];
  const PO = 8105, PB = 8107, PC = 8109;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  const futok = [];
  let naplo = '';
  try {
    await fut(a, 'koino', 'Megtelt jelölt', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    await fut(a, 'tabla', dht);
    const K = await koinoNeve(a);
    const alairo = async (h) => JSON.parse(await readFile(join(h, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    const aAl = await alairo(a);
    if (!aAl) { process.stdout.write('    (④d2 megtelt: A tábla-kulcsa nincs meg)\n'); return false; }
    const aKosar = koinonDarabKulcsai(aAl, 1)[0];
    const ad = koinonDarabBol(aKosar).darab;
    const jeloltek = [];
    for (let i = 0; i < 16 && jeloltek.length < 2; i++) {
      const j = await ujKeszulek();
      probalt.push(j);
      await fut(j, 'tabla', dht);
      const al = await alairo(j);
      if (al && koinonDarabKulcsai(al, 1)[0] !== aKosar) jeloltek.push(j);
    }
    if (jeloltek.length < 2) { process.stdout.write('    (④d2 megtelt: nem találtam két jelöltet)\n'); return false; }
    const [b, c] = jeloltek;
    for (const t of [b, c]) {
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    await csereKor(a, b, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    await fut(b, 'koinon', 'segit', '2:' + (2n * ad), dht);     // B terhe 75%
    await fut(c, 'koinon', 'keret', '0', dht);                  // C kerete betelt
    if (!(await egyezmenyKosarba(a, aKosar, 1, dht))) { process.stdout.write('    (④d2 megtelt: 16 egyezményből egy sem esett A kosarába)\n'); return false; }
    const tema = gyokerDarabTemaja(K, 0, 0n).toString('hex');
    for (const g of halo.gepek) { g.hirdetok ??= new Map(); g.hirdetok.set(tema, [{ cim: '127.0.0.1', port: PB }, { cim: '127.0.0.1', port: PC }]); }
    futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PB)], { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' }));
    futok.push(spawn(process.execPath, [KOINO_JS, 'figyel', String(PC)], { env: { ...process.env, KOINO_ADAT: c, KOINO_NAPLO: '', ...dht }, stdio: 'ignore' }));
    await varj(1500);
    const oa = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PO)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    futok.push(oa);
    oa.stdout.on('data', (x) => { naplo += x; });
    for (let i = 0; i < 120 && !/megjött: felkérés: /.test(tiszta(naplo)); i++) await varj(500);
    for (const f of futok) f.kill();
    futok.length = 0;
    await varj(1000);
    const n = tiszta(naplo);
    const jel = '1:' + ad;
    const szerepek = async (h) => JSON.parse(await readFile(join(await koinoMappa(h), 'koinon-szerepek.json'), 'utf8').catch(() => '{}'));
    const bSz = await szerepek(b);
    const cSz = await szerepek(c);
    const ki = {
      cNem: n.includes('127.0.0.1:' + PC + ' — nem vállalná: a keretem betelt (0 MB)'),
      bIgen: n.includes('127.0.0.1:' + PB + ' — vállalná · a koinon 75%-át őrzi'),
      dontes: n.includes('pótlás (' + jel + '): 2 jelölt felelt; a legkevesebbet őrző (127.0.0.1:' + PB + ', a koinon 75%-át őrzi) kapta a felkérést'),
      bKapta: !!bSz.fuggo?.[aKosar] && !cSz.fuggo?.[aKosar]
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④d2 megtelt — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, naplo: (n.match(/[^\n]*(🧺|🤝|függő kérelem)[^\n]*/g) ?? []).join(' | ').slice(0, 1500), bSz, cSz }).slice(0, 2600) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...probalt]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (④d3 — `koinon_atvizsgalas.md` 11., 5. pont; 13., 4. pont): A KOPOGTATÓ-VIHAR. Egy r = 1-es nyílt koinoban A négy jelöltet
// ismer (a 2. mélységen; egyikük sem tartja A kosarát), A kosarában egy általános egyezmény; a négy jelölt őrjárata a gyökér-darab
// témáján hirdet (ők a minta). A kopogtató út a minta témájának PÁRJÁN a téma minden hirdetőjét 30 percig A felé kopogtatja — ez a
// vihar; a 11. szakasz 5. pontja szerint csak akkor kell, ha a közvetlen kopogásra kevés jelölt felelt. (1) A KÖZVETLEN ELÉG: a négy
// jelölt fent van, a kérdezésre közvetlenül felelnek (4 jelölt felelt) — A nem jelentkezik a minta párján; a jelöltek újraindított
// őrjárata (az induló címjegyzék-körük megnézi a párt) nem lát kérőt rajta (legfeljebb a kiválasztott, a saját készülék-témáján, az
// igazi felkérésre). (2) A KÖZVETLEN KEVÉS: a jelöltek nem futnak; A új pótlása a közvetlen kopogásra senkitől nem kap választ, ezért pár
// kör után a minta párján is jelentkezik; a jelöltek őrjárata az induláskor meglátja, felé kopog (a bekopogók megkapják a kérdezést), és
// a pótlás így is eldől. Rontás: a kopogtató út azonnal (a ④c3 alakja) → az (1)-ben mind a négy jelölt kérőt lát → bukik; a kopogtató út
// soha → a (2)-ben a pótlás nem dől el → bukik.
proba('⭐⭐ D130 (④d3): a KOPOGTATÓ-VIHAR — a minta párján csak akkor jelentkezik, ha a közvetlen kopogásra kevés jelölt felelt; akkor a bekopogó jelöltek is megkapják a kérdezést', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { koinonDarabKulcsai, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const probalt = [];
  const PO = 8113;
  const PH = [8115, 8117, 8119, 8121];
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  const futok = new Map();
  const naplo = {};
  const orjarat = (hely, port, nev) => {
    const o = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(port)],
      { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    naplo[nev] = '';
    o.stdout.on('data', (x) => { naplo[nev] += x; });
    futok.set(nev, o);
  };
  const leallit = async (nevek) => { for (const n of nevek) { futok.get(n)?.kill(); futok.delete(n); } await varj(1500); };
  const varVmire = async (fn, db = 120) => { for (let i = 0; i < db && !fn(); i++) await varj(500); return fn(); };
  try {
    await fut(a, 'koino', 'Kopogtató-vihar', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    await fut(a, 'tabla', dht);
    const K = await koinoNeve(a);
    const alairo = async (h) => JSON.parse(await readFile(join(h, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    const aAl = await alairo(a);
    if (!aAl) { process.stdout.write('    (④d3: A tábla-kulcsa nincs meg)\n'); return false; }
    const A2 = koinonDarabKulcsai(aAl, 2)[0];
    const jel = '2:' + koinonDarabBol(A2).darab;
    const jeloltek = [];
    for (let i = 0; i < 16 && jeloltek.length < 4; i++) {
      const j = await ujKeszulek();
      probalt.push(j);
      await fut(j, 'tabla', dht);
      const al = await alairo(j);
      if (al && koinonDarabKulcsai(al, 2)[0] !== A2) jeloltek.push(j);
    }
    if (jeloltek.length < 4) { process.stdout.write('    (④d3: nem találtam négy jelöltet)\n'); return false; }
    for (const t of jeloltek) {
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    for (const t of jeloltek.slice(0, 3)) await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    if (!(await egyezmenyKosarba(a, A2, 2, dht))) { process.stdout.write('    (④d3: 16 egyezményből egy sem esett A kosarába)\n'); return false; }
    const H = jeloltek.map((_, i) => 'h' + i);
    const keroVar = (n) => /🚪[^\n]*kérő vár rám/.test(tiszta(naplo[n] ?? ''));
    // (1) a közvetlen elég
    jeloltek.forEach((t, i) => orjarat(t, PH[i], H[i]));
    await varVmire(() => H.every((n) => /📇/.test(naplo[n])), 60);
    orjarat(a, PO, 'a');
    const dontes = new RegExp('pótlás \\(' + jel + '\\): (\\d+) jelölt felelt');
    await varVmire(() => dontes.test(tiszta(naplo.a)));
    const egyA = tiszta(naplo.a);
    await varj(3000);
    await leallit(H);
    jeloltek.forEach((t, i) => orjarat(t, PH[i], H[i]));     // az induló címjegyzék-kör megnézi a párokat
    await varVmire(() => H.every((n) => /📇/.test(naplo[n])), 60);
    await varj(4000);
    const egyKerok = H.filter(keroVar).length;
    const egyNaplok = Object.fromEntries(H.map((n) => [n, (tiszta(naplo[n]).match(/[^\n]*(🚪|🤝)[^\n]*/g) ?? []).join(' | ').slice(0, 300)]));
    // (2) a közvetlen kevés: a jelöltek nem futnak; A új pótlása (a jegyzéke törölve — az órás ütemet a próba nem várhatja ki)
    await leallit([...H, 'a']);
    await rm(join(await koinoMappa(a), 'koinon-potlas.json'), { force: true });
    orjarat(a, PO, 'a');
    const parjan = new RegExp('pótlás \\(' + jel + '\\): a közvetlen kopogásra 0 jelölt felelt[^\\n]*a minta párján is jelentkezem');
    await varVmire(() => parjan.test(tiszta(naplo.a)));
    await varj(2000);
    jeloltek.forEach((t, i) => orjarat(t, PH[i], H[i]));
    await varVmire(() => dontes.test(tiszta(naplo.a)), 160);
    // a jelöltek induló címjegyzék-köre (a párok megnézése) a döntés után is írhat naplót — megvárjuk
    await varVmire(() => H.every((n) => /📇/.test(naplo[n])), 60);
    await varj(3000);
    const ketA = tiszta(naplo.a);
    const ketKerok = H.filter(keroVar).length;
    const ki = {
      egyFelelt: Number((egyA.match(dontes) ?? [])[1]) === 4 && !/a minta párján is jelentkezem/.test(egyA),
      egyNincsVihar: egyKerok <= 1,
      ketParjan: parjan.test(ketA),
      ketKerok: ketKerok >= 1,
      ketDontes: Number((ketA.match(dontes) ?? [])[1]) >= 1
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (④d3 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, egyKerok, ketKerok, egyNaplok,
        egyA: (egyA.match(/[^\n]*(pótlás|🚪)[^\n]*/g) ?? []).join(' | ').slice(0, 900),
        ketA: (ketA.match(/[^\n]*(pótlás|🚪)[^\n]*/g) ?? []).join(' | ').slice(0, 900) }).slice(0, 3600) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const o of futok.values()) o.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...probalt]) await rm(h, { recursive: true, force: true });
  }
});

// ⭐⭐ D130 (⑤a — `koinon_atvizsgalas.md` 14.; KO20 (A)): A TEREP MŰSZEREI a valódi programban. Egy r = 1-es nyílt koinoban A az 1.
// mélységen áll, a kosarában egy általános egyezmény; egy hamis DHT-n. (0) KIKAPCSOLVA: A őrjárata fut — a terep-fájlokba semmi nem
// íródik. (1) `terep be`, és az őrjárat újra: a fent-szakasz, a kosár számlálása (1 tartó, a cél 2) és a pótlás eseménye (nincs jelölt —
// a minta csak A maga) a naplóba; a `terep` kimondja. (2) Egy idegen hirdető (10.0.0.5) A kosarán, és a `cimjegyzek hirdet`: a
// számlálás a címét LENYOMATKÉNT jegyzi — a kivitt fájlban a nyers cím sehol. (3) `terep ki`, és még egy hirdetés: új bejegyzés nincs. A
// `terep kivisz` fájlját az elemző (`meres/terepElemzes.js`) beolvassa (1 készülék, 1 idegen cím). Rontás: a kapcsoló nélkül (mindig
// ír) → a (0) bukik; a cím nyersen kerül a fájlba → a (2) bukik; a számlálás nem kerül a naplóba → az (1) bukik.
proba('⭐⭐ D130 (⑤a): a TEREP MŰSZEREI — csak a `terep be` után írnak (fent-szakasz, számlálás, pótlás), a cím csak lenyomatként, a `ki` után semmi, és az elemző beolvassa', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const { cimjegyzekTema, koinonDarabKulcsai, koinonDarabBol } = await import('../js/csere/cimjegyzek.js');
  const a = await ujKeszulek();
  const tagok = [];
  const PA = 8123;
  const halo = await hamisHalozat(12);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KISZOLGALAS: 'alap' };
  const tiszta = (x) => x.replace(/\x1b\[[0-9;]*m/g, '');
  let oa = null;
  let naplo = '';
  const orjarat = async (mire) => {
    naplo = '';
    oa = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', String(PA)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    oa.stdout.on('data', (x) => { naplo += x; });
    for (let i = 0; i < 80 && !mire(tiszta(naplo)); i++) await varj(500);
    await varj(2500);
    oa.kill(); oa = null;
    await varj(1500);
  };
  try {
    await fut(a, 'koino', 'Terep műszerei', 'próba', TAGOSITO, 'koinonPeldany=1', dht);
    await fut(a, 'tabla', dht);
    const K = await koinoNeve(a);
    const aAl = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8').catch(() => '{}')).alairoNyilvanos ?? null;
    if (!aAl) { process.stdout.write('    (⑤a: A tábla-kulcsa nincs meg)\n'); return false; }
    for (let i = 0; i < 2; i++) {
      const t = await ujKeszulek();
      tagok.push(t);
      await fut(t, 'csatlakoz', K, dht);
      await fut(t, 'belep', dht);
      await csereKor(a, t, 7996, { ...dht, KOINO_KISZOLGALAS: 'mindent' });
    }
    const A1 = koinonDarabKulcsai(aAl, 1)[0];
    const jel = '1:' + koinonDarabBol(A1).darab;
    if (!(await egyezmenyKosarba(a, A1, 1, dht))) { process.stdout.write('    (⑤a: 16 egyezményből egy sem esett A kosarába)\n'); return false; }
    const mappa = await koinoMappa(a);
    const fajlja = async (n) => JSON.parse(await readFile(join(mappa, n), 'utf8').catch(() => 'null'));
    // (0) kikapcsolva
    await orjarat((n) => /🧺[^\n]*a koinon-kosaram/.test(n));
    const kiFent = await fajlja('terep.json');
    const kiNaplo = await fajlja('terep-naplo.json');
    // (1) bekapcsolva. ⚠️ A (0)-ban az őrjárat már pótolt egyszer (kikapcsolva — így helyesen nem került a naplóba), és az elvitte az
    // óránként egy pótlást: a próba a pótlás jegyzékét törli (az órát nem várhatja ki).
    await rm(join(mappa, 'koinon-potlas.json'), { force: true });
    const be = tiszta(await fut(a, 'terep', 'be', dht));
    await orjarat((n) => /pótlás \(/.test(n));
    const allapot = tiszta(await fut(a, 'terep', dht));
    const n1 = await fajlja('terep-naplo.json');
    // (2) egy idegen hirdető a kosáron
    const tema = cimjegyzekTema(K, 'szelet', A1).toString('hex');
    for (const g of halo.gepek) { g.hirdetok ??= new Map(); g.hirdetok.set(tema, [{ cim: '10.0.0.5', port: 1 }]); }
    await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht);
    const kiFajl = join(a, 'terep-kivitel.json');
    const kivisz = tiszta(await fut(a, 'terep', 'kivisz', kiFajl, dht));
    const kivitelSzoveg = await readFile(kiFajl, 'utf8').catch(() => '');
    const kivitel = JSON.parse(kivitelSzoveg || 'null');
    // (3) kikapcsolva újra
    await fut(a, 'terep', 'ki', dht);
    await varj(500);
    await fut(a, 'cimjegyzek', 'hirdet', String(PA), dht);
    const n3 = await fajlja('terep-naplo.json');
    const elemzes = tiszta(await new Promise((ok) => {
      const p = spawn(process.execPath, [join(dirname(KOINO_JS), 'meres', 'terepElemzes.js'), kiFajl], { stdio: ['ignore', 'pipe', 'pipe'] });
      let s = '';
      p.stdout.on('data', (x) => { s += x; });
      p.on('close', () => ok(s));
    }));
    const szamlalasok = (kivitel?.szamlalas ?? []).filter((s) => s.k === jel);
    const ki = {
      kikapcsolva: !kiFent?.fent?.length && !kiNaplo,
      be: be.includes('BEKAPCSOLVA'),
      fent: (kivitel?.fent ?? []).length >= 1,
      szamlalas: (n1?.szamlalas ?? []).some((s) => s.k === jel && s.l === 1 && s.c === 2),
      potlas: (n1?.potlas ?? []).some((p) => p.k === jel && p.e === 'nincs'),
      allapot: /A TEREP MŰSZEREI: BE/.test(allapot) && /a kosaraim számlálásai: [1-9]/.test(allapot),
      lenyomat: szamlalasok.some((s) => s.l === 2 && s.a.length === 1 && /^[A-Za-z0-9_-]{12}$/.test(s.a[0])),
      nyersNincs: !!kivitelSzoveg && !kivitelSzoveg.includes('10.0.0.5') && !kivitelSzoveg.includes('127.0.0.1'),
      kivisz: kivisz.includes('a terep naplói kivive') && kivitel?.fajta === 'koino-terep-1' && /^[A-Za-z0-9_-]{12}$/.test(kivitel?.keszulek ?? ''),
      kiUtanSemmi: (n3?.szamlalas ?? []).length === (kivitel?.szamlalas ?? []).length,
      elemzo: elemzes.includes('A TEREP ELEMZÉSE — 1 készülék') && elemzes.includes('idegen (nem terep-készülék) cím: 1')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('    (⑤a — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · ' + JSON.stringify({
        jel, kiFent, kiNaplo, be: be.slice(0, 160), allapot: allapot.slice(0, 300), n1, szamlalasok, n3sz: (n3?.szamlalas ?? []).length,
        kivisz: kivisz.slice(0, 200), elemzes: elemzes.slice(0, 600), naplo: (tiszta(naplo).match(/[^\n]*(🧺|pótlás)[^\n]*/g) ?? []).join(' | ').slice(0, 500) })
        .slice(0, 3600) + ')\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (oa) oa.kill();
    halo.bezar();
    await varj(1000);
    for (const h of [a, ...tagok]) await rm(h, { recursive: true, force: true });
  }
});

// ===================================
// ⭐ A HÁZ (D100): A CSATLAKOZÓ KÉSZÜLÉK KÉZI CSERÉJE CSERE MARAD, ha a gazdánál függő kérelem vár (2026-10-10)
// ===================================
//
// A lap magától ír be függő kérelmet (H1/A). A D92/1 szerint egy ismeretlen bekopogóval a csere helyett a kérelem fut,
// „miközben kopogtatunk” — de a postaláda (`figyel`) nem kopogtat, és a kérelem témáján senki nem látta, hogy kérünk.
// Mérve: az új készülék kézi cseréje így semmit nem kapott (a gazda a gyökér-kérelmét futtatta felé). ⭐ Viselkedést
// mérünk: B lemezén ott a gazda gondolata. Rontás: a régi feltétel (bármely kopogtató témájú kérelem) → B üres marad.
proba('⭐ D100: a csatlakozó készülék kézi cseréje CSERE marad, ha a gazdánál függő kérelem vár (bekopogóra csak kopogtatás után kérelem)', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const nincsDht = { KOINO_DHT_BELEPOK: 'nincs' };
  try {
    await fut(a, 'koino', 'Csatlakozás', 'próba', TAGOSITO);
    await fut(a, 'gondolat', 'A CSATLAKOZÓ LÁSSA');
    const felvetel = await fut(a, 'kerelem', 'fejlecek', 'gyoker', nincsDht);
    await fut(b, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(b, 'tars', '127.0.0.1', '7976', 'A');
    await csereKor(a, b, 7976, nincsDht);
    const ki = {
      fuggott: /FÜGGŐ KÉRELEM/.test(felvetel),
      kapta: /A CSATLAKOZÓ LÁSSA/.test(await fut(b))
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  csatlakozás — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

proba('⭐⭐⭐ A FELÜLET KOINOT VÁLT: a tér egy MÁSIK koino pakliját hozza', async () => {
  const hely = await ujKeszulek();
  let kiszolgalo = null;
  try {
    // Két koino egy készüléken, mindkettőben egy-egy gondolattal.
    await fut(hely, 'koino', 'Falukozosseg');
    await fut(hely, 'gondolat', 'KOZOS KUT');
    const masik = { ...process.env, KOINO_ADAT: hely, KOINO_AZONOSITO: 'kert', KOINO_NAPLO: '' };
    for (const ervek of [['koino', 'Kozossegi kert'], ['gondolat', 'PALANTA TERV']]) {
      await new Promise((teljesul, elakad) => {
        execFile(process.execPath, [KOINO_JS, ...ervek], { env: masik, timeout: 30000 },
          (hiba, ki, hibaKi) => (hiba && !ki) ? elakad(new Error(hiba.message)) : teljesul(ki + hibaKi));
      });
    }

    kiszolgalo = await feluletet(hely, 7481);
    const { hiv } = kiszolgalo;

    // ----- A TÉR LÁTJA MINDKETTŐT, és KIMONDJA a határát -----
    const ter = await hiv('/api/ter');
    if (ter.adat.koinok !== 2 || ter.adat.csakAmitIsmerunk !== true) return false;
    // ⭐ D118/2: az aktív koino a NEVE (a lenyomat) — a becenév csak helyi
    if (ter.adat.aktiv !== await koinoNeve(hely)) return false;

    // ----- AZ INDULÓ KOINO PAKLIJA -----
    const elso = await hiv('/api/pakli?darab=5');
    if (!elso.adat.kartyak.some((k) => k.cim === 'KOZOS KUT')) return false;

    // ----- ⭐ VÁLTÁS — és a pakli MÁSIK koinoé lesz -----
    const valt = await hiv('/api/ter/valt',
      { method: 'POST', body: JSON.stringify({ koino: 'kert' }) });
    if (valt.adat?.data?.aktiv !== await koinoNeve(hely, 'kert')) return false;   // a becenévvel is lehet váltani

    const masodik = await hiv('/api/pakli?darab=5');
    // ⛔ EZ A LÉNYEG: más koino, más pakli — ugyanabban a folyamatban.
    return masodik.adat.kartyak.some((k) => k.cim === 'PALANTA TERV')
      && !masodik.adat.kartyak.some((k) => k.cim === 'KOZOS KUT');
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⛔ NEM LÉTEZŐ koinora nem lehet váltani — és az állapot nem mozdul', async () => {
  const hely = await ujKeszulek();
  let kiszolgalo = null;
  try {
    await fut(hely, 'koino', 'Falukozosseg');
    await fut(hely, 'gondolat', 'KOZOS KUT');

    kiszolgalo = await feluletet(hely, 7482);
    const { hiv } = kiszolgalo;

    // ⛔ Az `esemenyTarNyitasa` LÉTREHOZNÁ a mappát — egy elgépelt név némán új, üres
    // koinot csinálna a téren. Ezért őr van előtte.
    const rossz = await hiv('/api/ter/valt',
      { method: 'POST', body: JSON.stringify({ koino: 'nincs-ilyen' }) });
    if (rossz.allapot !== 404) return false;

    // A tér továbbra is EGY koinot ismer, és a pakli a régi.
    const ter = await hiv('/api/ter');
    const pakli = await hiv('/api/pakli?darab=5');
    return ter.adat.koinok === 1 && ter.adat.aktiv === await koinoNeve(hely)   // ⭐ D118/2: a koino neve
      && pakli.adat.kartyak.some((k) => k.cim === 'KOZOS KUT');
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⭐ D101 (a maradék modálok, az I. csoport): A TUDATPONTOK MODÁL A LAPON — a saját láncomból, ág-szűrve
// ===================================
//
// A egy háromszintű ágat ír (R → P → C); B a kézi úton CSAK a C szeletét kapja (a szülőjét, P-t nem — a szigorú (b)
// alatt így jön), és pontot tesz C-re. ⭐ Viselkedést mérünk: B lapjának Tudatpontok-listája a saját pontját mutatja
// (A-ét nem), a szabad pontja ennyivel kevesebb; ág-szűrve P alatt eldönthető (a hiányzó szülő maga az ág), R alatt NEM —
// ott a lap „nem eldönthető”-t mond, és a hiányzó felmenőt függő kérelemként beírja (B lemezén: `kerelmek.json`). A
// Rendezés modál ág-szűrt lapos paklija (`/api/pakli?agazat=`) ugyanígy dönt, és a szigorú (b) alatt kimondja, hogy a
// lista a készüléken ismert entitásokból áll (D101/M2). Rontás: a végpont nem szűr ágra → R alatt is látszik; a lap nem
// kér el semmit → a kérelem nincs meg.
proba('⭐ D101: a Tudatpontok és az ág-szűrt Rendezés a lapon — a saját láncomból; ág-szűrve a hiányzó felmenőt elkéri, és kimondja, amit nem tud', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  let kiszolgalo = null;
  const vitel = async (honnan, hova, ...hatokor) => {
    const f = join(honnan, 'vitel-' + Math.random().toString(36).slice(2) + '.jsonl');
    await fut(honnan, 'kivisz', f, ...hatokor);
    await fut(hova, 'behoz', f);
  };
  try {
    await fut(a, 'koino', 'Tudatpontok', 'próba', TAGOSITO);
    await vitel(a, b);
    await taggaTesziKeszulek(a, b, 'b');
    // Az ág A-n, a lapról (a parancssor nem ad szülőt)
    kiszolgalo = await feluletet(a, 7491);
    const uj = async (cim, szuloId = null) => {
      const v = await kiszolgalo.hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim, ...(szuloId ? { szuloId } : {}), kezdoTudatpont: 10 }) });
      return v.adat?.data?._id ?? null;
    };
    const R = await uj('R gyökér');
    const P = await uj('P közép', R);
    const C = await uj('C levél', P);
    kiszolgalo.folyamat.kill();
    kiszolgalo = null;
    await varj(500);
    if (!R || !P || !C) return false;
    await vitel(a, b, C);                                   // ⭐ CSAK a C szelete
    await fut(b, 'pont', C, '5');

    // ⭐ B felülete a szigorú (b) alatt fut („alap”) — ahogy egy valódi készülék
    kiszolgalo = await feluletet(b, 7492, { KOINO_KISZOLGALAS: 'alap' });
    const { hiv } = kiszolgalo;
    const mind = await hiv('/api/tudatpont/aktiv-hozzarendelesek?limit=100');
    // ⭐ A Rendezés modál ág-szűrt lapos paklija ugyanazon a felmenő-láncon dönt
    const laposR = await hiv('/api/pakli?rendezes=ido&agazat=' + R);
    const laposP = await hiv('/api/pakli?rendezes=ido&agazat=' + P);
    const sajat = await hiv('/api/eember/sajat-adatok');
    const agP = await hiv('/api/tudatpont/aktiv-hozzarendelesek?limit=100&agEntitasId=' + P);
    const agR = await hiv('/api/tudatpont/aktiv-hozzarendelesek?limit=100&agEntitasId=' + R);
    const kerelmek = JSON.parse(await readFile(join(await koinoMappa(b), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const ki = {
      sajatja: mind.adat.data?.length === 1 && mind.adat.data[0].entitasId === C && mind.adat.data[0].tudatPontok === 5
        && mind.adat.data[0].entitasCim === 'C levél',
      szabad: sajat.adat.tudatpontok === 10000 - 5,
      agP: agP.adat.data?.length === 1 && agP.adat.nemEldontheto === 0 && agP.adat.koinoMegjegyzes === null,
      agR: agR.adat.data?.length === 0 && agR.adat.nemEldontheto === 1
        && /nem tudom eldönteni/.test(agR.adat.koinoMegjegyzes ?? ''),
      kerte: (kerelmek.fuggo ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === P),
      laposR: !(laposR.adat.kartyak ?? []).some((k) => k.azonosito === C) && laposR.adat.nemEldontheto >= 1
        && /készülékeden ismert/.test(laposR.adat.koinoMegjegyzes ?? '') && /nem tudom eldönteni/.test(laposR.adat.koinoMegjegyzes ?? ''),
      laposP: (laposP.adat.kartyak ?? []).some((k) => k.azonosito === C) && laposP.adat.agazat === P
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  tudatpontok — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · ' + JSON.stringify({ mind: mind.adat, agR: agR.adat, fuggo: kerelmek.fuggo }).slice(0, 600) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐ D101 (az I. csoport): KATEGÓRIA, ALKATEGÓRIA ÉS GONDOLATTÍPUS A LAPRÓL
// ===================================
//
// A lap a prototípus modáljának rakományát küldi — ahogy a `FormData`-ból JSON-ra fordult (`formDataJsonna`): minden mező
// szöveg, a leírás a blokkok JSON-ja, az ikon a feltöltés lenyomat-címe. ⭐ Viselkedést mérünk: a pakliban megjelenik a
// kategória (típusa, ikonja, a kezdő pontja), az alkategória a SZÜLŐJE alatt, a gondolattípus; és a küszöbök a saját érték
// javaslatomként állnak. Rontás: a szülő elmarad → az alkategória gyökér lesz; a küszöb-számok szövegként mennek → nincs
// érték javaslat.
proba('⭐ D101: kategória, alkategória és gondolattípus a lapról — a prototípus rakományával (szövegként), három aláírt eseménnyel', async () => {
  const hely = await ujKeszulek();
  let kiszolgalo = null;
  try {
    await fut(hely, 'koino', 'Besorolás');
    kiszolgalo = await feluletet(hely, 7493);
    const { hiv } = kiszolgalo;
    const leiras = JSON.stringify([{ id: 'b1', tipus: 'szoveg', tartalom: 'Az erdő és a mező',
      formatas: { felkover: false, dolt: false, meret: 'kozepes' } }]);
    const kuszob = { javaslatElfogadasiKuszob: '60', reszveteliAranyKuszob: '25',
      minimumDontesiIdo: '86400', maximumDontesiIdo: '604800' };
    const kat = await hiv('/api/kategoria', { method: 'POST', body: JSON.stringify({
      nev: 'Természet', leiras, ikon: '🌲', kezdoTudatpont: '7', ...kuszob }) });
    const katId = kat.adat?.kategoria?._id;
    const al = await hiv('/api/kategoria', { method: 'POST', body: JSON.stringify({
      nev: 'Erdő', ikon: '🌳', kezdoTudatpont: '3', szuloId: katId, szuloTipus: 'Kategoria', ...kuszob }) });
    const tip = await hiv('/api/gondolatTipus', { method: 'POST', body: JSON.stringify({
      nev: 'Kérdés', ikon: '❓', kezdoTudatpont: '2', ...kuszob }) });
    const ures = await hiv('/api/kategoria', { method: 'POST', body: JSON.stringify({ nev: '  ' }) });
    const pakli = await hiv('/api/pakli?darab=50');
    const kartya = (cim) => (pakli.adat.kartyak ?? []).find((k) => k.cim === cim);
    const kuszobok = await hiv('/api/ertekJavaslat/aktualis/Kategoria/' + katId);
    const sajat = kuszobok.adat?.eemberJavaslat ?? kuszobok.adat?.data?.eemberJavaslat ?? null;
    const ki = {
      kategoria: kat.allapot === 200 && kartya('Természet')?.tipus === 'Kategoria' && kartya('Természet')?.ikon === '🌲'
        && kartya('Természet')?.sajatPont === 7,
      alkategoria: kartya('Erdő')?.szulo === katId && kartya('Erdő')?.sajatPont === 3,
      gondolatTipus: kartya('Kérdés')?.tipus === 'GondolatTipus' && !!tip.adat?.gondolatTipus?._id,
      kuszob: sajat?.javaslatElfogadasiKuszob === 60 && sajat?.reszveteliAranyKuszob === 25,
      nevNelkul: ures.allapot === 400
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  besorolás — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · ' + JSON.stringify({ kat: kat.adat, al: al.adat, kuszobok: kuszobok.adat,
          kartyak: (pakli.adat.kartyak ?? []).map((k) => [k.cim, k.tipus, k.ikon, k.sajatPont, k.szulo]) }).slice(0, 700) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⛔⛔ D101 (mérve, 2026-10-11): A LAPRÓL JÖTT KÜSZÖB — a gondolat létrehozásakor és az érték javaslatban
// ===================================
//
// A prototípusban a küszöbnek két alakja van: a medián az időket `aktualMinimumDontesiIdo` néven mondja, egy e-ember
// javaslata (amit a modálok KÜLDENEK — `kuszobMezokOsszegyujtese`) `minimumDontesiIdo` néven. A kapu eddig a medián neveit
// várta: a `GondolatModal` küszöbei némán elvesztek, az `ErtekJavaslatModal` pedig fordítás nélkül írta az eseményt (az
// elfogadási és a részvételi küszöb elveszett). ⭐ Viselkedést mérünk: a modálok VALÓDI rakományával a saját javaslatom
// mind a négy számot hordozza, és a medián is ezeket mondja; a hiányos négyes nem lesz esemény.
proba('⛔⛔ D101: a lapról jött küszöb a gondolat létrehozásakor és az érték javaslatban — mind a négy szám megérkezik', async () => {
  const hely = await ujKeszulek();
  let kiszolgalo = null;
  try {
    await fut(hely, 'koino', 'Küszöb');
    kiszolgalo = await feluletet(hely, 7494);
    const { hiv } = kiszolgalo;
    // a modálok rakománya: SZÁMOK, a javaslat nevein
    const rakomany = { javaslatElfogadasiKuszob: 60, reszveteliAranyKuszob: 25, minimumDontesiIdo: 7200, maximumDontesiIdo: 172800 };
    const g = await hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'Küszöbös', kezdoTudatpont: 10, ...rakomany }) });
    const id = g.adat?.data?._id;
    const letrehozaskor = await hiv('/api/ertekJavaslat/aktualis/Gondolat/' + id);
    const masik = { javaslatElfogadasiKuszob: 70, reszveteliAranyKuszob: 30, minimumDontesiIdo: 3600, maximumDontesiIdo: 86400 };
    const ej = await hiv('/api/ertekJavaslat', { method: 'POST', body: JSON.stringify({ entitasId: id, entitasTipus: 'Gondolat', ...masik }) });
    const utana = await hiv('/api/ertekJavaslat/aktualis/Gondolat/' + id);
    const hianyos = await hiv('/api/ertekJavaslat', { method: 'POST',
      body: JSON.stringify({ entitasId: id, javaslatElfogadasiKuszob: 80 }) });
    const sajat1 = letrehozaskor.adat?.eemberJavaslat;
    const sajat2 = utana.adat?.eemberJavaslat;
    const ki = {
      letrehozaskor: sajat1?.javaslatElfogadasiKuszob === 60 && sajat1?.minimumDontesiIdo === 7200
        && letrehozaskor.adat?.aktualisErtekek?.reszveteliAranyKuszob === 25,
      ertekJavaslat: ej.allapot === 200 && sajat2?.javaslatElfogadasiKuszob === 70 && sajat2?.reszveteliAranyKuszob === 30
        && utana.adat?.aktualisErtekek?.javaslatElfogadasiKuszob === 70 && utana.adat?.aktualisErtekek?.aktualMaximumDontesiIdo === 86400,
      hianyos: hianyos.allapot === 400
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  küszöb — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · ' + JSON.stringify({ letrehozaskor: letrehozaskor.adat, utana: utana.adat, hianyos: hianyos.allapot }).slice(0, 600) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

// ⭐⭐ D134 (②c, K4 (A)): A LAPRÓL — az általános javaslat (`/api/altalanos`), a küszöb-ablak általános három száma
// (`/api/ertekJavaslat` — mind a három együtt, a félig megadott 400), és az egyezmény kártyája (a pakli) az élő állást viszi.
// Rontás: (a) a végpont nincs → 404 → bukik; (b) a fordító a hármat nem veszi fel → a saját javaslatom nem mondja → bukik; (c) a
// félig megadott hármas is esemény → bukik; (d) a pakli nem viszi az élő állást → bukik.
proba('⭐⭐ D134 (②c): a lapról az ÁLTALÁNOS javaslat és a küszöb-ablak általános három száma — a hármas együtt (a félig megadott 400); az egyezmény kártyája az élő állást mutatja',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'Általános a lapról');
      kiszolgalo = await feluletet(hely, 7731);
      const { hiv } = kiszolgalo;
      const g = await hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'A TÉMA', kezdoTudatpont: 10 }) });
      const id = g.adat?.data?._id;
      // a küszöb-ablak rakománya: a szerkesztési négy és az általános három
      const hetes = { javaslatElfogadasiKuszob: 60, reszveteliAranyKuszob: 0, minimumDontesiIdo: 60, maximumDontesiIdo: 600,
        altalanosElfogadasiKuszob: 66, altalanosReszveteliKuszob: 20, szavazasiIdo: 3 };
      const ej = await hiv('/api/ertekJavaslat', { method: 'POST', body: JSON.stringify({ entitasId: id, entitasTipus: 'Gondolat', ...hetes }) });
      const { altalanosReszveteliKuszob: _r, szavazasiIdo: _s, ...felig } = hetes;
      const feligE = await hiv('/api/ertekJavaslat', { method: 'POST', body: JSON.stringify({ entitasId: id, ...felig }) });
      const aktualis = await hiv('/api/ertekJavaslat/aktualis/Gondolat/' + id);
      // az általános javaslat a lapról — üres állásponttal 400
      const ures = await hiv('/api/altalanos', { method: 'POST', body: JSON.stringify({ helyId: id, allaspont: '   ' }) });
      const a = await hiv('/api/altalanos', { method: 'POST',
        body: JSON.stringify({ helyId: id, allaspont: 'A LAPRÓL JÖTT ÁLLÁSPONT', indoklas: 'mert így jó', kezdoTudatpont: 5 }) });
      const jav = a.adat?.javaslat?._id;
      // a gazda a kör egyetlen tagja: a szavazatával azonnal zárul; utána meggondolja magát (az élő állásba számít)
      await hiv('/api/javaslat/szavazat', { method: 'POST', body: JSON.stringify({ javaslatId: jav, szavazatTipus: 'Tamogat' }) });
      await varj(400);
      await hiv('/api/javaslat/szavazat', { method: 'POST', body: JSON.stringify({ javaslatId: jav, szavazatTipus: 'Ellenez' }) });
      const pakli = await hiv('/api/pakli/hierarchikus?entitas=' + jav);
      const k = (pakli.adat?.pakli ?? []).find((x) => x.azonosito === jav);
      const sajat = aktualis.adat?.eemberJavaslat;
      const ki = {
        ertek: ej.allapot === 200 && sajat?.altalanosElfogadasiKuszob === 66 && sajat?.altalanosReszveteliKuszob === 20
          && sajat?.szavazasiIdo === 3 && aktualis.adat?.aktualisErtekek?.altalanosElfogadasiKuszob === 66,
        felig: feligE.allapot === 400,
        ures: ures.allapot === 400,
        letrejott: a.allapot === 200 && typeof jav === 'string' && a.adat?.cim === 'A LAPRÓL JÖTT ÁLLÁSPONT',
        kartya: k?.javaslat?.fajta === 'altalanos' && k?.javaslat?.statusz === 'elfogadva'
          && k?.javaslat?.egyezmeny?.eloAllas?.ellenzok === 1 && k?.javaslat?.egyezmeny?.eloAllas?.tamogatok === 0
          && k?.javaslat?.tamogatok === 1
      };
      if (!Object.values(ki).every(Boolean)) {
        process.stdout.write('  általános a lapról — ami bukott: ' + Object.keys(ki).filter((x) => !ki[x]).join(', ') + ' · '
          + JSON.stringify({ ej: ej.allapot, feligE: feligE.allapot, sajat, ures: ures.allapot, a: a.adat,
            k: k && { fajta: k.javaslat?.fajta, statusz: k.javaslat?.statusz, eg: k.javaslat?.egyezmeny, t: k.javaslat?.tamogatok } }).slice(0, 900) + '\n');
      }
      return Object.values(ki).every(Boolean);
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

// ⭐⭐ D129 MA9 (B) (Csaba, 2026-11-20: „legyen a (B)”): az új gondolat / kategória ablaka a KOINO alap-küszöbeit kapja
// (`/api/koino/alapkuszobok` — a prototípus nevein, ahogy a modál kitölti), és ha a létrehozó nem változtat rajtuk, NINCS
// érték javaslat (a gondolat a koino alapját követi — a mediánba csak az számít, aki mondott valamit); ha változtat, van.
// Rontás: a program mindig ment (a régi viselkedés) → a „nincs” ág bukik; az útvonal mást ad, mint a koino szabálya → bukik.
proba('⭐⭐ D129 MA9 (B): az új gondolat és kategória ablaka a koino alap-küszöbeit kapja — ha a létrehozó nem változtat, nincs érték javaslat (a koino alapja érvényes), ha változtat, van',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'MA9');
      kiszolgalo = await feluletet(hely, 7495);
      const { hiv } = kiszolgalo;
      const alap = (await hiv('/api/koino/alapkuszobok')).adat;
      const vart = { javaslatElfogadasiKuszob: ALAP_SZABALYOK.alapKuszobok.elfogadasiKuszob,
        reszveteliAranyKuszob: ALAP_SZABALYOK.alapKuszobok.reszveteliKuszob,
        minimumDontesiIdo: ALAP_SZABALYOK.alapKuszobok.minimumDontesiIdo, maximumDontesiIdo: ALAP_SZABALYOK.alapKuszobok.maximumDontesiIdo,
        // ⭐⭐ D134 (②c): az általános javaslat három küszöbe is (a küszöb-ablak általános csoportja ezekkel töltődik)
        altalanosElfogadasiKuszob: ALAP_SZABALYOK.alapKuszobok.altalanosElfogadasiKuszob,
        altalanosReszveteliKuszob: ALAP_SZABALYOK.alapKuszobok.altalanosReszveteliKuszob,
        szavazasiIdo: ALAP_SZABALYOK.alapKuszobok.szavazasiIdo };
      const g1 = await hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'Az alapon', kezdoTudatpont: 10, ...alap }) });
      const g2 = await hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'Mással', kezdoTudatpont: 10, ...alap,
        maximumDontesiIdo: alap.maximumDontesiIdo + 3600 }) });
      const k1 = await hiv('/api/kategoria', { method: 'POST', body: JSON.stringify({ nev: 'Alapos kategória', kezdoTudatpont: 5, ...alap }) });
      const kuszob = (tipus, id) => hiv('/api/ertekJavaslat/aktualis/' + tipus + '/' + id);
      const a1 = (await kuszob('Gondolat', g1.adat?.data?._id)).adat;
      const a2 = (await kuszob('Gondolat', g2.adat?.data?._id)).adat;
      const ak = (await kuszob('Kategoria', k1.adat?.kategoria?._id)).adat;
      const ki = {
        alap: JSON.stringify(alap) === JSON.stringify(vart),
        nincs: a1?.eemberJavaslat === null && a1?.aktualisErtekek?.aktualMaximumDontesiIdo === vart.maximumDontesiIdo
          && a1?.aktualisErtekek?.reszveteliAranyKuszob === vart.reszveteliAranyKuszob,
        van: a2?.eemberJavaslat?.maximumDontesiIdo === vart.maximumDontesiIdo + 3600
          && a2?.aktualisErtekek?.aktualMaximumDontesiIdo === vart.maximumDontesiIdo + 3600,
        kategoria: k1.allapot === 200 && ak?.eemberJavaslat === null
      };
      if (!Object.values(ki).every(Boolean)) {
        process.stdout.write('  MA9 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
          + ' · ' + JSON.stringify({ alap, a1, a2, ak, k1: k1.allapot }).slice(0, 900) + '\n');
      }
      return Object.values(ki).every(Boolean);
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D101 ③: A STRUKTÚRA A LAPON — a prototípus útvonalai, a modál nyers `fetch`-ével (Bearer)
// ===================================
//
// Egy „alap” készülék (a szigorú (b)) egy ágat ír a lapról. ⭐ Viselkedést mérünk, úgy, ahogy az örökölt `StrukturaModal`
// kérdez: a darabszám (`apiGet` — a kapu jelszavával), aztán a lapok NYERS `fetch`-csel, `Authorization: Bearer` fejléccel
// (X-Koino-Kulcs NÉLKÜL). A sorok a bejáró sorrendjében jönnek (a szülő a gyereke előtt), ágban csak a részfa, és a
// megjegyzés kimondja, mire épül a fa. Rontás: a kapu nem fogadja a Bearer-alakot → 401; a végpont nem szűr ágra → a
// részfán kívüli is jön.
proba('⭐ D101 ③: a Struktúra a lapon — darabszám, a lapok Bearer-rel, ágban a részfa, és a megjegyzés', async () => {
  const hely = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  let kiszolgalo = null;
  try {
    await fut(hely, 'koino', 'Struktúra', alap);
    kiszolgalo = await feluletet(hely, 7489, alap);
    const { hiv, kulcs, port } = kiszolgalo;
    const uj = async (cim, szuloId = null, pont = 10) => {
      const v = await hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim, ...(szuloId ? { szuloId } : {}), kezdoTudatpont: pont }) });
      return v.adat?.data?._id ?? null;
    };
    const R = await uj('R gyökér', null, 30);
    const P = await uj('P közép', R, 20);
    const C = await uj('C levél', P, 10);
    const Q = await uj('Q másik', null, 5);
    const darab = await hiv('/api/struktura/darabszam');
    const nyers = async (ut) => {
      const v = await fetch('http://127.0.0.1:' + port + ut, { headers: { Authorization: 'Bearer ' + kulcs } });
      return { allapot: v.status, adat: await v.json() };
    };
    const lap = await nyers('/api/struktura?lapMeret=2000');
    const ag = await nyers('/api/struktura?lapMeret=2000&agEntitasId=' + P);
    const agDarab = await hiv('/api/struktura/darabszam?agEntitasId=' + P);
    const azok = (x) => (x.adat?.sorok ?? []).map((s2) => s2.entitasId);
    const ki = {
      // ⭐⭐ D129: a 4 gondolat mellett a kézikönyv is a fában van (MA6 (A))
      darab: darab.adat.osszesDarab === 4 + KEZIKONYV_DB && darab.adat.ismert === 4 + KEZIKONYV_DB
        && /készülékeden ismert/.test(darab.adat.koinoMegjegyzes ?? ''),
      // a sorrend az ágazati pont szerint csökkenő: R (60), P (30), C (10), Q (5) — a szülő mindig a gyereke előtt. ⭐⭐ D129: a
      // kézikönyv ága (a koinon pontjaival) a pontja szerinti helyén — ugyanaz a szabály (Csaba); a valódiak egymáshoz képest változatlanok
      bearer: lap.allapot === 200 && azok(lap).filter((az) => !KEZIKONYV_AZONOSITOK.has(az)).join() === [R, P, C, Q].join()
        && azok(lap).length === 4 + KEZIKONYV_DB,
      ag: ag.allapot === 200 && azok(ag).length === 2 && azok(ag)[0] === P && !azok(ag).includes(Q) && agDarab.adat.agDarab === 2
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  struktúra — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · ' + JSON.stringify({ darab: darab.adat, lap: { a: lap.allapot, s: azok(lap) }, ag: { a: ag.allapot, s: azok(ag) } }).slice(0, 700) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D102: A BEJÁRÓ A LAPON — a tartó maga jár be, a kérelmek egy sorozatban, és a sor biztos előtagja
// ===================================
//
// A két ágat ír (R1 → P1 → C1 és R2 → P2), mindet tartja; B („alap” — a szigorú (b)) a cserén csak a gyökér-darabot kapja,
// aztán egy közvetlen, EGY szintű gyökér-kérelemmel megismeri a két ág össz-pontját. ⭐ Viselkedést mérünk: B lapjának lapos
// „ágazati pont” listája kimondja, hogy a sor nem biztos, és MÉLY fejléc-kérést ír be MINDKÉT ágra (B lemezén:
// `kerelmek.json`, `m: true`); B őrjárata a kettőt A-tól EGY munkában, egy kapcsolaton hozza el (D102/J3 — a sorozat), és mivel
// a tartó maga jár be, P1, C1, P2 külön kérés nélkül megjön; utána UGYANAZ a futó felület az egész sort biztosnak mutatja.
// Rontás: a tartó nem jár be mélyen → P1/C1 nem jön meg; a bejáró nem kér → semmi nem jön; a tartó nem szolgál ki sorozatot
// → a két kérés két körben (vagy egyben sem) jön.
proba('⭐⭐ D102: a bejáró a lapon — két ág mélyen, egy sorozatban, és utána a sor biztos', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  try {
    await fut(a, 'koino', 'Bejáró', 'próba', TAGOSITO, alap);
    const aFel = await feluletet(a, 7497, alap);
    futok.push(aFel.folyamat);
    const uj = async (cim, szuloId = null, pont = 10) => {
      const v = await aFel.hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim, ...(szuloId ? { szuloId } : {}), kezdoTudatpont: pont }) });
      return v.adat?.data?._id ?? null;
    };
    const R1 = await uj('R1 gyökér', null, 30);
    const P1 = await uj('P1 közép', R1, 20);
    const C1 = await uj('C1 levél', P1, 10);
    const R2 = await uj('R2 gyökér', null, 25);
    const P2 = await uj('P2 közép', R2, 15);
    aFel.folyamat.kill();
    await varj(500);
    if (!R1 || !P1 || !C1 || !R2 || !P2) return false;
    await fut(b, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(b, 'tars', '127.0.0.1', '7495', 'A', alap);
    await csereKor(a, b, 7495, alap);
    const figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', '7495'], { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(figyelo);
    await varj(1500);
    // B egy szinten megismeri a két ág össz-pontját (a gyerekeiket nem)
    const gyokerKer = await gyokerFejlecek(b, 7495, alap);
    const bFel = await feluletet(b, 7498, alap);
    futok.push(bFel.folyamat);
    // ⚠️ (2026-12-14, a teljes sor lelete): a kézikönyv bejegyzései a koino 1 pontjával állnak (D129 — egy ág ágazati pontja a bejegyzései
    // száma: „A koino kézikönyve” 311, „A menü” 104, „🌐 A tér” 69…), és a lapos ágazati listán a gondolatok között rendeződnek — a
    // kézikönyv növekedésével a C1 (10) kicsúszott az első 20-ból. A lap legnagyobb oldala (`MAX_DARAB` — 100) mindet hozza.
    const lista = () => bFel.hiv('/api/pakli?rendezes=agazatiPont&irany=csokkeno&darab=100');
    const elotte = await lista();
    const kerelmek = JSON.parse(await readFile(join(await koinoMappa(b), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7496'], { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(orjarat);
    await varj(25000);
    orjarat.kill();
    figyelo.kill();
    await varj(1000);
    // ⭐ UGYANAZ a felület-folyamat kérdez, ami az őrjárat előtt is futott.
    const utana = await lista();
    const kesz = JSON.parse(await readFile(join(await koinoMappa(b), 'kerelmek.json'), 'utf8').catch(() => '{}')).kesz ?? [];
    const azok = (x) => (x.adat?.kartyak ?? []).map((k) => k.azonosito);
    const melyek = (kerelmek.fuggo ?? []).filter((x) => x.fajta === 'fejlecek' && x.m === true).map((x) => x.kulcs);
    const megjott = kesz.filter((x) => x.fajta === 'fejlecek' && String(x.eredmeny).startsWith('megjött') && [R1, R2].includes(x.kulcs));
    const ki = {
      // (a két ág sorrendje már biztos, de a sor folytatódhat — és ezt a lap kimondja). ⛔ D101 ④: R1 a bemondott össz-pontján
      // (60) áll — korábban a saját pontján (30), mert a bemondás a nem tartott, de ismert saját pontú entitásnál nem számított.
      elotte: azok(elotte).includes(R1) && azok(elotte).includes(R2) && !azok(elotte).includes(P1)
        && (elotte.adat.kartyak ?? []).find((k) => k.azonosito === R1)?.agazatiPont === 60
        && /folytatódhat|nem biztos|hiányozhat/.test(elotte.adat.koinoMegjegyzes ?? ''),
      melyenKert: melyek.includes(R1) && melyek.includes(R2),
      megjott: [P1, C1, P2].every((x) => azok(utana).includes(x)),
      // ⭐⭐ D129: az 5 gondolat után a kézikönyv (0 pont) — ha minden ismert, az ő helyük is biztos
      biztos: utana.adat.biztos === utana.adat.osszes && utana.adat.osszes === 5 + KEZIKONYV_DB,
      // ⭐ a mély válasz P1-et és C1-et is hozta: P1-re külön fejléc-kérés nem kellett
      egyValasz: !kesz.some((x) => x.fajta === 'fejlecek' && x.kulcs === P1),
      // ⭐ D102 (J3): a két ág kérése EGY munkában, egy kapcsolaton jött meg (a sorozat)
      egySorozat: megjott.length === 2 && Math.abs(megjott[0].ido - megjott[1].ido) < 3000
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  bejáró — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + (gyokerKer.rendben ? '' : ' · ⚠️ a beállító gyökér-kérelem nem kapott választ: ' + gyokerKer.kimenet.slice(-300))
        + ' · ' + JSON.stringify({ elotte: { k: azok(elotte).length, b: elotte.adat.biztos, o: elotte.adat.osszes, h: elotte.adat.hianyzik },
          utana: { k: azok(utana).length, b: utana.adat.biztos, o: utana.adat.osszes,
            s: (utana.adat?.kartyak ?? []).map((k) => [String(k.cim ?? k.adatok?.cim ?? '?').slice(0, 14), k.agazatiPont]) }, fuggo: kerelmek.fuggo?.map((x) => [x.kulcs.slice(0, 6), x.m]),
          kesz: kesz.map((x) => [x.kulcs.slice(0, 6), x.ido % 100000, String(x.eredmeny).slice(0, 30)]) }).slice(0, 1200) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D101 ④: A SÍKIDOM A LAPON — a nem tartott síkidom gyerekei és az ős-lánc a kérelem útján
// ===================================
//
// A egy ágat ír (R1 → P1 → C1, mellette R2), mindet tartja; B („alap” — a szigorú (b)) a cserén csak a gyökér-darabot kapja,
// aztán egy közvetlen, egy szintű gyökér-kérelemmel megismeri R1 és R2 össz-pontját. ⭐ Viselkedést mérünk, úgy, ahogy az
// örökölt `SikidomModal` kérdez: B lapján a gyökér szintje R1-et mutatja, és tudja, hogy van gyereke (az össz-pontból); R1
// gyerekeit még nem ismeri — a válasz üres, de MÉLY fejléc-kérést ír be (B lemezén: `kerelmek.json`) és `betoltes`-t mond, a
// helyüket pedig az össz-pontból foglalja; C1 ős-láncát sem ismeri — elkéri. B őrjárata hozza, és UGYANAZ a futó felület
// utána R1 alatt P1-et mutatja (gyerekkel), C1 ős-lánca pedig C1 → P1 → R1. ⛔ Ez a próba mérte, hogy a nem tartott R1
// össz-pontja a fele értékén állt (a saját pontját B a gyökér-darabbal ismeri — a bemondás nem számított). Rontás: a
// program nem kér → semmi nem jön; a bemondás nem számít a nem tartottnál → R1 30-on áll.
proba('⭐⭐ D101 ④: a Síkidom a lapon — a nem tartott síkidom gyerekei és az ős-lánc a kérelem útján, ugyanabban a futó felületben', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  try {
    await fut(a, 'koino', 'Síkidom', 'próba', TAGOSITO, alap);
    const aFel = await feluletet(a, 7474, alap);
    futok.push(aFel.folyamat);
    const uj = async (cim, szuloId = null, pont = 10) => {
      const v = await aFel.hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim, ...(szuloId ? { szuloId } : {}), kezdoTudatpont: pont }) });
      return v.adat?.data?._id ?? null;
    };
    const R1 = await uj('R1 gyökér', null, 30);
    const P1 = await uj('P1 közép', R1, 20);
    const C1 = await uj('C1 levél', P1, 10);
    const R2 = await uj('R2 gyökér', null, 25);
    aFel.folyamat.kill();
    await varj(500);
    if (!R1 || !P1 || !C1 || !R2) return false;
    await fut(b, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(b, 'tars', '127.0.0.1', '7471', 'A', alap);
    await csereKor(a, b, 7471, alap);
    const figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', '7471'], { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(figyelo);
    await varj(1500);
    // B egy szinten megismeri a két gyökér össz-pontját (a gyerekeiket nem)
    const gyokerKer = await gyokerFejlecek(b, 7471, alap);
    const bFel = await feluletet(b, 7472, alap);
    futok.push(bFel.folyamat);
    const gyerekei = (szulo) => bFel.hiv('/api/sikidom/gyerekek?' + (szulo ? 'szulo=' + szulo + '&' : '') + 'minPont=0&darab=150');
    const gyokerElotte = await gyerekei(null);
    const r1Elotte = await gyerekei(R1);
    const lancElotte = await bFel.hiv('/api/sikidom/oslanc?entitas=' + C1);
    const kerelmek = JSON.parse(await readFile(join(await koinoMappa(b), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    // ⭐ Ismeri-e B az R1 saját pontját (A pont-eseményét R1-en)? ⚠️ Nem a gyökér-darab hozza (az csak a születést): a
    // gyökér-kérelem SZÚRÓPRÓBÁJA veszi súlyozott véletlennel R1 részfájából (fele eséllyel A pontja, fele eséllyel a P1-ág).
    // A próba eddig 30-at várt — és ~6%-ban bukott (a CLAUDE.md kétszer feljegyezte, ok nélkül; 2026-10-24-én a kimenet
    // fájlban volt: 59 = 60 − 1, a nem ismert saját pont helye 1). A várt szám tehát B tudásából: 60 − 30 vagy 60 − 1.
    const bTudasa = [];
    const bMappa = await koinoMappa(b);
    for (const f of [join(bMappa, 'esemenyek.jsonl'),
      ...(await readdir(join(bMappa, 'atmeneti')).catch(() => [])).filter((x) => x.endsWith('.jsonl')).map((x) => join(bMappa, 'atmeneti', x))]) {
      for (const l of (await readFile(f, 'utf8').catch(() => '')).split('\n')) {
        try { const e = JSON.parse(l); if (e?.tipus === 'TudatpontRendezes' && e.adat?.entitas === R1) bTudasa.push(e.adat.pont); } catch { /* üres sor */ }
      }
    }
    const r1SajatIsmert = bTudasa.includes(30);
    process.stdout.write('    (síkidom: R1 saját pontja ' + (r1SajatIsmert ? 'ismert' : 'nem ismert — a helye 1') + ')' + String.fromCharCode(10));
    const orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7473'], { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(orjarat);
    await varj(25000);
    orjarat.kill();
    figyelo.kill();
    await varj(1000);
    // ⭐ UGYANAZ a felület-folyamat kérdez, ami az őrjárat előtt is futott.
    const r1Utana = await gyerekei(R1);
    const lancUtana = await bFel.hiv('/api/sikidom/oslanc?entitas=' + C1);
    const azok = (x) => (x.adat?.gyerekek ?? []).map((g) => g.entitasId);
    const r1Sor = (gyokerElotte.adat?.gyerekek ?? []).find((g) => g.entitasId === R1);
    const p1Sor = (r1Utana.adat?.gyerekek ?? []).find((g) => g.entitasId === P1);
    const ki = {
      // ⭐⭐ D129: a gyökérnél R1 és R2 mellett a kézikönyv gyökere (MA6 (A)) — a pontja (a koinon pontjai) szerinti helyén, ugyanazzal a
      // szabállyal; R1 és R2 egymáshoz képest változatlan
      gyoker: azok(gyokerElotte).filter((az) => !KEZIKONYV_AZONOSITOK.has(az)).join() === [R1, R2].join()
        && azok(gyokerElotte).length === 3 && azok(gyokerElotte).some((az) => KEZIKONYV_AZONOSITOK.has(az))
        && r1Sor?.vanGyereke === true && r1Sor?.hierarchikusOsszesPont === 60
        && /ismert részből/.test(gyokerElotte.adat?.koinoMegjegyzes ?? ''),
      // R1 gyerekeit még nem ismeri: üres, de kér, és a helyüket az össz-pontból foglalja (a bemondott 60 − a saját 30 —
      // a saját pontját a gyökér-darabbal ismeri, az össz-pont mégis a bemondás: D101 ④, `osszPont.js`)
      kert: azok(r1Elotte).length === 0 && r1Elotte.adat?.betoltes === true
        && r1Elotte.adat?.osszesGyerekPont === (r1SajatIsmert ? 30 : 59)
        && (kerelmek.fuggo ?? []).some((x) => x.fajta === 'fejlecek' && x.kulcs === R1 && x.m === true),
      lancKert: (lancElotte.adat?.oslanc ?? []).length === 0
        && (kerelmek.fuggo ?? []).some((x) => x.fajta === 'szelet' && x.kulcs === C1),
      megjott: azok(r1Utana).includes(P1) && p1Sor?.vanGyereke === true && p1Sor?.hierarchikusOsszesPont === 30,
      // ⭐⭐ D129 (a koinon): a legerősebb gyökér R1 (60) — vagy a kézikönyv gyökere, ha az erősebb (bejegyzésenként a koinon 1
      // pontja: a kézikönyv növekedtével elhagyja a 60-at — ⛔ a 79 bejegyzésnél a rögzített 60 bukott). Ugyanaz a szabály.
      lanc: (lancUtana.adat?.oslanc ?? []).map((x) => x.entitasId).join() === [C1, P1, R1].join()
        && lancUtana.adat?.teljesLanc === true && lancUtana.adat?.legerosebbGyokerPont === Math.max(60,
          (gyokerElotte.adat?.gyerekek ?? []).find((g) => KEZIKONYV_AZONOSITOK.has(g.entitasId))?.hierarchikusOsszesPont ?? 0)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  síkidom — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + (gyokerKer.rendben ? '' : ' · ⚠️ a beállító gyökér-kérelem nem kapott választ: ' + gyokerKer.kimenet.slice(-300))
        + ' · ' + JSON.stringify({ gy: gyokerElotte.adat?.gyerekek?.map((g) => [g.cim, g.hierarchikusOsszesPont, g.vanGyereke]),
          r1: [azok(r1Elotte).length, r1Elotte.adat?.betoltes, r1Elotte.adat?.osszesGyerekPont, r1SajatIsmert], fuggo: kerelmek.fuggo?.map((x) => [x.fajta, x.kulcs.slice(0, 6), x.m]),
          utana: r1Utana.adat?.gyerekek?.map((g) => [g.cim, g.hierarchikusOsszesPont, g.vanGyereke]),
          lanc: lancUtana.adat?.oslanc?.map((x) => x.cim) }).slice(0, 1200) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D101 ⑥: AZ ÉRTESÍTÉSEK A LAPON — a postafiók a készüléken, két készülékkel
// ===================================
//
// B („alap” — a szigorú (b)) létrehozza a nyílt koinot és benne R-t (ponttal — tartja), és beállítja rajta az „új gyerek”
// értesítést (a lapról: `PUT /api/ertesitesi-beallitasok`); a postafiókja az első kérdésre üres (alapvonal). A egy gyereket
// ír R alá; a csere után UGYANAZ a futó felület a postafiókban mutatja (R-en, a gyerek azonosítójával, a címmel), R kártyáján
// a számláló 1, és a gyerek az örökölt beállítást látja; olvasottnak jelölve a számláló 0; B saját gyereke nem jelez.
// ⭐ Viselkedést mérünk (B lemezén a postafiók, a lap útvonalain). Rontás: a beállítás nem öröklődik / nem számol a
// felület → nincs tétel; a számláló nem jön át → a kártya 0.
proba('⭐⭐ D101 ⑥: az értesítések a lapon — a postafiók a készüléken, a kártya számlálója, olvasottnak jelölés, két készülékkel', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  try {
    await fut(b, 'koino', 'Értesítés', 'próba', TAGOSITO, alap);
    const bFel = await feluletet(b, 7477, alap);
    futok.push(bFel.folyamat);
    const uj = async (fel, cim, szuloId = null, pont = 10) => {
      const v = await fel.hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim, ...(szuloId ? { szuloId } : {}), kezdoTudatpont: pont }) });
      return v.adat?.data?._id ?? null;
    };
    const R = await uj(bFel, 'R figyelt', null, 20);
    if (!R) return false;
    const beallit = await bFel.hiv('/api/ertesitesi-beallitasok', { method: 'PUT',
      body: JSON.stringify({ entitasId: R, entitasTipus: 'Gondolat', ertesitesTipusok: ['ujGyerekEntitas'] }) });
    const alapvonal = await bFel.hiv('/api/ertesitesek?lap=1&lapMeret=20');
    // A megismeri a koinot és R-t (a gyökér-darabbal), aztán gyereket ír alá
    await fut(a, 'csatlakoz', await koinoNeve(b));   // ⭐ D118/2
    await fut(a, 'tars', '127.0.0.1', '7475', 'B', alap);
    await csereKor(b, a, 7475, alap);
    const aFel = await feluletet(a, 7476, alap);
    futok.push(aFel.folyamat);
    const C = await uj(aFel, 'C az A-tól', R, 5);
    aFel.folyamat.kill();
    await varj(500);
    if (!C) return false;
    await csereKor(a, b, 7475, alap);
    // ⭐ UGYANAZ a futó felület kérdez
    const utana = await bFel.hiv('/api/ertesitesek?lap=1&lapMeret=20');
    const t = utana.adat?.adatok?.ertesitesek?.[0];
    const pakli = await bFel.hiv('/api/pakli/hierarchikus?entitas=' + R);
    const rKartya = (pakli.adat?.pakli ?? []).find((k) => k.azonosito === R);
    const orokolt = await bFel.hiv('/api/ertesitesi-beallitasok/ervenyes/Gondolat/' + C);
    const sajat = await bFel.hiv('/api/ertesitesi-beallitasok/ervenyes/Gondolat/' + R);
    const jelol = await bFel.hiv('/api/ertesitesek/mind-olvasott', { method: 'PATCH', body: '{}' });
    const pakli2 = await bFel.hiv('/api/pakli/hierarchikus?entitas=' + R);
    const rKartya2 = (pakli2.adat?.pakli ?? []).find((k) => k.azonosito === R);
    // B saját gyereke nem jelez
    await uj(bFel, 'D a B-től', R, 5);
    const vegul = await bFel.hiv('/api/ertesitesek?lap=1&lapMeret=20');
    const ki = {
      beallit: beallit.allapot === 200 && beallit.adat?.adatok?.ertesitesTipusok?.join() === 'ujGyerekEntitas',
      alapvonal: alapvonal.adat?.adatok?.osszes === 0 && /készülékeden számolódik/.test(alapvonal.adat?.koinoMegjegyzes ?? ''),
      tetel: utana.adat?.adatok?.osszes === 1 && t?.tipus === 'ujGyerekEntitas' && t?.entitasId === R && t?.adatok?.gyerekId === C
        && t?.entitasCim === 'R figyelt' && t?.olvasva === false,
      szamlalo: rKartya?.olvasatlanErtesitesek === 1,
      oroklodes: orokolt.adat?.adatok?.forras === 'orokolt' && sajat.adat?.adatok?.forras === 'sajat' && sajat.adat?.adatok?.vanSajat === true,
      olvasott: jelol.adat?.adatok?.modositottDarab === 1 && rKartya2?.olvasatlanErtesitesek === 0,
      sajatNem: vegul.adat?.adatok?.osszes === 1 && vegul.adat?.adatok?.olvasatlan === 0
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  értesítések — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · ' + JSON.stringify({ beallit: beallit.adat, alap: alapvonal.adat?.adatok, utana: utana.adat?.adatok,
          r: rKartya?.olvasatlanErtesitesek, r2: rKartya2?.olvasatlanErtesitesek, orokolt: orokolt.adat?.adatok?.forras,
          vegul: vegul.adat?.adatok }).slice(0, 1400) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D103: A KÉSZÜLÉK SAJÁT ÉRTESÍTÉSE — az őrjárat számol és jelez (zárt lapnál is)
// ===================================
//
// B („alap”) a lapról beállítja: R-en az „új gyerek” értesítést, globálisan a készülék értesítését azonnal (a prototípus
// e-mail kapcsolója — a koinoban ezt jelenti); a postafiók első kérdése az alapvonal; aztán a felület BEZÁRUL. A gyereket ír
// R alá; B ŐRJÁRATA a cserében megkapja, kiszámolja a postafiókot, és a készülék értesítőjét hívja — itt a cserélhető
// értesítő (`KOINO_ERTESITO`) egy próba-szkript, ami fájlba írja a címet és a szöveget. ⭐ Viselkedést mérünk (a fájlt).
// Rontás: az őrjárat nem számol → nincs értesítés; a kapcsoló kikapcsolva → nincs értesítés.
proba('⭐⭐ D103: a készülék saját értesítése — az őrjárat számolja a postafiókot, és a (cserélhető) értesítővel jelez, zárt lapnál is', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  try {
    const naplo = join(b, 'ertesitesek-naplo.txt');
    const szkript = join(b, 'ertesito.mjs');
    await writeFile(szkript, "import { appendFileSync } from 'node:fs';\nappendFileSync(" + JSON.stringify(naplo)
      + ", process.argv[2] + '|' + process.argv[3] + '\\n');\n", 'utf8');
    await fut(b, 'koino', 'Értesítő', 'próba', TAGOSITO, alap);
    const bFel = await feluletet(b, 7478, alap);
    futok.push(bFel.folyamat);
    const R = (await bFel.hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim: 'R figyelt', kezdoTudatpont: 20 }) })).adat?.data?._id;
    if (!R) return false;
    await bFel.hiv('/api/ertesitesi-beallitasok', { method: 'PUT',
      body: JSON.stringify({ entitasId: R, entitasTipus: 'Gondolat', ertesitesTipusok: ['ujGyerekEntitas'] }) });
    const glob = await bFel.hiv('/api/ertesitesi-beallitasok/globalis', { method: 'PUT',
      body: JSON.stringify({ ertesitesTipusok: [], emailErtesites: true, emailMod: 'azonnal' }) });
    await bFel.hiv('/api/ertesitesek?lap=1&lapMeret=20');           // az alapvonal
    const megjegyzes = (await bFel.hiv('/api/ertesitesi-beallitasok/globalis')).adat?.koinoMegjegyzes ?? '';
    bFel.folyamat.kill();
    await varj(500);
    // A megismeri a koinot és R-t, és gyereket ír alá
    await fut(a, 'csatlakoz', await koinoNeve(b));   // ⭐ D118/2
    await fut(a, 'tars', '127.0.0.1', '7470', 'B', alap);
    await csereKor(b, a, 7470, alap);
    const aFel = await feluletet(a, 7479, alap);
    futok.push(aFel.folyamat);
    const C = (await aFel.hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim: 'C az A-tól', szuloId: R, kezdoTudatpont: 5 }) })).adat?.data?._id;
    aFel.folyamat.kill();
    await varj(500);
    if (!C) return false;
    // A figyel, B őrjáratot futtat (a cserélhető értesítővel) — a csere után számol és jelez
    const figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', '7470'], { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(figyelo);
    await varj(1500);
    await fut(b, 'tars', '127.0.0.1', '7470', 'A', alap);
    const orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7473'],
      { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', KOINO_ERTESITO: szkript, ...alap }, stdio: ['ignore', 'pipe', 'pipe'] });
    // a bukás nevezze meg magát: az őrjárat kimenete a hibaüzenetbe kerül
    let kimenet = '';
    orjarat.stdout.on('data', (d) => { kimenet += d; });
    orjarat.stderr.on('data', (d) => { kimenet += d; });
    futok.push(orjarat);
    let sorok = [];
    // ⚠️ az őrjárat percenként legfeljebb egyszer számol (a szünet a legutóbbi számolástól mér — a felület alapvonala is az)
    for (let i = 0; i < 100 && !sorok.length; i++) {
      await varj(1000);
      sorok = (await readFile(naplo, 'utf8').catch(() => '')).trim().split('\n').filter(Boolean);
    }
    const ki = {
      kapcsolo: glob.adat?.adatok?.emailErtesites === true && glob.adat?.adatok?.emailMod === 'azonnal',
      megjegyzes: /készüléked saját értesítése/.test(megjegyzes),
      ertesites: sorok.length === 1 && sorok[0] === 'koino — Új gondolat jött létre|R figyelt'
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  készülék-értesítés — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · ' + JSON.stringify({ glob: glob.adat, megjegyzes, sorok }).slice(0, 900) + '\n');
      process.stdout.write('  az őrjárat kimenete:\n' + kimenet.slice(-2000) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D109 (KK1): A KISZOLGÁLÓ KÉPE A TÁRRAL EGYÜTT AVUL — egy hosszan futó tartón
// ===================================
//
// A kiszolgáló a képét (az állapot, a fejléc-kép) gyorsítótárban tartja, hogy egy kérés ára ne nőjön a tárral. ⛔ A veszély:
// a gyorsítótár elavult választ ad. Egy VÉGIG FUTÓ tartó (a `figyel` — D100, elágazás 101: az újraindított folyamat mindent
// frissen látna) az első kérésre az első gondolatot adja; aztán egy MÁSIK folyamat (a kézi `gondolat` parancs — az író
// átveszi) egy újat ír; a második kérésre — a 60 mp-es időkorláton belül — az újnak is ott kell lennie. ⭐ Viselkedést mérünk:
// a kérő kimenetét. Rontás: a gyorsítótár kulcsa a tár állása nélkül → a második válasz a régi (MASODIK nélkül) → bukik.
proba('⭐⭐ D109 (KK1): a kiszolgáló képe a tárral együtt avul — a futó tartó a második kérésre az új gondolatot is adja', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const port = 7459;
  let figyelo = null;
  try {
    await fut(a, 'koino', 'Kiszolgáló kép', 'próba', TAGOSITO);
    await fut(a, 'gondolat', 'ELSO');
    await fut(b, 'csatlakoz', await koinoNeve(a));   // ⛔ D131: a kérő tag (zárt koinoban csak tag kap)
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
    await varj(1500);
    const elso = await gyokerFejlecek(b, port, {});
    await fut(a, 'gondolat', 'MASODIK');                 // egy MÁSIK folyamat ír — az író (a figyel) veszi át
    const masodik = await gyokerFejlecek(b, port, {});
    const ki = {
      elso: elso.rendben && /ELSO/.test(elso.kimenet) && !/MASODIK/.test(elso.kimenet),
      masodik: masodik.rendben && /ELSO/.test(masodik.kimenet) && /MASODIK/.test(masodik.kimenet)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  kiszolgáló kép — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + tiszta(masodik.kimenet).slice(0, 600) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (figyelo) figyelo.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D109 (KK2–KK6): A KISZOLGÁLÁSI KERET — a kötés mindig kap, az idegen a keret fölött „később”-t
// ===================================
//
// Egy VÉGIG FUTÓ tartó (a keret a folyamat memóriájában él) szűk kerettel — a SAJÁT BEÁLLÍTÁSÁBÓL (⑤: `kiszolgalas keret 95 8`
// = óránként 8 kérés → egy társ legfeljebb 2-t, az idegenek együtt 4-et vihetnek). B előtte háromszor cserélt vele — a KÖTÉSE (a rendszeres társ: ≥ 3
// találkozás; a kor-feltételt a próba nullázza — `KOINO_KERET_KOTES_KOR`); C idegen. B négy fejléc-kérelme mind átmegy (a
// kötés nem kerül a keret alá — D108); C harmadikja „később”-t kap, és a parancs ezt kimondja (nem „nem tartja”); és C
// ezután CSERÉT sem kap — a csere a nyitás után `KESOBB`-bel tisztán véget ér, a parancs kimondja, és C semmit nem visz.
// ⭐ Ez a kérelembe tett tábla-kulcsot is méri (KK3): e nélkül a tartó B-t sem ismerné fel. ⭐ És a végén a `kiszolgalas`
// parancs a futó tartó feljegyzéséből (`keret.json`) mondja ki az elmúlt órát: mások 2 kérés, mind IDEGEN (C kettője — a
// „később” nem kiszolgálás), a kötéseim 4. ⛔ Ez két mért hibát őriz: nyílt koinoban a kapu „szabad”-ja nem tagság (különben
// C tag lenne, és az idegenek fele nem fogna), és a ki nem szolgált kérelem nem csere (különben egy harmadik, csere-tétel
// kerülne a keretbe). Rontás: a kérelem tábla-kulcs nélkül → B is idegen → a harmadikja „később” → bukik; a keret
// nélkül (vagy ha a határ a beállítást nem olvassa — 600 kérés) C harmadikja is átmegy → bukik; a feljegyzés nélkül a
// parancs „még nincs feljegyzés”-t mond → bukik; a kapu „szabad”-ja mint tag → idegen 0 → bukik; a ki nem szolgált kérelem
// mint csere → mások 3 → bukik.
proba('⭐⭐ D109: a kiszolgálási keret — a kötés mindig kap, az idegen a keret fölött „később”-t, és a parancs kimondja', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const port = 7460;
  let figyelo = null;
  try {
    await fut(a, 'koino', 'Keret', 'próba', TAGOSITO);
    await fut(a, 'gondolat', 'ELSO');
    // B háromszor cserél A-val → a rendszeres társa, a KÖTÉSE lesz (a tábla-kulcsa alatt)
    await fut(b, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(b, 'tars', '127.0.0.1', String(port), 'A');
    for (let i = 0; i < 3; i++) await csereKor(a, b, port);
    // A végig futó tartó, szűk kerettel — a saját beállításából (a „mindent” mód megmarad)
    const beallitas = tiszta(await fut(a, 'kiszolgalas', 'keret', '95', '8'));
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', KOINO_KERET: '', KOINO_KERET_KOTES_KOR: '0' },
        stdio: 'ignore' });
    await varj(1500);
    const kerdez = (ki) => fut(ki, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(port)).catch((h) => String(h?.message ?? h));
    // ⛔ D131 (minden koino zárt): C előbb csatlakozik, és így TAG lesz (a tagosító gazda koinojában) — nem kötés: a társ része köti.
    // (Egy nem tag kérelmét a zárt kapu a keret előtt elutasítja — az „idegenek része” kérelemmel nem érhető el.)
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const bKi = [];
    for (let i = 0; i < 4; i++) bKi.push(tiszta(await kerdez(b)));
    const cKi = [];
    for (let i = 0; i < 3; i++) cKi.push(tiszta(await kerdez(c)));
    // C (nem kötés, a keret fölött) cserélni is próbál — a nyitás után `KESOBB`, tiszta vég
    const cCsere = tiszta(await fut(c, 'csere', '127.0.0.1', String(port)).catch((h) => String(h?.message ?? h)));
    const cTara = await readFile(join(await koinoMappa(c), 'esemenyek.jsonl'), 'utf8').catch(() => '');
    await varj(300);
    const allas = tiszta(await fut(a, 'kiszolgalas'));
    const kapott = (x) => /FEJLÉCEK: a gyökér/.test(x) && /ELSO/.test(x);
    const ki = {
      kotes: bKi.every(kapott),
      idegenElso: kapott(cKi[0]) && kapott(cKi[1]),
      idegenKesobb: !kapott(cKi[2]) && /A tartó most nem szolgál ki/.test(cKi[2]) && /mp múlva/.test(cKi[2]),
      csereKesobb: /most nem szolgál ki \(a kiszolgálási kerete betelt\)/.test(cCsere) && !/"cim":"ELSO"/.test(cTara),
      beallitas: /„mindent”/.test(beallitas) && /óránként 95,0 MB és 8 kérés \(saját beállítás\)/.test(beallitas),
      allas: /mások [0-9,]+ MB és 2 kérés/.test(allas)
        && /a kötéseim [0-9,]+ MB, 4 kérés/.test(allas)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  kiszolgálási keret — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ b: bKi.map((x) => x.slice(0, 80)), c: cKi.map((x) => x.slice(0, 120)), cCsere: cCsere.slice(0, 300), allas: allas.slice(-400) })
        + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (figyelo) figyelo.kill();
    await varj(1000);
    for (const m of [a, b, c]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D104 (Csaba, 2026-10-15): A KIFUTÁS A CSERÉBEN — a terepi eset, két készüléken
// ===================================
//
// A kézi próba lelete: a telefon („alap”) levette a pontját egy gondolatról, a laptop („mindent”) egy kicsit később; a
// telefon a levétele pillanatában elengedte a szeletet, ezért a laptop levételéről soha nem értesült, és a gondolat nála
// életben maradt (a laptopon helyesen eltűnt). ⭐ A kifutással a telefon a levétele után még 24 óráig tartja a szeletet:
// a következő cserében megkapja a laptop levételét, és a gondolat nála is eltűnik (D14 — a 0 pont tudás). ⭐ Viselkedést
// mérünk: a telefon állapotát (amit az ember lát) és a `vallalas` kiírását.
// Rontás: `KOINO_KIFUTAS=0` a telefonon → a csere után is ott a gondolat → bukik.
proba('⭐⭐ D104: a KIFUTÁS a cserében — a pontját levevő „alap” készülék megkapja a másik KÉSŐBBI levételét, és nála is eltűnik', async () => {
  const l = await ujKeszulek();                       // a „laptop” („mindent” — a próbák alapja)
  const t = await ujKeszulek();                       // a „telefon” („alap” — a szigorú (b))
  const port = 7458;
  const tEnv = { KOINO_KISZOLGALAS: 'alap' };
  // Egy csere: a laptop figyel (a saját, „mindent” módjában), a telefon hívja („alap”-ként).
  const kor = async () => {
    const figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)],
      { env: { ...process.env, KOINO_ADAT: l, KOINO_NAPLO: '' }, stdio: 'ignore' });
    try {
      await varj(2000);
      await fut(t, 'csere', '127.0.0.1', String(port), tEnv);
      await varj(1000);
    } finally {
      figyelo.kill();
      await varj(1000);
    }
  };
  try {
    await fut(l, 'koino', 'Kifutás', 'próba', TAGOSITO);
    // ⚠️ A cím rövid: az `azonosito` segéd a sor utolsó 8 jeles szavát veszi (egy „GONDOLAT” szó azonosítónak látszana).
    const g = azonosito(await fut(l, 'gondolat', 'KIFUT'), 'Létrejött:');
    const elso = await lemezen(l);
    const gT = elso.find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
    const kT = elso.find((e) => e.tipus === 'KoinoLetrehozas').azonosito;
    await fut(l, 'kivisz', join(l, 'k.jsonl'), kT);
    await fut(t, 'behoz', join(l, 'k.jsonl'));
    await fut(l, 'kivisz', join(l, 'g.jsonl'), gT);
    await fut(t, 'behoz', join(l, 'g.jsonl'));
    await taggaTesziKeszulek(l, t, 't');               // D93/1: a telefon pontja csak tagként számít
    await fut(t, 'pont', g, '5', tEnv);                // a telefon is tartja
    await kor();                                        // a laptop megkapja a telefon pontját
    await fut(t, 'pont', g, '0', tEnv);                // ELŐBB a telefon veszi le…
    await kor();                                        // (a laptop megtudja)
    await fut(l, 'pont', g, '0');                       // …AZTÁN a laptop
    const elotte = tiszta(await fut(t, 'allapot', tEnv));
    const vallalas = tiszta(await fut(t, 'vallalas', tEnv));
    await kor();                                        // a telefon a kifutás alatt részt vesz a szeletben
    const utana = tiszta(await fut(t, 'allapot', tEnv));
    const laptop = tiszta(await fut(l, 'allapot'));
    const ki = {
      elotte: elotte.includes('KIFUT'),                 // a csere előtt a telefon még a laptop pontját látja
      kifuto: /1 kifutó/.test(vallalas) && /kifut: a pontomat levettem/.test(vallalas),
      laptopon: !laptop.includes('KIFUT'),
      telefonon: !utana.includes('KIFUT')               // ⭐ a lényeg: a telefonon is eltűnt
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  kifutás — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    await rm(l, { recursive: true, force: true });
    await rm(t, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ AZ ALSÓ SÁV (2026-10-15): a futó felület látja az őrjárat körét és a cseréjét
// ===================================
//
// A lap alsó sávja kiírja, mikor cserélt utoljára a készülék és mikor jön a következő kör, és ha egy csere újat hozott,
// magától frissül. A cserét az ŐRJÁRAT végzi (egy másik, hosszan futó folyamat) — ezért egy VÉGIG FUTÓ felülettel mérünk
// (D100, elágazás 101: egy újraindított folyamat mindent frissen látna). B felülete fut; még nincs őrjárat → „nem fut”, és
// nincs csere. A gyereket ír B gondolata alá; B őrjárata a cserében megkapja → a futó felület `csere-allapot`-ja: fut, a
// kör üteme, az utolsó csere hozott újat (`utolsoUj`), és a számok (a lap horgonya nélkül) a gyerekkel együtt.
// Rontás: a munka nem jegyzi a cserét → nincs `utolsoUj` → bukik; az őrjárat nem jegyzi a kört → „nem fut” → bukik.
proba('⭐⭐ Az alsó sáv: a futó felület látja az őrjárat körét és a csere hozamát — és a számok a csere után nőnek', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const alap = { KOINO_KISZOLGALAS: 'alap' };
  const futok = [];
  try {
    await fut(b, 'koino', 'Alsó sáv', 'próba', TAGOSITO, alap);
    const bFel = await feluletet(b, 7468, alap);
    futok.push(bFel.folyamat);
    const R = (await bFel.hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim: 'R a B-től', kezdoTudatpont: 20 }) })).adat?.data?._id;
    if (!R) return false;
    const elotte = (await bFel.hiv('/api/csere-allapot')).adat?.adatok;
    const szamElotte = (await bFel.hiv('/api/platform/statisztika')).adat;
    // A megismeri a koinot és R-t (egy kézi csere B-vel), és gyereket ír alá.
    await fut(a, 'csatlakoz', await koinoNeve(b));   // ⭐ D118/2
    await fut(a, 'tars', '127.0.0.1', '7466', 'B', alap);
    const bFigyel = spawn(process.execPath, [KOINO_JS, 'figyel', '7466'],
      { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(bFigyel);
    await varj(2000);
    await fut(a, 'csatlakoz', await koinoNeve(b));   // ⭐ D118/2
    await fut(a, 'csere', '127.0.0.1', '7466', alap);
    bFigyel.kill();
    await varj(1000);
    const aFel = await feluletet(a, 7469, alap);
    futok.push(aFel.folyamat);
    const C = (await aFel.hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim: 'C az A-tól', szuloId: R, kezdoTudatpont: 5 }) })).adat?.data?._id;
    aFel.folyamat.kill();
    await varj(500);
    if (!C) return false;
    // A figyel, B őrjáratot futtat — B felülete VÉGIG fut.
    const aFigyel = spawn(process.execPath, [KOINO_JS, 'figyel', '7466'],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(aFigyel);
    await varj(1500);
    await fut(b, 'tars', '127.0.0.1', '7466', 'A', alap);
    const orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7467'],
      { env: { ...process.env, KOINO_ADAT: b, KOINO_NAPLO: '', ...alap }, stdio: 'ignore' });
    futok.push(orjarat);
    let utana = null;
    for (let i = 0; i < 60 && !utana?.utolsoUj; i++) {
      await varj(1000);
      utana = (await bFel.hiv('/api/csere-allapot')).adat?.adatok ?? null;
    }
    const szamUtana = (await bFel.hiv('/api/platform/statisztika')).adat;
    const most = Date.now();
    // ⭐ (Csaba, 2026-10-23: „csere után az alsó sáv számai nem frissülnek”) — ami KÉRELEMMEL jön (böngészés, felderítés), az
    // nem csere: az `utolsoUj` nem lép tőle. A program a tudás változatát is mondja (`tudas`): B őrjárata leáll (csere már nem
    // jön), A új gondolatot ír, B kérelemmel hozza el (az átmeneti tárba) → a `tudas` lép, az `utolsoUj` nem. Rontás: a
    // `tudas` nincs a válaszban → bukik.
    orjarat.kill();
    await varj(800);
    await fut(a, 'gondolat', 'D az A-tól', alap);
    // (a parancs rövidítve írja ki az azonosítót — a teljeset A tárából)
    const D = (await readFile(join(await koinoMappa(a), 'esemenyek.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x))
      .find((e) => e.tipus === 'GondolatLetrehozas' && e.adat?.cim === 'D az A-tól')?.azonosito ?? null;
    const tudasElotte = (await bFel.hiv('/api/csere-allapot')).adat?.adatok;
    const kerelemKi = tiszta(await fut(b, 'hozd', D ?? 'x', '127.0.0.1', '7466', alap)
      .catch((h) => String(h?.message ?? h)));
    const tudasUtana = (await bFel.hiv('/api/csere-allapot')).adat?.adatok;
    const ki = {
      elotteNemFut: elotte?.orjarat?.fut === false && elotte?.utolsoCsere === null && elotte?.utolsoUj === null,
      fut: utana?.orjarat?.fut === true && utana.orjarat.perc === 0.1,
      kovetkezo: utana?.orjarat?.korFut === true
        || (Number.isFinite(utana?.orjarat?.kovetkezo) && utana.orjarat.kovetkezo > most - 10000 && utana.orjarat.kovetkezo < most + 20000),
      csere: (utana?.utolsoCsere?.uj ?? 0) >= 1 && Number.isFinite(utana?.utolsoUj) && utana.utolsoUj <= most,
      szamok: szamElotte?.gondolatokSzama === 1 && szamUtana?.gondolatokSzama === 2 && szamUtana?.eemberekSzama === 2
        && /készüléken ismert/.test(szamUtana?.koinoMegjegyzes ?? '')
    };
    ki.kerelemTudas = !!D && typeof tudasElotte?.tudas === 'string' && typeof tudasUtana?.tudas === 'string'
      && tudasUtana.tudas !== tudasElotte.tudas && tudasUtana.utolsoUj === tudasElotte.utolsoUj;
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  alsó sáv — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ')
        + ' · ' + JSON.stringify({ elotte, utana, szamElotte, szamUtana, D, tudasElotte: tudasElotte?.tudas,
          tudasUtana: tudasUtana?.tudas, kerelemKi: kerelemKi.slice(-400) }).slice(-1600) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of futok) f.kill();
    await varj(1000);
    await rm(a, { recursive: true, force: true });
    await rm(b, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ GONDOLAT LÉTREHOZÁSA A LAPRÓL (5.7)
// ===================================
//
// ⛔ EDDIG EZ A LAPRÓL NEM MENT: a `GondolatModal` a szövegszerkesztőre várt, az pedig az
// 5.7-re. A parancssor tudta, a lap nem — *a 4. szabály fordítottja.*
//
// ⚠️ A szerkesztő BLOKKOK tömbjét adja, nem szöveget. Ez ugyanaz a mező, két alakban
// (a prototípusban is: `szoveg[].tartalom`), és a próba MINDKETTŐT méri — mert az első
// körben pont ez bukott meg: a parancssor `[object Object]`-et írt ki a lapról jött
// gondolatra.

proba('⭐⭐⭐ A LAP LÉTREHOZ EGY GONDOLATOT — BLOKKOS szöveggel, és a kéz is OLVASSA', async () => {
  const hely = await ujKeszulek();
  let kiszolgalo = null;
  try {
    await fut(hely, 'koino', 'Próba koino');
    kiszolgalo = await feluletet(hely, 7483);
    const { hiv } = kiszolgalo;

    const valasz = await hiv('/api/gondolat', {
      method: 'POST',
      body: JSON.stringify({
        cim: 'A FALU KUTJA',
        // Pontosan az az alak, amit a `SzovegSzerkeszto.getTartalom()` ad.
        szoveg: [{ id: 'blokk-1', tipus: 'szoveg', tartalom: 'Közös ügy.' }],
        kezdoTudatpont: 40
      })
    });
    if (valasz.allapot !== 200 || !valasz.adat?.data?._id) return false;

    // ----- A LAPON LÁTSZIK -----
    const pakli = await hiv('/api/pakli?darab=5');
    const kartya = pakli.adat.kartyak.find((k) => k.cim === 'A FALU KUTJA');
    if (!kartya || kartya.osszesPont !== 40) return false;

    // ----- ⭐ ÉS A KÉZ IS OLVASSA (nem `[object Object]`) -----
    const kep = await fut(hely, 'allapot');
    return /A FALU KUTJA/.test(kep) && /Közös ügy\./.test(kep) && !/object Object/.test(kep);
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

// ⭐⭐⭐ CSABA HELYREIGAZÍTÁSA (2026-09-12) — és ez a próba őrzi.
//
// ⚠️ Elsőre azt hittem, a prototípusban a szerző KÖZVETLENÜL átírhatta a gondolatát, és
// ezért a `PATCH`-et őszinte 400-zal zártam le. ⛔ **Tévedés:** a prototípusban is
// javaslat → egyezmény mentén megy a szerkesztés — csak ha a szerző az EGYETLEN
// tudatpont-tulajdonos, akkor **100% támogatottság mellett azonnal megtörténik**.
//
// ⭐ A 100% viszont NEM jön magától: a prototípus a javaslat létrehozásakor
// **automatikusan lead egy támogató szavazatot** (`javaslatService.js:635`). A koino ezt
// nem tette — és emiatt a saját szerkesztésem **0 szavazattal, ELVETVE** zárult. *Ez a
// próba pontosan azt a kört méri, ami eddig az ellenkezőjét adta.*

proba('⭐⭐⭐ A SAJÁT SZERKESZTÉSEM AZONNAL HATÁLYBA LÉP — egyetlen tulajdonosként, 100%-kal',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'Próba koino');
      kiszolgalo = await feluletet(hely, 7484);
      const { hiv } = kiszolgalo;

      // ⚠️ NULLA döntési idővel, hogy tényleg AZONNAL dőljön el — a koino alapértéke 1 nap.
      // ⛔ D101 (elágazás 109): a modálok küszöb-rakományának neveivel (`minimumDontesiIdo`) — itt és a két következő
      // próbában korábban a medián neve (`aktualMinimumDontesiIdo`) állt, amit a valódi modál soha nem küld.
      const uj = await hiv('/api/gondolat', {
        method: 'POST',
        body: JSON.stringify({
          cim: 'EREDETI CÍM',
          javaslatElfogadasiKuszob: 51, reszveteliAranyKuszob: 0,
          minimumDontesiIdo: 0, maximumDontesiIdo: 0
        })
      });
      const id = uj.adat.data._id;

      // ⭐ A szerkesztés JAVASLATOT ír — nem utasítjuk vissza, és nem is írjuk át közvetlenül.
      const patch = await hiv('/api/gondolat/' + id,
        { method: 'PATCH', body: JSON.stringify({ cim: 'ÁTÍRT CÍM' }) });
      if (patch.allapot !== 200 || patch.adat?.data?.javaslat !== true) return false;

      // ⛔⛔ ÉS A LÉNYEG: mivel egyedül vagyok tulajdonos, az egyezmény AZONNAL megszületik,
      // és a gondolat címe MÁR AZ ÚJ.
      const kep = await fut(hely, 'allapot');
      return /ÁTÍRT CÍM/.test(kep) && /ELFOGADVA/.test(kep);
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

proba('⭐ A besorolás-lenyílók a koino NEVEIT adják (a `cim` → `nev` fordítás egy helyen van)',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'Próba koino');
      await fut(hely, 'gondolattipus', 'Kérdés', '❓');
      await fut(hely, 'kategoria', 'Környezet', '🌿');

      kiszolgalo = await feluletet(hely, 7485);
      const { hiv } = kiszolgalo;

      const tipusok = await hiv('/api/gondolatTipus');
      const kategoriak = await hiv('/api/kategoria');

      // ⚠️ A koinoban a név a `cim` mezőben van (5.4); az örökölt modal `nev`-et olvas.
      return tipusok.adat.gondolatTipusok.some((t) => t.nev === 'Kérdés' && t._id)
        && kategoriak.adat.kategoriak.some((k) => k.nev === 'Környezet' && k._id);
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐⭐ SZERKESZTÉSI JAVASLAT A LAPRÓL (5.8)
// ===================================
//
// ⛔ EDDIG A LAPRÓL CSAK SZAVAZNI LEHETETT, javasolni nem — a gépezet teljes volt, a
// felület hiányzott. *Ugyanaz a fajta rés, mint az „Új gondolat".*
//
// ⚠️ ÉS EGY VALÓDI HIBÁT IS TALÁLT EZ A MUNKA: a végrehajtás a `szoveg`-et **csak
// szövegként** fogadta el, a szerkesztő viszont **blokk-tömböt** ad — a módosítás lefutott,
// a cím átíródott, a szöveg pedig **némán a régi maradt**. Ez a próba mindkettőt méri.

proba('⭐⭐⭐ MÓDOSÍTÁSI JAVASLAT A LAPRÓL: a cím ÉS a blokkos szöveg is hatályba lép',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'Próba koino');
      kiszolgalo = await feluletet(hely, 7486);
      const { hiv } = kiszolgalo;

      // Nulla döntési idővel, hogy egytulajdonosként azonnal eldőljön.
      const uj = await hiv('/api/gondolat', {
        method: 'POST',
        body: JSON.stringify({
          cim: 'EREDETI CÍM',
          javaslatElfogadasiKuszob: 51, reszveteliAranyKuszob: 0,
          minimumDontesiIdo: 0, maximumDontesiIdo: 0
        })
      });
      const id = uj.adat.data._id;

      const javaslat = await hiv('/api/javaslat', {
        method: 'POST',
        body: JSON.stringify({
          javaslatTipus: 'Modositas',
          erintettEntitasok: [{
            entitasId: id, entitasTipus: 'Gondolat', muvelet: 'Modositas',
            modositasAdatok: {
              cim: 'ÁTÍRT CÍM',
              // ⭐ Pontosan az az alak, amit a `SzovegSzerkeszto.getTartalom()` ad.
              szoveg: [{ id: 'b1', tipus: 'szoveg', tartalom: 'ÚJ BLOKKOS SZÖVEG' }]
            }
          }],
          indoklas: [{ id: 'i1', tipus: 'szoveg', tartalom: 'Pontosítás.' }],
          kezdoTudatpont: 30
        })
      });
      if (javaslat.allapot !== 200 || !javaslat.adat?.javaslat?._id) return false;

      const kep = await fut(hely, 'allapot');
      // ⛔ MINDKETTŐ kell: a cím ÉS a szöveg. A szöveg volt az, ami némán kiesett.
      return /ELFOGADVA/.test(kep) && /ÁTÍRT CÍM/.test(kep) && /ÚJ BLOKKOS SZÖVEG/.test(kep);
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

proba('⭐ ÁTHELYEZÉSI javaslat a lapról — és a gyökérre helyezés is (`null` szülő)', async () => {
  const hely = await ujKeszulek();
  let kiszolgalo = null;
  try {
    await fut(hely, 'koino', 'Próba koino');
    kiszolgalo = await feluletet(hely, 7487);
    const { hiv } = kiszolgalo;

    const gyors = {
      javaslatElfogadasiKuszob: 51, reszveteliAranyKuszob: 0,
      minimumDontesiIdo: 0, maximumDontesiIdo: 0
    };
    const szulo = await hiv('/api/gondolat',
      { method: 'POST', body: JSON.stringify({ cim: 'A SZÜLŐ', ...gyors }) });
    const gyerek = await hiv('/api/gondolat',
      { method: 'POST', body: JSON.stringify({ cim: 'A GYEREK', ...gyors }) });

    const javaslat = await hiv('/api/javaslat', {
      method: 'POST',
      body: JSON.stringify({
        javaslatTipus: 'Athelyezes',
        erintettEntitasok: [{
          entitasId: gyerek.adat.data._id, entitasTipus: 'Gondolat', muvelet: 'Athelyezes',
          modositasAdatok: { ujSzuloId: szulo.adat.data._id }
        }],
        indoklas: [{ id: 'i1', tipus: 'szoveg', tartalom: 'Oda tartozik.' }]
      })
    });
    if (javaslat.allapot !== 200) return false;

    // ⭐ A hierarchikus rendezésben a gyerek a szülője alá kerül. ⭐⭐ D129: a lapos fában a kézikönyv ága is ott van (az ágak
    // sorrendje az azonosítóké) — ⛔ eddig a lapot a kézikönyv méretével nagyítottuk, de egy lap legfeljebb `MAX_DARAB` (100):
    // a 115 bejegyzéses kézikönyv mellett a két gondolat a következő lapra csúszott (a ④ lezáró teljes sora fogta meg). Most a
    // SZÜLŐ ágára szűkítve kérdezünk (a kártya menüjének Rendezése is így kér) — a kézikönyv méretétől függetlenül.
    const oldal = await hiv('/api/pakli?darab=10&rendezes=hierarchikus&agazat=' + szulo.adat.data._id);
    const k = oldal.adat.kartyak.find((x) => x.cim === 'A GYEREK');
    return k?.szulo === szulo.adat.data._id;
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

// ⭐⭐ A nagy ⓘ-bővítés C2 (2026-12-04): két mező, amit a lap kitöltetett, a fordító pedig NÉMÁN eldobott — a kategória (és a
// gondolattípus) új leírása (a modal `szovegMezo`-ként küldi) és az egyesítés szülője (`egyesitesAdatok.ujEntitasAdatok.szuloId`).
// És ami rossz helyre egyesítene (egy forrás leszármazottja alá — kör lenne), azt már a beküldés elutasítja. Rontás: (a) a fordító
// a `szovegMezo`-t nem olvassa → bukik; (b) a szülőt nem adja át → bukik; (c) a beküldéskori ellenőrzés nélkül → bukik.
proba('⭐⭐ C2: a lapról a kategória új LEÍRÁSA és az egyesítés SZÜLŐJE is hatályba lép — a forrás leszármazottja alá egyesítést a beküldés elutasítja',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'Próba koino');
      kiszolgalo = await feluletet(hely, 7490);
      const { hiv } = kiszolgalo;
      const gyors = { javaslatElfogadasiKuszob: 51, reszveteliAranyKuszob: 0, minimumDontesiIdo: 0, maximumDontesiIdo: 0 };
      const hibak = [];

      // (1) a kategória leírása — a modal alakjában (`nev` + `szovegMezo`)
      const kat = await hiv('/api/kategoria', { method: 'POST', body: JSON.stringify({ nev: 'RÉGI NÉV', ...gyors }) });
      const katId = kat.adat?.kategoria?._id;
      const m = await hiv('/api/javaslat', { method: 'POST', body: JSON.stringify({
        javaslatTipus: 'Modositas',
        erintettEntitasok: [{ entitasId: katId, entitasTipus: 'Kategoria', muvelet: 'Modositas',
          modositasAdatok: { nev: 'ÚJ NÉV', szovegMezo: [{ id: 'b1', tipus: 'szoveg', tartalom: 'A KATEGÓRIA ÚJ LEÍRÁSA' }] } }],
        indoklas: [{ id: 'i1', tipus: 'szoveg', tartalom: 'Pontosítás.' }] }) });
      if (m.allapot !== 200) hibak.push('a kategória módosítása: ' + m.allapot + ' ' + JSON.stringify(m.adat));

      // (2) az egyesítés a CÉL alá — a modal alakjában
      const uj = async (cim, szuloId) => (await hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim, ...gyors, ...(szuloId ? { szuloId } : {}) }) })).adat.data._id;
      const cel = await uj('CÉL');
      const a = await uj('A FORRÁS');
      const b = await uj('B FORRÁS');
      const e = await hiv('/api/javaslat', { method: 'POST', body: JSON.stringify({
        javaslatTipus: 'Egyesites',
        erintettEntitasok: [{ entitasId: a, entitasTipus: 'Gondolat', muvelet: 'Egyesites' },
          { entitasId: b, entitasTipus: 'Gondolat', muvelet: 'Egyesites' }],
        egyesitesAdatok: { ujEntitasTipus: 'Gondolat', ujEntitasAdatok: { cim: 'EGYESÍTETT', szuloId: cel, szuloTipus: 'Gondolat' } },
        indoklas: [{ id: 'i1', tipus: 'szoveg', tartalom: 'Egy dolog.' }] }) });
      if (e.allapot !== 200) hibak.push('az egyesítés: ' + e.allapot + ' ' + JSON.stringify(e.adat));

      // (3) a forrás leszármazottja alá: 400, és nem jön létre szerkesztési javaslat
      const c = await uj('C FORRÁS');
      const d = await uj('D FORRÁS');
      const unoka = await uj('D GYEREKE', d);
      const rossz = await hiv('/api/javaslat', { method: 'POST', body: JSON.stringify({
        javaslatTipus: 'Egyesites',
        erintettEntitasok: [{ entitasId: c, entitasTipus: 'Gondolat', muvelet: 'Egyesites' },
          { entitasId: d, entitasTipus: 'Gondolat', muvelet: 'Egyesites' }],
        egyesitesAdatok: { ujEntitasTipus: 'Gondolat', ujEntitasAdatok: { cim: 'ROSSZ HELY', szuloId: unoka, szuloTipus: 'Gondolat' } },
        indoklas: [{ id: 'i1', tipus: 'szoveg', tartalom: 'Kör.' }] }) });
      if (rossz.allapot !== 400 || !/leszármazott/.test(rossz.adat?.hiba ?? '')) hibak.push('a rossz hely: ' + rossz.allapot + ' ' + JSON.stringify(rossz.adat));

      const kep = await fut(hely, 'allapot');
      if (!/A KATEGÓRIA ÚJ LEÍRÁSA/.test(kep)) hibak.push('a kategória leírása nem látszik az állapotban');
      const oldal = await hiv('/api/pakli?darab=10&rendezes=hierarchikus&agazat=' + cel);
      const egyesitett = oldal.adat.kartyak.find((x) => x.cim === 'EGYESÍTETT' && x.tipus === 'Gondolat');   // (a szerkesztési javaslat kártyája is így hívják)
      if (egyesitett?.szulo !== cel) hibak.push('az egyesített szülője: ' + (egyesitett?.szulo ?? '(nincs a CÉL alatt)'));
      if (/ROSSZ HELY/.test(kep)) hibak.push('a rossz helyű szerkesztési javaslat mégis létrejött');
      if (hibak.length) throw new Error(hibak.join(' · '));
      return true;
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

// ⭐⭐ D133 (Csaba, 2026-12-05: „lehessen, módosítani, és csináljuk most”): a lapról a szerkesztési javaslat a gondolat TÍPUSÁT és
// KATEGÓRIÁIT is módosíthatja. A lap (a prototípus kódja) mindig küldi a kettőt, a mostanival kitöltve — a fordító csak az ELTÉRŐT veszi
// fel (a kategóriáknál a halmaz számít); ha semmi nem tér el, és más mező sincs, 400. A beküldés ugyanazt ellenőrzi, mint az
// elfogadás (nem kategória, négy kategória → 400). A parancssor: `besorol`.
// Rontás: (a) a fordító nem veszi fel a besorolást → bukik; (b) a változatlant is felveszi → bukik; (c) a beküldéskori ellenőrzés
// nélkül → bukik.
proba('⭐⭐ D133: a lapról a szerkesztési javaslat a gondolat TÍPUSÁT és KATEGÓRIÁIT is módosítja — csak az eltérő kerül bele, a rossz besorolást a beküldés elutasítja; a parancssor `besorol`-ja is',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'Próba koino');
      kiszolgalo = await feluletet(hely, 7433);
      const { hiv } = kiszolgalo;
      const gyors = { javaslatElfogadasiKuszob: 51, reszveteliAranyKuszob: 0, minimumDontesiIdo: 0, maximumDontesiIdo: 0 };
      const hibak = [];
      const kat = async (nev) => (await hiv('/api/kategoria', { method: 'POST', body: JSON.stringify({ nev, ...gyors }) })).adat?.kategoria?._id;
      const tip = async (nev) => (await hiv('/api/gondolatTipus', { method: 'POST', body: JSON.stringify({ nev, ...gyors }) })).adat?.gondolatTipus?._id;
      const K1 = await kat('Gyümölcs');
      const K2 = await kat('Kert');
      const K3 = await kat('Konyha');
      const K4 = await kat('Piac');
      const T1 = await tip('Ismeret');
      const T2 = await tip('Kérdés');
      const g = (await hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim: 'ALMA', ...gyors, gondolatTipusId: T1, kategoriaIds: [K1] }) })).adat?.data?._id;
      const javasol = (modositasAdatok) => hiv('/api/javaslat', { method: 'POST', body: JSON.stringify({ javaslatTipus: 'Modositas',
        erintettEntitasok: [{ entitasId: g, entitasTipus: 'Gondolat', muvelet: 'Modositas', modositasAdatok }],
        indoklas: [{ id: 'i1', tipus: 'szoveg', tartalom: 'Besorolás.' }] }) });
      const kartya = async (cim, gondolatE = true) => (await hiv('/api/pakli?darab=50&rendezes=ido&irany=csokkeno')).adat?.kartyak
        ?.find((x) => x.cim === cim && (x.tipus === 'Gondolat') === gondolatE);   // (a szerkesztési javaslat kártyáját is így hívják)
      const azon = (b) => b?.azonosito ?? b?.id ?? b?._id ?? null;
      const besorolasa = async (cim) => {
        const k = await kartya(cim);
        return { t: azon(k?.gondolatTipus), k: (k?.kategoriak ?? []).map(azon).sort().join() };
      };

      // (1) a cím, a típus és a kategóriák együtt — a prototípus alakjában
      const a = await javasol({ cim: 'ALMA ÚJ', gondolatTipusId: T2, kategoriaIds: [K2, K3] });
      if (a.allapot !== 200) hibak.push('(1) a beküldés: ' + a.allapot + ' ' + JSON.stringify(a.adat));
      const b1 = await besorolasa('ALMA ÚJ');
      if (b1.t !== T2 || b1.k !== [K2, K3].sort().join()) hibak.push('(1) a besorolás: ' + JSON.stringify(b1));
      // (2) a változatlan besorolás (más sorrendben is) nem kerül a szerkesztési javaslatba — csak a cím
      const b = await javasol({ cim: 'ALMA MÁSIK', gondolatTipusId: T2, kategoriaIds: [K3, K2] });
      const jk = await kartya('ALMA MÁSIK', false);
      const v2 = jk?.javaslat?.erintettek?.[0]?.valtozas ?? jk?.erintettek?.[0]?.valtozas ?? jk?.javaslat?.valtozas ?? null;
      if (b.allapot !== 200 || !v2 || 'gondolatTipus' in v2 || 'kategoriak' in v2) hibak.push('(2) a változatlan: ' + b.allapot + ' ' + JSON.stringify(v2));
      // (3) csak a változatlan besorolás, más mező nélkül: 400
      const c = await javasol({ gondolatTipusId: T2, kategoriaIds: [K2, K3] });
      if (c.allapot !== 400) hibak.push('(3) a semmit-sem-változtató: ' + c.allapot);
      // (4) a beküldés ellenőriz: a gondolat maga nem kategória; négy kategória
      const d = await javasol({ kategoriaIds: [g] });
      if (d.allapot !== 400 || !/nem kategória/.test(d.adat?.hiba ?? '')) hibak.push('(4) nem kategória: ' + d.allapot + ' ' + JSON.stringify(d.adat));
      const e = await javasol({ kategoriaIds: [K1, K2, K3, K4] });
      if (e.allapot !== 400 || !/legfeljebb 3/.test(e.adat?.hiba ?? '')) hibak.push('(4) négy kategória: ' + e.allapot + ' ' + JSON.stringify(e.adat));
      // (5) a parancssor: a típus ki, a kategória egy
      const ki = await fut(hely, 'besorol', g, 'tipus=nincs', 'kategoriak=' + K4, 'csak egy');
      if (!/Szerkesztési javaslat beadva/.test(ki)) hibak.push('(5) a parancs: ' + ki.slice(-200));
      const b5 = await besorolasa('ALMA MÁSIK');
      if (b5.t !== null || b5.k !== K4) hibak.push('(5) a parancs után: ' + JSON.stringify(b5));
      if (hibak.length) throw new Error(hibak.join(' · '));
      return true;
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

// ⛔⛔ D133 (8. — Csaba, 2026-12-05: „Csak gondolat”): KATEGÓRIÁT NEM LEHET EGYESÍTENI. A beolvadó kategória azonosítója a gondolataiból
// eltűnt volna (nem kerültek át a megmaradóba) — ezért a kategória-egyesítés megszűnt: a lap nem kínálja, a beküldés 400, a parancssor
// `egyesit`-je hibát ad (és a szabály-réteg az elfogadáskor kivételnek veszi — `szabalyProba.js`). ⭐ És a TÖRÖLT kategória a gondolat
// besorolásában (a gondolat az azonosítóját őrzi, a kártya nem mutatja): a lap a látott kategóriákat küldi — a fordító a halott
// azonosítót nem számolja, így egy puszta címjavítás nem lesz besorolás-változás.
// Rontás: (a) a beküldés ellenőrzése nélkül → (1) bukik; (b) a parancssor ellenőrzése nélkül → (3) bukik; (c) a fordító a halottat is
// számolja → (4) bukik.
proba('⛔⛔ D133 (8.): KATEGÓRIÁT NEM LEHET EGYESÍTENI (csak gondolatot) — a lapról 400, a parancssor `egyesit`-je hibát ad, két gondolaté átmegy; és a törölt kategória a puszta címjavítást nem teszi besorolás-változássá',
  async () => {
    const hely = await ujKeszulek();
    let kiszolgalo = null;
    try {
      await fut(hely, 'koino', 'Próba koino');
      kiszolgalo = await feluletet(hely, 7434);
      const { hiv } = kiszolgalo;
      const gyors = { javaslatElfogadasiKuszob: 51, reszveteliAranyKuszob: 0, minimumDontesiIdo: 0, maximumDontesiIdo: 0 };
      const hibak = [];
      const indoklas = [{ id: 'i1', tipus: 'szoveg', tartalom: 'Próba.' }];
      const kat = async (nev) => (await hiv('/api/kategoria', { method: 'POST', body: JSON.stringify({ nev, ...gyors }) })).adat?.kategoria?._id;
      const gon = async (cim, kategoriaIds = []) => (await hiv('/api/gondolat', { method: 'POST',
        body: JSON.stringify({ cim, ...gyors, kategoriaIds }) })).adat?.data?._id;
      const K1 = await kat('Gyümölcs');
      const K2 = await kat('Kert');
      const K3 = await kat('Konyha');
      const G1 = await gon('ALMA', [K1, K3]);
      const G2 = await gon('KÖRTE');
      const egyesites = (a, b, tipus) => hiv('/api/javaslat', { method: 'POST', body: JSON.stringify({ javaslatTipus: 'Egyesites',
        erintettEntitasok: [{ entitasId: a, entitasTipus: tipus, muvelet: 'Egyesites' }, { entitasId: b, entitasTipus: tipus, muvelet: 'Egyesites' }],
        egyesitesAdatok: { ujEntitasTipus: tipus, ujEntitasAdatok: { cim: 'EGYESÍTETT', nev: 'EGYESÍTETT' } }, indoklas }) });

      // (1) két kategória a lapról: 400
      const k = await egyesites(K1, K2, 'Kategoria');
      if (k.allapot !== 400 || !/csak gondolatot/.test(k.adat?.hiba ?? '')) hibak.push('(1) két kategória: ' + k.allapot + ' ' + JSON.stringify(k.adat));
      // (3) a parancssor `egyesit`-je: hibát ad, és nem születik szerkesztési javaslat
      const ki = await fut(hely, 'egyesit', K1 + ',' + K2, 'Kert és gyümölcs').catch((h) => String(h?.message ?? h));
      if (!/Egyesíteni csak gondolatot lehet/.test(ki) || /Szerkesztési javaslat beadva/.test(ki)) hibak.push('(3) a parancs: ' + ki.slice(-240));
      const kartyak = async () => (await hiv('/api/pakli?darab=50&rendezes=ido&irany=csokkeno')).adat?.kartyak ?? [];
      if ((await kartyak()).some((x) => x.cim === 'Kert és gyümölcs' || x.cim === 'EGYESÍTETT')) hibak.push('(1)/(3) mégis született egyesítés');

      // (4) a TÖRÖLT kategória: a K3 törlése (a gyors küszöbökkel azonnal elfogadva) — az ALMA kártyája csak a K1-et mutatja
      const t = await hiv('/api/javaslat', { method: 'POST', body: JSON.stringify({ javaslatTipus: 'Torles',
        erintettEntitasok: [{ entitasId: K3, entitasTipus: 'Kategoria', muvelet: 'Torles' }], indoklas }) });
      const alma = async (cim) => (await kartyak()).find((x) => x.cim === cim && x.tipus === 'Gondolat');
      const azon = (b) => b?.azonosito ?? b?.id ?? b?._id ?? null;
      const latott = (await alma('ALMA'))?.kategoriak?.map(azon) ?? null;
      if (t.allapot !== 200 || latott?.join() !== K1) hibak.push('(4) a törlés után a kártya: ' + t.allapot + ' ' + JSON.stringify(latott));
      // a lap a LÁTOTT kategóriákat küldi vissza (a K1-et) — a szerkesztési javaslatba csak a cím kerül
      const m = await hiv('/api/javaslat', { method: 'POST', body: JSON.stringify({ javaslatTipus: 'Modositas',
        erintettEntitasok: [{ entitasId: G1, entitasTipus: 'Gondolat', muvelet: 'Modositas',
          modositasAdatok: { cim: 'ALMA ÚJ', gondolatTipusId: null, kategoriaIds: [K1] } }], indoklas }) });
      const jk = (await kartyak()).find((x) => x.cim === 'ALMA ÚJ' && x.tipus !== 'Gondolat');
      const v = jk?.javaslat?.erintettek?.[0]?.valtozas ?? jk?.erintettek?.[0]?.valtozas ?? jk?.javaslat?.valtozas ?? null;
      if (m.allapot !== 200 || !v || 'kategoriak' in v || 'gondolatTipus' in v) hibak.push('(4) a címjavítás: ' + m.allapot + ' ' + JSON.stringify(v));

      // (2) két gondolat egyesítése átmegy (a próba nem vak) — a végén, hogy az ALMA a (4)-ben még meglegyen
      const g = await egyesites(G1, G2, 'Gondolat');
      if (g.allapot !== 200) hibak.push('(2) két gondolat: ' + g.allapot + ' ' + JSON.stringify(g.adat));
      if (hibak.length) throw new Error(hibak.join(' · '));
      return true;
    } finally {
      if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
      await rm(hely, { recursive: true, force: true });
    }
  });

proba('⭐ A KERESÉS megtalálja az entitást — és a találat-szám FELÜLRŐL KORLÁTOS (D101 ⑤: típusonként, és ág-szűrve)', async () => {
  const hely = await ujKeszulek();
  let kiszolgalo = null;
  try {
    await fut(hely, 'koino', 'Próba koino');
    // ⭐ A kereső-réteg ⑦ óta a felület a háttérben a hálózaton is keres — itt DHT nélkül (a próba a helyi alját méri).
    kiszolgalo = await feluletet(hely, 7488, { KOINO_DHT_BELEPOK: 'nincs' });
    const { hiv } = kiszolgalo;

    // ⚠️ Több entitás, mint a korlát — különben a próba VAK lenne (ugyanaz a tanulság,
    // mint a pakli `MAX_DARAB`-jánál: a korlátot csak fölötte lehet mérni).
    for (let i = 0; i < 25; i++) {
      await hiv('/api/gondolat',
        { method: 'POST', body: JSON.stringify({ cim: 'KERESHETŐ ' + i, kezdoTudatpont: 10 }) });
    }

    const talalt = await hiv('/api/kereses?q=' + encodeURIComponent('KERESHETŐ'));
    const husz = await hiv('/api/kereses?q=' + encodeURIComponent('KERESHETŐ') + '&tipusok=Gondolat,Kategoria,GondolatTipus&limit=20');
    const semmi = await hiv('/api/kereses?q=' + encodeURIComponent('nincs-ilyen-sehol'));
    const ures = await hiv('/api/kereses?q=');
    // ⭐ D101 ⑤: ág-szűrve (a kártya menüjének Keresése) — csak az ág alattiak
    const egyik = talalt.adat.talalatok[0]?.entitasId;
    const gyerek = (await hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim: 'KERESHETŐ gyerek', szuloId: egyik, kezdoTudatpont: 5 }) })).adat?.data?._id;
    const ag = await hiv('/api/kereses?q=' + encodeURIComponent('KERESHETŐ') + '&limit=20&agEntitasId=' + egyik);

    // ⭐ D101 ⑤: a prototípus korlátja — típusonként alapból 10, a modál 20-at kér (a 25-ből)
    return talalt.adat.talalatok.length === 10 && husz.adat.talalatok.length === 20
      && talalt.adat.talalatok.every((t) => t.entitasId && t.entitasTipus && t.cim)
      && /ismert \d+ entitás címében/.test(talalt.adat.koinoMegjegyzes ?? '')
      && ag.adat.talalatok.map((t) => t.entitasId).sort().join() === [egyik, gyerek].sort().join()
      && semmi.adat.talalatok.length === 0
      && ures.adat.talalatok.length === 0;
  } finally {
    if (kiszolgalo) { kiszolgalo.folyamat.kill(); await varj(500); }
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐⭐ A FÁJL-KÉRELEM EGY VALÓDI BULIN (5.7 / a szállítás)
// ===================================
//
// ⛔⛔ EZ A PRÓBA EGY VALÓDI PROTOKOLL-HIBÁT FOGOTT MEG, amit modul-próba nem talált
// volna meg. Elsőre a fájl-kör feltétele a **saját** kérelem meglétéhez kötődött — a
// figyelő (akinek nincs kérelme) tehát **küldött, de nem olvasott**, és az üzenet bent
// maradt a sorban. ⚠️ A hiba NEM a fájl-rétegnél jelentkezett, hanem később:
// *„Várt üzenet: CIMEK, érkezett: FAJLOK"*.
//
// ⭐ **Egy protokoll-lépés feltétele csak olyan dolog lehet, amit MINDKÉT fél ugyanúgy
// lát** — itt a két képesség-jelzés együtt.
//
// ⚠️ ÉS EGY TULAJDONSÁG, AMI A MÉRÉSBŐL DERÜLT KI: a fájl-felderítés **egy bulival
// később** jár, mint az esemény-csere — hiszen nem lehet olyan fájlról kérdezni, amiről
// még nem tudom, hogy létezik. *Ez nem hiba, hanem a sorrend következménye.*

proba('⭐⭐⭐ A BULIN KIDERÜL, KINÉL VAN MEG a hiányzó fájl', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7521;
  let figyelo = null;
  let felulet = null;
  try {
    await fut(gazda, 'koino', 'Próba koino');
    await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

    // ----- A gazda feltölt egy képet, és készít hozzá egy gondolatot -----
    felulet = await feluletet(gazda, 7522);
    const png = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489'
      + '0000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082', 'hex');
    const fel = await felulet.hiv('/api/feltoltes/kep',
      { method: 'POST', body: JSON.stringify({ adat: png.toString('base64') }) });
    await felulet.hiv('/api/gondolat', {
      method: 'POST',
      body: JSON.stringify({
        cim: 'KÉPES GONDOLAT', kezdoTudatpont: 50,
        szoveg: [{ id: 'b1', tipus: 'kep', url: fel.adat.url }]
      })
    });
    felulet.folyamat.kill(); felulet = null; await varj(500);

    // ----- A vendég kétszer cserél -----
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(2000);

    // ⚠️ AZ ELSŐ KÖRBEN a vendég még nem tud a képről (az események most érkeznek).
    const elso = await fut(vendeg, 'csere', '127.0.0.1', String(port));
    if (!/kaptam \d+ új eseményt/.test(elso)) return false;

    // ⭐ A MÁSODIK KÖRBEN már kérdez — és megtudja, hogy a gazdánál megvan.
    //
    // ⚠️ EZ A PRÓBA A FELDERÍTÉST méri, nem az átvitelt: azt, hogy a **bulin kiderül**,
    // kinél van meg. *(Korábban azt is állította, hogy a fájl hiányzó MARAD — és amikor az
    // átvitel megépült, ez helyesen bukott. A próba a tárgyához igazodott, nem fordítva.)*
    const masodik = await fut(vendeg, 'csere', '127.0.0.1', String(port));
    return /fájlról tudom meg, hogy nála megvan/.test(masodik);
  } finally {
    if (felulet) felulet.folyamat.kill();
    if (figyelo) { figyelo.kill(); await varj(1000); }
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

proba('⛔ A fájl-kör NEM akasztja meg a rendes cserét (a két réteg külön él — D3)', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7523;
  let figyelo = null;
  try {
    await fut(gazda, 'koino', 'Próba koino');
    await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)
    await fut(gazda, 'gondolat', 'KÉP NÉLKÜLI GONDOLAT');

    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(2000);

    // ⚠️ Fájl SEHOL nincs — a csere-körnek ettől ugyanúgy végig kell mennie, és a
    // MÁSODIK körnek is (ahol a fájl-kérdés elhangzana, ha lenne mit kérdezni).
    await fut(vendeg, 'csere', '127.0.0.1', String(port));
    const masodik = await fut(vendeg, 'csere', '127.0.0.1', String(port));

    const kep = await fut(vendeg, 'allapot');
    return /Csere kész/.test(masodik) && /KÉP NÉLKÜLI GONDOLAT/.test(kep);
  } finally {
    if (figyelo) { figyelo.kill(); await varj(1000); }
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐⭐ A BÁJTOK MEGÉRKEZNEK (5.7 / B) — a teljes kör két készüléken
// ===================================
//
// ⭐ EZ A SZÁLLÍTÁS VÉGE: felderítés a bulin → kérelem → a bájtok. A fájl **több
// szeletben** jön (64 KB-onként), és a lezárás **újra lenyomatol** — csak akkor kerül a
// végleges nevére, ha a bájtok azt adják ki.
//
// ⚠️ EGY MÉRÉSI CSAPDA, AMI ENGEM IS BECSAPOTT: a birtoklás-jegyzet a társat
// `hoszt:port` alakban jegyzi meg. Ha a próba minden körben MÁS porton indítja a
// figyelőt, a jegyzet a **régi** portot őrzi, és az átvitel egy halott címre megy.
// *Ezért fut ez a próba végig EGYETLEN porton.*

proba('⭐⭐⭐ A KÉP MEGÉRKEZIK A MÁSIK KÉSZÜLÉKRE — több szeletben, bájtra azonosan',
  async () => {
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const port = 7541;
    let figyelo = null;
    let felulet = null;
    try {
      await fut(gazda, 'koino', 'Próba koino');
      await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

      // ----- Egy TÖBB SZELETNYI kép (150 KB ≈ 3 szelet) -----
      felulet = await feluletet(gazda, 7542);
      const fej = Buffer.from(
        '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489', 'hex');
      const kep = Buffer.concat([fej, Buffer.alloc(150 * 1024, 7),
        Buffer.from('0000000049454e44ae426082', 'hex')]);

      const fel = await felulet.hiv('/api/feltoltes/kep',
        { method: 'POST', body: JSON.stringify({ adat: kep.toString('base64') }) });
      await felulet.hiv('/api/gondolat', {
        method: 'POST',
        body: JSON.stringify({
          cim: 'NAGY KÉPES GONDOLAT', kezdoTudatpont: 50,
          szoveg: [{ id: 'b1', tipus: 'kep', url: fel.adat.url }]
        })
      });
      felulet.folyamat.kill(); felulet = null; await varj(500);

      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(2000);

      // 1. kör: az események · 2. kör: a kérdés, majd A BÁJTOK — ugyanazon a résen (D69/2:
      // a fájl a randevún jön, nem egy kör utáni TCP-hívással).
      // ⭐ D72 (2026-09-26): a gondolat SZÖVEGE is külön darab — a 2. körben előbb a szöveg jön,
      // és ⭐ UGYANABBAN A RANDEVÚBAN a benne hivatkozott kép is (`ujKerhetok`): tehát 2 fájl.
      // *Ha a kép egy körrel később jönne, itt 1 állna — a próba épp ezt a késést fogja meg.*
      await fut(vendeg, 'csere', '127.0.0.1', String(port));
      const masodik = await fut(vendeg, 'csere', '127.0.0.1', String(port));
      if (!/fájlok a résen: 2 megjött/.test(masodik)) {
        throw new Error('a 2. csere nem hozta a szöveget ÉS a képet: '
          + masodik.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ').slice(-400));
      }

      // ⭐ ÉS A LÉNYEG: a vendégnél megvan, és BÁJTRA ugyanaz.
      const fajlok = await fut(vendeg, 'fajlok');
      const nala = await readFile(
        join(await koinoMappa(vendeg), 'fajlok', fel.adat.lenyomat));

      return /2 \/ 2 megvan/.test(fajlok)
        && Buffer.from(nala).equals(kep);
    } finally {
      if (felulet) felulet.folyamat.kill();
      if (figyelo) { figyelo.kill(); await varj(1000); }
      await rm(gazda, { recursive: true, force: true });
      await rm(vendeg, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ D84/1 (a bekapcsolás): A TÖRZS KORLÁTJA — a fájlt csak a vállaló szolgálja ki (2026-10-09)
// ===================================
//
// A gazda képes gondolatot ír (G), a vendég megkapja az eseményeit, és pontot tesz rá (vállalja — kéri a törzsét). Aztán a
// gazda leveszi a pontját: G-t már nem vállalja. ⭐ „Alap” módban a gazda a törzset (a szöveg-darabot és a képet) NEM adja
// ki — az a vállalóé; „mindent” módban (D83/2) kiadja. Viselkedést mérünk: a vendég lemezén van-e a kép.
proba('⭐⭐ D84/1: a TÖRZSET csak a vállaló szolgálja ki — a pontját levevő gazda „alap” módban nem adja, „mindent” módban igen',
  async () => {
    const futas = async (mod, port, fport) => {
      const gazda = await ujKeszulek();
      const vendeg = await ujKeszulek();
      let figyelo = null, felulet = null;
      try {
        await fut(gazda, 'koino', 'Törzs', 'próba', TAGOSITO);
        felulet = await feluletet(gazda, fport);
        const fej = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489', 'hex');
        const kep = Buffer.concat([fej, Buffer.alloc(4 * 1024, 7), Buffer.from('0000000049454e44ae426082', 'hex')]);
        const fel = await felulet.hiv('/api/feltoltes/kep', { method: 'POST', body: JSON.stringify({ adat: kep.toString('base64') }) });
        await felulet.hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'KÉPES', kezdoTudatpont: 50,
          szoveg: [{ id: 'b1', tipus: 'kep', url: fel.adat.url }] }) });
        felulet.folyamat.kill(); felulet = null; await varj(500);
        await fut(gazda, 'kivisz', join(gazda, 'mind.jsonl'));
        await fut(vendeg, 'behoz', join(gazda, 'mind.jsonl'));
        const g = (await readFile(join(gazda, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x))
          .find((e) => e.tipus === 'GondolatLetrehozas').azonosito.slice(0, 8);
        await fut(vendeg, 'pont', g, '5');                    // a vendég vállalja — kéri a törzsét
        await fut(gazda, 'pont', g, '0');                     // a gazda már nem vállalja
        figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
          env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '', KOINO_KISZOLGALAS: mod }, stdio: 'ignore' });
        await varj(1500);
        await fut(vendeg, 'csere', '127.0.0.1', String(port), { KOINO_KISZOLGALAS: 'alap' });
        await fut(vendeg, 'csere', '127.0.0.1', String(port), { KOINO_KISZOLGALAS: 'alap' });
        return !!(await readFile(join(await koinoMappa(vendeg), 'fajlok', fel.adat.lenyomat)).catch(() => null));
      } finally {
        if (felulet) felulet.folyamat.kill();
        if (figyelo) { figyelo.kill(); await varj(800); }
        await rm(gazda, { recursive: true, force: true });
        await rm(vendeg, { recursive: true, force: true });
      }
    };
    const alap = await futas('alap', 7680, 7682);
    const mindent = await futas('mindent', 7681, 7683);
    const ki = { alapNemAdja: !alap, mindentAdja: mindent };
    if (!Object.values(ki).every(Boolean)) process.stdout.write('  törzs — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + '\n');
    return Object.values(ki).every(Boolean);
  });

// ===================================
// ⛔⛔⛔ …ÉS AZ ŐRJÁRAT IS ELHOZZA — KÉZ NÉLKÜL (2026-09-14)
// ===================================
//
// ⛔ EZ A PRÓBA EGY VALÓDI HIÁNY MIATT SZÜLETETT, amit egy átnézés talált: a fenti próba
// **kézzel gépelt `csere` parancsot** használ — és mérve, az őrjárat (a CLAUDE.md szerint
// „a valódi üzemmód") a `csereVonalon` **hetedik paraméterét nem adta át**, a kör után
// pedig nem hozta el a bájtokat. *Vagyis a fájl-szállítás teljes lánca csak akkor futott,
// ha valaki odaült a géphez.*
//
// ⚠️ ÉS A LÉNYEG: EZT EGYETLEN MEGLÉVŐ PRÓBA SEM VETTE ÉSZRE — a fenti kép-próba is zöld
// volt végig, mert kézzel cserélt. *Amit csak kézi paranccsal mérünk, arról nem tudjuk,
// hogy magától is megtörténik-e.*
//
// ⚠️ KÉT KÖR KELL: a fájl-felderítés **egy bulival később jár**, mint az esemény-csere —
// nem lehet olyan fájlról kérdezni, amiről még nem tudom, hogy létezik. Ezért fut az
// őrjárat rövid (3 mp-es) körökkel, és ezért várunk többet egy körnél.

proba('⭐⭐⭐ AZ ŐRJÁRAT MAGÁTÓL ELHOZZA A KÉPET — kézi parancs nélkül', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7546;
  let figyelo = null, felulet = null, orjarat = null;
  try {
    await fut(gazda, 'koino', 'Próba koino');
    await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

    // Egy egyszeletnyi kép — a több szeletet a fenti próba méri.
    felulet = await feluletet(gazda, 7547);
    const fej = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489', 'hex');
    const kep = Buffer.concat([fej, Buffer.alloc(20 * 1024, 11),
      Buffer.from('0000000049454e44ae426082', 'hex')]);

    const fel = await felulet.hiv('/api/feltoltes/kep',
      { method: 'POST', body: JSON.stringify({ adat: kep.toString('base64') }) });
    await felulet.hiv('/api/gondolat', {
      method: 'POST',
      body: JSON.stringify({
        cim: 'ŐRJÁRATOS KÉPES GONDOLAT', kezdoTudatpont: 50,
        szoveg: [{ id: 'b1', tipus: 'kep', url: fel.adat.url }]
      })
    });
    felulet.folyamat.kill(); felulet = null; await varj(500);

    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(2000);

    // A vendég egyetlen kézi tette: felveszi a társat. ⭐ Innentől kéz nem érinti.
    await fut(vendeg, 'tars', '127.0.0.1', String(port));

    let kimenet = '';
    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7548'], {
      env: { ...process.env, KOINO_ADAT: vendeg, KOINO_NAPLO: '' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    orjarat.stdout.on('data', (d) => { kimenet += d; });
    orjarat.stderr.on('data', (d) => { kimenet += d; });

    await varj(14000);                       // ~4 kör: az elsőn az események, utána a fájl
    orjarat.kill(); orjarat = null;
    await varj(1000);

    // ⚠️ HA BUKIK, MEGNEVEZI MAGÁT (D19): az őrjárat naplója mondja meg, a rés nem nyílt-e
    // meg, vagy megnyílt, de a fájl nem jött át.
    // ⭐ D72: a szöveg-darab és a kép UGYANABBAN a randevúban jön — 2 fájl.
    if (!/fájlok a résen: 2 megjött/.test(kimenet)) {
      throw new Error('a szöveg és a kép nem jött meg együtt — az őrjárat naplója: '
        + kimenet.replace(/\s+/g, ' ').trim().slice(-900));
    }

    // ⭐ ÉS A LÉNYEG: a vendégnél megvan, BÁJTRA ugyanaz — magától.
    const nala = await readFile(join(await koinoMappa(vendeg), 'fajlok', fel.adat.lenyomat));
    return Buffer.from(nala).equals(kep);
  } finally {
    if (felulet) felulet.folyamat.kill();
    if (orjarat) orjarat.kill();
    if (figyelo) { figyelo.kill(); await varj(1000); }
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D114 (T2 (B), 2026-10-19): AZ ŐRJÁRAT A BEFEJEZETLEN FÁJL TOVÁBBI TARTÓJÁT IS FELHÍVJA
// ===================================
//
// A vendégnek egy nagy kép félúton maradt (a részleges mappában az első szelet), és a birtoklás jegyzete szerint a gazda tartja
// (a tábla-aláírójával és a címével). A vendég őrjáratának MÁS célja nincs (se társ, se kötés): a gazdát csak az aktív
// forrás-gyűjtés hívhatja fel. Viselkedést mérünk: a kép a vendég lemezén, bájtra. Rontás: az aktív gyűjtés üres → a gazdát
// senki nem hívja → a kép nem jön meg → bukik.
proba('⭐⭐ D114 (T2 (B)): az őrjárat a BEFEJEZETLEN fájl ismert tartóját is felhívja — más cél nélkül is megjön a kép, bájtra', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7751;
  let figyelo = null, felulet = null, orjarat = null;
  try {
    await fut(gazda, 'koino', 'Próba koino');
    await taggaTesziKeszulek(gazda, vendeg);
    felulet = await feluletet(gazda, 7752);
    const fej = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489', 'hex');
    const kep = Buffer.concat([fej, Buffer.alloc(200 * 1024, 5), Buffer.from('0000000049454e44ae426082', 'hex')]);
    const fel = await felulet.hiv('/api/feltoltes/kep', { method: 'POST', body: JSON.stringify({ adat: kep.toString('base64') }) });
    await felulet.hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'NAGY KÉP, FÉLÚTON', kezdoTudatpont: 50,
      szoveg: [{ id: 'b1', tipus: 'kep', url: fel.adat.url }] }) });
    felulet.folyamat.kill(); felulet = null; await varj(500);
    // A vendég a kézi úton megkapja az eseményeket és a szöveg-darabot (benne a kép hivatkozása) — a képet nem.
    await fut(gazda, 'kivisz', join(gazda, 'mind.jsonl'));
    await fut(vendeg, 'behoz', join(gazda, 'mind.jsonl'));
    const l = fel.adat.lenyomat;
    // A kép félúton: az első szelet a részleges mappában (egy megszakadt korábbi letöltés).
    await mkdir(join(await koinoMappa(vendeg), 'fajlok', 'reszleges', l), { recursive: true });
    await writeFile(join(await koinoMappa(vendeg), 'fajlok', 'reszleges', l, '0'), kep.subarray(0, 64 * 1024));

    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore' });
    await varj(2000);
    // A birtoklás jegyzete: a gazda tartja (a tábla-aláírójával és a címével — ahogy egy korábbi csere feljegyezte).
    const alairo = JSON.parse(await readFile(join(gazda, 'tabla-kulcs.json'), 'utf8')).alairoNyilvanos;
    await writeFile(join(await koinoMappa(vendeg), 'fajlbirtoklas.json'), JSON.stringify({
      [l]: { tarsak: { [alairo]: Date.now() }, cimek: { [alairo]: '127.0.0.1:' + port } } }));

    let kimenet = '';
    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7753'], {
      env: { ...process.env, KOINO_ADAT: vendeg, KOINO_NAPLO: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
    orjarat.stdout.on('data', (d) => { kimenet += d; });
    orjarat.stderr.on('data', (d) => { kimenet += d; });
    const nala = async () => readFile(join(await koinoMappa(vendeg), 'fajlok', l)).catch(() => null);
    // ⭐ A megjött fájl jegyzete törlődik (a tanulság tárgytalan — a `koino.js` forrás-tudása).
    const jegyzetben = async () => !!JSON.parse(await readFile(join(await koinoMappa(vendeg), 'fajlbirtoklas.json'), 'utf8').catch(() => '{}'))[l];
    const kezd = Date.now();
    while (Date.now() - kezd < 20000 && (!(await nala()) || await jegyzetben())) await varj(500);
    orjarat.kill(); orjarat = null;
    await varj(800);
    const megjott = await nala();
    if (!megjott) {
      throw new Error('a félúton maradt kép nem jött meg — az őrjárat naplója: '
        + kimenet.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ').trim().slice(-700));
    }
    return /fájl-forrást is hívok/.test(kimenet) && Buffer.from(megjott).equals(kep) && !(await jegyzetben());
  } finally {
    if (felulet) felulet.folyamat.kill();
    if (orjarat) orjarat.kill();
    if (figyelo) { figyelo.kill(); await varj(1000); }
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ⭐ D109 (KK4) a fájl-randevún, a bekötés — a D114 átvizsgálásának lelete: a csere a kereten volt, a randevú kiküldött
// fájl-bájtjai nem könyvelődtek. Viselkedést mérünk: a gazda keret-állása (`keret.json`) a kiküldött kép után. Rontás: a
// randevú nem kapja a keretet → csak a csere bájtjai → bukik.
proba('⭐ D109 (KK4): a fájl-randevú kiküldött bájtjai a kiszolgálási kereten — a gazda keret-állásában a kép is ott van', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7754;
  let figyelo = null, felulet = null;
  try {
    await fut(gazda, 'koino', 'Próba koino');
    await taggaTesziKeszulek(gazda, vendeg);
    felulet = await feluletet(gazda, 7755);
    const fej = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489', 'hex');
    const kep = Buffer.concat([fej, Buffer.alloc(150 * 1024, 9), Buffer.from('0000000049454e44ae426082', 'hex')]);
    const fel = await felulet.hiv('/api/feltoltes/kep', { method: 'POST', body: JSON.stringify({ adat: kep.toString('base64') }) });
    await felulet.hiv('/api/gondolat', { method: 'POST', body: JSON.stringify({ cim: 'KERETES KÉP', kezdoTudatpont: 50,
      szoveg: [{ id: 'b1', tipus: 'kep', url: fel.adat.url }] }) });
    felulet.folyamat.kill(); felulet = null; await varj(500);
    await fut(gazda, 'kivisz', join(gazda, 'mind.jsonl'));
    await fut(vendeg, 'behoz', join(gazda, 'mind.jsonl'));
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore' });
    await varj(2000);
    const ki = await fut(vendeg, 'csere', '127.0.0.1', String(port));
    const megjott = await readFile(join(await koinoMappa(vendeg), 'fajlok', fel.adat.lenyomat)).catch(() => null);
    await varj(500);
    const allas = JSON.parse(await readFile(join(await koinoMappa(gazda), 'keret.json'), 'utf8').catch(() => '{}'));
    const bajt = allas.osszes?.bajt ?? 0;
    if (!megjott) throw new Error('a kép nem jött meg — a csere: ' + ki.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ').slice(-400));
    if (bajt < kep.length) process.stdout.write('  a gazda keret-állása: ' + bajt + ' bájt (a kép ' + kep.length + ')\n');
    return Buffer.from(megjott).equals(kep) && bajt >= kep.length;
  } finally {
    if (felulet) felulet.folyamat.kill();
    if (figyelo) { figyelo.kill(); await varj(1000); }
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KOPOGÁS SAJÁT ÜTEME (41., 45., 80. mérés — 2026-10-19)
// ===================================
//
// A rés csak egyidejű kopogásra nyílik, tehát a kopogásnak minden percfordulón ott kell lennie. A tábla és a házimunka eddig
// SORBAN futott utána, és ha túlnyúlt a következő percfordulón, az az ablak kimaradt. A próba egy lassú hátteret utánoz
// (`KOINO_HATTER_KESLELTETES` = 9 mp) 6 mp-es ablakokkal: a kör kezdetét a `csere.json` mondja meg. Rontás: a kör megvárja a
// hátteret → csak minden második ablakban indul → bukik.
proba('⭐⭐ a kopogás SAJÁT ütemben: a lassú háttér (tábla, házimunka) nem viszi el a percfordulót — a kör minden ablakban indul', async () => {
  const hely = await ujKeszulek();
  let orjarat = null;
  try {
    await fut(hely, 'koino', 'Ütem');
    let kimenet = '';
    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7756'], {
      env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', KOINO_HATTER_KESLELTETES: '9000' }, stdio: ['ignore', 'pipe', 'pipe'] });
    orjarat.stdout.on('data', (d) => { kimenet += d; });
    orjarat.stderr.on('data', (d) => { kimenet += d; });
    const kezdetek = [];
    const kezd = Date.now();
    while (Date.now() - kezd < 32000) {
      const a = JSON.parse(await readFile(join(await koinoMappa(hely), 'csere.json'), 'utf8').catch(() => '{}'));
      const k = a?.kor?.kezdet;
      if (Number.isFinite(k) && k !== kezdetek.at(-1)) kezdetek.push(k);
      await varj(250);
    }
    orjarat.kill(); orjarat = null;
    await varj(800);
    const kozok = kezdetek.slice(1).map((k, i) => k - kezdetek[i]);
    if (kezdetek.length < 5) process.stdout.write('  a körök közti idők (ms): ' + kozok.join(', ') + '\n');
    // 32 mp alatt 6 mp-es ablakokkal ~5–6 kör; ha a kör megvárná a 9 mp-es hátteret, minden második ablak kimaradna (~3).
    return kezdetek.length >= 5 && kozok.every((k) => k < 9000) && /körön át dolgozott/.test(kimenet);
  } finally {
    if (orjarat) orjarat.kill();
    await rm(hely, { recursive: true, force: true });
  }
});

// A kopogás saját üteme, 2. rész: egy halott címre kopogó kör az ablak VÉGÉIG kopog (a kopogás a fordulóig tart) — és a
// régi kör ilyenkor a következő percfordulót már elvesztette (a következő ablak a következő percre esett). A 80. mérés egy
// fordulóhoz közel induló első körnél mérte ugyanezt; egy forgalmas kör ismételt menetei is így járnak. Rontás: a csúszás
// tűrése 0 → minden második forduló kimarad → bukik.
proba('⭐⭐ a kopogás saját üteme: az ablak végéig kopogó kör után a következő forduló NEM vész el — a kör azonnal indul', async () => {
  const hely = await ujKeszulek();
  let orjarat = null;
  try {
    await fut(hely, 'koino', 'Ütem');
    await fut(hely, 'tars', '10.255.255.7', '7373');
    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7757'], {
      env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '' }, stdio: 'ignore' });
    const kezdetek = [];
    const kezd = Date.now();
    while (Date.now() - kezd < 32000) {
      const a = JSON.parse(await readFile(join(await koinoMappa(hely), 'csere.json'), 'utf8').catch(() => '{}'));
      const k = a?.kor?.kezdet;
      if (Number.isFinite(k) && k !== kezdetek.at(-1)) kezdetek.push(k);
      await varj(250);
    }
    orjarat.kill(); orjarat = null;
    await varj(800);
    const kozok = kezdetek.slice(1).map((k, i) => k - kezdetek[i]);
    if (kezdetek.length < 5) process.stdout.write('  a körök közti idők (ms): ' + kozok.join(', ') + '\n');
    return kezdetek.length >= 5 && kozok.slice(1).every((k) => k < 9000);
  } finally {
    if (orjarat) orjarat.kill();
    await rm(hely, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D116: A FELDERÍTETLEN RÉSZ — a darab a vonalon, a kérő lemezén és a felületén
// ===================================
//
// A (alapító) a felületen egy ágat ír: X alatt három gyerek, az elsőnek két unokája, az egyiknek egy dédunokája (X alatt 6).
// A `figyel` kiszolgál. D („alap” mód) két kérelmet tesz: a gyökér szintjét (egy szinten) és X legjobb két gyerekét. ⭐ A
// viselkedés: D lemezén X bemondásában ott az alatta lévők száma (6), a darab-minták átmentek (a tartó a gyerekek születését
// is küldte — `alattaEllenorzott`), a fejléc-tudásban X gyerekszáma (3); és D felülete X kártyáján kimondja, mi hiányzik
// (1 gyerek, 4 entitás), az első gyerekén is (2 gyerek, 3 entitás). Rontás: a kérő nem jegyzi a darabot → bukik; a tartó
// nem küldi a minta gyerekének születését → X fejléce elbukik → bukik; a felület nem kapja a fejléc-tudást → bukik.
proba('⭐⭐ D116: a felderítetlen rész — a darab a vonalon (mintákkal), a kérő lemezén, és a felület kártyáin', async () => {
  const a = await ujKeszulek();
  const d = await ujKeszulek();
  const PA = 7758, PF = 7759, PD = 7760;
  let fel = null, figyelo = null;
  try {
    await fut(a, 'koino', 'Darab', 'próba', TAGOSITO);
    fel = await feluletet(a, PF);
    const uj = async (cim, szuloId = null, pont = 10) => (await fel.hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim, kezdoTudatpont: pont, ...(szuloId ? { szuloId } : {}) }) })).adat?.data?._id;
    const X = await uj('Az ág', null, 50);
    const gy1 = await uj('Első gyerek', X, 30);
    await uj('Második gyerek', X, 20);
    await uj('Harmadik gyerek', X, 10);
    const u1 = await uj('Első unoka', gy1, 8);
    await uj('Második unoka', gy1, 6);
    await uj('Dédunoka', u1, 4);
    fel.folyamat.kill();
    fel = null;
    await varj(600);
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(PA)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
    await varj(1500);
    const kornyezet = { KOINO_KISZOLGALAS: 'alap' };
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const elso = tiszta(await fut(d, 'kerelem', 'fejlecek', 'gyoker', '127.0.0.1', String(PA), '10', kornyezet));
    const masodik = tiszta(await fut(d, 'kerelem', 'fejlecek', X, '127.0.0.1', String(PA), '2', kornyezet));
    figyelo.kill();
    figyelo = null;
    await varj(800);
    const bemondasok = JSON.parse(await readFile(join(await koinoMappa(d), 'osszpontok.json'), 'utf8').catch(() => '{}'));
    const tudas = JSON.parse(await readFile(join(await koinoMappa(d), 'fejlectudas.json'), 'utf8').catch(() => '{}'));
    fel = await feluletet(d, PD, kornyezet);
    const h = (await fel.hiv('/api/pakli/hierarchikus?entitas=' + X)).adat;
    const kartya = (az) => [...(h?.pakli ?? []), ...(h?.testverek ?? [])].find((k) => k.azonosito === az);
    const ki = {
      bemondas: bemondasok[X]?.alatta === 6 && bemondasok[gy1]?.alatta === 3,
      mintak: bemondasok[X]?.alattaEllenorzott > 0,
      gyerekszam: tudas[X]?.gy === 3,
      kartyaX: kartya(X)?.hiany?.gyerek === 1 && kartya(X).hiany.alatta === 4 && kartya(X).hiany.legalabb === false,
      kartyaGy1: kartya(gy1)?.hiany?.gyerek === 2 && kartya(gy1).hiany.alatta === 3
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  D116 — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ elso: elso.slice(-300), masodik: masodik.slice(-300), x: bemondasok[X], gy1: bemondasok[gy1],
          tudasX: tudas[X], kX: kartya(X)?.hiany, kGy1: kartya(gy1)?.hiany }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of [fel?.folyamat, figyelo]) if (f) f.kill();
    await varj(800);
    for (const m of [a, d]) await rm(m, { recursive: true, force: true });
  }
});

// ⚠️ ITT ÁLLT 2026-09-26-IG „A TÜRELEM ELJUT A VONALIG” (D68): hat forrás a birtoklás-jegyzetben,
// és a kör UTÁNI TCP-s elhozás 5 mp alatt feladta. ⛔ A D69/2 óta nincs TCP a készülékek
// között, és a több forrásból egy fájl az éles úton nem fut (Csaba vállalta az árát) — a
// próba tárgya megszűnt. A türelem-számítást a `fajlAtvitelProba.js` továbbra is méri.

// ===================================
// ⛔⛔ A KULCS KÉZI ÚTJA — ODA ÉS VISSZA (2026-09-15)
// ===================================
//
// Egy átnézés talált egy 4. szabály-hiányt, ugyanabból a fajtából, mint 2026-09-10-én: a
// `kulcsparVisszatoltese` MEGÉPÜLT és működött, de **egyetlen hívója sem volt** — se éles
// út, se próba. A program az első indításkor azt mondta: *„Mentsd el"* — és a mentett
// fájlt nem lehetett visszahozni vele.
//
// ⛔ És a mérés rosszabbat mutatott a puszta hiánynál: a `kulcsparBiztositasa` MINDEN
// parancs előtt lefut, tehát aki a mentett kulcsával próbálkozott, előbb kapott egy
// vadonatúj azonosságot — és ezt olvasta: *„Új kulcs készült — ez mostantól a
// személyazonosságod."* Igaz mondat a lehető legrosszabb pillanatban.

proba('⭐⭐⭐ A MENTETT KULCS VISSZAHOZHATÓ — és közben NEM születik új azonosság', async () => {
  const regi = await ujKeszulek();
  const uj = await ujKeszulek();
  const mentesFajl = join(regi, 'kulcsom.json');

  try {
    // 1. Az „elveszett" készülék azonossága, és a mentés.
    const eredeti = teljesAzonosito(await fut(regi, 'kulcs'));
    await fut(regi, 'mentes', mentesFajl);

    // 2. Az ÚJ készülék — mint egy frissen vett telefon.
    const vissza = await fut(uj, 'visszatolt', mentesFajl);

    // ⛔ EZ A SOR BUKTATJA A KORAI ÁG KIVÉTELÉT: ha a visszatöltés a kulcs-biztosítás
    // UTÁN futna, itt ott állna az „Új kulcs készült" — és a mentés hiába jött volna.
    if (vissza.includes('Új kulcs készült')) return false;
    if (!vissza.includes('visszatöltve')) return false;

    // 3. ⭐ A BIZONYÍTÉK: a készülék MOSTANTÓL ugyanaz az e-ember.
    const mostani = teljesAzonosito(await fut(uj, 'kulcs'));
    return eredeti !== null && mostani === eredeti;
  } finally {
    await rm(regi, { recursive: true, force: true });
    await rm(uj, { recursive: true, force: true });
  }
});

proba('⛔ MEGLÉVŐ azonosságot csak KIMONDOTT engedéllyel ír felül — és megmondja, mit dob el',
  async () => {
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const mentesFajl = join(egyik, 'kulcsom.json');

    try {
      const hozott = teljesAzonosito(await fut(egyik, 'kulcs'));
      await fut(egyik, 'mentes', mentesFajl);

      // A másik készüléknek MÁR VAN azonossága — ez a veszélyes eset.
      const sajat = teljesAzonosito(await fut(masik, 'kulcs'));

      // a) Engedély nélkül: megtagadja, és a régi marad.
      const tiltas = await fut(masik, 'visszatolt', mentesFajl);
      if (!tiltas.includes('MÁR VAN kulcs')) return false;
      if (teljesAzonosito(await fut(masik, 'kulcs')) !== sajat) return false;

      // b) Kimondott engedéllyel: megtörténik, ÉS kimondja, mi veszett el (D19).
      const csere = await fut(masik, 'visszatolt', mentesFajl, 'felulir');
      if (!csere.includes('ELVESZETT')) return false;

      return teljesAzonosito(await fut(masik, 'kulcs')) === hozott && hozott !== sajat;
    } finally {
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ===================================
// ⏸️ TÖBB FORRÁSBÓL EGY FÁJL (D68 / 6.) — 2026-09-26 óta NEM fut élesben (D69/2)
// ===================================

// ⚠️ ITT ÁLLT 2026-09-26-IG KÉT PRÓBA A TÖBB FORRÁSRÓL (D68 / 6.): „KÉT FORRÁSBÓL JÖN EGY KÉP”
// és „HAMIS BÁJT UTÁN MÁS FORRÁSSAL PRÓBÁLJUK”. ⛔ Mindkettő a kör utáni TCP-s elhozást
// mérte, ami a D69/2-vel kikerült. A tervező függvények (munkamegosztás, rossz szelet
// feljegyzése és felejtése) a `fajlAtvitelProba.js`-ben próbával maradtak — a UDP-s több
// forrás ezekre épül majd, és akkor ide is visszakerül a viselkedés próbája.

// ===================================
// ⭐⭐⭐ A BULI: AZ ÖSSZEHANGOLT ABLAK ÉS AZ ISMÉTELT MENET (30. mérés, 2026-09-15)
// ===================================

proba('⭐⭐ AZ ŐRJÁRAT A FAL ÓRÁJÁHOZ IGAZODIK — nem az indítás pillanatához', async () => {
  // ⛔ MIT MÉR: a `setTimeout(perc * 60 * 1000)` korábban a kör UTÁN indult, tehát az
  // ébredés fázisát az szabta meg, ki mikor kapcsolta be a készülékét. ⭐ Két készülék így
  // csak véletlenül találkozott — a 30. mérés szerint ritka gráfon a futások 97%-ában SOHA.
  //
  // ⭐⭐ ÉS EZ VISELKEDÉS, NEM FELIRAT: 6 másodperces ütemnél az igazított körök az epoch
  // szerinti 6 mp-es rácson kezdődnek, tehát a kiírt másodperc **osztható hattal**.
  // *Igazítás nélkül a fázist az indítás adná — egyenletesen szórna a hat érték között.*
  const hely = await ujKeszulek();
  let orjarat = null;
  try {
    await fut(hely, 'koino', 'Buli koino');

    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7591'], {
      env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '' }
    });

    let kimenet = '';
    orjarat.stdout.on('data', (d) => { kimenet += d; });

    // ⚠️ Az indítást SZÁNDÉKOSAN nem igazítjuk: a próba épp azt méri, hogy a program
    // igazít, akkor is, ha a rács közepén indult.
    await varj(26000);

    // A kör-sorok időbélyege: „· HH:MM:SS nincs kire kopognom…" (nincs cél, ez elég). ⚠️ CSAK a kör-sorok: a
    // címjegyzék hirdetése (D91/3) a háttérben fut, és a saját sorát a saját idejével írja — az nincs a rácson.
    const masodpercek = [...kimenet.matchAll(/(\d{1,2}):(\d{2}):(\d{2}) nincs kire kopognom/g)]
      .map((m) => parseInt(m[3], 10));

    // Az ELSŐ kör az indításkor fut (még nem igazítva) — azt kihagyjuk.
    const kesobbiek = masodpercek.slice(1);
    if (kesobbiek.length < 2) return false;

    // ⭐ A DÖNTŐ ÁLLÍTÁS: a későbbi körök a 6 mp-es rácson vannak.
    // ⚠️ Egy másodperc türelemmel, mert a kiírás a kör VÉGÉN történik.
    const raconVan = kesobbiek.filter((mp) => mp % 6 <= 1).length;
    return raconVan === kesobbiek.length;
  } finally {
    if (orjarat) orjarat.kill();
    await varj(500);
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⭐⭐⭐ A KÖR ISMÉTLŐDIK, AMÍG VAN ÚJDONSÁG — a hír EGY ablakon belül tovább ér',
  async () => {
    // ⛔ MIT MÉR: egy menet alatt a hír egy lépést tesz a láncban. ⭐ A társ-listán a
    // SORREND dönt: ha a hír forrása a lista VÉGÉN van, egy menetnél a lista elején álló
    // társ **csak a következő ablakban** tudná meg. Ismételt menetnél ugyanabban.
    //
    // ⭐⭐ A forgatókönyv: az őrjárat listáján előbb a NÉMA (aki majd megkapja), utána a
    // FORRÁS. Egy menet: néma (semmi) → forrás (megkapjuk). Két menet: néma (ÁTADJUK!).
    const orjaratHely = await ujKeszulek();
    const forrasHely = await ujKeszulek();
    const celHely = await ujKeszulek();
    let forras = null, cel = null, orjarat = null;

    try {
      // Közös koino: az eseményeket hálózat nélkül visszük át (4. szabály).
      // ⭐ D93/3: NYÍLT koino — a hír továbbadása a tárgy (három készülék), nem a zárt koino kapuja.
      await fut(forrasHely, 'koino', 'Ismételt menet', TAGOSITO);
      const vitt = join(forrasHely, 'alap.jsonl');
      await fut(forrasHely, 'kivisz', vitt, 'mind');
      await fut(orjaratHely, 'behoz', vitt);
      await fut(celHely, 'behoz', vitt);

      // ⭐ AZ ÚJDONSÁG: csak a forrásnál van meg.
      await fut(forrasHely, 'gondolat', 'AZ ISMÉTELT MENET HÍRE');

      forras = spawn(process.execPath, [KOINO_JS, 'figyel', '7593'], {
        env: { ...process.env, KOINO_ADAT: forrasHely, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      cel = spawn(process.execPath, [KOINO_JS, 'figyel', '7594'], {
        env: { ...process.env, KOINO_ADAT: celHely, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(1500);

      // ⛔ A SORREND A LÉNYEG: előbb a CÉL (neki nincs mit adnia), utána a FORRÁS.
      await fut(orjaratHely, 'tars', '127.0.0.1', '7594');
      await fut(orjaratHely, 'tars', '127.0.0.1', '7593');

      // ⛔⛔ EZ A VÁRAKOZÁS EGY VAK PRÓBÁT JAVÍT KI (2026-09-15). Az első változat rögtön
      // indította az őrjáratot, és a rontás-próba **nem buktatta** — mert az őrjárat azóta
      // a **percfordulóhoz igazít**, tehát a második ablak akár 2 másodperc múlva is
      // jöhetett. ⚠️ Két kör futott a 12 másodpercben, és a hír a MÁSODIK körben jutott át:
      // *a próba az igazítást mérte, nem az ismétlést.*
      //
      // ⭐ A javítás: a percforduló UTÁN indítunk, tehát a következő ablak ~60 mp-re van —
      // a próba idejébe biztosan EGY kör fér. *Amit mérni akarunk, azt egyedül kell hagyni.*
      const percHatra = 60000 - (Date.now() % 60000);
      await varj(percHatra + 500);

      // ⚠️ EGY PERCES ütem: ha csak egy menet futna, a cél a következő körig — vagyis a
      // próba ideje alatt SOHA — nem tudná meg. *Ez teszi a mérést élessé.*
      orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '1', '7592'], {
        env: { ...process.env, KOINO_ADAT: orjaratHely, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(12000);
      orjarat.kill(); orjarat = null;
      await varj(500);

      // ⭐ A BIZONYÍTÉK: a CÉL készülék állapotában ott a hír — egyetlen ablakból.
      const allapot = await fut(celHely, 'allapot');
      return /AZ ISMÉTELT MENET HÍRE/.test(allapot);
    } finally {
      if (orjarat) orjarat.kill();
      if (forras) forras.kill();
      if (cel) cel.kill();
      await varj(800);
      for (const m of [orjaratHely, forrasHely, celHely]) {
        await rm(m, { recursive: true, force: true });
      }
    }
  });

// ===================================
// ⛔⛔ A FUTÓ KAPU LÁTJA, AMIT KÖZBEN MÁSIK FOLYAMAT ÍRT (2026-09-26, 43. mérés)
// ===================================
//
// Terepen mérve: a laptopon futott az őrjárat, a második ablakban született egy gondolat — és
// az őrjárat négy körön át „küldtem 0"-t mondott, csak újraindítás után adta tovább. A tár
// mutatója megnyitáskor épült, és csak a SAJÁT hozzáfűzéseit látta. ⚠️ Egyetlen próba sem
// futtatott addig két folyamatot ugyanazon a táron — a `csereKor` épp le is állítja a
// figyelőt, mielőtt a másik parancs olvasna.
//
// ⭐ A mérés alakja a terepé: a gazda postaládája MÁR FUT, amikor egy MÁSIK folyamat gondolatot
// ír a tárába; a vendég utána cserél, és a gondolatnak a VENDÉG lemezén kell lennie.
// ⚠️ Rontás-próba: a `frissit()` nélkül bukik (kipróbálva).

proba('⛔⛔ A FUTÓ POSTALÁDA TOVÁBBADJA, AMIT KÖZBEN MÁSIK FOLYAMAT ÍRT A TÁRÁBA', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7971;
  let figyelo = null;
  try {
    await fut(gazda, 'koino', 'Masik folyamat proba');
    await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(2000);

    // ⭐ A postaláda már fut — a gondolat egy MÁSIK folyamatban születik.
    await fut(gazda, 'gondolat', 'KOZBEN IRTAM MASIK ABLAKBAN');
    await fut(vendeg, 'csere', '127.0.0.1', String(port));

    const kep = await fut(vendeg, 'allapot');
    return kep.includes('KOZBEN IRTAM MASIK ABLAKBAN');
  } finally {
    if (figyelo) figyelo.kill();
    await varj(1000);
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ⛔⛔ AZ ÍRÓ A FOLYAMATOK KÖZÖTT (D70, 2026-09-26): a postaláda fut, és ő az író — öt kézi parancs
// EGYSZERRE ír, és mind az öt csak ÁTADÁSSAL juthat a tárba (a csatornát a postaláda tartja, a
// parancsok nem lehetnek írók). ⭐ A lemezen kell látszania: mind az öt gondolat megvan, és a
// saját láncban egyetlen elágazás sincs. ⚠️ Rontás-próba: ha az író nem ment (a csatornán mindent
// visszautasít), a parancsok elbuknak, és a próba is (kipróbálva). *A verseny DETERMINISZTIKUS
// mérése az `iroProba.js`-ben van; ez a bekötést méri: a valódi folyamatok tényleg átadnak.*
proba('⛔⛔ A FUTÓ POSTALÁDA AZ ÍRÓ — öt egyszerre futó kézi parancs átad, elágazás nélkül (D70)',
  async () => {
    const hely = await ujKeszulek();
    const port = 7972;
    let figyelo = null;
    try {
      await fut(hely, 'koino', 'Iro proba');
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(2000);

      const kimenetek = await Promise.all([1, 2, 3, 4, 5].map((i) =>
        fut(hely, 'gondolat', 'EGYSZERRE ' + i)));

      const sorok = (await readFile(join(await koinoMappa(hely), 'esemenyek.jsonl'), 'utf8'))
        .split('\n').filter((s) => s.trim()).map((s) => JSON.parse(s));
      const cimek = new Set(sorok.filter((e) => e.tipus === 'GondolatLetrehozas')
        .map((e) => e.adat?.cim));
      const pontok = new Map();
      for (const e of sorok) pontok.set(e.szerzo + '|' + e.sorszam, (pontok.get(e.szerzo + '|' + e.sorszam) ?? 0) + 1);

      return kimenetek.every((k) => k.includes('Létrejött:'))
        && [1, 2, 3, 4, 5].every((i) => cimek.has('EGYSZERRE ' + i))
        && [...pontok.values()].every((n) => n === 1);            // ⛔ egyetlen elágazás sem
    } finally {
      if (figyelo) figyelo.kill();
      await varj(1000);
      await rm(hely, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ A FRISS UDP-CÍM BEKÖTÉSE — VISELKEDÉST MÉRÜNK (2026-09-18)
// ===================================
//
// ⛔⛔ MIÉRT KELLETT EZ A PRÓBA, ÉS HOGYAN DERÜLT KI? Egy kód-átnézés (másik session,
// 2026-09-18) kivágta MIND A NÉGY éles bekötési pontot — az őrjárat cseréjét, a postaláda
// hirdetését, a kézi cserét és a saját cím feljegyzését —, és **mind a négyszer 624/624
// maradt zöld**. Megismételve: a rontás után is zöld. ⭐ *A `tarsak.js` függvényeit őrizte
// próba; azt, hogy a PROGRAM használja őket, semmi.*
//
// ⚠️ Ugyanaz az alak, amit a napló nyolcszor felsorol — és pontosan az, amit a 28. mérés
// tanulsága kimond: **a próba viselkedést mérjen, ne kiírt számot.**
//
// A mérés alakja: két készülék, két folyamat, valódi `figyel` + `csere`. Az egyikbe
// **kézzel** beírunk egy friss UDP-címet (ez a 4. szabály kézi útja — a jegyzék sima JSON),
// a másiknak pedig ott kell lennie a cserénél. *Nem kiírás, hanem a másik gép lemeze.*

proba('⭐⭐ A FRISS UDP-CÍM ÁTKERÜL A MÁSIK KÉSZÜLÉKRE (a bekötés próbája)', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7451;

  await fut(gazda, 'koino', 'Cim proba');
  await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

  // A gazda jegyzékébe kézzel írunk egy FRISS címet — mintha az imént fúrt volna.
  await writeFile(join(gazda, 'udpcimek.json'), JSON.stringify({
    cimek: [{ hoszt: '203.0.113.77', port: 41777, mikor: Date.now() }]
  }), 'utf8');

  await csereKor(gazda, vendeg, port);

  // ⭐ A BIZONYÍTÉK A VENDÉG LEMEZÉN VAN: a cím átkerült-e a saját jegyzékébe?
  let jegyzek = [];
  try {
    jegyzek = JSON.parse(await readFile(join(vendeg, 'udpcimek.json'), 'utf8')).cimek ?? [];
  } catch { return false; }

  return jegyzek.some((c) => c.hoszt === '203.0.113.77' && c.port === 41777
    // ⚠️ És a KORÁT a saját óránkhoz kötötte: a bejegyzés ideje a MI időnk, nem az övé.
    && Number.isInteger(c.mikor) && Math.abs(Date.now() - c.mikor) < 60000);
});

// ⚠️ ÉS AZ ELÉVÜLT CÍM NEM TERJED. *Enélkül a jegyzék halott címeket hordana szét, és a
// következő buli azokra kopogna — ez a 31. mérés leletének gyakorlati fele.*
proba('⛔ Az ELÉVÜLT cím NEM kerül át (a jegyzék nem terjeszt halott címet)', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7452;

  await fut(gazda, 'koino', 'Cim proba 2');
  await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

  // Két cím: az egyik friss, a másik RÉG elévült (két órája).
  await writeFile(join(gazda, 'udpcimek.json'), JSON.stringify({
    cimek: [
      { hoszt: '203.0.113.88', port: 41888, mikor: Date.now() },
      { hoszt: '203.0.113.99', port: 41999, mikor: Date.now() - 2 * 3600 * 1000 }
    ]
  }), 'utf8');

  await csereKor(gazda, vendeg, port);

  let jegyzek = [];
  try {
    jegyzek = JSON.parse(await readFile(join(vendeg, 'udpcimek.json'), 'utf8')).cimek ?? [];
  } catch { return false; }

  return jegyzek.some((c) => c.hoszt === '203.0.113.88')
    && !jegyzek.some((c) => c.hoszt === '203.0.113.99');
});

// ===================================
// ⭐⭐⭐ AZ ŐRJÁRAT UDP-ÁGA (2026-09-20) — A KOPOGÁSSAL TALÁLKOZÁS
// ===================================
//
// ⛔⛔ MIT MÉR, ÉS MIÉRT EZ A LEGFONTOSABB PRÓBA ITT: a 36/d. terepmérés szerint **idegent
// a mobil NAT nem enged be** — rést csak a KÖLCSÖNÖS kopogás nyit. Vagyis egy csak-mobilos
// közösségben a kapu nyitva tartása (postaláda) senkinek nem elég.
//
// ⭐ A próba ezért SZÁNDÉKOSAN NEM AD TÁRS-LISTÁT egyik készüléknek sem: a társ-listás
// (TCP) út el sem indulhat. Az egyetlen út a friss UDP-cím + a kopogás.
// ⭐⭐ És VISELKEDÉST mér, nem feliratot: a hírnek a MÁSIK KÉSZÜLÉK ÁLLAPOTÁBAN kell
// megjelennie.

proba('⭐⭐⭐ AZ ŐRJÁRAT KOPOGÁSSAL TALÁL ÖSSZE — társ-lista NÉLKÜL, friss UDP-címből',
  async () => {
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const A = 7461, B = 7462;
    let egyikOr = null, masikOr = null;

    try {
      // Közös koino, hálózat nélkül (4. szabály).
      await fut(egyik, 'koino', 'Kopogos buli');
      const vitt = join(egyik, 'alap.jsonl');
      await fut(egyik, 'kivisz', vitt, 'mind');
      await fut(masik, 'behoz', vitt);
      await taggaTesziKeszulek(egyik, masik);   // ⭐ D93/3: zárt koino — a masik TAG (különben csak a születést kapná)

      // ⭐ AZ ÚJDONSÁG CSAK AZ EGYIKNÉL VAN.
      await fut(egyik, 'gondolat', 'A KOPOGÁSSAL ÉRKEZETT HÍR');

      // ⭐ EGYMÁS FRISS UDP-CÍME — és SEMMI MÁS. Nincs `tars`, nincs társ-lista.
      const jegyzek = (hova, mihez) => writeFile(join(hova, 'udpcimek.json'),
        JSON.stringify({ cimek: [{ hoszt: '127.0.0.1', port: mihez, mikor: Date.now() }] }),
        'utf8');
      await jegyzek(egyik, B);
      await jegyzek(masik, A);

      // ⚠️ EGYSZERRE indítjuk — mert épp ez a lényeg: a rés a KÖLCSÖNÖS kopogásra nyílik.
      egyikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(A)], {
        env: { ...process.env, KOINO_ADAT: egyik, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      masikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(B)], {
        env: { ...process.env, KOINO_ADAT: masik, KOINO_NAPLO: '' }, stdio: 'ignore'
      });

      await varj(20000);
      egyikOr.kill(); egyikOr = null;
      masikOr.kill(); masikOr = null;
      await varj(700);

      // ⭐ A BIZONYÍTÉK A MÁSIK KÉSZÜLÉK LEMEZÉN: megvan-e a hír, kézi parancs nélkül?
      const allapot = await fut(masik, 'allapot');
      return /A KOPOGÁSSAL ÉRKEZETT HÍR/.test(allapot);
    } finally {
      if (egyikOr) egyikOr.kill();
      if (masikOr) masikOr.kill();
      await varj(800);
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔⛔⛔ AZ EGYOLDALÚ RÉS (2026-09-25 — a 40. mérés hibája, itthon reprodukálva)
// ===================================
//
// ⛔ A TEREPI HELYZET: az egyik telefon ismerte a másik címét és kopogott rá; a másik a
// bekopogóval csak TCP-n találkozott, ezért a kötésében az első címe PORT NÉLKÜL állt, és
// arra sosem kopogott vissza. A rés megnyílt (a másik visszaszólt), de nála csere nem
// indult — az első fél cseréje 10 mp múlva elbukott, és a napló ezt elhallgatta.
// ⚠️ A régi próba (fent) ezt nem látta: ott MINDKÉT fél ismerte a másikat.
//
// ⚠️ A „MÁSIK" célja itt SZÁNDÉKOSAN nem a hurok-cím: a fúró az azonos CÍMRŐL, más portról
// érkező kopogót a már ismert célnak veszi (a mobil portváltása miatt) — ha minden cím
// 127.0.0.1 volna, a hiba el sem jönne elő. Ezért egy nem routolható cím (10.255.255.9),
// és egy néma helyi tükör, hogy a mérés ne a valódi hálózatot hívja.

proba('⛔⛔⛔ AZ EGYOLDALÚ RÉS IS CSERÉT HOZ — aki bekopog, azzal a másik is cserél',
  async () => {
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const A = 7621, B = 7622;
    const tukor = await nemaFoglalat();
    let egyikOr = null, masikOr = null;

    try {
      await fut(egyik, 'koino', 'Egyoldalu res');
      const vitt = join(egyik, 'alap.jsonl');
      await fut(egyik, 'kivisz', vitt, 'mind');
      await fut(masik, 'behoz', vitt);
      await taggaTesziKeszulek(egyik, masik);   // ⭐ D93/3: zárt koino — a masik TAG (különben csak a születést kapná)
      await fut(egyik, 'gondolat', 'AZ EGYOLDALU RESEN ATJOTT HIR');

      // ⭐ CSAK AZ EGYIK ISMERI A MÁSIKAT. A másiknak egy MÁS című (halott) célja van,
      // hogy a kopogási ablaka egyáltalán megnyíljon — mint a 40. mérésen.
      const jegyzek = (hova, hoszt, port) => writeFile(join(hova, 'udpcimek.json'),
        JSON.stringify({ cimek: [{ hoszt, port, mikor: Date.now() }] }), 'utf8');
      await jegyzek(egyik, '127.0.0.1', B);
      await jegyzek(masik, '10.255.255.9', 7373);

      const kornyezet = { ...process.env, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs',
        KOINO_TUKOR: '127.0.0.1:' + tukor.address().port };
      let masikKimenet = '';
      egyikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(A)], {
        env: { ...kornyezet, KOINO_ADAT: egyik }, stdio: 'ignore'
      });
      masikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(B)], {
        env: { ...kornyezet, KOINO_ADAT: masik }, stdio: ['ignore', 'pipe', 'pipe']
      });
      masikOr.stdout.on('data', (d) => { masikKimenet += d; });

      await varj(26000);
      egyikOr.kill(); egyikOr = null;
      masikOr.kill(); masikOr = null;
      await varj(700);

      const allapot = await fut(masik, 'allapot');
      let kotesek = [];
      kotesek = await kotesekLemezen(masik);

      return /AZ EGYOLDALU RESEN ATJOTT HIR/.test(allapot)
        // ⭐ …és a napló MEGNEVEZI, hogy ismeretlen kopogott be (terepen ebből látszik, honnan indult)
        && /ismeretlen kopogott be \(127\.0\.0\.1:7621\)/.test(masikKimenet)
        // ⭐ …és a kötés mostantól PORTOT is tud: a következő körtől magától kopog vissza.
        && kotesek.some((k) => k.port === A);
    } finally {
      if (egyikOr) egyikOr.kill();
      if (masikOr) masikOr.kill();
      tukor.close();
      await varj(800);
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔⛔ A 42. MÉRÉS HÁROM JAVÍTÁSA (2026-09-25)
// ===================================

/** Egy STUN-válasz (XOR-MAPPED-ADDRESS, IPv4) — a hamis tükörnek. */
function stunValasz(cim, port) {
  const suti = [0x21, 0x12, 0xA4, 0x42];
  const ertek = Buffer.alloc(8);
  ertek[1] = 0x01;
  ertek.writeUInt16BE(port ^ 0x2112, 2);
  cim.split('.').map(Number).forEach((b, i) => { ertek[4 + i] = b ^ suti[i]; });
  const fej = Buffer.alloc(20);
  fej.writeUInt16BE(0x0101, 0);
  fej.writeUInt16BE(4 + ertek.length, 2);
  fej.writeUInt32BE(0x2112A442, 4);
  const attr = Buffer.alloc(4);
  attr.writeUInt16BE(0x0020, 0);
  attr.writeUInt16BE(ertek.length, 2);
  return Buffer.concat([fej, attr, ertek]);
}

proba('⛔⛔ A 0 TÁROLÓS KIÍRÁS NEM „KIÍRT" — a következő kör újra próbálja, és kimondja',
  async () => {
    // ⛔ A TEREPI HELYZET (42. mérés): a telefon új címét 0 tároló vette át, a program ezt
    // kiírtnak vette, és 2 és fél órán át nem próbálta újra — a társ a RÉGI címét olvasta.
    // ⭐ Itt a tükör hamis, de VALÓDI STUN-választ ad (tehát megvan a saját külső cím), a
    // DHT viszont néma: a kiírás soha nem ér célba. Minden körben újra kell próbálni.
    const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');
    const hely = await ujKeszulek();
    const tukor = await nemaFoglalat();
    tukor.on('message', (adat, felado) => {
      if (adat.length >= 20 && adat.readUInt16BE(0) === 0x0001) {
        tukor.send(stunValasz('203.0.113.9', 40000), felado.port, felado.address);
      }
    });
    const dht = await nemaFoglalat();
    let orjarat = null;

    try {
      await fut(hely, 'koino', 'Ujra kiiras');
      // Egy kötés, amelynek a rekeszébe írni kell — egy dokumentációs címmel, hogy a fúró
      // mérje a külső címet (csak nem-helyi célnál teszi).
      await writeFile(join(hely, 'kotesek.json'), JSON.stringify({
        kotesek: [{ ...nyilvanosResz(await ujTablaKulcs()), hoszt: '192.0.2.1', port: 7373,
          utoljara: Date.now(), talalkozasok: 3, eloszor: Date.now() }]
      }), 'utf8');

      let kimenet = '';
      orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7631'], {
        env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '',
          KOINO_TUKOR: '127.0.0.1:' + tukor.address().port,
          KOINO_DHT_BELEPOK: '127.0.0.1:' + dht.address().port },
        stdio: ['ignore', 'pipe', 'pipe']
      });
      orjarat.stdout.on('data', (d) => { kimenet += d; });
      await varj(32000);

      const probak = (kimenet.match(/az új címem kiírása nem ért célba/g) ?? []).length;
      return probak >= 2 && !/az új címemet kiírtam a táblára/.test(kimenet);
    } finally {
      if (orjarat) orjarat.kill();
      tukor.close();
      dht.close();
      await varj(700);
      await rm(hely, { recursive: true, force: true });
    }
  });

proba('⛔ A SAJÁT MAGUNKKAL KÖTÖTT RÉGI KÖTÉS INDULÁSKOR KIESIK', async () => {
  const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');
  const hely = await ujKeszulek();
  let orjarat = null;
  try {
    await fut(hely, 'koino', 'Sajat kotes');
    const sajat = await ujTablaKulcs();
    await writeFile(join(hely, 'tabla-kulcs.json'), JSON.stringify(sajat), 'utf8');
    // A terepi állapot: a jegyzékben SAJÁT magunk (és egy valódi társ, akit meg kell tartani).
    const tars = nyilvanosResz(await ujTablaKulcs());
    await writeFile(join(hely, 'kotesek.json'), JSON.stringify({
      kotesek: [
        { ...nyilvanosResz(sajat), hoszt: '127.0.0.1', port: 7635, utoljara: Date.now(), talalkozasok: 2, eloszor: Date.now() },
        { ...tars, hoszt: '127.0.0.1', port: 7699, utoljara: Date.now(), talalkozasok: 2, eloszor: Date.now() }
      ]
    }), 'utf8');

    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7635'], {
      env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' },
      stdio: 'ignore'
    });
    await varj(4000);
    orjarat.kill(); orjarat = null;
    await varj(500);

    const kotesek = await kotesekLemezen(hely);
    return !kotesek.some((k) => k.alairo === sajat.alairoNyilvanos)
      && kotesek.some((k) => k.alairo === tars.alairo);
  } finally {
    if (orjarat) orjarat.kill();
    await varj(300);
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⛔ A TÁRSLISTÁN ÁLLÓ SAJÁT CÍMÜNKET NEM HÍVJUK — és kötés sem lesz belőle', async () => {
  // ⛔ A TEREPI HELYZET (42. mérés): a telefon a saját wifis címét is felhívta; a napló
  // „bejött valaki"-t írt önmagától, és a jegyzékbe önmaga került.
  const hely = await ujKeszulek();
  const port = 7633;
  let orjarat = null;
  try {
    await fut(hely, 'koino', 'Sajat cim');
    await fut(hely, 'tars', '127.0.0.1', String(port));

    let kimenet = '';
    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)], {
      env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    orjarat.stdout.on('data', (d) => { kimenet += d; });
    await varj(9000);
    orjarat.kill(); orjarat = null;
    await varj(500);

    let kotesek = [];
    kotesek = await kotesekLemezen(hely);
    const sajat = JSON.parse(await readFile(join(hely, 'tabla-kulcs.json'), 'utf8'));
    return /nincs kire kopognom/.test(kimenet)
      && !/ismeretlen kopogott be|csere a résen/.test(kimenet)
      && !kotesek.some((k) => k.alairo === sajat.alairoNyilvanos);
  } finally {
    if (orjarat) orjarat.kill();
    await varj(300);
    await rm(hely, { recursive: true, force: true });
  }
});

proba('⭐ TERMUXBAN AZ ŐRJÁRAT MAGA KÉRI AZ ÉBREN TARTÁST — és kimondja, ha nem sikerül', async () => {
  // ⛔ A TEREPI HELYZET (42. mérés): a telefon körei a zsebben 15–20 percesek lettek. ⭐ Itt a
  // Termuxot a környezet jelzi, a `termux-wake-lock` parancs viszont NINCS a keresési úton —
  // tehát a kérésnek el kell buknia, és ezt ki kell mondania. Termuxon kívül meg sem próbálja.
  const hely = await ujKeszulek();
  const ures = await ujKeszulek();
  const futtat = async (env, port) => {
    let kimenet = '';
    const p = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)], {
      env, stdio: ['ignore', 'pipe', 'pipe']
    });
    p.stdout.on('data', (d) => { kimenet += d; });
    await varj(3000);
    p.kill();
    await varj(400);
    return kimenet;
  };
  try {
    await fut(hely, 'koino', 'Ebren');
    const alap = { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' };
    delete alap.TERMUX_VERSION;
    const termuxban = await futtat({ ...alap, TERMUX_VERSION: 'proba', PATH: ures, Path: ures }, 7637);
    const kivul = await futtat({ ...alap, PREFIX: '' }, 7638);
    return /Az ébren tartás nem sikerült/.test(termuxban)
      && !/ébren tartás/i.test(kivul);
  } finally {
    await rm(hely, { recursive: true, force: true });
    await rm(ures, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐⭐ AZ ÁLLANDÓ UDP-KAPU (D69/3, 2026-09-25)
// ===================================
//
// ⛔ A RÉGI SZERKEZET: a UDP-foglalat csak a SAJÁT kopogási ablakunkban élt — akinek nem volt
// kire kopognia, annak egyáltalán nem volt UDP-foglalata. Egy ilyen készüléket UDP-n senki
// nem ért el (csak TCP-n, ha kaput tartott).
// ⭐ A próba ezt a helyzetet építi fel: a MÁSIKNAK nincs egyetlen UDP-célja, tehát magától
// soha nem kopog. Az egyik mégis rá kopog — és a hírnek át kell mennie.

proba('⭐⭐⭐ AZ ÁLLANDÓ KAPU AKKOR IS FELEL, HA A MÁSIKNAK NINCS KIRE KOPOGNIA — a hír átmegy',
  async () => {
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const A = 7641, B = 7642;
    let egyikOr = null, masikOr = null;

    try {
      await fut(egyik, 'koino', 'Allando kapu');
      const vitt = join(egyik, 'alap.jsonl');
      await fut(egyik, 'kivisz', vitt, 'mind');
      await fut(masik, 'behoz', vitt);
      await taggaTesziKeszulek(egyik, masik);   // ⭐ D93/3: zárt koino — a masik TAG (különben csak a születést kapná)
      await fut(egyik, 'gondolat', 'AZ ALLANDO KAPUN ATJOTT HIR');

      // ⭐ CSAK AZ EGYIKNEK van célja; a másiknak semmi (se társ, se friss cím, se kötés).
      await writeFile(join(egyik, 'udpcimek.json'), JSON.stringify({
        cimek: [{ hoszt: '127.0.0.1', port: B, mikor: Date.now() }]
      }), 'utf8');

      const kornyezet = { ...process.env, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' };
      let masikKimenet = '';
      masikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '1', String(B)], {
        env: { ...kornyezet, KOINO_ADAT: masik }, stdio: ['ignore', 'pipe', 'pipe']
      });
      masikOr.stdout.on('data', (d) => { masikKimenet += d; });
      await varj(1500);
      egyikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(A)], {
        env: { ...kornyezet, KOINO_ADAT: egyik }, stdio: 'ignore'
      });

      await varj(15000);
      egyikOr.kill(); egyikOr = null;
      masikOr.kill(); masikOr = null;
      await varj(700);

      const allapot = await fut(masik, 'allapot');
      return /AZ ALLANDO KAPUN ATJOTT HIR/.test(allapot)
        && /ismeretlen kopogott be \(127\.0\.0\.1:7641\)/.test(masikKimenet)
        && /csere a résen 127\.0\.0\.1:7641/.test(masikKimenet);
    } finally {
      if (egyikOr) egyikOr.kill();
      if (masikOr) masikOr.kill();
      await varj(800);
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

proba('⛔⛔ HA A RÉS MEGNYÍLIK, DE A CSERE RAJTA ELBUKIK, A NAPLÓ KIMONDJA — nem „rés sem nyílt"',
  async () => {
    // ⛔ MIT MÉR: a 40. mérésen a napló a megnyílt rés után azt írta, hogy „egyik rés sem
    // nyílt meg" — az összegző sor a sikeres CSERÉKET számolta, és a résen futó csere
    // hibáját az őrjárat eldobta. ⭐ Itt egy HAMIS társ a kopogásra visszaszól, de cserélni
    // nem hajlandó (mint egy régebbi változat, vagy akinek közben bezárult az ablaka).
    const hely = await ujKeszulek();
    const A = 7623;
    const hamis = createSocket('udp4');
    await new Promise((kesz) => hamis.bind(0, '127.0.0.1', kesz));
    hamis.on('message', (adat, felado) => {
      let u = {};
      try { u = JSON.parse(adat.toString('utf8')); } catch { return; }
      if (u.uzenet === 'KOPOG') {
        hamis.send(JSON.stringify({ uzenet: 'HALLAK', tol: 'hamis-tars' }), felado.port, felado.address);
      }
    });
    let orjarat = null;

    try {
      await fut(hely, 'koino', 'Buko res');
      await writeFile(join(hely, 'udpcimek.json'), JSON.stringify({
        cimek: [{ hoszt: '127.0.0.1', port: hamis.address().port, mikor: Date.now() }]
      }), 'utf8');

      let kimenet = '';
      orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(A)], {
        env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' },
        stdio: ['ignore', 'pipe', 'pipe']
      });
      orjarat.stdout.on('data', (d) => { kimenet += d; });

      // ⚠️ A résen a csere 10 mp várakozás után adja fel — ennyi kell, és egy kis ráhagyás.
      await varj(17000);

      // ⭐ D89/1 óta a csere kézfogással kezdődik — a hamis társ (kopogásra felel, cserélni nem hajlandó) már
      // ott elakad, és a napló ezt pontosabban mondja ki: „nem fogott kezet”.
      return /rés nyílt \(127\.0\.0\.1:\d+\), de a csere a résen elbukott: A társ nem fogott kezet/.test(kimenet)
        && /1 rés nyílt meg, de a csere egyiken sem ment végig/.test(kimenet)
        && !/egyik rés sem nyílt meg/.test(kimenet);
    } finally {
      if (orjarat) orjarat.kill();
      hamis.close();
      await varj(700);
      await rm(hely, { recursive: true, force: true });
    }
  });

proba('⭐⭐ A KÖTÉS MEGSZÜLETIK A BULIN — a társ TÁBLA-KULCSA alatt, nem a címe alatt',
  async () => {
    // ⛔ MIT MÉR: a kötés-jegyzék a valódi üzemmódban épül-e. ⭐ És hogy a társat a
    // TÁBLA-KULCSA azonosítja — mert a cím az, ami holnap elromlik.
    // ⚠️ A bizonyíték a MÁSIK készülék lemezén van: az ő tábla-kulcsa szerepel-e nálunk.
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const A = 7463, B = 7464;
    let egyikOr = null, masikOr = null;

    try {
      await fut(egyik, 'koino', 'Kotes proba');
      const vitt = join(egyik, 'alap.jsonl');
      await fut(egyik, 'kivisz', vitt, 'mind');
      await fut(masik, 'behoz', vitt);

      const jegyzek = (hova, mihez) => writeFile(join(hova, 'udpcimek.json'),
        JSON.stringify({ cimek: [{ hoszt: '127.0.0.1', port: mihez, mikor: Date.now() }] }),
        'utf8');
      await jegyzek(egyik, B);
      await jegyzek(masik, A);

      egyikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(A)], {
        env: { ...process.env, KOINO_ADAT: egyik, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      masikOr = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', String(B)], {
        env: { ...process.env, KOINO_ADAT: masik, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(14000);
      egyikOr.kill(); egyikOr = null;
      masikOr.kill(); masikOr = null;
      await varj(700);

      const olvas = async (hely, mit) => {
        try { return JSON.parse(await readFile(join(hely, mit), 'utf8')); } catch { return null; }
      };
      const egyikKulcs = await olvas(egyik, 'tabla-kulcs.json');
      const masikKulcs = await olvas(masik, 'tabla-kulcs.json');
      const egyikKotes = await kotesekLemezen(egyik);
      const masikKotes = await kotesekLemezen(masik);

      return !!egyikKulcs && !!masikKulcs
        // ⭐ MINDKETTŐ A MÁSIK TÁBLA-KULCSÁT JEGYEZTE FEL.
        && egyikKotes.some((k) => k.alairo === masikKulcs.alairoNyilvanos)
        && masikKotes.some((k) => k.alairo === egyikKulcs.alairoNyilvanos)
        // ⛔⛔ ÉS A TÁBLA-KULCS NEM AZ AZONOSSÁG: a mentett kulcs-fájlban semmi köze
        // a `kulcs.json`-hoz. *Ha valaki egyszer összevonná a kettőt, ez buktat.*
        && egyikKulcs.alairoNyilvanos
          !== (await olvas(egyik, 'kulcs.json'))?.nyilvanos
        // ⭐ És a cím is ott van, amire kopogni lehet.
        && egyikKotes.some((k) => k.hoszt === '127.0.0.1' && k.port === B);
    } finally {
      if (egyikOr) egyikOr.kill();
      if (masikOr) masikOr.kill();
      await varj(800);
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐⭐ A HIRDETŐTÁBLA BEKÖTÉSE (2026-09-20)
// ===================================
//
// ⛔⛔ MIT MÉR: hogy a `tabla` PARANCS tényleg kiír és kiolvas — vagyis hogy a réteg nem
// csak megépült, hanem a kéz el is éri (4. szabály). ⭐ És hogy a lánc VÉGIG megy: kulcs →
// közös titok → titkosítás → aláírás → DHT → vissza.
//
// ⚠️ HAMIS DHT-N, NEM AZ IGAZIN: egy próba, ami a valódi hálózatot hívná, a hálózat
// hangulatát mérné, nem a kódot. *Az igazi DHT-n külön terepmérés fut (37.).*

proba('⭐⭐⭐ A TÁBLA PARANCSA KIÍR ÉS KIOLVAS — a lánc végigmegy (hamis DHT-n)',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');

    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const halo = await hamisHalozat(12);

    try {
      // Két tábla-kulcs, és mindkét oldal ismeri a másikat — ez a KÖTÉS (kézi úton
      // felírva: a jegyzék sima JSON, 4. szabály).
      const egyikK = await ujTablaKulcs();
      const masikK = await ujTablaKulcs();
      await writeFile(join(egyik, 'tabla-kulcs.json'), JSON.stringify(egyikK), 'utf8');
      await writeFile(join(masik, 'tabla-kulcs.json'), JSON.stringify(masikK), 'utf8');

      const kotes = (mienk, ove) => JSON.stringify({
        kotesek: [{ ...nyilvanosResz(ove), hoszt: '10.0.0.1', port: 7373,
          utoljara: Date.now(), talalkozasok: 3, eloszor: Date.now() }]
      });
      await writeFile(join(egyik, 'kotesek.json'), kotes(egyikK, masikK), 'utf8');
      await writeFile(join(masik, 'kotesek.json'), kotes(masikK, egyikK), 'utf8');

      const belepo = halo.belepo(0);
      const kornyezet = { KOINO_DHT_BELEPOK: belepo };

      // (1) Az egyik KIÍRJA az új címét a másik rekeszébe.
      const kiiras = await fut(egyik, 'tabla', 'kiir', '203.0.113.7', '41777', kornyezet);
      // (2) A másik KIOLVASSA — és a címnek meg kell jelennie.
      const olvasas = await fut(masik, 'tabla', 'olvas', kornyezet);

      return /1 rekeszbe kiírva/.test(kiiras)
        && /203\.0\.113\.7:41777/.test(olvasas);
    } finally {
      halo.bezar();
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ⭐⭐ D119 (⑤c): A TÁBLA REKESZE A CSALÁDÉ. Két készülék két FÜGGETLEN családban is kötésben (P és Q — a régi alakú koino
// családja maga a koino); az egyik mindkét családjában kiírja a címét (két család, két port — két őrjárat), a Q-ét később. A
// másik a P-ben a P-portot olvassa ki, a Q-ban a Q-portot. Rontás: a család nélküli só → a két írás egy rekeszbe megy, a később
// írt Q-port a P-ben is ott áll (a társ a másik család kapujára kopogna).
proba('⭐⭐ D119 (⑤c): a tábla rekesze a családé — két független család címe nem írja felül egymást (hamis DHT-n)',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');
    const { kotesTarolo } = await import('../js/tar/fajlTar.js');

    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const halo = await hamisHalozat(12);
    const P = { KOINO_AZONOSITO: 'p' }, Q = { KOINO_AZONOSITO: 'q' };
    try {
      const egyikK = await ujTablaKulcs();
      const masikK = await ujTablaKulcs();
      await writeFile(join(egyik, 'tabla-kulcs.json'), JSON.stringify(egyikK), 'utf8');
      await writeFile(join(masik, 'tabla-kulcs.json'), JSON.stringify(masikK), 'utf8');
      // a kötés mindkét családban (a jegyzék kézi úton — 4. szabály)
      for (const [hely, ove] of [[egyik, masikK], [masik, egyikK]]) {
        for (const cs of ['p', 'q']) {
          await kotesTarolo(hely, cs).ir([{ ...nyilvanosResz(ove), hoszt: '10.0.0.1', port: 7373,
            utoljara: Date.now(), talalkozasok: 3, eloszor: Date.now() }]);
        }
      }
      const kornyezet = { KOINO_DHT_BELEPOK: halo.belepo(0) };
      const kiP = await fut(egyik, 'tabla', 'kiir', '203.0.113.7', '41001', { ...kornyezet, ...P });
      await varj(1100);   // a BEP 44 sorszáma másodperces: a Q írása így biztosan a frissebb
      const kiQ = await fut(egyik, 'tabla', 'kiir', '203.0.113.7', '41002', { ...kornyezet, ...Q });
      const olP = await fut(masik, 'tabla', 'olvas', { ...kornyezet, ...P });
      const olQ = await fut(masik, 'tabla', 'olvas', { ...kornyezet, ...Q });
      const jo = { kiP: /1 rekeszbe kiírva/.test(kiP), kiQ: /1 rekeszbe kiírva/.test(kiQ),
        olP: /203\.0\.113\.7:41001/.test(olP) && !/41002/.test(olP), olQ: /203\.0\.113\.7:41002/.test(olQ) };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) process.stderr.write('    (a tábla a családban: ' + JSON.stringify(jo) + ')\n');
      return ok;
    } finally {
      halo.bezar();
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔⛔ A „NINCS A TÁBLÁN" ÉS A „NEM ÉRTEM EL A TÁBLÁT" KÉT KÜLÖN DOLOG (40. mérés, 2026-09-24)
// ===================================
//
// ⛔ MIÉRT SZÜLETETT: terepen egy telefon mobilnet NÉLKÜL azt írta, hogy *„egy néma társ nincs
// a táblán"* — pedig egyetlen DHT-gép sem felelt neki. A társ közben kint volt (a másik
// telefon mindvégig megtalálta). *A felirat a hálózat hírét a társ hírének adta ki.*
//
// ⭐ A PRÓBA KÉT ÁGA, hogy ne legyen vak: egy NÉMA DHT-gép mellett a tábla „nem érhető el",
// egy ÉLŐ (hamis) DHT-n viszont, ahova senki nem írt, a társ tényleg „nincs a táblán".

async function nemaFoglalat() {
  // Hall, de soha nem felel — mint egy mobilnet nélküli telefonnak az egész internet.
  const halo = createSocket('udp4');
  await new Promise((kesz) => halo.bind(0, '127.0.0.1', kesz));
  return halo;
}

proba('⛔⛔ HA EGYETLEN DHT-GÉP SEM FELEL, A TÁBLA „NEM ÉRHETŐ EL" — nem „nincs rajta"',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');

    const hely = await ujKeszulek();
    const nema = await nemaFoglalat();
    const halo = await hamisHalozat(12);

    try {
      const sajat = await ujTablaKulcs();
      const tars = await ujTablaKulcs();
      await writeFile(join(hely, 'tabla-kulcs.json'), JSON.stringify(sajat), 'utf8');
      await writeFile(join(hely, 'kotesek.json'), JSON.stringify({
        kotesek: [{ ...nyilvanosResz(tars), hoszt: '10.0.0.1', port: 7373,
          utoljara: Date.now(), talalkozasok: 3, eloszor: Date.now() }]
      }), 'utf8');

      // (1) NÉMA háló: a kérdések kimennek, válasz nem jön.
      const nemaBan = await fut(hely, 'tabla', 'olvas',
        { KOINO_DHT_BELEPOK: '127.0.0.1:' + nema.address().port });
      // (2) ÉLŐ háló, üres rekesszel: itt a „nincs a táblán" az igazság.
      const eloben = await fut(hely, 'tabla', 'olvas', { KOINO_DHT_BELEPOK: halo.belepo(0) });

      return /NEM ÉRHETŐ EL/.test(nemaBan) && !/nincs a táblán/.test(nemaBan)
        && /nincs a táblán/.test(eloben) && !/NEM ÉRHETŐ EL/.test(eloben);
    } finally {
      nema.close();
      halo.bezar();
      await rm(hely, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔⛔ AZ ŐRJÁRAT SZÓL, HA NEM TUDJA MEGMÉRNI A SAJÁT KÜLSŐ CÍMÉT (40. mérés, 2026-09-24)
// ===================================
//
// ⛔ MIÉRT SZÜLETETT: a mobilnet nélküli telefon nem tudta megmérni a külső címét, ezért nem
// írt ki új címet a táblára — a társ csak a RÉGIT találta meg. ⛔ És a napló erről egy szót
// sem szólt: a jelzés (`SAJAT-CIM-NEM-MEGY`) a fúróból kijött, az őrjárat eldobta.
//
// ⭐ A TÜKÖR ITT EGY NÉMA HELYI FOGLALAT (`KOINO_TUKOR`), tehát a próba nem a valódi hálózat
// hangulatát méri. ⚠️ A kopogás célja egy dokumentációs cím (192.0.2.1, RFC 5737): csak
// nem-helyi célnál mér a fúró külső címet — ez a feltétele, hogy a mérés egyáltalán
// elinduljon. A DHT kikapcsolva, a kötés FRISS (nem néma), így táblaolvasás sem indul.

proba('⛔⛔ AZ ŐRJÁRAT MEGNEVEZI, HA NEM TUDJA MEGMÉRNI A KÜLSŐ CÍMÉT — és csak egyszer',
  async () => {
    const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');

    const hely = await ujKeszulek();
    const tukor = await nemaFoglalat();
    let orjarat = null;

    try {
      await fut(hely, 'koino', 'Tukor proba');
      const tars = await ujTablaKulcs();
      await writeFile(join(hely, 'kotesek.json'), JSON.stringify({
        kotesek: [{ ...nyilvanosResz(tars), hoszt: '192.0.2.1', port: 7373,
          utoljara: Date.now(), talalkozasok: 3, eloszor: Date.now() }]
      }), 'utf8');

      let kimenet = '';
      orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', '7597'], {
        env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '',
          KOINO_TUKOR: '127.0.0.1:' + tukor.address().port, KOINO_DHT_BELEPOK: 'nincs' },
        stdio: ['ignore', 'pipe', 'pipe']
      });
      orjarat.stdout.on('data', (d) => { kimenet += d; });

      // ⚠️ A tükör 5 mp-ig vár a válaszra, egy kör 6 mp — két-három kör elég, hogy kiderüljön,
      // hogy a sor MEGJELENIK, és hogy NEM ismétlődik körönként.
      await varj(20000);

      const sorok = kimenet.match(/nem tudom megmérni a saját külső címemet/g) ?? [];
      return sorok.length === 1 && /STUN-kiszolgáló nem válaszolt/.test(kimenet);
    } finally {
      if (orjarat) orjarat.kill();
      tukor.close();
      await varj(500);
      await rm(hely, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔ A TÁBLÁN TALÁLT CÍM NEM TALÁLKOZÁS (a terep lelete, 2026-11-05)
// ===================================
//
// ⛔ MIÉRT SZÜLETETT: a laptop két régen leállt telefon 25 órás tábla-bejegyzését minden második percben megtalálta, és
// mindannyiszor TALÁLKOZÁSNAK könyvelte — a néma kötés így soha nem lett régi: a táblát kétpercenként olvasta (a 72.
// mérés visszalépő üteme helyett), a `talalkozasok` a hallgatás alatt is nőtt, és a halott kötés nem esett ki. ⭐ A próba
// egy valódi őrjáratot futtat hamis DHT-n: a társ kiírja a címét, az őrjárat a néma kötést kétszer megtalálja a táblán
// (először új, másodszor a régi címként), és a LEMEZEN a kötés címe az új, de a találkozások száma és a hallgatás ideje
// változatlan. Rontás: az őrjárat a régi `kotesFeljegyzese`-t hívja (a `talalkozasok` 3 → 5).
proba('⛔ A TÁBLÁN TALÁLT CÍM NEM TALÁLKOZÁS — a kötés címe frissül, a hallgatása nem (őrjárat, hamis DHT)',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');
    const { kotesTarolo } = await import('../js/tar/fajlTar.js');

    const iro = await ujKeszulek();
    const olvaso = await ujKeszulek();
    const halo = await hamisHalozat(12);
    const tukor = await nemaFoglalat();
    const P = { KOINO_AZONOSITO: 'p' };
    let orjarat = null;
    try {
      const iroK = await ujTablaKulcs();
      const olvasoK = await ujTablaKulcs();
      await writeFile(join(iro, 'tabla-kulcs.json'), JSON.stringify(iroK), 'utf8');
      await writeFile(join(olvaso, 'tabla-kulcs.json'), JSON.stringify(olvasoK), 'utf8');
      // ⚠️ A kör 12 mp; a néma kötést az első 4 körben mindig keressük — a hallgatás 13 mp-ről indul, így az első két
      // kereséshez ~45 mp van.
      const hallgat = Date.now() - 13000;
      await kotesTarolo(iro, 'p').ir([{ ...nyilvanosResz(olvasoK), hoszt: '10.0.0.1', port: 7373,
        utoljara: Date.now(), talalkozasok: 3, eloszor: Date.now() }]);
      await kotesTarolo(olvaso, 'p').ir([{ ...nyilvanosResz(iroK), hoszt: '10.0.0.2', port: 7373,
        utoljara: hallgat, talalkozasok: 3, eloszor: hallgat - 3600000 }]);
      const kornyezet = { KOINO_DHT_BELEPOK: halo.belepo(0), ...P };
      const kiiras = await fut(iro, 'tabla', 'kiir', '203.0.113.7', '41777', kornyezet);

      let kimenet = '';
      orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.2', '7997'], {
        env: { ...process.env, KOINO_ADAT: olvaso, KOINO_NAPLO: '', ...kornyezet,
          KOINO_TUKOR: '127.0.0.1:' + tukor.address().port },
        stdio: ['ignore', 'pipe', 'pipe']
      });
      orjarat.stdout.on('data', (d) => { kimenet += d; });
      const kezdet = Date.now();
      while (Date.now() - kezdet < 60000 && !/címe a táblán a régi: 203\.0\.113\.7:41777/.test(kimenet)) await varj(500);
      orjarat.kill();
      orjarat = null;
      await varj(500);

      const k = (await kotesTarolo(olvaso, 'p').olvas()).find((x) => x.alairo === nyilvanosResz(iroK).alairo);
      const jo = {
        kiirva: /1 rekeszbe kiírva/.test(kiiras),
        uj: /a táblán megvan egy néma társ új címe: 203\.0\.113\.7:41777/.test(kimenet),
        regi: /címe a táblán a régi: 203\.0\.113\.7:41777/.test(kimenet),
        cim: k?.hoszt === '203.0.113.7' && k?.port === 41777,
        talalkozasok: k?.talalkozasok === 3,
        hallgat: k?.utoljara === hallgat
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        process.stderr.write('    (a tábla-találat: ' + JSON.stringify(jo) + ' · ' + JSON.stringify(k) + ')\n');
        process.stderr.write(kimenet.split('\n').slice(-25).map((s) => '      ' + s).join('\n') + '\n');
      }
      return ok;
    } finally {
      if (orjarat) orjarat.kill();
      tukor.close();
      halo.bezar();
      await varj(500);
      await rm(iro, { recursive: true, force: true });
      await rm(olvaso, { recursive: true, force: true });
    }
  });

proba('⭐⭐ A MEGISMERT DHT-GÉPEK ÁTKERÜLNEK A TÁRSHOZ (a belépő csak kurbli)',
  async () => {
    // ⛔ MIT MÉR: Csaba (c) döntését — a csere adjon át néhány DHT-gépet, hogy egy friss
    // telepítés az első buli után NE függjön a közismert belépőktől (36. mérés: ők
    // korlátoznak). ⭐ A bizonyíték a MÁSIK készülék lemezén van.
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const port = 7465;

    await fut(gazda, 'koino', 'Dht gep proba');
    await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

    // A gazda jegyzékébe kézzel írunk két gépet (a jegyzék sima JSON — 4. szabály).
    await writeFile(join(gazda, 'dht-csomopontok.json'), JSON.stringify([
      { cim: '203.0.113.50', port: 6881, id: 'aabb' },
      { cim: '203.0.113.51', port: 6882, id: 'ccdd' }
    ]), 'utf8');

    await csereKor(gazda, vendeg, port);

    let jegyzek = [];
    try {
      jegyzek = JSON.parse(await readFile(join(vendeg, 'dht-csomopontok.json'), 'utf8'));
    } catch { return false; }

    return jegyzek.some((g) => g.cim === '203.0.113.51' && g.port === 6882)
      // ⚠️ És a BEMONDOTT gépnek nincs `id`-je: az csak a saját megfigyelésünkből lehet.
      && jegyzek.every((g) => g.cim !== '203.0.113.51' || g.id === null);
  });

// ⛔⛔ ÉS A HARMADIK PRÓBA AZ ŐRJÁRATÉ — mert a fenti kettő NEM fedi le.
//
// *Ezt a saját rontás-próbám mutatta meg (2026-09-18): kivágtam az őrjárat hirdetését, és a
// fenti két próba ZÖLD maradt — mert azok a `figyel` parancsot használják, az pedig másik
// ág.* ⭐ Az őrjárat a „valódi üzemmód": ha ott nem terjed a cím, akkor élesben nem terjed.
//
// Ez a próba MINDKÉT irányt méri egy menetben: a vendég őrjárata megtanulja a gazda friss
// címét (a kör-ág beolvasztása), ÉS a gazda megtanulja a vendégét (a kör-ág hirdetése).
proba('⭐⭐⭐ AZ ŐRJÁRAT is terjeszti a friss címet — MINDKÉT irányban', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  const port = 7453;
  let figyelo = null, orjarat = null;

  try {
    await fut(gazda, 'koino', 'Orjarat cim proba');
    await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)

    // Mindkét készülék jegyzékébe egy-egy friss cím (a kézi út: sima JSON).
    await writeFile(join(gazda, 'udpcimek.json'), JSON.stringify({
      cimek: [{ hoszt: '198.51.100.11', port: 41011, mikor: Date.now() }]
    }), 'utf8');
    await writeFile(join(vendeg, 'udpcimek.json'), JSON.stringify({
      cimek: [{ hoszt: '198.51.100.22', port: 41022, mikor: Date.now() }]
    }), 'utf8');

    // A vendég ismerje a gazdát — az őrjárat a társ-listát járja körbe.
    await fut(vendeg, 'tars', '127.0.0.1', String(port), 'A gazda');

    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(1500);

    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7454'], {
      env: { ...process.env, KOINO_ADAT: vendeg, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(8000);                      // néhány kör: a 0,05 perc = 3 másodperces ütem
    orjarat.kill(); orjarat = null;
    figyelo.kill(); figyelo = null;
    await varj(1000);

    const jegyzek = async (hely) => {
      try {
        return JSON.parse(await readFile(join(hely, 'udpcimek.json'), 'utf8')).cimek ?? [];
      } catch { return []; }
    };
    const vendegE = await jegyzek(vendeg);
    const gazdaE = await jegyzek(gazda);

    // ⭐ A BIZONYÍTÉK: mindkét lemezen ott a MÁSIK címe. *Nem kiírás, hanem fájl.*
    return vendegE.some((c) => c.hoszt === '198.51.100.11')
      && gazdaE.some((c) => c.hoszt === '198.51.100.22');
  } finally {
    if (orjarat) orjarat.kill();
    if (figyelo) { figyelo.kill(); await varj(1000); }
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ⚠️ ÉS EGY NEGYEDIK, mert a harmadik SEM fedte le az őrjárat POSTALÁDA-ágát.
//
// *A rontás-próba megint pontosabb volt nálam: kivágtam az őrjárat postaláda-hirdetését, és
// a fenti három próba zöld maradt — mert ott az őrjárat a HÍVÓ, nem a fogadó.* ⭐ Itt tehát
// az őrjáratnak **nincs egyetlen társa sem** (a kör-ág el sem indul), és a másik készülék
// kopog be hozzá: így csak a postaláda-ág maradhat.
proba('⭐⭐ Az őrjárat POSTALÁDA-ága is hirdeti a friss címet', async () => {
  const gazda = await ujKeszulek();
  const vendeg = await ujKeszulek();
  let orjarat = null;

  try {
    await fut(vendeg, 'koino', 'Postalada cim proba');
    await taggaTesziKeszulek(vendeg, gazda);   // ⭐ D93/3: zárt koino — a gazda TAG (különben csak a születést kapná)
    await writeFile(join(vendeg, 'udpcimek.json'), JSON.stringify({
      cimek: [{ hoszt: '198.51.100.33', port: 41033, mikor: Date.now() }]
    }), 'utf8');

    // ⚠️ A vendégnek NINCS társa — tehát a kör-ág nem futhat, csak a kapu.
    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.05', '7455'], {
      env: { ...process.env, KOINO_ADAT: vendeg, KOINO_NAPLO: '' }, stdio: 'ignore'
    });
    await varj(2000);
    await fut(gazda, 'csere', '127.0.0.1', '7455');
    await varj(1000);
    orjarat.kill(); orjarat = null;
    await varj(500);

    let jegyzek = [];
    try {
      jegyzek = JSON.parse(await readFile(join(gazda, 'udpcimek.json'), 'utf8')).cimek ?? [];
    } catch { return false; }
    return jegyzek.some((c) => c.hoszt === '198.51.100.33' && c.port === 41033);
  } finally {
    if (orjarat) orjarat.kill();
    await rm(gazda, { recursive: true, force: true });
    await rm(vendeg, { recursive: true, force: true });
  }
});

// ⭐⭐⭐ ÉS AZ ÖTÖDIK: A SAJÁT FRISS CÍMÜNK FELJEGYZÉSE — a rés két oldalán.
//
// ⛔ MIÉRT KELL KÜLÖN? Mert ez a jegyzék EGYETLEN valódi forrása: a többi bejegyzést
// másoktól kapjuk, ezt viszont MAGUNKRÓL tudjuk meg — és e nélkül a társ soha nem tudná
// meg, hova kopogjon nekünk. *A rontás-próba szerint eddig ezt sem mérte semmi.*
//
// ⚠️ A rés itt a hurok-címen nyílik (két folyamat, két helyi port) — NAT nélkül, tehát a
// „külső" cím a 127.0.0.1 lesz. A mérés tárgya nem a NAT, hanem hogy a `latlak`-ból tanult
// cím **a lemezre kerül-e**.
proba('⭐⭐⭐ A SAJÁT friss címünket a rés után feljegyezzük', async () => {
  const egyik = await ujKeszulek();
  const masik = await ujKeszulek();
  let a = null, b = null;

  // ⚠️⚠️ A FÚRÓK KIMENETÉT ELTESSZÜK (2026-09-21) — korábban `stdio: 'ignore'` volt, tehát
  // ha a próba bukott, **semmit nem tudtunk arról, mi történt a résen**. ⛔ És ez a próba
  // SZESZÉLYES: ugyanazon a kódon hol zöld, hol piros. *Egy néma bukás nem lelet, hanem
  // találgatásra hívás* — a 25. mérés tanulsága: a legrosszabb hiba a nem-esemény.
  const naplok = { a: '', b: '' };
  const figyel = (folyamat, kulcs) => {
    folyamat.stdout.on('data', (d) => { naplok[kulcs] += d; });
    folyamat.stderr.on('data', (d) => { naplok[kulcs] += d; });
  };

  try {
    await fut(egyik, 'koino', 'Res cim proba');

    a = spawn(process.execPath, [KOINO_JS, 'pajzsfuro', '127.0.0.1', '7457', '7456'], {
      env: { ...process.env, KOINO_ADAT: egyik, KOINO_NAPLO: '' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    figyel(a, 'a');
    await fut(masik, 'csatlakoz', await koinoNeve(egyik));   // ⭐ D118/2
    b = spawn(process.execPath, [KOINO_JS, 'pajzsfuro', '127.0.0.1', '7456', '7457'], {
      env: { ...process.env, KOINO_ADAT: masik, KOINO_NAPLO: '' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    figyel(b, 'b');
    await varj(9000);                       // fúrás + csere + a fájl-randevú vége
    a.kill(); a = null; b.kill(); b = null;
    await varj(500);

    const jegyzek = async (hely) => {
      try {
        return JSON.parse(await readFile(join(hely, 'udpcimek.json'), 'utf8')).cimek ?? [];
      } catch { return []; }
    };
    // ⭐ Mindkét oldalnak fel kell jegyeznie, amit a MÁSIK látott belőle.
    const egyikE = await jegyzek(egyik);
    const masikE = await jegyzek(masik);
    const rendben = egyikE.some((c) => c.port === 7456) && masikE.some((c) => c.port === 7457);

    // ⚠️ ÉS HA BUKIK, MEGNEVEZI MAGÁT (D19): mi került a két jegyzékbe, és mit mondott a
    // két fúró. *Ebből derül ki, hogy a RÉS nem nyílt-e meg, vagy megnyílt, de a cím nem
    // jutott a lemezre — a kettő teljesen más hiba.*
    if (!rendben) {
      const rovid = (sz) => sz.replace(/\s+/g, ' ').trim().slice(-400);
      throw new Error('a saját friss cím nem került a lemezre — '
        + 'egyik jegyzéke: ' + JSON.stringify(egyikE) + ' · '
        + 'másik jegyzéke: ' + JSON.stringify(masikE)
        + ' ||| A fúró (egyik): ' + rovid(naplok.a)
        + ' ||| A fúró (másik): ' + rovid(naplok.b));
    }
    return true;
  } finally {
    if (a) a.kill();
    if (b) b.kill();
    await varj(500);
    await rm(egyik, { recursive: true, force: true });
    await rm(masik, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐⭐ A KÉZI ÚT AZ ÖSSZEVETÉSHEZ (2026-09-21)
// ===================================
//
// ⛔⛔ MIT MÉR, ÉS MIÉRT ÉPP PARANCSSORBÓL: az `elteresek` (osszehasonlitas.js) megépült,
// próba őrizte — és **egyetlen éles hívója sem volt**. Vagyis a parancs, ami azért van,
// hogy két készülék összevethesse magát, csak annyit mondott, hogy „nem egyezik"; azt
// nem, hogy MIBEN. *Ugyanaz az alak, mint a Szakasz 4-nél és a fájl-szállításnál: a
// réteg tudta, a kéz nem érte el.* ⭐ Ezért ez a próba NEM a függvényt hívja, hanem a
// PARANCSOT — külön folyamatban, két készülékkel, ahogy egy ember használná.

proba('⭐⭐⭐ ujjlenyomat kiment → osszevet: MEGNEVEZI az eltérést, csere után pedig egyezést mond',
  async () => {
    const egyik = await ujKeszulek();
    const masik = await ujKeszulek();
    const lap = join(egyik, 'lap.json');
    try {
      await fut(egyik, 'koino', 'Vizsga koino');
      // ⭐ D93: EGY koino (két külön alapítás két gyökér volna) — a másik a születését kapja meg, és tag lesz.
      await fut(egyik, 'kivisz', join(egyik, 'szuletes.jsonl'));
      await fut(masik, 'behoz', join(egyik, 'szuletes.jsonl'));
      await taggaTesziKeszulek(egyik, masik);

      // ⭐ Két KÜLÖNBÖZŐ gondolat a két gépen — tehát az `entitasok` szakasznak el KELL térnie.
      await fut(egyik, 'gondolat', 'CSAK AZ EGYIKEN');
      await fut(masik, 'gondolat', 'CSAK A MÁSIKON');

      await fut(egyik, 'ujjlenyomat', 'kiment', lap);
      const elteres = await fut(masik, 'ujjlenyomat', 'osszevet', lap);

      // ⛔ A LÉNYEG: nem elég, hogy nemet mond — meg kell NEVEZNIE a szakaszt.
      const megnevezte = elteres.includes('ELTÉRÜNK') && elteres.includes('entitasok');

      // ----- ÉS A MÁSIK IRÁNY: csere után UGYANAZT látjuk -----
      // ⚠️ Egy műszer, ami mindig eltérést kiált, ugyanolyan használhatatlan, mint
      // amelyik mindig egyezést. *A próba mindkét választ megköveteli.*
      await csereKor(egyik, masik, 7941);
      await fut(egyik, 'ujjlenyomat', 'kiment', lap);
      const egyezes = await fut(masik, 'ujjlenyomat', 'osszevet', lap);

      // ⛔ ÉS AZ ÁTÍRT LAP: a másik gépen sem „kicsit más állapot", hanem hiba.
      const atirt = join(egyik, 'lap-atirt.json');
      await writeFile(atirt,
        (await readFile(lap, 'utf8')).replace('CSAK AZ EGYIKEN', 'ÁTÍRT CÍM'), 'utf8');
      const hamis = await fut(masik, 'ujjlenyomat', 'osszevet', atirt);

      return megnevezte
        && egyezes.includes('UGYANAZT LÁTJUK')
        && hamis.includes('NEM a saját ujjlenyomatát');
    } finally {
      await rm(egyik, { recursive: true, force: true });
      await rm(masik, { recursive: true, force: true });
    }
  });

// ===================================
// ⛔⛔⛔ AZ ELVESZETT ÍRÁS A TÁRS-LISTÁN (2026-09-22)
// ===================================

proba('⛔⛔ A KÖR ALATT FELVETT TÁRS TÚLÉLI A KÖR VÉGI KÖNYVELÉST — nincs elveszett írás', async () => {
  // ⛔ MIT MÉR (2026-09-22, és a D69/2 óta az induló címeken): az őrjárat a listát a kör
  // ELEJÉN olvassa, és a kör VÉGÉN könyvel (ki felelt, ki nem). Ha a könyvelés a kör eleji
  // képet írná ki egészben, a közben kézzel felvett társ **csendben elveszne**. ⭐ A két ág
  // csak az ÉLES őrjáratban fut egyszerre; modul-próbával ez elvileg sem fogható meg.
  //
  // ⭐⭐ ÉS VISELKEDÉST MÉR, NEM FELIRATOT: a bizonyíték a **lemez** — a kör után ott van-e
  // a közben felvett cím, ÉS a halott cím könyvelése megtörtént-e (különben a kör nem is
  // írt, és a próba vakon zöld volna).
  //
  // ⚠️ A KÖRT SZÁNDÉKOSAN HOSSZÚRA NYÚJTJUK: egy nem válaszoló induló címre a kör a teljes
  // kopogási időt (6 mp) kivárja — és a percforduló UTÁN indítunk, hogy az ablak ne vágja le.
  const gazda = await ujKeszulek();
  let orjarat = null;
  const lista = async () => {
    try {
      const adat = JSON.parse(await readFile(join(gazda, 'indulocimek.json'), 'utf8'));
      return Array.isArray(adat) ? adat : (adat.tarsak ?? []);
    } catch { return []; }
  };
  try {
    await fut(gazda, 'koino', 'Elveszett írás');
    await fut(gazda, 'tars', '10.255.255.1', '7999', 'nema');   // ettől tart a kör

    // ⭐ Egy 30 mp-es ablak ELEJÉN indulunk: így az első kör a teljes 6 mp-et kopog.
    const hatra = 30000 - (Date.now() % 30000);
    await varj(hatra + 300);
    orjarat = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.5', '7952'], {
      env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs' },
      stdio: 'ignore'
    });
    await varj(2500);                                        // a kör már kopog a némára
    await fut(gazda, 'tars', '10.9.9.9', '9999', 'kozben');   // ⭐ KÖZBEN veszünk fel valakit

    // ⚠️ ELŐBB A VAKSÁG-PRÓBA: ha a felvétel el sem jutott a lemezre, nem ezt mértük.
    if (!(await lista()).some((t) => t.hoszt === '10.9.9.9')) return false;

    await varj(7000);                                        // a kör LEZÁRUL, és könyvel
    const vegul = await lista();
    const nema = vegul.find((t) => t.hoszt === '10.255.255.1');
    // ⭐ A bizonyíték: a közben felvett cím MEGVAN, és a kör tényleg könyvelt (a néma bukott).
    return vegul.some((t) => t.hoszt === '10.9.9.9') && (nema?.sikertelen ?? 0) >= 1;
  } finally {
    if (orjarat) orjarat.kill();
    await varj(500);
    await rm(gazda, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A BEMUTATKOZÁS KÖLCSÖNÖSSÉGE LÁTSZIK (D62, bekötve 2026-09-22)
// ===================================

proba('⭐⭐ A BEMUTATKOZÁS ÁLLÁSA LÁTSZIK: előbb FÜGGŐBEN, a válasz után KÖLCSÖNÖS',
  async () => {
    // ⛔ MIT MÉR: a `bemutatkozasok()` számítás **hét önpróbával** megépült, és a
    // `koino.js` nem importálta. A `bemutatkoz` parancs kiírta, hogy *„csak KÖLCSÖNÖSEN
    // számít"* — de hogy teljesült-e, azt semmi nem mondta meg.
    //
    // ⭐ A BIZONYÍTÉK KÉT KÉP KÜLÖNBSÉGE: ugyanaz a parancs, ugyanaz a készülék, és a
    // másik fél válasza után MÁS a válasz. *Egy szám, ami sosem változik, nem jelzés.*
    const anna = await ujKeszulek();
    const bela = await ujKeszulek();
    try {
      await fut(anna, 'koino', 'Bemutatkozás koino');
      const annaHorgony = teljesAzonosito(await fut(anna, 'belep', 'alapitas'));
      await fut(bela, 'csatlakoz', await koinoNeve(anna));   // ⭐ D118/2
      const belaHorgony = teljesAzonosito(await fut(bela, 'belep'));
      if (!annaHorgony || !belaHorgony) return false;

      await csereKor(anna, bela, 7953);
      await fut(anna, 'meghiv', belaHorgony);
      await csereKor(anna, bela, 7954);

      // ----- 1. EGYOLDALÚ: Anna bemutatkozik, Béla még nem -----
      await fut(anna, 'bemutatkoz', belaHorgony);
      const egyoldaluan = await fut(anna, 'allapot');
      if (!/FÜGGŐBEN/.test(egyoldaluan)) return false;
      if (!/0 kölcsönös bemutatkozásod van/.test(egyoldaluan)) return false;
      // ⭐⭐ A KÉT IRÁNY KÜLÖN (2026-09-23): Annának nincs teendője, ő Bélára vár…
      if (!/1 FÜGGŐBEN, a másik félre vár/.test(egyoldaluan)) return false;
      if (/rád vár|viszonozd/.test(egyoldaluan)) return false;

      // …Bélánál viszont ugyanez RÁ vár, és a program megmondja, mit futtasson.
      await csereKor(anna, bela, 7956);
      const belanal = await fut(bela, 'allapot');
      if (!/1 FÜGGŐBEN, rád vár/.test(belanal)) return false;
      if (!belanal.includes('viszonozd: node koino.js bemutatkoz ' + annaHorgony.slice(0, 8))) {
        return false;
      }

      // ----- 2. KÖLCSÖNÖS: Béla viszonozza — ⭐ épp a javasolt RÖVID horgonnyal -----
      await fut(bela, 'bemutatkoz', annaHorgony.slice(0, 8));
      await csereKor(bela, anna, 7955);

      const kolcsonosen = await fut(anna, 'allapot');
      // ⭐ A DÖNTŐ SOR: 1 kölcsönös, és a „függőben" eltűnt.
      return /1 kölcsönös bemutatkozásod van/.test(kolcsonosen)
        && !/FÜGGŐBEN/.test(kolcsonosen);
    } finally {
      await rm(anna, { recursive: true, force: true });
      await rm(bela, { recursive: true, force: true });
    }
  });

proba('⛔⛔ D71 AZ ŐRJÁRATBAN: egy azonos IP-jű IDEGEN nem teszi elértté a néma kötést — a portváltó kötést viszont a tábla-kulcs ugyanabban a körben megerősíti',
  async () => {
    // ⛔ A 44. mérés a VALÓDI programban, három őrjárattal (a bekötés próbája — 4. szabály):
    //   0. a B az A-hoz kopog, cserélnek — az A-nak kötése lesz a B-vel (127.0.0.1:PB1). A B leáll.
    //   1. az A a néma B-re kopog; közben a C — egy IDEGEN ugyanarról az IP-ről — bekopog, és
    //      cserélnek. A D71 előtt az A a C-t a B-nek könyvelte („1/1 társ"); most kimondja, hogy
    //      más jelentkezett, és a B-t hívja tovább.
    //   2. a B visszajön ÚJ porton (mint a mobil NAT portváltása). Az A körében ez feltevés, és a
    //      munka végén a B tábla-kulcsa ugyanabban a körben megerősíti.
    // ⭐ A két szakasz a bekötés két darabját méri: az 1. a kötés célját (`kopogasCeljai` →
    //   `alairo`), a 2. a munka eredményét (`resMunkaKeszito` → `alairo`). Bármelyik hiányzik, bukik.
    // ⚠️ Minden készülék saját, kijelölt porton fut: a kézi parancs a 7373-at venné fel, ha szabad,
    //   és ott egy VALÓDI őrjárat is állhat — a próba adata nem juthat hozzá.
    // ⚠️ Az időzítés: 6 mp-es ablakban az A a teljes ablakban kopog; a C és a B az ablak eleje után
    //   0,3 mp-cel indul, így a kopogásuk az A körébe esik.
    const A = await ujKeszulek();
    const B = await ujKeszulek();
    const C = await ujKeszulek();
    const PA = 7661, PB1 = 7662, PB2 = 7663, PC = 7664;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const orjarat = (hely, port) => spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)],
      { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben },
        stdio: ['ignore', 'pipe', 'pipe'] });
    const ablakElejere = () => {
      const most = Date.now();
      return varj(Math.ceil((most + 1) / 6000) * 6000 - most + 300);
    };
    let a = null, b = null, c = null;
    try {
      await fut(A, 'koino', 'Kotes proba');
      await fut(B, 'csatlakoz', await koinoNeve(A));   // ⭐ D118/2: mindhárom ugyanabban a koinoban
      await fut(C, 'csatlakoz', await koinoNeve(A));
      await fut(B, 'tars', '127.0.0.1', String(PA), 'A');
      await fut(C, 'tars', '127.0.0.1', String(PA), 'A');

      let kimenet = '';
      a = orjarat(A, PA);
      a.stdout.on('data', (d) => { kimenet += d; });
      a.stderr.on('data', (d) => { kimenet += d; });

      // 0. A KÖTÉS — a B bekopog, cserélnek; utána a B elhallgat.
      b = orjarat(B, PB1);
      let bKimenet = '';
      b.stdout.on('data', (d) => { bKimenet += d; });
      for (let i = 0; i < 40 && !/csere a résen/.test(bKimenet); i++) await varj(500);
      b.kill(); b = null;
      // ⚠️ Megvárjuk, hogy az A egy kört a NÉMA B-vel is lezárjon: a 0. szakasz „1/1 társ" sora
      // különben néha a határ után íródik ki, és átcsúszna az 1. szakasz naplójába (mérve).
      const nemaKor = async () => {
        const tol = kimenet.length;
        for (let i = 0; i < 40 && !/egyik rés sem nyílt meg/.test(kimenet.slice(tol)); i++) await varj(500);
      };
      await nemaKor();

      // 1. AZ IDEGEN — ugyanarról az IP-ről, az A körébe időzítve.
      await ablakElejere();
      const h0 = kimenet.length;
      c = orjarat(C, PC);
      await varj(3500);
      c.kill(); c = null;                     // a következő körben már ne legyen kit elérni
      await nemaKor();                        // az idegen körének összegzője is az 1. szakaszé
      const elso = kimenet.slice(h0);

      // 2. A B ÚJ PORTON — az A körébe időzítve.
      await ablakElejere();
      const h1 = kimenet.length;
      b = orjarat(B, PB2);
      await varj(9000);
      const masodik = kimenet.slice(h1);

      // ⚠️ HA BUKIK, MEGNEVEZI MAGÁT (D19): melyik szakasz, és az A naplója abból a szakaszból.
      const tiszta = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ').trim();
      // ⚠️ Az óra EGY jegyű is lehet (`toLocaleTimeString('hu-HU')` → „0:00:36") — a próba az
      // első változatban két jegyet várt, és éjfél után 10-ig MINDIG bukott (2026-09-27, mérve).
      const elertVkit = /✓ \d{1,2}:\d\d:\d\d [1-9]\d*\/\d+ társ/;
      if (!elso.includes('nem az a kötésem, akit a 127.0.0.1:' + PB1 + ' címen vártam')
        || elertVkit.test(elso)) {
        throw new Error('1. szakasz (az idegen) — az A naplója: ' + tiszta(elso).slice(0, 900));
      }
      if (!masodik.includes('egy kötésem új porton jelentkezett (127.0.0.1:' + PB2
        + ', eddig 127.0.0.1:' + PB1 + ')') || !elertVkit.test(masodik)) {
        throw new Error('2. szakasz (a B új porton) — az A naplója: ' + tiszta(masodik).slice(0, 900));
      }
      return true;
    } finally {
      for (const f of [a, b, c]) if (f) f.kill();
      await varj(700);
      for (const h of [A, B, C]) await rm(h, { recursive: true, force: true });
    }
  });

proba('⭐⭐⭐ D72: A SZÖVEG KÜLÖN DARAB — az esemény nem hordozza, a másik gép a résen kapja, a kézi úton is átmegy, és az állapot végig ugyanaz',
  async () => {
    // ⭐ A D72 ígérete a VALÓDI programban: (1) a gazda tárában az esemény NEM hordozza a
    // szöveget; (2) a vendég az első csere után a gondolatot már látja, a szövegéről kimondja,
    // hogy még nem érkezett meg — és az állapotunk MÁR EKKOR ugyanaz; (3) a második csere
    // randevúja hozza a darabot, és a vendég a szöveget mutatja; (4) a kézi út (kivisz/behoz)
    // egy harmadik gépre hálózat nélkül viszi a szöveget is.
    const gazda = await ujKeszulek();
    const vendeg = await ujKeszulek();
    const harmadik = await ujKeszulek();
    const port = 7671;
    let figyelo = null;
    try {
      await fut(gazda, 'koino', 'Szöveg-darab koino');
      await taggaTesziKeszulek(gazda, vendeg);   // ⭐ D93/3: zárt koino — a vendeg TAG (különben csak a születést kapná)
      await fut(gazda, 'gondolat', 'A CÍM', 'EZ A SZÖVEG KÜLÖN DARAB');

      // (1) Az esemény-fájlban NINCS a szöveg — csak a hivatkozás.
      const esemenyFajl = await readFile(join(await koinoMappa(gazda), 'esemenyek.jsonl'), 'utf8');
      if (esemenyFajl.includes('EZ A SZÖVEG KÜLÖN DARAB')) throw new Error('a szöveg az eseményben maradt');
      if (!(await fut(gazda)).includes('EZ A SZÖVEG KÜLÖN DARAB')) throw new Error('a gazda nem mutatja a saját szövegét');

      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)], {
        env: { ...process.env, KOINO_ADAT: gazda, KOINO_NAPLO: '' }, stdio: 'ignore'
      });
      await varj(2000);

      // (2) Az első csere: az esemény átjön, a darab még nem.
      await fut(vendeg, 'csere', '127.0.0.1', String(port));
      const elotte = await fut(vendeg);
      const lap = join(gazda, 'lap.json');
      await fut(gazda, 'ujjlenyomat', 'kiment', lap);
      const egyezesElotte = await fut(vendeg, 'ujjlenyomat', 'osszevet', lap);
      if (!elotte.includes('A CÍM') || !elotte.includes('a szöveg még nem érkezett meg')
        || !egyezesElotte.includes('UGYANAZT LÁTJUK')) {
        throw new Error('az első csere után: ' + elotte.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ').slice(0, 500)
          + ' | összevetés: ' + egyezesElotte.replace(/\s+/g, ' ').slice(0, 200));
      }

      // (3) A második csere randevúja hozza a darabot.
      const masodik = await fut(vendeg, 'csere', '127.0.0.1', String(port));
      const utana = await fut(vendeg);
      const egyezesUtana = await fut(vendeg, 'ujjlenyomat', 'osszevet', lap);
      if (!/fájlok a résen: 1 megjött/.test(masodik) || !utana.includes('EZ A SZÖVEG KÜLÖN DARAB')
        || !egyezesUtana.includes('UGYANAZT LÁTJUK')) {
        throw new Error('a második csere után: ' + masodik.replace(/\x1b\[[0-9;]*m/g, '').replace(/\s+/g, ' ').slice(-300));
      }

      // (4) A kézi út: kivisz a gazdáról, behoz a harmadikra — hálózat nélkül.
      const fajl = join(gazda, 'kivitel.jsonl');
      const ki = await fut(gazda, 'kivisz', fajl);
      const be = await fut(harmadik, 'behoz', fajl);
      const harmadikLatja = await fut(harmadik);
      return ki.includes('1 szöveg-darab') && be.includes('1 szöveg-darab')
        && harmadikLatja.includes('EZ A SZÖVEG KÜLÖN DARAB');
    } finally {
      if (figyelo) { figyelo.kill(); await varj(1000); }
      for (const h of [gazda, vendeg, harmadik]) await rm(h, { recursive: true, force: true });
    }
  });

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ③a: A KERESŐ-TÁR KÉZI ÚTJA (D107 L1, 4. szabály)
// ===================================
//
// Viselkedést mérünk, négy készüléken: A gondolatán B is tulajdonos (tag — D93/1, különben a pontja nem számít); A
// `kereso felajanl`-lal fájlba teszi a gondolat bejegyzéseit (a cím minden kulcsa alatt egyet — a „Közös park a faluban”
// öt kulcsot ad), az egy tulajdonosú gondolatát NEM (K3). C — egy idegen tartó — `kereso behoz`-zal felveszi: a
// kereső-tárában öt bejegyzés, ⭐ de a koino-állapotában a gondolat NINCS (L1: a kereső-tár a koino állapotába nem számít).
// C `kereso kivisz`-szel továbbadja D-nek, aki szintén ötöt vesz fel; egy hamisított fájlt (a születés címe átírva) D
// elutasít — a kapun. Rontás: a befogadás a kaput kihagyja → D a hamisat is felveszi → bukik; az építő a tulajdonos-számot
// nem nézi → az egy tulajdonosú gondolat is felkerül (≠ 5) → bukik; a felajánlás csak a SAJÁT pont-eseményemet viszi
// (nem a főkönyv nyerteseit) → nincs két tulajdonos → 0 → bukik. ⭐ ④b (K3): a fájl a szerzők tagsági kísérőit is viszi — C és
// D az INDEXBE veszi fel; E a kísérők nélkül kapja → nála FÜGGŐK. Rontás: a felajánlás kísérők nélkül → C-nél 0 az indexben →
// bukik; a `koino.js` nem adja a tagság-ellenőrzőt a kereső-tárnak → E-nél is az indexben → bukik.
proba('⭐⭐ A kereső-réteg kézi útja: felajanl → behoz → kivisz → behoz — a hamisat elveti, és a koino állapotába nem számít', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const e = await ujKeszulek();
  try {
    await fut(a, 'koino', 'Kereső', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await fut(a, 'gondolat', 'Magányos gondolat');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    const f3 = join(a, 'felajanlas.jsonl');
    const felajanl = tiszta(await fut(a, 'kereso', 'felajanl', f3));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const cBe = tiszta(await fut(c, 'kereso', 'behoz', f3));
    const cAll = tiszta(await fut(c, 'kereso'));
    const cKoino = tiszta(await fut(c));
    // a hamis: a születés címe átírva (az aláírás már nem illik rá)
    const hamis = join(c, 'hamis.jsonl');
    await writeFile(hamis, (await readFile(f3, 'utf8')).replaceAll('Közös park a faluban', 'Hamis park a faluban'), 'utf8');
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const dHamis = tiszta(await fut(d, 'kereso', 'behoz', hamis));
    const f5 = join(c, 'tovabb.jsonl');
    await fut(c, 'kereso', 'kivisz', f5);
    const dBe = tiszta(await fut(d, 'kereso', 'behoz', f5));
    const dAll = tiszta(await fut(d, 'kereso'));
    // ⭐ ④b (K3): a kísérők NÉLKÜL a szerzők tagsága nem ellenőrizhető — E-nél a bejegyzések FÜGGŐK (nem az indexben).
    const kiseroNelkul = join(c, 'kisero-nelkul.jsonl');
    await writeFile(kiseroNelkul, (await readFile(f3, 'utf8')).split('\n').filter((x) => x && !x.startsWith('{"kisero"'))
      .join('\n') + '\n', 'utf8');
    await fut(e, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(e, 'kereso', 'behoz', kiseroNelkul);
    const eAll = tiszta(await fut(e, 'kereso'));
    const ki = {
      eFuggo: /KERESŐ-TÁR: 5 bejegyzés \(0 az indexben · 5 függő/.test(eAll),
      felajanl: /A gondolataim 5 bejegyzése/.test(felajanl)
        && (await readFile(f3, 'utf8')).split('\n').filter((x) => x && !x.startsWith('{"kisero"') && !x.startsWith('{"tipp"'))
          .every((x) => /"m":\{"szerzo"/.test(x))
        && /[1-9]\d* tagsági kísérővel/.test(felajanl),
      cBe: /5 új bejegyzés/.test(cBe),
      cAll: /KERESŐ-TÁR: 5 bejegyzés \(5 az indexben\)/.test(cAll),
      cKoino: !/Közös park/.test(cKoino),
      dHamis: /0 új bejegyzés/.test(dHamis) && /ELUTASÍTVA/.test(dHamis) && /kapun/.test(dHamis),
      dBe: /5 új bejegyzés/.test(dBe) && /KERESŐ-TÁR: 5 bejegyzés \(5 az indexben\)/.test(dAll)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  kereső kézi út — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ felajanl: felajanl.slice(-200), cBe: cBe.slice(-200), cAll: cAll.slice(0, 200), dHamis: dHamis.slice(-300) })
        + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const m of [a, b, c, d, e]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ③b: A RÉGIÓ A CSERÉBEN (D107 L2) — egy valódi `figyel` + `csere` körben
// ===================================
//
// C a kereső-tárába a kézi úton felveszi A gondolatának öt bejegyzését; D (a postaláda) üres. C cserél D-vel: a két üres
// tartós tár miatt a nyitó lenyomat egyezik, de a NYITÁS `kd` jele szerint a közös régió eltér — a csere azt egyezteti, és D
// kereső-tárában ott az öt bejegyzés (a D tartós tára üres marad — L1). Viselkedést mérünk (a D `kereso` kiírását és a
// lemezét). Rontás: a `koino.js` a kereső-tárat nem adja a cserének → D-nél 0 → bukik.
proba('⭐⭐ ③b: a csere a kereső-régiót is egyezteti — a postaláda kereső-tárába átjön, amit a hívó tart, a tartós tára üres marad', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const port = 7480;
  try {
    await fut(a, 'koino', 'Kereső', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    await fut(a, 'kereso', 'felajanl', join(a, 'felajanlas.jsonl'));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(c, 'kereso', 'behoz', join(a, 'felajanlas.jsonl'));
    await fut(c, 'tars', '127.0.0.1', String(port), 'D');
    await csereKor(d, c, port);
    // ⭐ ④b: a LEMEZEN (a `kereso` parancs maga is újraértékel, az elfedné): a futó postaláda a csere után az indexbe emelte.
    const dIndexben = (await readFile(join(await koinoMappa(d), 'kereso', 'bejegyzesek.jsonl'), 'utf8').catch(() => ''))
      .split('\n').filter((x) => /"f":0/.test(x)).length;
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const dAll = tiszta(await fut(d, 'kereso'));
    const dKoino = (await readdir(d, { withFileTypes: true })).filter((x) => x.isDirectory() && x.name !== 'fajlok')
      .map((x) => x.name);
    let dTartos = '';
    for (const m of dKoino) dTartos += await readFile(join(d, m, 'esemenyek.jsonl'), 'utf8').catch(() => '');
    const ki = {
      // ⭐ ④b: D a szerzők tagságát ugyanabban a cserében a tagsági körrel kapja meg (C tudja — a felajánlás kísérőiből), így a
      // bejegyzések nála is az INDEXBE kerülnek.
      dKereso: /KERESŐ-TÁR: 5 bejegyzés \(5 az indexben\)/.test(dAll) && dIndexben === 5,
      dTartosUres: !dTartos.includes('Közös park')
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ③b régió a cserében — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ dAll: dAll.slice(0, 300) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const m of [a, b, c, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ③c: A RÉGIÓ TARTÓI A DHT-N TALÁLJÁK MEG EGYMÁST (D107 L2)
// ===================================
//
// Két őrjárat egy HAMIS DHT-n (a címjegyzék-próbák mintája), ⭐ társ-felvétel NÉLKÜL: C kereső-tárában öt bejegyzés (a
// kézi úton), D-ében semmi. Mindkettő hirdeti a kereső-régiója témáját, és a címjegyzék-körében megnézi, ki hirdeti még —
// D így megtalálja C-t, a kör céljai közé veszi, a csere a közös régiót egyezteti, és D kereső-tárában ott az öt
// bejegyzés; ⭐ a raj-jegyzékében C a régió kulcsa alatt tartóként áll (a raj kör ebből keresi fel újra). Viselkedést
// mérünk: D lemezét. Rontás: a régió-társak nem kerülnek a kör céljai közé → D-hez semmi nem jön → bukik; a raj a régió
// kulcsát nem vállalja → a jegyzékben nincs régió-tartó → bukik.
proba('⭐⭐ ③c: a régió tartói a DHT-n találják meg egymást — társ-felvétel nélkül is egyeztetnek, és a raj megjegyzi', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const halo = await hamisHalozat(12);
  const PC = 7684, PD = 7685;
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
  const orjarat = (hely, port) => spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)],
    { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
  let oc = null, od = null;
  try {
    await fut(a, 'koino', 'Kereső', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    await fut(a, 'kereso', 'felajanl', join(a, 'felajanlas.jsonl'));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(d, 'csatlakoz', await koinoNeve(a));
    await fut(c, 'kereso', 'behoz', join(a, 'felajanlas.jsonl'));
    // C előbb hirdet (a címjegyzék-köre az első körben fut), utána D — D a régió témáján megtalálja C-t.
    let cKimenet = '', dKimenet = '';
    oc = orjarat(c, PC);
    oc.stdout.on('data', (x) => { cKimenet += x; });
    for (let i = 0; i < 60 && !/címjegyzék:/.test(cKimenet); i++) await varj(250);
    od = orjarat(d, PD);
    od.stdout.on('data', (x) => { dKimenet += x; });
    const dFajl = join(await koinoMappa(d), 'kereso', 'bejegyzesek.jsonl');
    let db = 0;
    for (let i = 0; i < 120 && db < 5; i++) {
      await varj(500);
      db = (await readFile(dFajl, 'utf8').catch(() => '')).split('\n').filter((x) => x.trim()).length;
    }
    await varj(1500);
    const jegyzek = await readFile(join(d, 'szeletcimek.json'), 'utf8').catch(() => '');
    const ki = {
      dKereso: db === 5,
      raj: /"0{34}k[^"]*"/.test(jegyzek)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ③c régió a DHT-n — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ db, jegyzek: jegyzek.slice(0, 300), d: tiszta(dKimenet).replace(/\s+/g, ' ').slice(-600),
          c: tiszta(cKimenet).replace(/\s+/g, ' ').slice(-300) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of [oc, od]) if (f) f.kill();
    halo.bezar();
    await varj(800);
    for (const m of [a, b, c, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D110: A TANULT MÉLYSÉG — az üres készülék a társaitól tanulja a kereső-régió mélységét
// ===================================
//
// A régió célméretét a próba lekicsinyíti (`KOINO_KERESO_REGIO_CEL` = 1), így néhány bejegyzés is mély régiót ad. C1 és C2
// kereső-tárában ugyanazok a bejegyzések (a kézi úton) — a saját becslésük szerint mélyen vannak; D üres (a saját becslése
// 0). D cserél C1-gyel és C2-vel: a NYITÁS `kd` jeléből feljegyzi a mélységüket, és a régióját ezután a két friss társ
// ALSÓ mediánja − 1 mélységen tartja — a `kereso` kiírja (ugyanaz a függvény adja a cserének és a hirdetésnek). Rontás: a
// `koino.js` a bemondott mélységet nem jegyzi fel → D 0-n marad → bukik.
proba('⭐⭐ D110: az üres készülék a társaitól tanulja a kereső-régió mélységét — a két friss társ mediánja − 1', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c1 = await ujKeszulek();
  const c2 = await ujKeszulek();
  const d = await ujKeszulek();
  const cel = { KOINO_KERESO_REGIO_CEL: '1' };
  const port = 7686;
  try {
    await fut(a, 'koino', 'Mélység', 'próba', TAGOSITO);
    const g1 = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    const g2 = azonosito(await fut(a, 'gondolat', 'Iskolaudvar fásítása tavasszal'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g1, '10');
    await fut(b, 'pont', g2, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    const f = join(a, 'felajanlas.jsonl');
    await fut(a, 'kereso', 'felajanl', f);
    await fut(c1, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(c1, 'kereso', 'behoz', f);
    await fut(c2, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(c2, 'kereso', 'behoz', f);
    const melyseg = (x) => Number((tiszta(x).match(/a régióim \((\d+)\. mélység/) ?? [])[1]);
    const m1 = melyseg(await fut(c1, 'kereso', cel));
    const m2 = melyseg(await fut(c2, 'kereso', cel));
    const vart = Math.max(0, Math.min(m1, m2) - 1);
    if (!(vart >= 1)) throw new Error('a véletlen nem adott elég mély társat: ' + m1 + ', ' + m2);
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const elotte = melyseg(await fut(d, 'kereso', cel));
    await csereKor(c1, d, port, cel);
    await csereKor(c2, d, port, cel);
    const utana = tiszta(await fut(d, 'kereso', cel));
    const ki = {
      elotte: elotte === 0,
      tanult: melyseg(utana) === vart && /a társaimtól tanulva \(2 friss társ/.test(utana)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  D110 tanult mélység — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ m1, m2, vart, elotte, utana: utana.slice(0, 300) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const m of [a, b, c1, c2, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ④c: A FELAJÁNLÁS — közvetlenül egy tartónak, és az osztódás (K7)
// ===================================
//
// A két gondolata (mindkettő címében „park” — a `p:park` fiók közös) B-vel közös; C egy végig futó tartó, a fiók célmérete
// lekicsinyítve (`KOINO_KERESO_FIOK_CEL` = 1). A `kereso felajanl 127.0.0.1 <port>`: C felveszi (a kísérőkkel az INDEXBE), és
// kimondja, hogy a `p:park` fiók osztódott; A ezt feljegyzi (`felajanlasok.json`), és a második felajánlás a `p:park`
// bejegyzéseket a mélyebb darabba viszi (C-nél `s` = 1 bejegyzések). Viselkedést mérünk: C lemezét és A jegyzékét. Rontás: a
// kiszolgáló az osztódást nem mondja ki → A jegyzékében nincs osztódás, C-nél nincs `s` = 1 → bukik; a felajánló az osztódást
// nem jegyzi fel → a második is a régi helyre → bukik.
proba('⭐⭐ ④c: a felajánlás közvetlenül egy tartónak — a kísérőkkel az indexbe, és a kimondott osztódás után a mélyebb darabba', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const port = 7687;
  let figyelo = null;
  try {
    await fut(a, 'koino', 'Felajánlás', 'próba', TAGOSITO);
    const g1 = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    const g2 = azonosito(await fut(a, 'gondolat', 'Iskolai park fásítása'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g1, '10');
    await fut(b, 'pont', g2, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)],
      { env: { ...process.env, KOINO_ADAT: c, KOINO_NAPLO: '', KOINO_KERESO_FIOK_CEL: '1' }, stdio: 'ignore' });
    await varj(1500);
    const elso = tiszta(await fut(a, 'kereso', 'felajanl', '127.0.0.1', String(port)));
    await varj(500);
    const jegyzek = JSON.parse(await readFile(join(await koinoMappa(a), 'felajanlasok.json'), 'utf8').catch(() => '{}'));
    const masodik = tiszta(await fut(a, 'kereso', 'felajanl', '127.0.0.1', String(port)));
    await varj(500);
    const cSorok = (await readFile(join(await koinoMappa(c), 'kereso', 'bejegyzesek.jsonl'), 'utf8').catch(() => '')).split('\n').filter(Boolean);
    const mely = cSorok.filter((x) => /"k":"p:park","s":1/.test(x)).length;
    const indexben = cSorok.filter((x) => /"f":0/.test(x)).length;
    const ki = {
      elso: /felvett/.test(elso) && /fiók osztódott/.test(elso) && /p:park→1/.test(elso),
      jegyzek: Object.keys(jegyzek.osztodasok ?? {}).some((k) => k.startsWith('p:park#0')),
      masodik: mely === 2,
      index: indexben >= cSorok.length - 0 && cSorok.length > 0
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ④c felajánlás — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ elso: elso.slice(-400), masodik: masodik.slice(-300), mely, indexben, n: cSorok.length,
          osztodasok: jegyzek.osztodasok }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (figyelo) figyelo.kill();
    await varj(800);
    for (const m of [a, b, c]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ④c: AZ AUTOMATIKUS FELAJÁNLÁS — az őrjárat a DHT-n keresi a régió tartóját
// ===================================
//
// Két őrjárat egy HAMIS DHT-n, társ-felvétel nélkül: C a kereső-régiója témáját hirdeti (üres a kereső-tára); A (a
// tulajdonos) a címjegyzék-körében a még fel nem ajánlott bejegyzéseit régiónként függő kérelembe veszi (a célok a régió
// hirdetői), és a következő körben elviszi. Viselkedést mérünk: C lemezén ott az öt bejegyzés, az indexben. Rontás: a
// címjegyzék-kör a felajánlást nem futtatja → C-hez semmi nem jön → bukik.
proba('⭐⭐ ④c: az automatikus felajánlás — az őrjárat a DHT-n megtalálja a régió tartóját, és elviszi neki a bejegyzéseket', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const halo = await hamisHalozat(12);
  const PA = 7688, PC = 7689;
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
  const orjarat = (hely, port) => spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)],
    { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
  let oa = null, oc = null;
  try {
    await fut(a, 'koino', 'Felajánlás', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    let cKimenet = '', aKimenet = '';
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    oc = orjarat(c, PC);
    oc.stdout.on('data', (x) => { cKimenet += x; });
    for (let i = 0; i < 60 && !/címjegyzék:/.test(cKimenet); i++) await varj(250);
    oa = orjarat(a, PA);
    oa.stdout.on('data', (x) => { aKimenet += x; });
    const cFajl = join(await koinoMappa(c), 'kereso', 'bejegyzesek.jsonl');
    let db = 0;
    for (let i = 0; i < 160 && db < 5; i++) {
      await varj(500);
      db = (await readFile(cFajl, 'utf8').catch(() => '')).split('\n').filter((x) => /"f":0/.test(x)).length;
    }
    const ki = { cIndex: db === 5 };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ④c automatikus felajánlás — ami bukott: ' + Object.keys(ki).join(', ') + ' · '
        + JSON.stringify({ db, a: tiszta(aKimenet).replace(/\s+/g, ' ').slice(-700), c: tiszta(cKimenet).replace(/\s+/g, ' ').slice(-300) })
        + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of [oa, oc]) if (f) f.kill();
    halo.bezar();
    await varj(800);
    for (const m of [a, b, c]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ⑤: A KÉRDÉS — közvetlenül egy tartónál, és a DHT-n talált tartónál
// ===================================
//
// A gondolatának (két tulajdonos) bejegyzései C kereső-tárában (a kézi úton, a kísérőkkel — az indexben). D egy FRISS készülék
// (semmit nem tud a koinoról): `kereso keres "park" 127.0.0.1 <port>` → egy találat („Közös park a faluban”), a gondolat D
// ÁTMENETI tárában (a kártya megnyitható); a „iskola” kérdésre nincs találat. ⭐ K3, 3. szabály: ha a tartó a kísérőket
// visszatartja (`KOINO_KERESES_KISEROK=0`), egy másik friss készülék (E) a szerzők tagságát nem tudja ellenőrizni, és a találatot
// KIHAGYJA (kimondva). Viselkedést mérünk (a kiírást és D lemezét). Rontás: a kérdező a tagságot nem ellenőrzi → E-nél is
// találat → bukik; a kérdező a találatot nem teszi az átmenetibe → D lemezén nincs → bukik.
proba('⭐⭐ ⑤: a kérdés közvetlenül egy tartónál — a találat ellenőrizve az átmeneti tárba; kísérők nélkül a kérdező kihagyja (K3)', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const e = await ujKeszulek();
  const port = 7694;
  let figyelo = null;
  const figyelj = async (kornyezet = {}) => {
    if (figyelo) { figyelo.kill(); await varj(800); }
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(port)],
      { env: { ...process.env, KOINO_ADAT: c, KOINO_NAPLO: '', ...kornyezet }, stdio: 'ignore' });
    await varj(1500);
  };
  try {
    await fut(a, 'koino', 'Kérdés', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    await fut(a, 'kereso', 'felajanl', join(a, 'f.jsonl'));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(c, 'kereso', 'behoz', join(a, 'f.jsonl'));
    await figyelj();
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const park = tiszta(await fut(d, 'kereso', 'keres', 'park', '127.0.0.1', String(port)));
    const iskola = tiszta(await fut(d, 'kereso', 'keres', 'iskola', '127.0.0.1', String(port)));
    const dAtmeneti = (await readdir(join(await koinoMappa(d), 'atmeneti')).catch(() => [])).join(' ');
    await figyelj({ KOINO_KERESES_KISEROK: '0' });
    await fut(e, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const kiseroNelkul = tiszta(await fut(e, 'kereso', 'keres', 'park', '127.0.0.1', String(port)));
    const ki = {
      park: /Közös park a faluban/.test(park) && /1 találat/.test(park),
      // ⭐ D111: a kézi út a tartó-tippet is viszi (a felajánló saját készüléke) — a kérdező a találattal megkapja
      kezitipp: /1 tartó-tipp/.test(park),
      iskola: /nincs találat/.test(iskola),
      atmeneti: dAtmeneti.includes(g),
      k3: /nincs találat/.test(kiseroNelkul) && /1 kihagyva: a szerzők tagsága nem ellenőrizhető/.test(kiseroNelkul)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ⑤ kérdés — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ park: park.slice(-400), iskola: iskola.slice(-200), dAtmeneti: dAtmeneti.slice(0, 200),
          kiseroNelkul: kiseroNelkul.slice(-300) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (figyelo) figyelo.kill();
    await varj(800);
    for (const m of [a, b, c, d, e]) await rm(m, { recursive: true, force: true });
  }
});

// A kérdező a tartót a DHT-n találja meg (a régió témáján — C őrjárata hirdeti). Rontás: a kérdező a DHT-n nem keres → nincs kit
// kérdezni → nincs találat → bukik.
proba('⭐⭐ ⑤: a kérdés a DHT-n talált tartónál — cím nélkül, a régió témáján', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const halo = await hamisHalozat(12);
  const PC = 7695;
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
  let oc = null;
  try {
    await fut(a, 'koino', 'Kérdés', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    await fut(a, 'kereso', 'felajanl', join(a, 'f.jsonl'));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(c, 'kereso', 'behoz', join(a, 'f.jsonl'));
    let cKimenet = '';
    oc = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(PC)],
      { env: { ...process.env, KOINO_ADAT: c, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    oc.stdout.on('data', (x) => { cKimenet += x; });
    for (let i = 0; i < 60 && !/címjegyzék:/.test(cKimenet); i++) await varj(250);
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const park = tiszta(await fut(d, 'kereso', 'keres', 'park', dht));
    const ki = { park: /Közös park a faluban/.test(park) && /1 találat/.test(park) };
    if (!ki.park) process.stdout.write('  ⑤ kérdés a DHT-n — ami bukott: park · ' + JSON.stringify({ park: park.slice(-400) }) + '\n');
    return ki.park;
  } finally {
    if (oc) oc.kill();
    halo.bezar();
    await varj(800);
    for (const m of [a, b, c, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ⑦: A HÁLÓZATI KERESÉS A FELÜLETEN — a háttérben, a találat a helyi listában
// ===================================
//
// Egy VÉGIG FUTÓ felület (D100: ami hosszan fut, azt hosszan futó folyamattal mérjük) a hamis DHT-n: C őrjárata a kereső-régiója
// tartója (a kézi úton kapott bejegyzésekkel), D friss készülék a felülettel. D `/api/kereses?q=park` kérdésére a program
// azonnal felel a helyi (üres) listával, kimondja, hogy a hálózaton is keres (`betoltes`), és a háttérben megkérdezi C-t; a
// lap újrakérdezésére a találat („Közös park a faluban”) a helyi listában van (az átmeneti tárból), és a megjegyzés kimondja,
// hogy a hálózatról jött. Rontás: az API nem indítja a hálózati keresést → nincs találat → bukik.
proba('⭐⭐ ⑦: a felület a hálózaton is keres — a háttérben, és a találat a helyi listában jelenik meg', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const halo = await hamisHalozat(12);
  const PC = 7696, PD = 7697;
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
  let oc = null, fel = null;
  try {
    await fut(a, 'koino', 'Kérdés', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    await fut(a, 'kereso', 'felajanl', join(a, 'f.jsonl'));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(c, 'kereso', 'behoz', join(a, 'f.jsonl'));
    let cKimenet = '';
    oc = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(PC)],
      { env: { ...process.env, KOINO_ADAT: c, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
    oc.stdout.on('data', (x) => { cKimenet += x; });
    for (let i = 0; i < 60 && !/címjegyzék:/.test(cKimenet); i++) await varj(250);
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    fel = await feluletet(d, PD, dht);
    const elso = await fel.hiv('/api/kereses?q=park');
    let utolso = elso;
    for (let i = 0; i < 60 && utolso.adat.betoltes; i++) {
      await varj(1000);
      utolso = await fel.hiv('/api/kereses?q=park');
    }
    const ki = {
      elso: elso.allapot === 200 && elso.adat.betoltes === true && /a hálózaton is keresem/.test(elso.adat.koinoMegjegyzes ?? ''),
      talalat: JSON.stringify(utolso.adat.talalatok).includes('Közös park a faluban'),
      megjegyzes: /a hálózatról 1 találat jött/.test(utolso.adat.koinoMegjegyzes ?? '') && utolso.adat.betoltes === false
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ⑦ hálózati keresés — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ elso: elso.adat.koinoMegjegyzes, utolso: utolso.adat.koinoMegjegyzes,
          talalatok: JSON.stringify(utolso.adat.talalatok).slice(0, 300) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    if (fel) fel.folyamat.kill();
    if (oc) oc.kill();
    halo.bezar();
    await varj(800);
    for (const m of [a, b, c, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ A KERESŐ-RÉTEG ⑦b: A NAT MÖGÖTTI TARTÓ — a kérdést az őrjárat viszi tovább (függő kérelem)
// ===================================
//
// C (a régió tartója) hirdet a hamis DHT-n, aztán LEÁLL (a hirdetése a DHT-n marad — mint egy NAT mögötti tartó, akit
// közvetlenül nem érünk el). D felülete keres: a DHT C címét adja, de C nem felel → a kérdés FÜGGŐ KÉRELEM lesz (D lemezén:
// `kerelmek.json`), a megjegyzés kimondja, hogy az őrjárat viszi tovább, és a lap figyel (`betoltes`). C újraindul; D
// őrjárata a függő kérelem célját (C) megkopogtatja, a munka a kérdést futtatja, és a találat D átmeneti tárába kerül — a
// futó felület a következő kérdésre a helyi listában mutatja, a megjegyzés kimondja, hogy az őrjárat hozta. Rontás: a
// kérdező nem vesz fel függő kérelmet → a felület nem figyel, és a találat nem jön meg → bukik; a munka a kérdést nem
// futtatja → nincs találat → bukik.
proba('⭐⭐ ⑦b: a NAT mögötti tartó — a kérdést az őrjárat függő kérelemként viszi tovább, a találat a felületen megjelenik', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const halo = await hamisHalozat(12);
  const PC = 7698, PD = 7699, PF = 7700;
  // ⚠️ (2026-10-19) A teljes sor terhelése alatt az első próbálkozás C-nél (épp újraindult) egyszer 10 mp csend után elbukott
  // („a másik fél nem válaszol”) — a program azóta ugyanazt a társat ugyanazzal a kérelemmel újrapróba-idő után újra kérdezi
  // (alapból 2 perc); itt rövidebb, hogy a próba ablakán belül essen.
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9', KOINO_KERELEM_UJRAPROBA: '15000' };
  const orjarat = (hely, port) => spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)],
    { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...dht }, stdio: ['ignore', 'pipe', 'pipe'] });
  let oc = null, od = null, fel = null;
  try {
    await fut(a, 'koino', 'Kérdés', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    await fut(a, 'kereso', 'felajanl', join(a, 'f.jsonl'));
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(c, 'kereso', 'behoz', join(a, 'f.jsonl'));
    let cKimenet = '', dKimenet = '';
    oc = orjarat(c, PC);
    oc.stdout.on('data', (x) => { cKimenet += x; });
    for (let i = 0; i < 60 && !/címjegyzék:/.test(cKimenet); i++) await varj(250);
    oc.kill();
    oc = null;
    await varj(800);
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    od = orjarat(d, PD);
    od.stdout.on('data', (x) => { dKimenet += x; });
    fel = await feluletet(d, PF, dht);
    let elso = await fel.hiv('/api/kereses?q=park');
    for (let i = 0; i < 60 && elso.adat.betoltes && /a hálózaton is keresem/.test(elso.adat.koinoMegjegyzes ?? ''); i++) {
      await varj(1000);
      elso = await fel.hiv('/api/kereses?q=park');
    }
    const kerelmek = await readFile(join(await koinoMappa(d), 'kerelmek.json'), 'utf8').catch(() => '');
    // C újraindul — D őrjárata a függő kérelmet elviszi neki
    oc = orjarat(c, PC);
    let utolso = elso;
    for (let i = 0; i < 90 && !JSON.stringify(utolso.adat.talalatok).includes('Közös park a faluban'); i++) {
      await varj(1000);
      utolso = await fel.hiv('/api/kereses?q=park');
    }
    const ki = {
      fuggo: /"fajta":\s*"kereses"/.test(kerelmek) && /"kerdes":\s*"park"/.test(kerelmek),
      figyel: elso.adat.betoltes === true && /az őrjárat viszi tovább/.test(elso.adat.koinoMegjegyzes ?? ''),
      talalat: JSON.stringify(utolso.adat.talalatok).includes('Közös park a faluban'),
      megjegyzes: /Az őrjárat a NAT mögötti tartóktól 1 találatot hozott/.test(utolso.adat.koinoMegjegyzes ?? '')
        && utolso.adat.betoltes === false
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  ⑦b NAT mögötti tartó — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ elso: elso.adat.koinoMegjegyzes, utolso: utolso.adat.koinoMegjegyzes, kerelmek: kerelmek.slice(0, 300),
          // ⭐ a bukás megnevezi magát (2026-10-19 — egyszer terhelés alatt D a függő kérelem helyett cserélt C-vel): D
          // kimenetéből a függő kérelem sorai (megjött / nem ment át / nem szolgálta ki)
          fuggoSorok: tiszta(dKimenet).split('\n').filter((x) => /függő kérelem/.test(x)).slice(0, 8),
          d: tiszta(dKimenet).replace(/\s+/g, ' ').slice(-500) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of [fel?.folyamat, od, oc]) if (f) f.kill();
    halo.bezar();
    await varj(800);
    for (const m of [a, b, c, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D111 (K11): A MEGTALÁLT GONDOLAT TARTÓJA — a tartó-tipp a találattal, és a kopogtatás
// ===================================
//
// A (tulajdonos) a gondolatát közvetlenül felajánlja C-nek (a régió tartója) — C a kérelem ELLENŐRZÖTT tábla-kulcsából A
// készülékét tartó-tippként jegyzi. D (friss) a DHT-n talált C-nél keres: a találattal megkapja A tábla-aláíróját (D lemezén:
// `tartotippek.json`), és a gondolat szeletét CÍM NÉLKÜL kéri (`kerelem szelet <g>`) — a függő kérelem kopogtatója A
// készülékének témája. D őrjárata ott jelentkezik; A őrjárata (utána indul) a címjegyzék-körében meglátja, felém kopog, és a
// szeletet kiszolgálja: D átmeneti tárában ott A érték javaslata a gondolatra (amit a bejegyzés nem hozott). Rontás: a
// kereső tartó nem ad tippet (`KOINO_KERESES_TIPPEK=0`) → D nem tudja, kit kérdezzen → bukik; a függő kérelem a tippet nem
// használja → bukik.
proba('⭐⭐ D111: a megtalált gondolat tartója — a tartó-tipp a találattal, és a kopogtatással a gondolat szelete is megjön', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const c = await ujKeszulek();
  const d = await ujKeszulek();
  const halo = await hamisHalozat(12);
  const PA = 7701, PC = 7702, PD = 7703;
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
  const orjarat = (hely, port, tobb = {}) => spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(port)],
    { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...dht, ...tobb }, stdio: ['ignore', 'pipe', 'pipe'] });
  let oa = null, oc = null, od = null;
  try {
    await fut(a, 'koino', 'Tipp', 'próba', TAGOSITO);
    const g = azonosito(await fut(a, 'gondolat', 'Közös park a faluban'), 'Létrejött:');
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    const gTeljes = (await readFile(join(a, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x))
      .find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    await fut(b, 'pont', g, '10');
    await fut(b, 'kivisz', join(b, 'sajat.jsonl'), 'sajat');
    await fut(a, 'behoz', join(b, 'sajat.jsonl'));
    // a gondolat szeletében egy esemény, amit a bejegyzés NEM hoz: A érték javaslata (küszöbök)
    await fut(a, 'ertek', g, '51', '0', '3', '3');
    let cKimenet = '', dKimenet = '', aKimenet = '';
    await fut(c, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    oc = orjarat(c, PC);
    oc.stdout.on('data', (x) => { cKimenet += x; });
    for (let i = 0; i < 60 && !/címjegyzék:/.test(cKimenet); i++) await varj(250);
    const felajanlas = tiszta(await fut(a, 'kereso', 'felajanl', '127.0.0.1', String(PC), dht));
    const aTabla = JSON.parse(await readFile(join(a, 'tabla-kulcs.json'), 'utf8')).alairoNyilvanos;
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const keres = tiszta(await fut(d, 'kereso', 'keres', 'park', dht));
    const tippek = await readFile(join(await koinoMappa(d), 'tartotippek.json'), 'utf8').catch(() => '');
    await fut(d, 'kerelem', 'szelet', gTeljes, dht);
    const kerelmek = await readFile(join(await koinoMappa(d), 'kerelmek.json'), 'utf8').catch(() => '');
    od = orjarat(d, PD);
    od.stdout.on('data', (x) => { dKimenet += x; });
    for (let i = 0; i < 80 && !/jelentkeztem/.test(dKimenet); i++) await varj(250);
    oa = orjarat(a, PA);
    oa.stdout.on('data', (x) => { aKimenet += x; });
    const gyerekNalam = async () => {
      for (const f of await readdir(join(await koinoMappa(d), 'atmeneti')).catch(() => [])) {
        if ((await readFile(join(await koinoMappa(d), 'atmeneti', f), 'utf8').catch(() => '')).includes('"ErtekJavaslat"')) return true;
      }
      return false;
    };
    let megjott = false;
    for (let i = 0; i < 120 && !megjott; i++) { await varj(500); megjott = await gyerekNalam(); }
    const ki = {
      felajanlva: /felvett/.test(felajanlas),
      talalat: /Közös park a faluban/.test(keres) && /tartó-tipp/.test(keres),
      tipp: tippek.includes(aTabla),
      kopogtato: kerelmek.includes('"fajta":"keszulek","kulcs":"' + aTabla + '"'),
      // ⭐ A a SAJÁT kopogtató témáján látta D-t — ez csak a tippből jöhet (a régió-társként való találkozás nem ide jelentkezik)
      kero: /kérő vár rám/.test(tiszta(aKimenet)),
      megjott
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  D111 tartó-tipp — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ felajanlas: felajanlas.slice(-200), keres: keres.slice(-300), kerelmek: kerelmek.slice(0, 400),
          d: tiszta(dKimenet).replace(/\s+/g, ' ').slice(-400), a: tiszta(aKimenet).replace(/\s+/g, ' ').slice(-400) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of [oa, oc, od]) if (f) f.kill();
    halo.bezar();
    await varj(800);
    for (const m of [a, b, c, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⛔ A KÉZI BEJELENTÉS CSAK A FELJEGYZETT KAPU-PORTTAL (2026-12-01, a D111-próba lelete — Csaba: „Igen, javítsd”)
// ===================================
//
// A D111-próba egy teljes soron bukott, és a naplóban A őrjárata a 127.0.0.1:7373-at is megszólította („MÁSIK koinoé”) — a laptopon
// ott a terep őrjárata fut. Az ok: D a cím nélküli `kerelem szelet`-et az őrjárata ELŐTT adta be, és a kézi parancs a kopogtató
// témákon a `kapuPortja()` portjával jelentkezett — `kapu.json` nélkül az alapporttal (7373). Javítva: a kézi parancsok (a cím
// nélküli `kerelem` és a fájl nélküli `kereso felajanl` — ez minden függő kopogtatót bejelent) csak a FELJEGYZETT porttal
// jelentkeznek; nélküle kimondják, hogy nem jelentkeztek (az őrjárat az első körében úgyis). A próba: D (csatlakozott, kapu nélkül) a
// hamis DHT-n — (1) `kerelem szelet`: a DHT-n semmi, a kimenet kimondja; (2) `kereso felajanl`: ugyanígy; (3) a `kapu.json` egy
// porttal (mintha az őrjárata futott volna): a `kereso felajanl` UGYANAZ a kopogtató ezzel a porttal; (4) a `kerelem szelet` is,
// és a kimenet a portot mondja. Sehol nincs 7373. Rontás: a `kerelem` az alapporttal → (1) bukik; a `felajanl` az alapporttal →
// (2) bukik; a feljegyzett port sosem → (3)/(4) bukik.
proba('⛔ a kézi kérelem és felajánlás kapu nélkül NEM jelentkezik a DHT-n (nem az alapporttal) — a feljegyzett kapu-porttal igen', async () => {
  const { hamisHalozat } = await import('./dhtProba.js');
  const a = await ujKeszulek();
  const d = await ujKeszulek();
  const halo = await hamisHalozat(8);
  const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
  const PD = 7719;
  // a hamis DHT minden gépén a bejelentett portok (a próbában csak D jelentkezik), és a törlésük a következő lépés előtt
  const bejelentettPortok = () => [...new Set(halo.gepek.flatMap((g) => [...(g.hirdetok?.values() ?? [])].flat().map((t) => t.port)))];
  const torles = () => { for (const g of halo.gepek) g.hirdetok?.clear(); };
  try {
    await fut(a, 'koino', 'Bejelentés', 'próba', TAGOSITO);
    await fut(a, 'gondolat', 'Egy gondolat, amit D kér');
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    const gTeljes = (await readFile(join(a, 'mind.jsonl'), 'utf8')).split('\n').filter(Boolean).map((x) => JSON.parse(x))
      .find((e) => e.tipus === 'GondolatLetrehozas').azonosito;
    await fut(d, 'csatlakoz', await koinoNeve(a));
    const kapuElotte = await readFile(join(await koinoMappa(d), 'kapu.json'), 'utf8').then(() => true, () => false);
    // (1) a kérelem kapu nélkül
    const k1 = tiszta(await fut(d, 'kerelem', 'szelet', gTeljes, dht));
    const p1 = bejelentettPortok();
    torles();
    // (2) a felajánlás kapu nélkül (a függő kopogtatót — a kérelemét — is ez jelentené be)
    const f2 = tiszta(await fut(d, 'kereso', 'felajanl', dht));
    const p2 = bejelentettPortok();
    torles();
    // (3) a feljegyzett port — ahogy az őrjárat írja (`kapuPortjaFeljegyzese`)
    await writeFile(join(await koinoMappa(d), 'kapu.json'), JSON.stringify({ port: PD, ido: Date.now() }), 'utf8');
    const f3 = tiszta(await fut(d, 'kereso', 'felajanl', dht));
    const p3 = bejelentettPortok();
    torles();
    // (4) a kérelem a feljegyzett porttal
    const k4 = tiszta(await fut(d, 'kerelem', 'szelet', gTeljes, dht));
    const p4 = bejelentettPortok();
    const ki = {
      kapuNincs: !kapuElotte,
      kerelemNemJelentkezett: p1.length === 0 && /a DHT-n most nem jelentkeztem/.test(k1) && /még nem futott őrjárata/.test(k1),
      felajanlasNemJelentkezett: p2.length === 0 && /még nem futott őrjárata/.test(f2),
      felajanlasAPorttal: p3.length === 1 && p3[0] === PD && !/még nem futott őrjárata/.test(f3),
      kerelemAPorttal: p4.length === 1 && p4[0] === PD && new RegExp('[1-9][0-9]* témán jelentkeztem a DHT-n, a ' + PD + '-es porttal').test(k4),
      sehol7373: ![...p1, ...p2, ...p3, ...p4].includes(7373)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  kézi bejelentés — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ p1, p2, p3, p4, k1: k1.slice(0, 400), f2: f2.slice(0, 300), f3: f3.slice(0, 300), k4: k4.slice(0, 400) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    halo.bezar();
    for (const m of [a, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D112 ① (F3): A FÁJL-TÁR KERETE — a nem vállalt törzs kiesik, a vállalt (a saját) marad
// ===================================
//
// A gondolatot ír szöveggel (a szöveg külön darab a fájl-tárban — D72); B (tag) a kézi úton behozza (a darab is jön), és a
// saját gondolatát is szöveggel írja. B nem vállalja A gondolatát (nincs rajta pontja, nem ő hozta létre). `tomorit` a
// kerettel (`KOINO_FAJL_ATMENETI=0`, `KOINO_FAJL_FRISS=0`): A darabja B fájl-tárából kiesik, B sajátja marad; a második
// futás már nem töröl. Rontás: a védettség nincs nézve → B sajátja is kiesik → bukik; a `tomorit` nem takarít → A darabja
// marad → bukik.
proba('⭐⭐ D112 ①: a fájl-tár kerete — a nem vállalt törzs a keret fölött kiesik, a vállalt (a saját) marad', async () => {
  const a = await ujKeszulek();
  const b = await ujKeszulek();
  const blobok = async (hely) => (await readdir(join(await koinoMappa(hely), 'fajlok')).catch(() => [])).filter((n) => /^[A-Za-z0-9_-]{43}$/.test(n));
  try {
    await fut(a, 'koino', 'Fájl', 'próba', TAGOSITO);
    await fut(a, 'gondolat', 'Az A gondolata', 'Ez az A szövege, ami külön darabként él.');
    const aDarab = await blobok(a);
    await taggaTesziKeszulek(a, b);
    await fut(a, 'kivisz', join(a, 'mind.jsonl'), 'mind');
    await fut(b, 'behoz', join(a, 'mind.jsonl'));
    const bElott = await blobok(b);
    await fut(b, 'gondolat', 'A B gondolata', 'Ez a B saját szövege.');
    const bSajat = (await blobok(b)).filter((n) => !bElott.includes(n));
    const keret = { KOINO_FAJL_ATMENETI: '0', KOINO_FAJL_FRISS: '0', KOINO_KISZOLGALAS: 'alap' };
    const proba1 = tiszta(await fut(b, 'tomorit', 'proba', keret));
    const kozben = await blobok(b);
    const tom = tiszta(await fut(b, 'tomorit', keret));
    const utana = await blobok(b);
    const masodik = tiszta(await fut(b, 'tomorit', keret));
    const ki = {
      elotte: aDarab.length === 1 && bElott.includes(aDarab[0]) && bSajat.length === 1,
      proba: /1 fájl esne ki/.test(proba1) && kozben.includes(aDarab[0]),
      kiesett: !utana.includes(aDarab[0]) && /1 fájl kiesett/.test(tom),
      sajatMarad: utana.includes(bSajat[0]),
      masodikNemTorol: !/fájl kiesett/.test(masodik)
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  D112 ① fájl-tár — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ aDarab, bElott, bSajat, utana, proba1: proba1.slice(-200), tom: tom.slice(-200), masodik: masodik.slice(-200) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const m of [a, b]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D112 ③: A FELDERÍTÉS — az őrjárat a háttérben elhozza az ágat, RÖGZÍTVE
// ===================================
//
// A (alapító) a felületen két ágat ír: X alatt három gyerek, az elsőnek egy unokája; Y alatt két gyerek. A `figyel`
// kiszolgál. D (friss, „alap” mód) A-t induló címnek veszi, és felderíti X-et (`felderites X 10`) — X-et magát sem ismeri.
// D őrjárata a háttér-kérésekkel elhozza: D jegyzékében a felderítés KÉSZ (5 csomópont: X és a négy leszármazottja), az
// átmeneti tárban RÖGZÍTVE. Utána D „böngészik” (Y fejlécei, kézzel) egy kis bemondás-korláttal (`KOINO_BEMONDAS_KORLAT=4`):
// X leszármazottainak bemondott össz-pontja a rögzítés miatt megmarad (a régebbiek közül a nem rögzített esne ki).
// Rontás: az őrjárat nem futtatja a felderítés körét → nem lesz kész → bukik; a rögzítés elmarad → bukik; a bemondások
// korlátja a rögzítettet nem tartja meg → bukik; az ismeretlen ág szelete nem kérődik → nem lesz kész → bukik.
proba('⭐⭐ D112 ③: a felderítés — az őrjárat a háttérben elhozza az ágat, rögzítve (a bemondott össz-pontjaival)', async () => {
  const a = await ujKeszulek();
  const d = await ujKeszulek();
  const PA = 7705, PD = 7706, PF = 7707;
  let fel = null, figyelo = null, od = null;
  try {
    await fut(a, 'koino', 'Felderítés', 'próba', TAGOSITO);
    fel = await feluletet(a, PF);
    const uj = async (cim, szuloId = null, pont = 10) => (await fel.hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim, kezdoTudatpont: pont, ...(szuloId ? { szuloId } : {}) }) })).adat?.data?._id;
    const X = await uj('Az ág', null, 50);
    const gy1 = await uj('Első gyerek', X, 30);
    const gy2 = await uj('Második gyerek', X, 20);
    const gy3 = await uj('Harmadik gyerek', X, 10);
    const unoka = await uj('Unoka', gy1, 5);
    const Y = await uj('A másik ág', null, 40);
    await uj('Y első', Y, 15);
    await uj('Y második', Y, 12);
    fel.folyamat.kill();
    fel = null;
    await varj(600);
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(PA)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
    await varj(1500);
    const kornyezet = { KOINO_KISZOLGALAS: 'alap', KOINO_BEMONDAS_KORLAT: '4' };
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(d, 'tars', '127.0.0.1', String(PA), 'A', kornyezet);
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    const indul = tiszta(await fut(d, 'felderites', X, '10', kornyezet));
    let dKimenet = '';
    od = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(PD)],
      { env: { ...process.env, KOINO_ADAT: d, KOINO_NAPLO: '', ...kornyezet }, stdio: ['ignore', 'pipe', 'pipe'] });
    od.stdout.on('data', (x) => { dKimenet += x; });
    let jegyzek = '';
    for (let i = 0; i < 150; i++) {
      await varj(1000);
      jegyzek = await readFile(join(await koinoMappa(d), 'felderitesek.json'), 'utf8').catch(() => '');
      if (/"allapot":"kesz"/.test(jegyzek)) break;
    }
    od.kill();
    od = null;
    await varj(800);
    const rogz = await readFile(join(await koinoMappa(d), 'atmeneti', 'rogzitett.json'), 'utf8').catch(() => '');
    // a „böngészés”: Y fejlécei (újabb bemondások — a kis korlát fölött)
    await fut(d, 'kerelem', 'fejlecek', Y, '127.0.0.1', String(PA), '50', 'mely', kornyezet);
    const bemondasok = Object.keys(JSON.parse(await readFile(join(await koinoMappa(d), 'osszpontok.json'), 'utf8').catch(() => '{}')));
    const lista = tiszta(await fut(d, 'felderites', kornyezet));
    // ⭐ D112 ⑤: a felület — a felderítések listája, a kártya „pillanatkép” jele, a hibás beállítás, a törlés
    fel = await feluletet(d, 7711, kornyezet);
    const lap = await fel.hiv('/api/felderitesek');
    const kartyaRogzitve = async () => {
      const h = (await fel.hiv('/api/pakli/hierarchikus?entitas=' + gy1)).adat;
      return [...(h.pakli ?? []), ...(h.testverek ?? [])].find((k) => k.azonosito === gy1)?.rogzitve ?? null;
    };
    const jelElotte = await kartyaRogzitve();
    const hibas = await fel.hiv('/api/felderites', { method: 'POST', body: JSON.stringify({ ag: 'rossz' }) });
    const az = lap.adat.felderitesek?.[0]?.az;
    const torol = await fel.hiv('/api/felderites/torol', { method: 'POST', body: JSON.stringify({ az }) });
    const lapUtana = await fel.hiv('/api/felderitesek');
    const jelUtana = await kartyaRogzitve();
    const ki = {
      indul: /FELDERÍTÉS:/.test(indul),
      kesz: /"allapot":"kesz"/.test(jegyzek) && /"latszik":5/.test(jegyzek),
      rogzitve: [X, gy1, gy2, gy3, unoka].every((id) => rogz.includes(id)),
      bemondas: [gy1, gy2, gy3, unoka].every((id) => bemondasok.includes(id)),
      lista: /kész · 5\/10 csomópont/.test(lista),
      felulet: lap.allapot === 200 && lap.adat.felderitesek?.length === 1 && lap.adat.felderitesek[0].allapot === 'kesz'
        && lap.adat.felderitesek[0].agCim === 'Az ág' && lap.adat.felderitesek[0].rogzitettSzelet >= 5 && lap.adat.alap?.k === 200,
      jel: Number.isFinite(jelElotte) && jelUtana === null,
      hibas: hibas.allapot === 400 && /ág/.test(hibas.adat.hiba ?? ''),
      torles: torol.allapot === 200 && lapUtana.adat.felderitesek?.length === 0
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  D112 ③ felderítés — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ indul: indul.slice(-300), jegyzek: jegyzek.slice(0, 400), rogz: rogz.slice(0, 300), bemondasok,
          lista: lista.slice(-300), lap: lap?.adat, jelElotte, jelUtana, hibas: hibas?.adat, torol: torol?.adat,
          d: tiszta(dKimenet).replace(/\s+/g, ' ').slice(-600) }) + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of [fel?.folyamat, figyelo, od]) if (f) f.kill();
    await varj(800);
    for (const m of [a, d]) await rm(m, { recursive: true, force: true });
  }
});

// ===================================
// ⭐⭐ D112 ④: A FELDERÍTÉS TÖRZSE — a fejlécek után a szöveg is jön, rögzítve (a fájl-tár takarítása nem viszi el)
// ===================================
//
// A (alapító) a felületen egy ágat ír: X (szöveg nélkül), alatta két gyerek SZÖVEGGEL (a szöveg külön darab a fájl-tárban —
// D72). D (friss, „alap”) felderíti X-et a törzzsel (`felderites X 10 - torzs`); D őrjárata előbb a fejléceket, aztán a két
// szöveg-darabot hozza (a törzset csak a vállaló adja — A): D jegyzékében a felderítés KÉSZ, és A mindkét darabja D
// fájl-tárában. Utána D `tomorit`-ja a nulla kerettel: a rögzített törzs megmarad. Rontás: a törzs-fázis nem kér → a darabok
// nem jönnek → bukik; a fájl-tár a rögzítettet nem védi → a `tomorit` elviszi → bukik.
proba('⭐⭐ D112 ④: a felderítés törzse — a fejlécek után a szöveg-darabok is jönnek, és a fájl-tár takarítása nem viszi el', async () => {
  const a = await ujKeszulek();
  const d = await ujKeszulek();
  const PA = 7708, PD = 7709, PF = 7710;
  const blobok = async (hely) => (await readdir(join(await koinoMappa(hely), 'fajlok')).catch(() => [])).filter((n) => /^[A-Za-z0-9_-]{43}$/.test(n));
  let fel = null, figyelo = null, od = null;
  try {
    await fut(a, 'koino', 'Törzs', 'próba', TAGOSITO);
    fel = await feluletet(a, PF);
    const uj = async (cim, szuloId, pont, szoveg = null) => (await fel.hiv('/api/gondolat', { method: 'POST',
      body: JSON.stringify({ cim, kezdoTudatpont: pont, ...(szuloId ? { szuloId } : {}),
        ...(szoveg ? { szoveg: [{ id: 'b1', tipus: 'szoveg', tartalom: szoveg }] } : {}) }) })).adat?.data?._id;
    const X = await uj('A szöveges ág', null, 50);
    await uj('Első', X, 20, 'Az első gyerek szövege, ami külön darab.');
    await uj('Második', X, 10, 'A második gyerek szövege, ez is külön darab.');
    const aDarabok = await blobok(a);
    fel.folyamat.kill();
    fel = null;
    await varj(600);
    figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(PA)],
      { env: { ...process.env, KOINO_ADAT: a, KOINO_NAPLO: '' }, stdio: 'ignore' });
    await varj(1500);
    // ⚠️ A csere randevúja is hozhatná a darabokat (D és A itt társak — a randevú a látott entitások szövegét is kéri, D120), és
    // a két út versenyezne: ha a randevú ér oda előbb, a törzs-fázisnak nincs mit kérnie (mérve, 2026-10-30: a teljes soron és
    // magában is ~4 futásból egyszer — a program helyes volt, a próba a kérést várta). ⭐ Ezért D-nél a randevú fájl-kérése ki
    // van kapcsolva (`KOINO_RANDEVU_FAJL=0`): a darabot csak a felderítés törzs-kérelme hozhatja — a mérés így egy utat mér.
    const kornyezet = { KOINO_KISZOLGALAS: 'alap', KOINO_RANDEVU_FAJL: '0' };
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(d, 'tars', '127.0.0.1', String(PA), 'A', kornyezet);
    await fut(d, 'csatlakoz', await koinoNeve(a));   // ⭐ D118/2
    await fut(d, 'felderites', X, '10', '-', 'torzs', kornyezet);
    let dKimenet = '';
    od = spawn(process.execPath, [KOINO_JS, 'orjarat', '0.1', String(PD)],
      { env: { ...process.env, KOINO_ADAT: d, KOINO_NAPLO: '', ...kornyezet }, stdio: ['ignore', 'pipe', 'pipe'] });
    od.stdout.on('data', (x) => { dKimenet += x; });
    let jegyzek = '';
    for (let i = 0; i < 180; i++) {
      await varj(1000);
      jegyzek = await readFile(join(await koinoMappa(d), 'felderitesek.json'), 'utf8').catch(() => '');
      if (/"allapot":"kesz"/.test(jegyzek)) break;
    }
    od.kill();
    od = null;
    await varj(800);
    // A felderítés dolga a KÉRÉS — a kérelem-napló mutatja, hogy a törzs-kérelem létrejött (függ vagy megjött).
    const kerelmek = JSON.parse(await readFile(join(await koinoMappa(d), 'kerelmek.json'), 'utf8').catch(() => '{}'));
    const torzsKeresek = [...(kerelmek.fuggo ?? []), ...(kerelmek.kesz ?? [])].filter((x) => x.fajta === 'torzs');
    const dElott = await blobok(d);
    await fut(d, 'tomorit', { ...kornyezet, KOINO_FAJL_ATMENETI: '0', KOINO_FAJL_FRISS: '0' });
    const dUtan = await blobok(d);
    const ki = {
      kesz: /"allapot":"kesz"/.test(jegyzek) && /"fazis":"torzs"/.test(jegyzek),
      torzs: aDarabok.length === 2 && aDarabok.every((n) => dElott.includes(n)),
      torzsKerelem: torzsKeresek.length >= 1,
      megmarad: aDarabok.every((n) => dUtan.includes(n))
    };
    if (!Object.values(ki).every(Boolean)) {
      process.stdout.write('  D112 ④ törzs — ami bukott: ' + Object.keys(ki).filter((k) => !ki[k]).join(', ') + ' · '
        + JSON.stringify({ jegyzek: jegyzek.slice(0, 500), aDarabok, dElott, dUtan, kesz: kerelmek.kesz, fuggo: kerelmek.fuggo, d: tiszta(dKimenet).replace(/\s+/g, ' ').slice(-600) })
        + '\n');
    }
    return Object.values(ki).every(Boolean);
  } finally {
    for (const f of [fel?.folyamat, figyelo, od]) if (f) f.kill();
    await varj(800);
    for (const m of [a, d]) await rm(m, { recursive: true, force: true });
  }
});

// ⭐⭐ D124 ③ — AKIVEL NEM ÉRTJÜK EGYMÁST, a valódi programmal: A őrjárata két „2-es” postaládára kopog (B1: a SZÁLLÍTÁSA 2-es —
// a kopogásban derül ki, ②; B2: a NYELVE 2-es — a munka első üzenetében, ①; a próba-hurok: `KOINO_SZALLITAS`, `KOINO_NYELV`). ⭐
// Viselkedést mérünk: 3 kör után mindkettő 6 óra szünetre kerül (A naplója kimondja, és a következő kör nem hívja őket), A `koino`
// parancsa és a lapja (`/api/csere-allapot` → `nyelvek`) kimondja: „2 társad újabb programot futtat — frissíts”; a B-k naplója is
// megnevezi az okot (a társ régebbi). ⭐ Aztán B1 „frissít” (a mai program őrjárata ugyanazon a porton), és ő kopog A-ra: a munka
// lemegy, és A-nál a bejegyzése törlődik (a szünet csak A kopogását fogja meg). Rontás: (a) a kör nem könyveli → nincs szünet →
// bukik; (b) a célok szűrője hiányzik → a 4. kör is hívja őket → bukik; (c) a kapu a nyelv hiányát nem teszi a kör eredményébe →
// csak 1 társ → bukik; (d) a lap vagy a parancs nem mondja → bukik; (e) a lement munka nem törli a bejegyzést → bukik.
proba('⭐⭐ D124 ③: a „2-es” társak (szállítás és nyelv) — 3 kör után az őrjárat 6 óráig nem hívja őket, és a `koino` parancs és a lap kimondja: frissíts',
  async () => {
    const a = await ujKeszulek(), b1 = await ujKeszulek(), b2 = await ujKeszulek();
    const PA = 7974, PB1 = 7978, PB2 = 7980, FA = 7984;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const futok = [];
    const naplo = { a: '', b1: '', b2: '', b1uj: '' };
    const tiszta = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');
    let fa = null;
    try {
      await fut(a, 'koino', 'Nyelv-A', TAGOSITO);
      await fut(b1, 'koino', 'Nyelv-B1', TAGOSITO);
      await fut(b2, 'koino', 'Nyelv-B2', TAGOSITO);
      await fut(a, 'tars', '127.0.0.1', String(PB1), 'B1');
      await fut(a, 'tars', '127.0.0.1', String(PB2), 'B2');
      const indit = (hely, ervek, kornyezet, k) => {
        const o = spawn(process.execPath, [KOINO_JS, ...ervek],
          { env: { ...process.env, KOINO_ADAT: hely, KOINO_NAPLO: '', ...helyben, ...kornyezet }, stdio: ['ignore', 'pipe', 'pipe'] });
        o.stdout.on('data', (x) => { naplo[k] += x; });
        futok.push(o);
      };
      indit(b1, ['figyel', String(PB1)], { KOINO_SZALLITAS: '2,2' }, 'b1');
      indit(b2, ['figyel', String(PB2)], { KOINO_NYELV: '2,2' }, 'b2');
      await varj(1500);
      indit(a, ['orjarat', '0.05', String(PA)], {}, 'a');
      const kesz = () => /óráig nem hívom/.test(tiszta(naplo.a)) && /2 társat most nem hívok — nincs közös nyelvünk/.test(tiszta(naplo.a));
      const indul = Date.now();
      for (let i = 0; i < 120 && !kesz(); i++) await varj(500);
      const jegyzek = JSON.parse(await readFile(join(a, 'nyelvek.json'), 'utf8').catch(() => '{}'));
      const bejegyzesek = Object.values(jegyzek.tarsak ?? {});
      const parancs = tiszta(await fut(a, 'koino', helyben));
      fa = await feluletet(a, FA, helyben);
      const ny = (await fa.hiv('/api/csere-allapot')).adat?.adatok?.nyelvek ?? null;
      // ⭐ ② B1 „frissít”: a 2-es postaládája helyett a mai program őrjárata fut ugyanazon a porton, és ő kopog A-ra — A a szünete
      // alatt nem hívja, de a kopogására felel: a munka lemegy (két külön koino — a lenyomatnál véget ér), és a bejegyzése törlődik.
      futok[0].kill();
      await varj(500);
      await fut(b1, 'tars', '127.0.0.1', String(PA), 'A');
      indit(b1, ['orjarat', '0.05', String(PB1)], {}, 'b1uj');
      let maradt = null;
      for (let i = 0; i < 60; i++) {
        await varj(500);
        maradt = Object.keys(JSON.parse(await readFile(join(a, 'nyelvek.json'), 'utf8').catch(() => '{}')).tarsak ?? {});
        if (maradt.length === 1) break;
      }
      const parancsUtana = tiszta(await fut(a, 'koino', helyben));
      const ki = {
        frissitettTorolve: maradt?.length === 1 && !maradt.includes('127.0.0.1:' + PB1)
          && /⚠ 1 társad újabb programot futtat — frissíts \(a telepítő sorral\), különben vele nem cseréltek/.test(parancsUtana),
        szunet: /társsal 3 kör óta nincs közös nyelvünk — 6 óráig nem hívom/.test(tiszta(naplo.a)),
        nemHivja: /2 társat most nem hívok — nincs közös nyelvünk/.test(tiszta(naplo.a)),
        ketReteg: bejegyzesek.length === 2 && bejegyzesek.every((b) => b.irany === 'ujabb' && b.szunetEddig > Date.now())
          && bejegyzesek.map((b) => b.mi).sort().join() === 'nyelv,szallitas',
        parancs: /A protokoll ezen a készüléken: nyelv 1, szállítás 1 — ⚠ 2 társad újabb programot futtat — frissíts/.test(parancs),
        lap: ny?.ujabb === 2 && ny.regebbi === 0 && /^2 társad újabb programot futtat — frissíts/.test(ny.mondatok?.[0] ?? ''),
        b1: /Nincs közös szállításunk: a társ programja régebbi/.test(tiszta(naplo.b1)),
        b2: /Nincs közös nyelvünk: a társ programja régebbi/.test(tiszta(naplo.b2))
      };
      const ok = Object.values(ki).every(Boolean);
      if (!ok) {
        process.stderr.write('    (D124 ③: ' + JSON.stringify({ ...ki, ido: Date.now() - indul, bejegyzesek, ny, maradt }) + ')\n'
          + '    (B1 frissítve: ' + tiszta(naplo.b1uj ?? '').replace(/\s+/g, ' ').slice(-400) + ')\n'
          + '    (A napló: ' + tiszta(naplo.a).replace(/\s+/g, ' ').slice(-900) + ')\n'
          + '    (A parancs: ' + parancs.replace(/\s+/g, ' ').slice(-400) + ')\n'
          + '    (B1: ' + tiszta(naplo.b1).replace(/\s+/g, ' ').slice(-300) + ')\n'
          + '    (B2: ' + tiszta(naplo.b2).replace(/\s+/g, ' ').slice(-300) + ')\n');
      }
      return ok;
    } finally {
      if (fa) fa.folyamat.kill();
      for (const f of futok) f.kill();
      await varj(800);
      for (const h of [a, b1, b2]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D124 ④ — A FORDÍTÓ-SZÉL ÉS A KÉZFOGÁS-VÁLASZTÓ, a valódi programmal: egy KITALÁLT 2-es nyelvű és szállítású készülék
// (`KOINO_PROBANYELV`, `KOINO_PROBASZALLITAS` — az 1-es lépése 10 nap múlva jár le) postaládát nyit; egy mai (1-es) és egy
// „csak 2-es” készülék (az 1-es lépése lejárt) cserél vele. ⭐ Viselkedést mérünk: a gondolat a másik készülék LEMEZÉRE kerül —
// az 1-essel a régi nyelven és szállításon (a szél fordít, a kézfogás a régi kulcsokkal), a 2-essel a kitalált 2-esen (ahol az
// 1-es alak és a régi kulcs nem menne át). A `koino` parancs a dátumból számolt változatot mondja (1–2, illetve 2), és ⭐ (a ⑦
// dátuma) a gazda parancsa és lapja kimondja: az 1-es társ csak a régit beszéli, és a régi lépés 10 nap múlva lejár.
// Rontás: (a) a kapu nem jegyzi fel a közös szállítást → a kézfogás a legrégebbivel → a 2-es nem fog kezet → bukik; (b) a
// kézfogás nem a feljegyzett szállítással (mindig a legújabbal) → az 1-es nem → bukik; (c) a csere kimenője nem a szélen → az
// 1-es nem érti → bukik; (d) a nyelv nem a környezetből (a valódi folyamat nem „2-es”) → a parancs nem 1–2 → bukik; (e) a
// családi munka nem adja át a közös nyelvet és szállítást → nincs „régin” bejegyzés → bukik; (f) a lap nem a lejáró lépésekkel kér
// képet → bukik.
proba('⭐⭐ D124 ④: a kitalált 2-es nyelvű és szállítású postaláda — a mai (1-es) és a „csak 2-es” készülék is megkapja a gondolatát, a `koino` parancs a dátumból számolt változatot mondja',
  async () => {
    const g = await ujKeszulek(), v1 = await ujKeszulek(), v2 = await ujKeszulek();
    const PG = 7986, FG = 7988;
    const helyben = { KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9' };
    const k12 = { ...helyben, KOINO_PROBANYELV: '10', KOINO_PROBASZALLITAS: '10' };
    const k2 = { ...helyben, KOINO_PROBANYELV: '-1', KOINO_PROBASZALLITAS: '-1' };
    const tiszta = (x) => String(x).replace(/\x1b\[[0-9;]*m/g, '');
    let figyelo = null, gNaplo = '', fg = null;
    const kimenet = {};
    try {
      await fut(g, 'koino', 'Fordító-próba', TAGOSITO, k12);
      const K = await koinoNeve(g);
      if (!K) return false;
      await fut(g, 'gondolat', 'A KITALÁLT GONDOLAT', k12);
      await fut(v1, 'csatlakoz', K, helyben);
      await fut(v2, 'csatlakoz', K, k2);
      figyelo = spawn(process.execPath, [KOINO_JS, 'figyel', String(PG)],
        { env: { ...process.env, KOINO_ADAT: g, KOINO_NAPLO: '', ...k12 }, stdio: ['ignore', 'pipe', 'pipe'] });
      figyelo.stdout.on('data', (x) => { gNaplo += x; });
      await varj(2000);
      kimenet.v1 = tiszta(await fut(v1, 'csere', '127.0.0.1', String(PG), helyben).catch((h) => String(h?.message ?? h)));
      kimenet.v2 = tiszta(await fut(v2, 'csere', '127.0.0.1', String(PG), k2).catch((h) => String(h?.message ?? h)));
      const lemezen = async (hely) => (await readFile(join(hely, K, 'esemenyek.jsonl'), 'utf8').catch(() => ''))
        .split('\n').filter(Boolean).some((x) => JSON.parse(x).adat?.cim === 'A KITALÁLT GONDOLAT');
      kimenet.pg = tiszta(await fut(g, 'koino', k12));
      kimenet.p2 = tiszta(await fut(v2, 'koino', k2));
      kimenet.p1 = tiszta(await fut(v1, 'koino', helyben));
      // ⭐ a ⑦ dátuma: a gazda a lapján is (a felület ugyanazzal a kitalált készlettel fut)
      figyelo.kill();
      await varj(500);
      fg = await feluletet(g, FG, k12);
      const ny = (await fg.hiv('/api/csere-allapot')).adat?.adatok?.nyelvek ?? null;
      const jegyzek = JSON.parse(await readFile(join(g, 'nyelvek.json'), 'utf8').catch(() => '{}'));
      const ki = {
        egyesKapta: await lemezen(v1),
        kettesKapta: await lemezen(v2),
        parancs12: /A protokoll ezen a készüléken: nyelv 1–2, szállítás 1–2/.test(kimenet.pg),
        parancs2: /A protokoll ezen a készüléken: nyelv 2, szállítás 2/.test(kimenet.p2),
        parancs1: /A protokoll ezen a készüléken: nyelv 1, szállítás 1/.test(kimenet.p1),
        // ⭐ a ⑦ dátuma: egy „régin” bejegyzés (az 1-es társ — a 2-es közös a legújabb, nincs bejegyzése), a parancs és a lap kimondja
        regin: Object.values(jegyzek.regin ?? {}).length === 1 && Object.values(jegyzek.regin)[0].nyelv === 1
          && Object.values(jegyzek.regin)[0].szallitas === 1,
        reginParancs: /1 társad még csak a régi \(1\.\) nyelvet beszéli — a programod 10 nap múlva/.test(kimenet.pg)
          && /1 társad még csak a régi \(1\.\) szállítást beszéli — a programod 10 nap múlva/.test(kimenet.pg),
        reginLap: ny?.lejaro === 1 && ny.mondatok?.length === 2
      };
      const ok = Object.values(ki).every(Boolean);
      if (!ok) {
        process.stderr.write('    (D124 ④: ' + JSON.stringify({ ...ki, ny, regin: jegyzek.regin }) + ')\n'
          + '    (v1 csere: ' + kimenet.v1.replace(/\s+/g, ' ').slice(-500) + ')\n'
          + '    (v2 csere: ' + kimenet.v2.replace(/\s+/g, ' ').slice(-500) + ')\n'
          + '    (a gazda: ' + tiszta(gNaplo).replace(/\s+/g, ' ').slice(-700) + ')\n'
          + '    (a parancsok: ' + [kimenet.pg, kimenet.p2, kimenet.p1].map((x) => (x ?? '').replace(/\s+/g, ' ').slice(-250)).join(' | ') + ')\n');
      }
      return ok;
    } finally {
      if (fg) fg.folyamat.kill();
      if (figyelo) figyelo.kill();
      await varj(800);
      for (const h of [g, v1, v2]) await rm(h, { recursive: true, force: true });
    }
  });

// ⭐⭐ D124 ⑤ (PV5 (A)): A KIÍRT ALAKOK AZ ÁTMENETBEN — három valódi folyamat egy hamis DHT-n: g egy kitalált [1,2] alakú program
// (`KOINO_PROBAALAK=10`: a tábla, a témák 2-es és 1-es), v1 a mai (1-es), v2 egy „csak 2-es” (a régi lépés lejárt). (1) A TÁBLA: g
// kiírja a címét mindkét társa rekeszébe, mindkét alakban — v1 és v2 is kiolvassa; v1 és v2 is kiírja a magáét — g mindkettőt
// kiolvassa (az 1-est az 1-es, a 2-est a 2-es rekeszben), de v1 és v2 egymásét NEM (más alakban írnak — a lejárt lépés kimondott
// határa). (2) A DHT-TÉMÁK: g hirdeti a gyökér-darabját — v1 és v2 is megtalálja; v1 és v2 hirdet — g mindkettőt megtalálja,
// egymást nem. (3) A `koino` parancs kimondja a kiírt alakokat (g: „1–2”). Rontás: (a) a tábla-író csak a legújabb alakba ír → v1 nem
// találja g-t → bukik; (b) a tábla-olvasó csak a legújabbat nézi → g nem találja v1-et → bukik; (c) a hirdető csak a legújabb témán
// → v1 nem találja → bukik; (d) a kereső csak a legújabbon → g nem találja v1-et → bukik; (e) a parancs nem a készletből → bukik.
proba('⭐⭐ D124 ⑤: a kiírt alakok az átmenetben — a kitalált [1,2] készülék a táblára és a DHT-témákra mindkét alakban ír, és mindkettőben olvas: a mai és a „csak 2-es” is megtalálja, ő mindkettőt; a kettő egymást nem (hamis DHT-n)',
  async () => {
    const { hamisHalozat } = await import('./dhtProba.js');
    const { ujTablaKulcs, nyilvanosResz } = await import('../js/csere/tablaKulcs.js');
    const g = await ujKeszulek(), v1 = await ujKeszulek(), v2 = await ujKeszulek();
    const halo = await hamisHalozat(12);
    const dht = { KOINO_DHT_BELEPOK: halo.belepo(0), KOINO_TUKOR: '127.0.0.1:9' };
    const k12 = { ...dht, KOINO_PROBAALAK: '10' }, k2 = { ...dht, KOINO_PROBAALAK: '-1' };
    const tiszta = (x) => String(x).replace(/\x1b\[[0-9;]*m/g, '');
    const ki = {};
    try {
      // (1) a tábla — a kötések kézi úton (a jegyzék sima JSON, 4. szabály): mindenki mindkét másikkal
      const kulcs = { g: await ujTablaKulcs(), v1: await ujTablaKulcs(), v2: await ujTablaKulcs() };
      const kotes = (ovek) => JSON.stringify({ kotesek: ovek.map((o) => ({ ...nyilvanosResz(o), hoszt: '10.0.0.1', port: 7373,
        utoljara: Date.now(), talalkozasok: 3, eloszor: Date.now() })) });
      for (const [nev, hely, ovek] of [['g', g, ['v1', 'v2']], ['v1', v1, ['g', 'v2']], ['v2', v2, ['g', 'v1']]]) {
        await writeFile(join(hely, 'tabla-kulcs.json'), JSON.stringify(kulcs[nev]), 'utf8');
        await writeFile(join(hely, 'kotesek.json'), kotes(ovek.map((o) => kulcs[o])), 'utf8');
      }
      ki.gIr = tiszta(await fut(g, 'tabla', 'kiir', '203.0.113.7', '41001', k12));
      ki.v1Ir = tiszta(await fut(v1, 'tabla', 'kiir', '203.0.113.8', '41002', dht));
      ki.v2Ir = tiszta(await fut(v2, 'tabla', 'kiir', '203.0.113.9', '41003', k2));
      ki.gOlvas = tiszta(await fut(g, 'tabla', 'olvas', k12));
      ki.v1Olvas = tiszta(await fut(v1, 'tabla', 'olvas', dht));
      ki.v2Olvas = tiszta(await fut(v2, 'tabla', 'olvas', k2));
      // (2) a DHT-témák — egy koino (g alapítja; v1 és v2 a nevéből csatlakozik), a gyökér-darab hirdetése és keresése
      await fut(g, 'koino', 'Alak-próba', TAGOSITO, k12);
      const K = await koinoNeve(g);
      if (!K) return false;
      await fut(v1, 'csatlakoz', K, dht);
      await fut(v2, 'csatlakoz', K, k2);
      ki.gHirdet = tiszta(await fut(g, 'cimjegyzek', 'hirdet', '8031', k12));
      await fut(v1, 'cimjegyzek', 'hirdet', '8032', dht);
      await fut(v2, 'cimjegyzek', 'hirdet', '8033', k2);
      ki.gKeres = tiszta(await fut(g, 'cimjegyzek', 'gyoker', k12));
      ki.v1Keres = tiszta(await fut(v1, 'cimjegyzek', 'gyoker', dht));
      ki.v2Keres = tiszta(await fut(v2, 'cimjegyzek', 'gyoker', k2));
      // (3) a parancs
      ki.gKoino = tiszta(await fut(g, 'koino', k12));
      ki.v1Koino = tiszta(await fut(v1, 'koino', dht));
      ki.v2Koino = tiszta(await fut(v2, 'koino', k2));
      const van = (sz, ...minta) => minta.every((m) => m.test(sz));
      const cim = (p) => new RegExp('127\\.0\\.0\\.1 ' + p + '\\b');
      const jo = {
        gIr: van(ki.gIr, /2 rekeszbe kiírva/, /2 változatban/),
        v1Ir: /2 rekeszbe kiírva/.test(ki.v1Ir) && !/változatban/.test(ki.v1Ir),
        // ⭐ g mindkettőt — a régit a régi, az újat az új rekeszben
        gOlvas: van(ki.gOlvas, /203\.0\.113\.8:41002 \(a tábla 1\. rekeszében\)/, /203\.0\.113\.9:41003 \(a tábla 2\. rekeszében\)/),
        v1Olvas: /203\.0\.113\.7:41001/.test(ki.v1Olvas) && !/41003/.test(ki.v1Olvas) && /nincs a táblán/.test(ki.v1Olvas),
        v2Olvas: /203\.0\.113\.7:41001/.test(ki.v2Olvas) && !/41002/.test(ki.v2Olvas) && /nincs a táblán/.test(ki.v2Olvas),
        gHirdet: /✓ gyoker/.test(ki.gHirdet),
        gKeres: cim(8032).test(ki.gKeres) && cim(8033).test(ki.gKeres),
        v1Keres: cim(8031).test(ki.v1Keres) && !cim(8033).test(ki.v1Keres),
        v2Keres: cim(8031).test(ki.v2Keres) && !cim(8032).test(ki.v2Keres),
        parancs: /A kiírt alakok: tábla 1–2 · rekesz 1–2 · témák 1–2 · kiáltás 1–2 · meghívó 2–3/.test(ki.gKoino)
          && /A kiírt alakok: tábla 1 · rekesz 1 · témák 1 · kiáltás 1 · meghívó 2/.test(ki.v1Koino)
          && /A kiírt alakok: tábla 2 · rekesz 2 · témák 2 · kiáltás 2 · meghívó 3/.test(ki.v2Koino)
      };
      const ok = Object.values(jo).every(Boolean);
      if (!ok) {
        process.stderr.write('    (D124 ⑤: ' + JSON.stringify(jo) + ')\n'
          + Object.entries(ki).map(([n, x]) => '    (' + n + ': ' + x.replace(/\s+/g, ' ').slice(-360) + ')\n').join(''));
      }
      return ok;
    } finally {
      halo.bezar();
      await varj(500);
      for (const h of [g, v1, v2]) await rm(h, { recursive: true, force: true });
    }
  });

export default futtatas;

// Önállóan is futtatható: node meres/parancssorProba.js
if (process.argv[1] && process.argv[1].endsWith('parancssorProba.js')) {
  futtatas().then((eredmeny) => process.exit(eredmeny.bukottak.length ? 1 : 0));
}
