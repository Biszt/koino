// js/felulet/nezetFelulet.js

// Felelősség: ⭐⭐ A NÉZET-FELÜLET (D126 — a D123 PR4-e, NZ3–NZ6) a program oldalán: hogyan fut egy feltöltött nézet a lapon, és mit
// kérdezhet. Két dolog, egy helyen, mert együtt alkotják a nézet és a lap közötti szerződést:
//
//   · ⭐ A KERET TARTALMA (a 92. mérés négy rétegéből a kettő, ami a keret BELSEJÉBE kerül): a nézet kódja elé a CSP (minden
//     betöltés zárva — a nézet nem tudja feloldani: egy második, engedékenyebb CSP-t a böngésző a szigorúbbal metszi) és az ŐR (a
//     WebRTC ellen, amit egyik CSP sem fog meg — a Chrome a `webrtc 'block'`-ot nem ismeri), és a KLIENS (a `koinoNezet` objektum —
//     a kérdés és a válasz `postMessage`-en). A másik két réteg a lapé: a keret `sandbox="allow-scripts"` (`koinoNezetKeret.js`), és
//     a lap `frame-src 'none'`-ja (a kapu fejléce — `kapu.js`).
//   · ⭐ A KÉRDÉS-KÉSZLET (NZ4 (A)): egy külön, kicsi, SZÁMOZOTT felület (`NEZET_FELULET` — ma az 1-es), nem a lap belső útjai — azok
//     szabadon változnak (R4), és minden változásuk eltörné a nézeteket. A nézet a koino KÖZÖS képét látja és azt, hogy melyik az én
//     kulcsom, a pontjaimmal (NZ3 (A)); meghívót, társat, értesítést, telepítést, kulcsot nem — írni nem tud (NZ6 (A): olvas, és
//     kérheti, hogy a lap megnyisson egy kártyát).
//
//   · ⭐⭐ D137 ③ (D137 9.) A NYILATKOZAT: a modul egyetlen HTML-fájl marad, de a LEGELEJÉN kimondja a nevét, a felület-változatot,
//     amire íródott, és a kérdéseit (`nezetNyilatkozata`). A bekapcsolás ablaka ebből mondja meg pontosan, mit fog kérdezni — és a
//     program csak azt válaszolja (mást a nézet nem kérdezhet); a keretbe a program a nyilatkozat VÁLTOZATÁT adja (`NEZET_FELULETEK`),
//     így egy régi modul egy újabb program alatt is a régi felületet kapja. Nyilatkozat nélkül egy fájl nem lesz nézet (sem kártyán,
//     sem a könyvtárban) — a hiba megmondja, hogyan kell (és a leírás: `nezetFeluletLeirasa.md`, a minta: `mintaNezet.html`). A
//     szabályok és a változatok a `js/allapot/nezetNyilatkozat.js`-ben (a könyvtár is onnan ellenőriz); ez a fájl továbbadja őket.
//
// ⚠️ A lap a nézet kérdéseit EGY úton adja tovább (`/api/nezet/kerdes`), a választ ez a fájl formálja (`nezetEntitasa` — csak a
// kimondott mezők mennek ki, egy új pakli-mező magától nem). A `fajl` kérdést és a `megnyit`-ot a lap maga válaszolja (a fájl a
// lenyomatával jön — a lenyomat a jogosultság, mint egy `<img>`-nél —, a megnyitás a lap dolga).
//
// Használják: koino.js (a lap útjai, a könyvtár, a `nezet` parancs), meres/nezetProba.js.

import { RENDEZESEK } from '../allapot/pakli.js';
// ⭐⭐ D137 ③: a változatok, a kérdések és a nyilatkozat — a program rétegében (`js/allapot/nezetNyilatkozat.js`: a könyvtár is ezt
// ellenőrzi, és a program a felületet nem importálhatja — felulet_terv 3. pont, 1. szabály); innen továbbadva, egy forrásból.
import { NEZET_FELULET, NEZET_KERDESEK, NEZET_FELULETEK } from '../allapot/nezetNyilatkozat.js';
export {
  NEZET_FELULET, NEZET_KERDESEK, NEZET_LAP_KERDESEI, NEZET_FELULETEK, NEZET_KERDES_SZOVEGE, NYILATKOZAT_JEL, NYILATKOZAT_KORLAT,
  NYILATKOZAT_NEV_KORLAT, NYILATKOZAT_MINTA, nyilatkozatAlakja, nezetNyilatkozata
} from '../allapot/nezetNyilatkozat.js';

