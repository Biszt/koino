// js/allapot/koinoLanc.js

// Felelősség: ⭐⭐ D118 (a bekapcsolódás ②a, 2026-10-24) — A SARJ LÉTREJÖTTE ÉS A LÉTREJÖTTEK LÁNCA.
//
// Egy új koino a tövére épülhet (D118/1): a létrejötte (`KoinoLetrehozas`) megnevezi a tövet (`tove` — a tő
// neve, vagyis a tő létrejöttének lenyomata), és hozza a létrehozó TAGSÁGI BIZONYÍTÉKÁT a tőben (`toveTagsag` —
// KZ2: sarjat a tő vágáskori tagja hozhat létre). A vágás a sarj létrejöttének ideje.
//
// ⭐ A bizonyíték a tő létrejötte NÉLKÜL jön — arra a `tove` mutat. Ha benne volna, az a sajátját is hozná, egymásba
// ágyazva minden tő: egyetlen esemény, ami a koino történetével nő (9. szabály). Így minden létrejötte a saját létrehozója
// láncával arányos, és a szintek LÁNCA a koino létrejötte-szeletében utazik, a gyökértől (`vonal.js`, `csere.js`).
//
// A kapu (`esemenyMentese`) a sarj létrejöttét csak a tő létrejöttével együtt ellenőrizheti — ha az még nincs meg, az
// elutasítás nem végleges: a csere a láncot a gyökértől hozza, a kézi út is.
//
// ⭐⭐ ②b — A KAPU KOINO-SZABÁLYA (4.3): egy esemény a koinoba tartozik, ha a koinoé; vagy a lánc egy létrejötte; vagy egy tő
// eseménye a vágása előtt (`koinohozTartozik`). A nem bekapcsolódóé az ÓRA szerint (`ido` ≤ annak a szintnek a létrejötte,
// amelyik tőle átvett — a szerzők órája, mint a tő saját lezárásainál); ⭐ a létrehozóé a LÁNC-PONT szerint (a sorszáma a
// sarj létrejöttéé alatt) — a létrejötte az ő láncát folytatja, és az óra-csúszás így sem engedheti be a vágás utáni
// tőbeli eseményét, ami a sarjbeli folytatással egy sorszámot viselne (elágazásnak látszana). A bekapcsolódók lánc-pontja
// a bekapcsolódásukban jön (④).
//
// ⚠️ A számítás (a múlt rétege) a ③; itt csak a létrejötte alakja, a bizonyítéka, a lánc követése és a koino-szabály van.
//
// Hálózatot nem importál. Használják: `tar/esemenyTar.js` (a kapu), `csere/csere.js` (a lánc a beolvasztásban),
// `csere/fajlCsere.js` (a kézi út), `koino.js` (a létrehozás, a létrejötte-szelet).

import { esemenyEllenorzese, esemenyKoinoja, koinoLetrejotteE, azonositoAlaku, koinoVerzioE, lancKulcsa, tanusitvanyKereso }
  from '../esemeny/esemeny.js';
import { tagsagiIndex, horgonyTagsaga, tagsagiLanc, LANC_TIPUSOK, CSOMAG_ESEMENY_KORLAT } from './tagsag.js';

/** A létrehozó tagsági láncának legnagyobb hossza — ugyanaz, mint a tagsági csomagé (D113). */
export const TOVE_TAGSAG_KORLAT = CSOMAG_ESEMENY_KORLAT;

// ===================================
// A SARJ LÉTREJÖTTE
// ===================================

/** Egy tövet megnevező (új alakú) koino-létrejötte-e? */
export function sarjLetrejotteE(e) {
  return !!e && typeof e === 'object' && e.tipus === 'KoinoLetrehozas' && e.koino === ''
    && typeof e.adat?.tove === 'string';
}

/** Egy új alakú (lenyomat-nevű) koino-létrejötte-e — sarj vagy sem? */
export function ujAlakuLetrejotteE(e) {
  return !!e && typeof e === 'object' && e.tipus === 'KoinoLetrehozas' && e.koino === '' && azonositoAlaku(e.azonosito);
}