/** Egy `entitasok` kérdés legfeljebb ennyit ad egyszerre (a többit a `kovetkezo` kurzorral — 9. szabály). */
export const NEZET_LAP_DARAB = 100;

/**
 * ⭐ A bekapcsolás előtt kimondjuk (a lap ablaka és a `nezet be` parancs ugyanezt mondja): mit lát a nézet, mit nem, és hogy a rajza
 * nem bizonyíték.
 */
export const NEZET_KIMONDAS = Object.freeze({
  latja: 'a koino közös képét (a kártyákat, a pontokat, a javaslatok állását, a szövegeket és a csatolt fájlokat), és hogy melyik a '
    + 'te kulcsod, a pontjaiddal',
  nemLatja: 'a lap jelszavát és a kulcsodat nem kapja, írni nem tud (pontot, javaslatot, szavazatot nem tesz), meghívót, társat, '
    + 'értesítést nem lát, és kifelé nem szólhat (a böngészőben mért kijutási utak zárva)',
  hamisRajz: 'Egy feltöltött nézet hamis rajzot is adhat — a döntés a lap saját kártyáin van.'
});

// ===================================
// A KERET TARTALMA — a CSP, az őr, a kliens és a kód
// ===================================

/**
 * ⭐ A nézet CSP-je (92. mérés, K1): minden betöltés zárva — a nézet saját szkriptje és stílusa fut, képet és betűt csak `data:` /
 * `blob:` címről mutathat (a fájlt a lap bájtokban adja, abból a nézet `blob:`-ot csinál). ⛔ `connect-src`, `form-action`,
 * `frame-src`, `worker-src` a `default-src 'none'`-ból: zárva.
 */
export const NEZET_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; "
  + "font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'";

/**
 * ⭐ Az ŐR (92. mérés, K3): a nézet kódja ELŐTT fut, és nem konfigurálható, nem írható tulajdonsággal fedi le a WebRTC belépőit —
 * a nézet így nem nyithat UDP-utat kifelé. Egy friss belső kerettel sem kerülhető meg (az a nézetnek idegen eredet; és a CSP a
 * keretet amúgy is tiltja).
 */
export const NEZET_OR = '(function () { ["RTCPeerConnection", "webkitRTCPeerConnection", "RTCDataChannel", "RTCRtpSender", '
  + '"RTCRtpReceiver", "RTCIceCandidate", "RTCSessionDescription"].forEach(function (k) { try { Object.defineProperty(window, k, '
  + '{ value: undefined, writable: false, configurable: false }); } catch (e) {} }); })();';

/**
 * ⭐ A KLIENS — a `koinoNezet` objektum a nézetben: `kerdez(kerdes, adat)` → ígéret a válaszra; `figyel(esemeny, fv)` (ma a
 * `valtozas`: a csere újat hozott); `valtozat` (a felület változata). A lapnak `postMessage`-en szól (`{ koinoNezet: <változat>, id,
 * kerdes, adat }`), és csak a szülője üzenetére figyel. Nem írható felül (a nézet kódja ez után fut). ⭐ D137 ③: a nyilatkozat
 * változatával.
 * @param {number} [v] - a felület változata
 */
export function nezetKliense(v = NEZET_FELULET) {
  return '(function () { "use strict"; var V = ' + Number(v) + '; var varok = {}; var szam = 0; var figyelok = {};'
  + ' window.addEventListener("message", function (e) { if (e.source !== window.parent) return; var u = e.data;'
  + ' if (!u || typeof u !== "object" || u.koinoNezet !== V) return;'
  + ' if (u.id != null && varok[u.id]) { var v = varok[u.id]; delete varok[u.id]; if (u.hiba != null) v[1](new Error(String(u.hiba))); else v[0](u.valasz); return; }'
  + ' if (typeof u.esemeny === "string" && figyelok[u.esemeny]) figyelok[u.esemeny].forEach(function (f) { try { f(u.adat); } catch (x) {} }); });'
  + ' var k = { valtozat: V,'
  + ' kerdez: function (kerdes, adat) { return new Promise(function (jo, rossz) { var id = ++szam; varok[id] = [jo, rossz];'
  + ' window.parent.postMessage({ koinoNezet: V, id: id, kerdes: String(kerdes), adat: adat === undefined ? null : adat }, "*"); }); },'
  + ' figyel: function (esemeny, fv) { if (typeof fv === "function") (figyelok[esemeny] = figyelok[esemeny] || []).push(fv); } };'
  + ' try { Object.defineProperty(window, "koinoNezet", { value: Object.freeze(k), writable: false, configurable: false }); } catch (e) {} })();';
}