/**
 * ⭐ A SARJ LÉTREJÖTTÉNEK BIZONYÍTÉKA (a kapu kérdezi): a tő létrejötte megvan és az, amit a `tove` mond; a zárt tő
 * sarja zárt (D118/5); és a létrehozó tagsági lánca — minden eseménye hiteles, a tőé, a lánc-típusú — a tő
 * létrejöttével együtt tagságot ad a létrehozó horgonyának (KZ2).
 *
 * ⚠️ A lánc eseményeire nincs időfeltétel: a létrejöttében vannak, tehát a létrejötte előtt léteztek (oksági bizonyíték, óra
 * nélkül).
 * @param {Object} letrejotte - a sarj létrejötte (`sarjLetrejotteE`)
 * @param {Object|null} toveLetrejotte - a tárból (`tar.esemeny(tove)`)
 * @returns {Promise<{rendben: boolean, ok?: string, hianyzik?: boolean, melyseg?: number}>}
 */
export async function sarjLetrejotteEllenorzese(letrejotte, toveLetrejotte, tar = null) {
  const tove = letrejotte?.adat?.tove;
  if (!azonositoAlaku(tove)) return { rendben: false, ok: 'a tő neve egy koino-név (a létrejötte lenyomata)' };
  if (!toveLetrejotte || !koinoLetrejotteE(toveLetrejotte, tove)) {
    return { rendben: false, hianyzik: true, ok: 'a tő létrejötte még nincs meg (a lánc a gyökértől jön)' };
  }
  // ⛔ D118/5: a zártság átszáll — zárt tőnek csak zárt sarja lehet.
  if (toveLetrejotte.adat?.zart !== false && letrejotte.adat?.zart === false) {
    return { rendben: false, ok: 'zárt tőnek csak zárt sarja lehet (D118/5)' };
  }
  return toveTagsagaEllenorzese(letrejotte.adat.toveTagsag, letrejotte.szerzo, toveLetrejotte, 'a létrehozó', tar);
}

/**
 * ⭐⭐ D119 (①a): A KOINO-VERZIÓ a kapun — a beágyazott sarj-létrejötte hiteles (az aláírása és a lenyomata), és a tő (a
 * koino-verzió koinoja) létrejöttével együtt érvényes sarj-létrejötte (KZ2, D118/5 — ugyanaz, mint a sarj saját kapuján).
 * Az alakot (a cím, a kód, a feltöltő) az `alakiHiba` már nézte. ⚠️ Ha a tő létrejötte még nincs meg: `hianyzik`.
 * @param {Object} kv - a koino-verzió létrehozó eseménye
 * @param {Object|null} toveLetrejotte - a koino-verzió koinojának létrejötte
 * @param {Object} [tar]
 * @returns {Promise<{rendben: boolean, ok?: string, hianyzik?: boolean}>}
 */
export async function koinoVerzioEllenorzese(kv, toveLetrejotte, tar = null) {
  if (!koinoVerzioE(kv)) return { rendben: false, ok: 'nem koino-verzió' };
  const sz = kv.adat.letrejotte;
  const al = await esemenyEllenorzese(sz);
  if (!al.rendben) return { rendben: false, ok: 'a koino-verzió létrejötte nem hiteles: ' + al.ok };
  const gy = await sarjLetrejotteEllenorzese(sz, toveLetrejotte, tar);
  return gy.rendben ? { rendben: true } : { ...gy, ok: 'a koino-verzió létrejötte: ' + gy.ok };
}

/**
 * ⭐ A TAGSÁGI BIZONYÍTÉK A TŐBEN (a sarj létrejötté és a bekapcsolódásé — egy szabály): a lánc minden eseménye hiteles,
 * a tőé, a lánc-típusú (a tő létrejötte nélkül — arra a `tove` mutat), a horgony a szerzőé, és a tő létrejöttével
 * együtt tagságot ad. ⭐⭐ D132 (KV1 (A)): IDŐFELTÉTEL NINCS — a tő minden tagja bekapcsolódhat, a sarj létrejötte után
 * felvett is (a D118/3 vágáskori tagsága megszűnt: Csaba, 2026-11-30 — a szigorúbb felvételt „a csatlakozásnál, kell megtennie,
 * mindenkinek”; az időhatár semmit nem védett, minden vágáskori tag bent bárkit meghívhatott). ⛔ Ha a láncban BEKAPCSOLÓDÁS van
 * (a szerző maga is bekapcsolódással került a tőbe), azt a tár létrejötteivel ellenőrizzük — rekurzívan, szintenként; a tár
 * nélkül nem ellenőrizhető (különben egy hamis tőbeli bekapcsolódás ingyen tagságot adna).
 * @returns {Promise<{rendben: boolean, ok?: string, melyseg?: number}>}
 */
export async function toveTagsagaEllenorzese(b, szerzo, toveLetrejotte, ki = 'a szerző', tar = null) {
  const tove = esemenyKoinoja(toveLetrejotte);
  if (!b || typeof b !== 'object' || !azonositoAlaku(b.horgony) || !Array.isArray(b.lanc)
      || b.lanc.length > TOVE_TAGSAG_KORLAT) {
    return { rendben: false, ok: 'a tagsági bizonyíték hiányzik vagy hibás (KZ2)' };
  }
  // ⭐⭐ D128: a lánc eseményeinek készülék-tanúsítványa a bizonyítékból (és a tő létrejöttéből), vagy a tárból.
  const kereso = await tanusitvanyKereso([toveLetrejotte, ...b.lanc].filter((x) => x && typeof x === 'object'), tar);
  for (const x of b.lanc) {
    // ⚠️ A tő létrejötte nem lehet benne (arra a `tove` mutat) — és más koino-létrejötte sem.
    if (!x || typeof x !== 'object' || !LANC_TIPUSOK.has(x.tipus) || x.tipus === 'KoinoLetrehozas'
        || esemenyKoinoja(x) !== tove) {
      return { rendben: false, ok: 'a tagsági bizonyítékban idegen esemény' };
    }
    const al = await esemenyEllenorzese(x, { tanusitvany: kereso });
    if (!al.rendben) return { rendben: false, ok: 'a tagsági bizonyíték egy eseménye nem hiteles: ' + al.ok };
    if (bekapcsolodasE(x)) {
      if (!tar) return { rendben: false, ok: 'a tagsági bizonyíték egy bekapcsolódása a létrejöttek nélkül nem ellenőrizhető' };
      const r = await bekapcsolodasEllenorzese(x, toveLetrejotte, (await tar.esemeny?.(x.adat?.tove)) ?? null, tar);
      if (!r.rendben) return { rendben: false, ok: 'a tagsági bizonyíték bekapcsolódása nem áll meg: ' + r.ok };
    }
  }
  const idx = tagsagiIndex([toveLetrejotte, ...b.lanc], tove);
  const h = idx.horgonyok.get(b.horgony);
  if (!h || h.szerzo !== szerzo) return { rendben: false, ok: 'a tagsági bizonyíték horgonya nem ' + ki + 'é' };
  const r = horgonyTagsaga(idx, b.horgony);
  if (!r.igen) return { rendben: false, ok: ki + ' nem tagja a tőnek (KZ2): ' + r.ok };
  return { rendben: true, melyseg: r.melyseg };
}

/**
 * ⛔ A tagsági csomagban (vagy egy tagsági listában) utazó BEKAPCSOLÓDÁSOK ellenőrzése a tár létrejötteivel — a csomag kapuja
 * csak az aláírást és a láncot nézi; egy hamis bekapcsolódás különben egy csomagba csomagolva ingyen tagságot adna.
 * @param {Array<Object>} esemenyek - a csomag lánca
 * @param {Object} tar - `esemeny(azonosito)` (a koino és a tő létrejötte)
 * @returns {Promise<{rendben: boolean, ok?: string}>}
 */