/** A legújabb változat kliense (a régi név). */
export const NEZET_KLIENS = nezetKliense(NEZET_FELULET);

/**
 * ⭐ A keret teljes tartalma (`srcdoc`): a CSP és az őr a LEGELEJÉN (a böngésző a fejbe teszi őket, mielőtt a nézet bármit futtatna),
 * a kliens (⭐ D137 ③: a nyilatkozat változatáé), és a nézet kódja változatlanul.
 * @param {string} kod - a nézet HTML-je
 * @param {number} [felulet] - a nyilatkozat változata
 * @returns {string}
 */
export function nezetKeretTartalma(kod, felulet = NEZET_FELULET) {
  if (!NEZET_FELULETEK[felulet]) throw new Error('A nézet-felület ' + felulet + '. változatát ez a program nem ismeri.');
  return '<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="' + NEZET_CSP + '">'
    + '<script>' + NEZET_OR + '<\/script><script>' + nezetKliense(felulet) + '<\/script>\n' + String(kod ?? '');
}

// ===================================
// A VÁLASZOK ALAKJA — csak a kimondott mezők
// ===================================

const egesz = (x) => (Number.isSafeInteger(x) ? x : 0);
const szoveg = (x) => (typeof x === 'string' ? x : null);
const besorolas = (b) => (b && typeof b === 'object' ? { azonosito: szoveg(b.azonosito), nev: szoveg(b.nev) } : null);

/**
 * ⭐ Egy entitás a nézetnek (NZ3 (A)): a közös kép mezői és a saját pontom — a pakli kártyájából, mezőnként kimondva. ⛔ Ami nincs
 * itt, az nem megy ki (a lap belső mezői — a tartás, a felderítés, az értesítések számlálója — nem).
 * @param {Object} k - egy `pakliOldal` kártya
 */
export function nezetEntitasa(k) {
  const j = k?.javaslat ?? null;
  return {
    azonosito: szoveg(k?.azonosito),
    tipus: szoveg(k?.tipus),
    cim: szoveg(k?.cim) ?? '',
    szulo: szoveg(k?.szulo),
    gondolatTipus: besorolas(k?.gondolatTipus),
    kategoriak: (Array.isArray(k?.kategoriak) ? k.kategoriak : []).map(besorolas).filter(Boolean),
    osszesPont: egesz(k?.osszesPont),
    agazatiPont: egesz(k?.agazatiPont),
    hozzajarulok: egesz(k?.hozzajarulok),
    sajatPont: egesz(k?.sajatPont),
    szerzo: szoveg(k?.szerzo),
    letrehozva: Number.isFinite(k?.letrehozva) ? k.letrehozva : null,
    vanSzoveg: k?.vanSzoveg === true,
    javaslat: j ? {
      fajta: szoveg(j.fajta),
      muvelet: szoveg(j.muvelet),
      statusz: szoveg(j.statusz),
      erintett: szoveg(j.erintett),
      erintettek: (Array.isArray(j.erintettek) ? j.erintettek : []).map((r) => ({ entitas: szoveg(r?.entitas), muvelet: szoveg(r?.muvelet) })),
      dontesiIdo: Number.isFinite(j.dontesiIdo) ? j.dontesiIdo : null,
      lezarasIdeje: Number.isFinite(j.lezarasIdeje) ? j.lezarasIdeje : null,
      tamogatottsagEzrelek: egesz(j.tamogatottsagEzrelek),
      ellenzoiEzrelek: egesz(j.ellenzoiEzrelek),
      tartozkodoiEzrelek: egesz(j.tartozkodoiEzrelek),
      reszveteliEzrelek: egesz(j.reszveteliEzrelek),
      egyezmeny: !!j.egyezmeny
    } : null
  };
}