export async function bekapcsolodasokEllenorzese(esemenyek, tar) {
  for (const b of esemenyek ?? []) {
    if (!bekapcsolodasE(b)) continue;
    const r = await bekapcsolodasEllenorzese(b, (await tar?.esemeny?.(esemenyKoinoja(b))) ?? null,
      (await tar?.esemeny?.(b.adat?.tove)) ?? null, tar);
    if (!r.rendben) return { rendben: false, ok: 'a csomag egy bekapcsolódása nem áll meg: ' + r.ok };
  }
  return { rendben: true };
}

/** Bekapcsolódás-e? */
export function bekapcsolodasE(e) {
  return !!e && typeof e === 'object' && e.tipus === 'Bekapcsolodas';
}

/**
 * ⭐⭐ A BEKAPCSOLÓDÁS ELLENŐRZÉSE (a kapu, és a tagsági csomag kapuja): a koino létrejötte megvan, és a töve az, amit a
 * bekapcsolódás mond; a tő létrejötte megvan; a bekapcsolódás a szerző láncát a megnevezett (vágás előtti utolsó) tőbeli
 * eseménye után folytatja — ⭐⭐ D132 (KV1 (A)): vagy, ha a szerzőnek a vágás előtt nincs eseménye a tőben (a sarj létrejötte
 * után lépett be), lánc-pont nélkül (`lanc: null`) a sarjbeli láncát ELÖLRŐL kezdi (az 1. sorszám, előző nélkül — a tőbeli
 * eseményeiből így semmi nem számít a sarj jelenében: `lancBekapcsolodoi` a pontját a bekapcsolódás sorszámából veszi); és a
 * tagsági bizonyíték tagságot ad a tőben (bármikor — D132).
 * @param {Object} bek
 * @param {Object|null} koinoLetrejotte - a sarj (a bekapcsolódás koinoja) létrejötte
 * @param {Object|null} toveLetrejotte
 * @returns {Promise<{rendben: boolean, ok?: string, hianyzik?: boolean}>}
 */
export async function bekapcsolodasEllenorzese(bek, koinoLetrejotte, toveLetrejotte, tar = null) {
  const koino = esemenyKoinoja(bek);
  if (!koinoLetrejotte || !koinoLetrejotteE(koinoLetrejotte, koino)) {
    return { rendben: false, hianyzik: true, ok: 'a koino létrejötte még nincs meg (a bekapcsolódás a vágáshoz kötött)' };
  }
  if (koinoLetrejotte.adat?.tove !== bek.adat?.tove) return { rendben: false, ok: 'a bekapcsolódás nem a koino tövéből jön' };
  if (!toveLetrejotte || !koinoLetrejotteE(toveLetrejotte, bek.adat.tove)) {
    return { rendben: false, hianyzik: true, ok: 'a tő létrejötte még nincs meg (a lánc a gyökértől jön)' };
  }
  const l = bek.adat.lanc;
  if (l === null) {
    // ⭐⭐ D132 (KV1 (A)): lánc-pont nélkül — a sarjbeli lánc eleje (mint bárki első eseménye).
    if (bek.elozo !== null || bek.sorszam !== 1) {
      return { rendben: false, ok: 'a lánc-pont nélküli bekapcsolódás a sarjbeli láncom első eseménye (1. sorszám, előző nélkül)' };
    }
  } else if (bek.elozo !== l?.azonosito || bek.sorszam !== l?.sorszam + 1) {
    return { rendben: false, ok: 'a bekapcsolódás a tőbeli láncomat a megnevezett eseménye után folytatja (4.5)' };
  }
  // ⭐⭐ D132 (KV8 (A)): a bemondott tőbeli profil-mezők a tő létrejöttéé közül valók — többet mondani hazugság (az a
  // sarj profil-kérését tanúsítás nélkül fedné), kevesebbet szabad (akkor a sarjban kell tanúsítani — `tagsag.js`).
  const toveMezok = Array.isArray(toveLetrejotte.adat?.profil) ? toveLetrejotte.adat.profil : [];
  if ((bek.adat.toveProfil ?? []).some((m) => !toveMezok.includes(m))) {
    return { rendben: false, ok: 'a bekapcsolódás olyan profil-mezőt mond a tőének, amit a tő nem kér (D132 KV8)' };
  }
  return toveTagsagaEllenorzese(bek.adat.toveTagsag, bek.szerzo, toveLetrejotte, 'a bekapcsolódó', tar);
}