/**
 * ⭐⭐ D137 ④: egy kérdés adatának mezői — SZIGORÚAN: egy ismeretlen mező megnevezett hiba (egy újabb nézet egy régebbi programon ne
 * kapjon csendben mást, mint amit kért — pl. szűretlen listát egy szűrő helyett). A lap kérdései (`fajl`, `megnyit`) a lapé.
 */
export const NEZET_KERDES_MEZOI = Object.freeze({
  koino: Object.freeze([]),
  en: Object.freeze([]),
  entitasok: Object.freeze(['kurzor', 'darab', 'rendezes', 'irany', 'ag', 'tipus', 'gondolatTipus', 'kategoria', 'minPont']),
  gyerekek: Object.freeze(['szulo', 'minPont', 'kurzor', 'darab']),
  szoveg: Object.freeze(['azonosito'])
});

/** Egy szűrő-lista legfeljebb ennyi elem (9. szabály). */
export const NEZET_SZURO_KORLAT = 32;

const AZONOSITO = /^[A-Za-z0-9_-]{43}$/;
const TIPUS_NEV = /^[A-Za-z]{1,40}$/;

/**
 * ⭐⭐ D137 ④: a `gyerekek` kérdés kurzora — a síkidomé (`{ pont, id }`), a nézetnek egy átlátszatlan szövegként (amit a válasz
 * `kovetkezo`-ja ad, azt adja vissza).
 * @param {{pont: number, id: string}|null} k
 * @returns {string|null}
 */
export function gyerekKurzor(k) {
  if (!k || !Number.isFinite(k.pont) || typeof k.id !== 'string') return null;
  return Buffer.from(JSON.stringify({ p: k.pont, i: k.id }), 'utf8').toString('base64url');
}

function gyerekKurzorbol(sz) {
  try {
    const o = JSON.parse(Buffer.from(String(sz), 'base64url').toString('utf8'));
    return Number.isFinite(o?.p) && typeof o?.i === 'string' && AZONOSITO.test(o.i) ? { pont: o.p, id: o.i } : null;
  } catch {
    return null;
  }
}

/** Egy szűrő-lista (null: nincs szűrő) — vagy a hiba szövege. */
function szuroLista(nev, x, jo) {
  if (x === undefined || x === null) return { lista: null };
  if (!Array.isArray(x) || !x.length || x.length > NEZET_SZURO_KORLAT || !x.every((y) => typeof y === 'string' && jo.test(y))) {
    return { hiba: 'A `' + nev + '` szűrő egy nem üres lista (legfeljebb ' + NEZET_SZURO_KORLAT + ' elem)'
      + (jo === AZONOSITO ? ', azonosítókkal.' : ', típus-nevekkel (pl. "Gondolat").') };
  }
  return { lista: [...new Set(x)] };
}

/** Egy pontküszöb (0: nincs) — vagy a hiba szövege. */
function pontKuszob(x) {
  if (x === undefined || x === null) return { pont: 0 };
  return Number.isFinite(x) && x >= 0 ? { pont: x } : { hiba: 'A `minPont` egy nem negatív szám.' };
}

/**
 * Egy kérdés alakja (a lapról jön, a nézet szava): melyik kérdés, és az adata — a hibásat megnevezve elutasítjuk. ⭐ D137 ③: a nézet
 * változata szerint (a program a `NEZET_KERDESEK`-et válaszolja abból, ami a változatban van). ⭐⭐ D137 ④: az adat mezői szigorúan
 * (`NEZET_KERDES_MEZOI`); az `entitasok` szűrői és a `gyerekek` (a síkidom kérdése).
 * @param {*} kerdes
 * @param {*} adat
 * @param {number} [felulet] - a nézet nyilatkozatának változata
 * @returns {{kerdes: string, adat: Object}|{hiba: string}}
 */