/**
 * A létrehozó tagsági bizonyítéka a tőben — a tő eseményeiből (a legrövidebb lánc, a tő létrejötte nélkül).
 * @param {Array<Object>} toveEsemenyek - a tő eseményei (a létrejöttével)
 * @param {string} tove - a tő neve
 * @param {string} horgony - a létrehozó horgonya a tőben (az alapítóé maga a tő létrejötte)
 * @returns {{horgony: string, lanc: Array<Object>}|null} null, ha a létrehozó nem (bizonyíthatóan) tag
 */
export function toveTagsagaEpitese(toveEsemenyek, tove, horgony) {
  const lanc = tagsagiLanc(tagsagiIndex(toveEsemenyek, tove), horgony);
  if (!lanc) return null;
  return { horgony, lanc: lanc.filter((e) => e.tipus !== 'KoinoLetrehozas') };
}

// ===================================
// A LÉTREJÖTTEK LÁNCA
// ===================================

/**
 * A koino létrejötteinek lánca a sarjtól a gyökérig, a `tove` mutatókon — a tárból és (a beolvasztásnál) a most kapott
 * létrejöttekből. ⭐ Nincs szint-korlát (D106: a koino története nem korlátozható egy rögzített számmal); a kör
 * lehetetlen (minden név a létrejötte lenyomata), az őr mégis megvan.
 * @param {Object} tar - `esemeny(azonosito)`
 * @param {string} koino - a koino neve
 * @param {Map<string, Object>} [kapottak] - a most kapott (még nem tárolt) létrejöttek azonosító szerint
 * @returns {Promise<{lanc: Array<Object>, teljes: boolean, hianyzik?: string}>} a `lanc` a sarjtól a gyökér felé
 */
export async function letrejotteLanc(tar, koino, kapottak = null) {
  const lanc = [];
  const lattuk = new Set();
  let nev = koino;
  while (azonositoAlaku(nev) && !lattuk.has(nev)) {
    lattuk.add(nev);
    const e = kapottak?.get(nev) ?? await tar?.esemeny?.(nev) ?? null;
    if (!e || !koinoLetrejotteE(e, nev)) return { lanc, teljes: false, hianyzik: nev };
    lanc.push(e);
    nev = typeof e.adat?.tove === 'string' ? e.adat.tove : null;
  }
  return { lanc, teljes: true };
}

// ===================================
// ②b — A KOINO-SZABÁLY
// ===================================

// koino neve → a teljes (a tárból — tehát a kapun át — ismert) lánc nézete. ⭐ A lánc a névből következik (minden név a
// létrejötte lenyomata, és a létrejötte a tő nevét mondja): ha egyszer teljes, nem változik.
const teljesNezetek = new Map();
const NEZET_EMLEK = 64;

/**
 * Melyik eseményt fogadja a koino tára — a koino létrejötteinek láncából. A teljes lánc nézete megmarad (nem változhat); a
 * hiányos minden kérdésnél újra (a hiányzó létrejötte közben megérkezhet).
 * @param {Object} tar - `esemeny(azonosito)`
 * @param {string} koino
 * @param {Map<string, Object>} [kapottak] - a most kapott (még nem tárolt) létrejöttek — ⚠️ ezekkel a nézet nem marad meg
 * @returns {Promise<{koino: string, teljes: boolean, lanc: Array<Object>, letrejottek: Set<string>,
 *   tartozik: function(Object): boolean, jelen: function(Object): boolean}>} a `jelen`: számít-e a koino JELEN rétegében (③)
 */