export function nezetKerdesAlakja(kerdes, adat, felulet = NEZET_FELULET) {
  if (!NEZET_KERDESEK.includes(kerdes) || !NEZET_FELULETEK[felulet]?.kerdesek.includes(kerdes)) {
    return { hiba: 'Ismeretlen kérdés a nézet-felületen (' + felulet + '): ' + String(kerdes).slice(0, 40) };
  }
  if (adat !== undefined && adat !== null && (typeof adat !== 'object' || Array.isArray(adat))) {
    return { hiba: 'A `' + kerdes + '` kérdés adata egy objektum (vagy semmi).' };
  }
  const a = adat ?? {};
  const mezok = NEZET_KERDES_MEZOI[kerdes];
  const idegen = Object.keys(a).filter((k) => !mezok.includes(k));
  if (idegen.length) {
    return { hiba: 'Ismeretlen mező a(z) `' + kerdes + '` kérdésben: ' + idegen.slice(0, 3).map((k) => String(k).slice(0, 40)).join(', ')
      + (mezok.length ? ' — a mezői: ' + mezok.join(', ') + '.' : ' — ennek a kérdésnek nincs mezője.') };
  }
  if (kerdes === 'szoveg' && (typeof a.azonosito !== 'string' || !AZONOSITO.test(a.azonosito))) {
    return { hiba: 'A `szoveg` kérdéshez egy entitás azonosítója kell.' };
  }
  const darabja = (x) => (Number.isSafeInteger(x) ? Math.min(Math.max(x, 1), NEZET_LAP_DARAB) : NEZET_LAP_DARAB);
  if (kerdes === 'entitasok') {
    // a sorrend a pakli négy rendezése közül (alapból a fa sorrendje: a szülő a gyermekei előtt)
    const rendezes = a.rendezes === undefined || a.rendezes === null ? 'hierarchikus' : a.rendezes;
    if (!RENDEZESEK.includes(rendezes)) return { hiba: 'Ismeretlen rendezés: ' + String(rendezes).slice(0, 40) + ' — választható: ' + RENDEZESEK.join(', ') };
    const irany = a.irany === 'csokkeno' || (a.irany == null && rendezes !== 'hierarchikus') ? 'csokkeno' : 'novekvo';
    // ⭐⭐ D137 ④: a szűrők (mind ÉS-sel; egy listán belül VAGY) — a pakli útján, ugyanazzal a kérelemmel
    if (a.ag !== undefined && a.ag !== null && (typeof a.ag !== 'string' || !AZONOSITO.test(a.ag))) {
      return { hiba: 'Az `ag` egy entitás azonosítója (az ág gyökere — maga is benne van).' };
    }
    const tipus = szuroLista('tipus', a.tipus, TIPUS_NEV);
    const gondolatTipus = szuroLista('gondolatTipus', a.gondolatTipus, AZONOSITO);
    const kategoria = szuroLista('kategoria', a.kategoria, AZONOSITO);
    const min = pontKuszob(a.minPont);
    const hiba = tipus.hiba ?? gondolatTipus.hiba ?? kategoria.hiba ?? min.hiba;
    if (hiba) return { hiba };
    return { kerdes, adat: { kurzor: typeof a.kurzor === 'string' ? a.kurzor.slice(0, 1024) : null, darab: darabja(a.darab), rendezes, irany,
      ag: a.ag ?? null, szuro: { tipusok: tipus.lista, gondolatTipusok: gondolatTipus.lista, kategoriak: kategoria.lista, minPont: min.pont } } };
  }
  if (kerdes === 'gyerekek') {
    // ⭐⭐ D137 ④: a síkidom kérdése — egy szülő (null: a legfelső szint) gyerekei a pontjuk szerint, a küszöb fölött
    if (a.szulo !== undefined && a.szulo !== null && (typeof a.szulo !== 'string' || !AZONOSITO.test(a.szulo))) {
      return { hiba: 'A `szulo` egy entitás azonosítója (vagy null: a legfelső szint).' };
    }
    const min = pontKuszob(a.minPont);
    if (min.hiba) return { hiba: min.hiba };
    const kurzor = a.kurzor === undefined || a.kurzor === null ? null : gyerekKurzorbol(a.kurzor);
    if (a.kurzor !== undefined && a.kurzor !== null && !kurzor) return { hiba: 'Értelmezhetetlen kurzor — az előző válasz `kovetkezo`-ját add vissza.' };
    return { kerdes, adat: { szulo: a.szulo ?? null, minPont: min.pont, kurzor, darab: darabja(a.darab) } };
  }
  return { kerdes, adat: kerdes === 'szoveg' ? { azonosito: a.azonosito } : {} };
}