export async function koinoNezete(tar, koino, kapottak = null) {
  const kesz = !kapottak && teljesNezetek.get(koino);
  if (kesz) return kesz;
  const { lanc, teljes } = await letrejotteLanc(tar, koino, kapottak);
  const letrejottek = new Set(lanc.map((e) => e.azonosito));
  // tő neve → a vágása: az óra (a tőle átvett szint létrejötte) és a lánc-pont (annak a létrejöttének a szerzője és sorszáma)
  const tovek = new Map();
  for (let i = 1; i < lanc.length; i++) {
    // ⭐⭐ D128: a lánc-pont a létrejöttét író KÉSZÜLÉK láncán van (`lancKulcsa`).
    tovek.set(lanc[i].azonosito, { vagas: lanc[i - 1].ido, lanc: lancKulcsa(lanc[i - 1]), sorszam: lanc[i - 1].sorszam });
  }
  const bekapcsolodok = lancBekapcsolodoi(lanc);
  const nezet = { koino, teljes, lanc, letrejottek, tartozik: (e) => koinohozTartozik(e, koino, letrejottek, tovek),
    jelen: (e) => (lanc.length ? jelenbenSzamit(e, lanc, 0, bekapcsolodok) : esemenyKoinoja(e) === koino) };
  if (teljes && !kapottak && lanc.length) {
    if (teljesNezetek.size >= NEZET_EMLEK) teljesNezetek.delete(teljesNezetek.keys().next().value);
    teljesNezetek.set(koino, nezet);
  }
  return nezet;
}

/**
 * ⭐⭐ A KOINO-SZABÁLY: a koino eseménye; a lánc egy létrejötte; vagy egy tő eseménye a vágása előtt.
 * @param {Object} e
 * @param {string} koino
 * @param {Set<string>} letrejottek - a lánc létrejöttei
 * @param {Map<string, {vagas: number, lanc: string, sorszam: number}>} tovek
 */
export function koinohozTartozik(e, koino, letrejottek, tovek) {
  if (!e || typeof e !== 'object') return false;
  const k = esemenyKoinoja(e);
  if (k === koino) return true;
  if (letrejottek.has(e.azonosito)) return true;
  const o = tovek.get(k);
  if (!o) return false;
  // ⭐ A létrehozó LÁNCA a lánc-pontja szerint (a sorszám), minden más (⭐⭐ D128: a létrehozó többi készüléke is) az óra szerint.
  if (lancKulcsa(e) === o.lanc) return Number.isSafeInteger(e.sorszam) && e.sorszam < o.sorszam;
  return Number.isSafeInteger(e.ido) && e.ido <= o.vagas;
}

// ===================================
// ③ — A JELEN RÉTEGE: a szerkezet mindenkié, a súly csak a bekapcsolódóké
// ===================================
//
// ⭐⭐ D118/1: súlyt csak a bekapcsolódó hoz. A koino jelen rétegébe a saját eseményei kerülnek, és a tövekéből a SZERKEZET (a
// létrehozások — gondolat, kategória, gondolattípus — és az ellentmondás bizonyítéka) mindenkié, minden más (pont, javaslat,
// szavazat, érték javaslat, állásfoglalás, a tagsági és az identitás-események) CSAK a bekapcsolódóké, a lánc-pontjuk előtt —
// KZ6 (A): a nem bekapcsolódó nyitott javaslata így nem folytatódik. Ami a múlt rétegéé (a tő létrejötte, a döntési csomag, a
// lezárási összegzés, a tagsági csomag), az a jelenbe nem kerül.
//
// ⭐ A BEKAPCSOLÓDÓK szintenként: a létrehozó a LÉTREJÖTTÉVEL bekapcsolódik (a létrejötte az ő láncát folytatja — a lánc-pontja a
// létrejötte sorszáma); a többiek bekapcsolódása a ④.

// ⭐⭐ D128 (9.9): a keret mozgása (átadás, átvétel) koinonként él — a sarj jelenébe nem jön át (a sarj keretét a saját
// horgonya osztja ki).
// ⭐⭐ D130 (③a): a döntés tömör alakja (KoinonOsszegzes) — mint a lezárási összegzés, a múlt rétegéé.
const JELENBOL_KIZART = new Set(['KoinoLetrehozas', 'DontesiCsomag', 'LezarasiOsszegzes', 'KoinonOsszegzes', 'TagsagiCsomag',
  'KeretAtadas', 'KeretAtvetel']);
const MINDENKIE = new Set(['GondolatLetrehozas', 'Ellentmondas']);

/**
 * A bekapcsolódók szintenként: `[k]` = a `lanc[k + 1]` → `lanc[k]` bekapcsolódás LÁNCAI a lánc-pontjukkal (lánc → az első
 * sorszám, ami már a sarjé). ⭐ A létrehozó a létrejöttével (a létrejötte sorszáma). ⭐⭐ D128: a lánc a készüléké — egy
 * azonosság minden készüléke a saját bekapcsolódásával hozza a láncát.
 * @param {Array<Object>} lanc - a létrejöttek a sarjtól a gyökér felé
 * @param {Map<string, number>} [tobbi] - a legfelső bekapcsolódás további bekapcsolódói (a ③ próbáinak — a bekapcsolódás a ④)
 * @returns {Array<Map<string, number>>}
 */
export function lancBekapcsolodoi(lanc, tobbi = null, esemenyek = null) {
  return lanc.slice(0, -1).map((sz, k) => {
    // ⭐ D119 (A): a létrehozó is elhagyhat (a létrejötte `elhagy`-a — a koino-verzió kártyáira tett pontja nem bekapcsolódik).
    const m = new Map([[lancKulcsa(sz), { pont: sz.sorszam,
      elhagy: new Set(Array.isArray(sz.adat?.elhagy) ? sz.adat.elhagy : []) }]]);
    // ⭐⭐ ④a: a BEKAPCSOLÓDÁSOK (a sarj eseményei a bemenetből) — a lánc-pont a bekapcsolódás sorszáma (az előtte lévő
    // tőbeli eseményeit hozza), és az elhagyott entitásokra a hozott pont nem jön (KZ3 (A)).
    for (const e of esemenyek ?? []) {
      if (!bekapcsolodasE(e) || esemenyKoinoja(e) !== sz.azonosito || e.adat?.tove !== lanc[k + 1].azonosito) continue;
      if (m.has(lancKulcsa(e))) continue;   // a létrehozó a létrejöttével bekapcsolódott; egy láncnak egy bekapcsolódása számít
      m.set(lancKulcsa(e), { pont: e.sorszam, elhagy: new Set(Array.isArray(e.adat.elhagy) ? e.adat.elhagy : []) });
    }
    if (k === 0 && tobbi) {
      for (const [l, pont] of tobbi) if (!m.has(l)) m.set(l, { pont, elhagy: new Set() });
    }
    return m;
  });
}

/** Melyik szint (`lanc` indexe, `i` után) a `k` nevű koino — -1, ha egyik sem. */
function szintje(lanc, i, k) {
  for (let n = i + 1; n < lanc.length; n++) if (lanc[n].azonosito === k) return n;
  return -1;
}

/**
 * ⭐⭐ D118 (⑤b): a `lanc[i]` koinoban a szerző LÁNCÁNAK része-e az esemény — a koino saját eseménye igen; a tőé, ha a
 * szerzője minden szinten át bekapcsolódott, és az esemény a lánc-pontja előtt van (a hozott előtag). ⛔ A nem bekapcsolódó
 * tő-eseménye NEM: az a múlt szerkezete, a sarjbeli lánca külön indul (4.5: „a beköltözés a láncom első eseménye ott”) —
 * különben a két lánc azonos sorszámai elágazásnak látszanának.
 * @param {Object} e
 * @param {Array<Object>} lanc
 * @param {number} i
 * @param {Array<Map<string, Object>>} bekapcsolodok - `lancBekapcsolodoi`
 */
export function lancbanVan(e, lanc, i, bekapcsolodok) {
  if (!e || typeof e !== 'object') return false;
  const k = esemenyKoinoja(e);
  if (k === lanc[i]?.azonosito) return true;
  const j = szintje(lanc, i, k);
  if (j < 0) return false;
  for (let m = i; m < j; m++) if (!bekapcsolodok[m]?.get(lancKulcsa(e))) return false;
  return Number.isSafeInteger(e.sorszam) && e.sorszam < bekapcsolodok[j - 1].get(lancKulcsa(e)).pont;
}

/**
 * ⭐⭐ D118 (⑤b): A SZERZŐ LÁNCA EGY KOINOBAN, a tár szerint — melyik esemény tartozik hozzá (`tagja`: `lancbanVan`), melyik
 * számít a kiosztásba (`szamit`: a jelen réteg — `jelenbenSzamit`; a kizárt típusok és az elhagyott pontok nélkül), és melyik
 * HOZOTT (`hozott`: más koinoé — a kiosztásban a számított összeggel, mint a szabály-rétegben). A `kulcs` a nézet lenyomata
 * (a gyorsítótár ehhez köt: ha a szerző azóta bekapcsolódott, más a lánca). Tő nélküli (és régi alakú) koinoban a koino saját
 * eseményei. A lánc-vég, a lánc-gyökér, a művelet összege és a lánc-ellenőrzés ezt hívja — egy szabály.
 * @param {Object} tar
 * @param {string} koino
 * @param {string} lancKulcs - ⭐⭐ D128: a lánc kulcsa (a készülék kulcsa)
 * @returns {Promise<{tagja: Function, szamit: Function, hozott: Function, kulcs: string}>}
 */
export async function lancNezete(tar, koino, lancKulcs) {
  const sajat = (e) => esemenyKoinoja(e) === koino;
  const egyszeru = { tagja: sajat, szamit: sajat, hozott: () => false, kulcs: '' };
  if (!azonositoAlaku(koino) || typeof tar?.lancEsemenyei !== 'function') return egyszeru;
  const { lanc } = await koinoNezete(tar, koino);
  if (lanc.length < 2) return egyszeru;
  const bekapcsolodok = lancBekapcsolodoi(lanc, null, await tar.lancEsemenyei(lancKulcs));
  const kulcs = lanc.map((sz) => sz.azonosito).join(',') + '|' + bekapcsolodok.map((m) => {
    const k = m.get(lancKulcs);
    return k ? k.pont + ':' + [...k.elhagy].sort().join(',') : '-';
  }).join(';');
  return {
    tagja: (e) => lancbanVan(e, lanc, 0, bekapcsolodok),
    szamit: (e) => jelenbenSzamit(e, lanc, 0, bekapcsolodok),
    hozott: (e) => !sajat(e),
    kulcs
  };
}

/**
 * ⭐⭐ Számít-e az esemény a `lanc[i]` koino JELEN rétegében? A koino saját eseménye igen; a tőé, ha szerkezet, vagy ha a
 * szerzője minden szinten át bekapcsolódott, és az esemény a lánc-pontja előtt van (`e.sorszam` < a pont annál a
 * bekapcsolódásnál, ahol a tő eseményéből a következő szintbe lépett).
 * @param {Object} e
 * @param {Array<Object>} lanc
 * @param {number} i - melyik szint jelene (0: maga a koino)
 * @param {Array<Map<string, number>>} bekapcsolodok - `lancBekapcsolodoi`
 */
export function jelenbenSzamit(e, lanc, i, bekapcsolodok) {
  if (!e || typeof e !== 'object') return false;
  const k = esemenyKoinoja(e);
  if (k === lanc[i]?.azonosito) return true;
  const j = szintje(lanc, i, k);
  if (j < 0 || JELENBOL_KIZART.has(e.tipus)) return false;
  if (MINDENKIE.has(e.tipus)) return true;
  // ⭐ D118 (⑤b): a súly a szerző LÁNCÁN van (a hozott előtag — `lancbanVan`), egy szabállyal a lánc-véggel és a lánc-gyökérrel.
  if (!lancbanVan(e, lanc, i, bekapcsolodok)) return false;
  // ⭐ KZ3 (A): amit a bekapcsolódó a bekapcsolódásakor elhagyott, arra a hozott pontja nem jön (egyik szinten át sem).
  if (e.tipus === 'TudatpontRendezes') {
    for (let m = i; m < j; m++) if (bekapcsolodok[m].get(lancKulcsa(e)).elhagy.has(e.adat?.entitas)) return false;
  }
  return true;
}
