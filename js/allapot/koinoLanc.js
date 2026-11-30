// js/allapot/koinoLanc.js

// Felelősség: ⭐⭐ D118 (a bekapcsolódás ②a, 2026-10-24) — A GYERMEK SZÜLETÉSE ÉS A SZÜLETÉSEK LÁNCA.
//
// Egy új koino a szülőjére épülhet (D118/1): a születése (`KoinoLetrehozas`) megnevezi a szülőt (`szulo` — a szülő koino
// neve, vagyis a szülő születésének lenyomata), és hozza a létrehozó TAGSÁGI BIZONYÍTÉKÁT a szülőben (`szuloTagsag` —
// KZ2: gyermeket a szülő vágáskori tagja hozhat létre). A vágás a gyermek születésének ideje.
//
// ⭐ A bizonyíték a szülő születése NÉLKÜL jön — arra a `szulo` mutat. Ha benne volna, az a sajátját is hozná, egymásba
// ágyazva minden ős: egyetlen esemény, ami a koino történetével nő (9. szabály). Így minden születés a saját létrehozója
// láncával arányos, és a nemzedékek LÁNCA a koino születés-szeletében utazik, a gyökértől (`vonal.js`, `csere.js`).
//
// A kapu (`esemenyMentese`) a gyermek születését csak a szülő születésével együtt ellenőrizheti — ha az még nincs meg, az
// elutasítás nem végleges: a csere a láncot a gyökértől hozza, a kézi út is.
//
// ⭐⭐ ②b — A KAPU KOINO-SZABÁLYA (4.3): egy esemény a koinoba tartozik, ha a koinoé; vagy a lánc egy születése; vagy egy ős
// eseménye a vágása előtt (`koinohozTartozik`). A nem bekapcsolódóé az ÓRA szerint (`ido` ≤ annak a nemzedéknek a születése,
// amelyik tőle örökölt — a szerzők órája, mint a szülő saját lezárásainál); ⭐ a létrehozóé a LÁNC-PONT szerint (a sorszáma a
// gyermek születéséé alatt) — a születés az ő láncát folytatja, és az óra-csúszás így sem engedheti be a vágás utáni
// szülőbeli eseményét, ami a gyermekbeli folytatással egy sorszámot viselne (elágazásnak látszana). A bekapcsolódók lánc-pontja
// a bekapcsolódásukban jön (④).
//
// ⚠️ A számítás (a múlt rétege) a ③; itt csak a születés alakja, a bizonyítéka, a lánc követése és a koino-szabály van.
//
// Hálózatot nem importál. Használják: `tar/esemenyTar.js` (a kapu), `csere/csere.js` (a lánc a beolvasztásban),
// `csere/fajlCsere.js` (a kézi út), `koino.js` (a létrehozás, a születés-szelet).

import { esemenyEllenorzese, esemenyKoinoja, koinoSzuleteseE, azonositoAlaku, koinoVerzioE, lancKulcsa, tanusitvanyKereso }
  from '../esemeny/esemeny.js';
import { tagsagiIndex, horgonyTagsaga, tagsagiLanc, LANC_TIPUSOK, CSOMAG_ESEMENY_KORLAT } from './tagsag.js';

/** A létrehozó tagsági láncának legnagyobb hossza — ugyanaz, mint a tagsági csomagé (D113). */
export const SZULO_TAGSAG_KORLAT = CSOMAG_ESEMENY_KORLAT;

// ===================================
// A GYERMEK SZÜLETÉSE
// ===================================

/** Egy szülőt megnevező (új alakú) koino-születés-e? */
export function gyermekSzuleteseE(e) {
  return !!e && typeof e === 'object' && e.tipus === 'KoinoLetrehozas' && e.koino === ''
    && typeof e.adat?.szulo === 'string';
}

/** Egy új alakú (lenyomat-nevű) koino-születés-e — gyermek vagy sem? */
export function ujAlakuSzuletesE(e) {
  return !!e && typeof e === 'object' && e.tipus === 'KoinoLetrehozas' && e.koino === '' && azonositoAlaku(e.azonosito);
}

/**
 * ⭐ A GYERMEK SZÜLETÉSÉNEK BIZONYÍTÉKA (a kapu kérdezi): a szülő születése megvan és az, amit a `szulo` mond; a zárt szülő
 * gyermeke zárt (D118/5); és a létrehozó tagsági lánca — minden eseménye hiteles, a szülőé, a lánc-típusú — a szülő
 * születésével együtt tagságot ad a létrehozó horgonyának (KZ2).
 *
 * ⚠️ A lánc eseményeire nincs időfeltétel: a születésben vannak, tehát a születés előtt léteztek (oksági bizonyíték, óra
 * nélkül).
 * @param {Object} szuletes - a gyermek születése (`gyermekSzuleteseE`)
 * @param {Object|null} szuloSzuletes - a tárból (`tar.esemeny(szulo)`)
 * @returns {Promise<{rendben: boolean, ok?: string, hianyzik?: boolean, melyseg?: number}>}
 */
export async function gyermekSzuletesEllenorzese(szuletes, szuloSzuletes, tar = null) {
  const szulo = szuletes?.adat?.szulo;
  if (!azonositoAlaku(szulo)) return { rendben: false, ok: 'a szülő neve egy koino-név (a születése lenyomata)' };
  if (!szuloSzuletes || !koinoSzuleteseE(szuloSzuletes, szulo)) {
    return { rendben: false, hianyzik: true, ok: 'a szülő születése még nincs meg (a lánc a gyökértől jön)' };
  }
  // ⛔ D118/5: a zártság öröklődik — zárt szülőnek csak zárt gyermeke lehet.
  if (szuloSzuletes.adat?.zart !== false && szuletes.adat?.zart === false) {
    return { rendben: false, ok: 'zárt szülőnek csak zárt gyermeke lehet (D118/5)' };
  }
  return szuloTagsagaEllenorzese(szuletes.adat.szuloTagsag, szuletes.szerzo, szuloSzuletes, 'a létrehozó', tar);
}

/**
 * ⭐⭐ D119 (①a): A KOINO-VERZIÓ a kapun — a beágyazott gyermek-születés hiteles (az aláírása és a lenyomata), és a szülő (a
 * koino-verzió koinoja) születésével együtt érvényes gyermek-születés (KZ2, D118/5 — ugyanaz, mint a gyermek saját kapuján).
 * Az alakot (a cím, a kód, a feltöltő) az `alakiHiba` már nézte. ⚠️ Ha a szülő születése még nincs meg: `hianyzik`.
 * @param {Object} kv - a koino-verzió létrehozó eseménye
 * @param {Object|null} szuloSzuletes - a koino-verzió koinojának születése
 * @param {Object} [tar]
 * @returns {Promise<{rendben: boolean, ok?: string, hianyzik?: boolean}>}
 */
export async function koinoVerzioEllenorzese(kv, szuloSzuletes, tar = null) {
  if (!koinoVerzioE(kv)) return { rendben: false, ok: 'nem koino-verzió' };
  const sz = kv.adat.szuletes;
  const al = await esemenyEllenorzese(sz);
  if (!al.rendben) return { rendben: false, ok: 'a koino-verzió születése nem hiteles: ' + al.ok };
  const gy = await gyermekSzuletesEllenorzese(sz, szuloSzuletes, tar);
  return gy.rendben ? { rendben: true } : { ...gy, ok: 'a koino-verzió születése: ' + gy.ok };
}

/**
 * ⭐ A TAGSÁGI BIZONYÍTÉK A SZÜLŐBEN (a gyermek születésé és a bekapcsolódásé — egy szabály): a lánc minden eseménye hiteles,
 * a szülőé, a lánc-típusú (a szülő születése nélkül — arra a `szulo` mutat), a horgony a szerzőé, és a szülő születésével
 * együtt tagságot ad. ⭐⭐ D132 (KV1 (A)): IDŐFELTÉTEL NINCS — a szülő minden tagja bekapcsolódhat, a gyermek születése után
 * felvett is (a D118/3 vágáskori tagsága megszűnt: Csaba, 2026-11-30 — a szigorúbb felvételt „a csatlakozásnál, kell megtennie,
 * mindenkinek”; az időhatár semmit nem védett, minden vágáskori tag bent bárkit meghívhatott). ⛔ Ha a láncban BEKAPCSOLÓDÁS van
 * (a szerző maga is bekapcsolódással került a szülőbe), azt a tár születéseivel ellenőrizzük — rekurzívan, nemzedékenként; a tár
 * nélkül nem ellenőrizhető (különben egy hamis szülőbeli bekapcsolódás ingyen tagságot adna).
 * @returns {Promise<{rendben: boolean, ok?: string, melyseg?: number}>}
 */
export async function szuloTagsagaEllenorzese(b, szerzo, szuloSzuletes, ki = 'a szerző', tar = null) {
  const szulo = esemenyKoinoja(szuloSzuletes);
  if (!b || typeof b !== 'object' || !azonositoAlaku(b.horgony) || !Array.isArray(b.lanc)
      || b.lanc.length > SZULO_TAGSAG_KORLAT) {
    return { rendben: false, ok: 'a tagsági bizonyíték hiányzik vagy hibás (KZ2)' };
  }
  // ⭐⭐ D128: a lánc eseményeinek készülék-tanúsítványa a bizonyítékból (és a szülő születéséből), vagy a tárból.
  const kereso = await tanusitvanyKereso([szuloSzuletes, ...b.lanc].filter((x) => x && typeof x === 'object'), tar);
  for (const x of b.lanc) {
    // ⚠️ A szülő születése nem lehet benne (arra a `szulo` mutat) — és más koino-születés sem.
    if (!x || typeof x !== 'object' || !LANC_TIPUSOK.has(x.tipus) || x.tipus === 'KoinoLetrehozas'
        || esemenyKoinoja(x) !== szulo) {
      return { rendben: false, ok: 'a tagsági bizonyítékban idegen esemény' };
    }
    const al = await esemenyEllenorzese(x, { tanusitvany: kereso });
    if (!al.rendben) return { rendben: false, ok: 'a tagsági bizonyíték egy eseménye nem hiteles: ' + al.ok };
    if (bekapcsolodasE(x)) {
      if (!tar) return { rendben: false, ok: 'a tagsági bizonyíték egy bekapcsolódása a születések nélkül nem ellenőrizhető' };
      const r = await bekapcsolodasEllenorzese(x, szuloSzuletes, (await tar.esemeny?.(x.adat?.szulo)) ?? null, tar);
      if (!r.rendben) return { rendben: false, ok: 'a tagsági bizonyíték bekapcsolódása nem áll meg: ' + r.ok };
    }
  }
  const idx = tagsagiIndex([szuloSzuletes, ...b.lanc], szulo);
  const h = idx.horgonyok.get(b.horgony);
  if (!h || h.szerzo !== szerzo) return { rendben: false, ok: 'a tagsági bizonyíték horgonya nem ' + ki + 'é' };
  const r = horgonyTagsaga(idx, b.horgony);
  if (!r.igen) return { rendben: false, ok: ki + ' nem tagja a szülőnek (KZ2): ' + r.ok };
  return { rendben: true, melyseg: r.melyseg };
}

/**
 * ⛔ A tagsági csomagban (vagy egy tagsági listában) utazó BEKAPCSOLÓDÁSOK ellenőrzése a tár születéseivel — a csomag kapuja
 * csak az aláírást és a láncot nézi; egy hamis bekapcsolódás különben egy csomagba csomagolva ingyen tagságot adna.
 * @param {Array<Object>} esemenyek - a csomag lánca
 * @param {Object} tar - `esemeny(azonosito)` (a koino és a szülő születése)
 * @returns {Promise<{rendben: boolean, ok?: string}>}
 */
export async function bekapcsolodasokEllenorzese(esemenyek, tar) {
  for (const b of esemenyek ?? []) {
    if (!bekapcsolodasE(b)) continue;
    const r = await bekapcsolodasEllenorzese(b, (await tar?.esemeny?.(esemenyKoinoja(b))) ?? null,
      (await tar?.esemeny?.(b.adat?.szulo)) ?? null, tar);
    if (!r.rendben) return { rendben: false, ok: 'a csomag egy bekapcsolódása nem áll meg: ' + r.ok };
  }
  return { rendben: true };
}

/** Bekapcsolódás-e? */
export function bekapcsolodasE(e) {
  return !!e && typeof e === 'object' && e.tipus === 'Bekapcsolodas';
}

/**
 * ⭐⭐ A BEKAPCSOLÓDÁS ELLENŐRZÉSE (a kapu, és a tagsági csomag kapuja): a koino születése megvan, és a szülője az, amit a
 * bekapcsolódás mond; a szülő születése megvan; a bekapcsolódás a szerző láncát a megnevezett (vágás előtti utolsó) szülőbeli
 * eseménye után folytatja — ⭐⭐ D132 (KV1 (A)): vagy, ha a szerzőnek a vágás előtt nincs eseménye a szülőben (a gyermek születése
 * után lépett be), lánc-pont nélkül (`lanc: null`) a gyermekbeli láncát ELÖLRŐL kezdi (az 1. sorszám, előző nélkül — a szülőbeli
 * eseményeiből így semmi nem számít a gyermek jelenében: `lancBekapcsolodoi` a pontját a bekapcsolódás sorszámából veszi); és a
 * tagsági bizonyíték tagságot ad a szülőben (bármikor — D132).
 * @param {Object} bek
 * @param {Object|null} koinoSzuletes - a gyermek (a bekapcsolódás koinoja) születése
 * @param {Object|null} szuloSzuletes
 * @returns {Promise<{rendben: boolean, ok?: string, hianyzik?: boolean}>}
 */
export async function bekapcsolodasEllenorzese(bek, koinoSzuletes, szuloSzuletes, tar = null) {
  const koino = esemenyKoinoja(bek);
  if (!koinoSzuletes || !koinoSzuleteseE(koinoSzuletes, koino)) {
    return { rendben: false, hianyzik: true, ok: 'a koino születése még nincs meg (a bekapcsolódás a vágáshoz kötött)' };
  }
  if (koinoSzuletes.adat?.szulo !== bek.adat?.szulo) return { rendben: false, ok: 'a bekapcsolódás nem a koino szülőjéből jön' };
  if (!szuloSzuletes || !koinoSzuleteseE(szuloSzuletes, bek.adat.szulo)) {
    return { rendben: false, hianyzik: true, ok: 'a szülő születése még nincs meg (a lánc a gyökértől jön)' };
  }
  const l = bek.adat.lanc;
  if (l === null) {
    // ⭐⭐ D132 (KV1 (A)): lánc-pont nélkül — a gyermekbeli lánc eleje (mint bárki első eseménye).
    if (bek.elozo !== null || bek.sorszam !== 1) {
      return { rendben: false, ok: 'a lánc-pont nélküli bekapcsolódás a gyermekbeli láncom első eseménye (1. sorszám, előző nélkül)' };
    }
  } else if (bek.elozo !== l?.azonosito || bek.sorszam !== l?.sorszam + 1) {
    return { rendben: false, ok: 'a bekapcsolódás a szülőbeli láncomat a megnevezett eseménye után folytatja (4.5)' };
  }
  // ⭐⭐ D132 (KV8 (A)): a bemondott szülőbeli profil-mezők a szülő születéséé közül valók — többet mondani hazugság (az a
  // gyermek profil-kérését tanúsítás nélkül fedné), kevesebbet szabad (akkor a gyermekben kell tanúsítani — `tagsag.js`).
  const szuloMezok = Array.isArray(szuloSzuletes.adat?.profil) ? szuloSzuletes.adat.profil : [];
  if ((bek.adat.szuloProfil ?? []).some((m) => !szuloMezok.includes(m))) {
    return { rendben: false, ok: 'a bekapcsolódás olyan profil-mezőt mond a szülőének, amit a szülő nem kér (D132 KV8)' };
  }
  return szuloTagsagaEllenorzese(bek.adat.szuloTagsag, bek.szerzo, szuloSzuletes, 'a bekapcsolódó', tar);
}

/**
 * A létrehozó tagsági bizonyítéka a szülőben — a szülő eseményeiből (a legrövidebb lánc, a szülő születése nélkül).
 * @param {Array<Object>} szuloEsemenyek - a szülő eseményei (a születésével)
 * @param {string} szulo - a szülő koino neve
 * @param {string} horgony - a létrehozó horgonya a szülőben (az alapítóé maga a szülő születése)
 * @returns {{horgony: string, lanc: Array<Object>}|null} null, ha a létrehozó nem (bizonyíthatóan) tag
 */
export function szuloTagsagaEpitese(szuloEsemenyek, szulo, horgony) {
  const lanc = tagsagiLanc(tagsagiIndex(szuloEsemenyek, szulo), horgony);
  if (!lanc) return null;
  return { horgony, lanc: lanc.filter((e) => e.tipus !== 'KoinoLetrehozas') };
}

// ===================================
// A SZÜLETÉSEK LÁNCA
// ===================================

/**
 * A koino születéseinek lánca a gyermektől a gyökérig, a `szulo` mutatókon — a tárból és (a beolvasztásnál) a most kapott
 * születésekből. ⭐ Nincs nemzedék-korlát (D106: a koino története nem korlátozható egy rögzített számmal); a kör
 * lehetetlen (minden név a születés lenyomata), az őr mégis megvan.
 * @param {Object} tar - `esemeny(azonosito)`
 * @param {string} koino - a koino neve
 * @param {Map<string, Object>} [kapottak] - a most kapott (még nem tárolt) születések azonosító szerint
 * @returns {Promise<{lanc: Array<Object>, teljes: boolean, hianyzik?: string}>} a `lanc` a gyermektől a gyökér felé
 */
export async function szuletesLanc(tar, koino, kapottak = null) {
  const lanc = [];
  const lattuk = new Set();
  let nev = koino;
  while (azonositoAlaku(nev) && !lattuk.has(nev)) {
    lattuk.add(nev);
    const e = kapottak?.get(nev) ?? await tar?.esemeny?.(nev) ?? null;
    if (!e || !koinoSzuleteseE(e, nev)) return { lanc, teljes: false, hianyzik: nev };
    lanc.push(e);
    nev = typeof e.adat?.szulo === 'string' ? e.adat.szulo : null;
  }
  return { lanc, teljes: true };
}

// ===================================
// ②b — A KOINO-SZABÁLY
// ===================================

// koino neve → a teljes (a tárból — tehát a kapun át — ismert) lánc nézete. ⭐ A lánc a névből következik (minden név a
// születés lenyomata, és a születés a szülő nevét mondja): ha egyszer teljes, nem változik.
const teljesNezetek = new Map();
const NEZET_EMLEK = 64;

/**
 * Melyik eseményt fogadja a koino tára — a koino születéseinek láncából. A teljes lánc nézete megmarad (nem változhat); a
 * hiányos minden kérdésnél újra (a hiányzó születés közben megérkezhet).
 * @param {Object} tar - `esemeny(azonosito)`
 * @param {string} koino
 * @param {Map<string, Object>} [kapottak] - a most kapott (még nem tárolt) születések — ⚠️ ezekkel a nézet nem marad meg
 * @returns {Promise<{koino: string, teljes: boolean, lanc: Array<Object>, szuletesek: Set<string>,
 *   tartozik: function(Object): boolean, jelen: function(Object): boolean}>} a `jelen`: számít-e a koino JELEN rétegében (③)
 */
export async function koinoNezete(tar, koino, kapottak = null) {
  const kesz = !kapottak && teljesNezetek.get(koino);
  if (kesz) return kesz;
  const { lanc, teljes } = await szuletesLanc(tar, koino, kapottak);
  const szuletesek = new Set(lanc.map((e) => e.azonosito));
  // ős neve → a vágása: az óra (a tőle örökölt nemzedék születése) és a lánc-pont (annak a születésnek a szerzője és sorszáma)
  const osok = new Map();
  for (let i = 1; i < lanc.length; i++) {
    // ⭐⭐ D128: a lánc-pont a születést író KÉSZÜLÉK láncán van (`lancKulcsa`).
    osok.set(lanc[i].azonosito, { vagas: lanc[i - 1].ido, lanc: lancKulcsa(lanc[i - 1]), sorszam: lanc[i - 1].sorszam });
  }
  const bekapcsolodok = lancBekapcsolodoi(lanc);
  const nezet = { koino, teljes, lanc, szuletesek, tartozik: (e) => koinohozTartozik(e, koino, szuletesek, osok),
    jelen: (e) => (lanc.length ? jelenbenSzamit(e, lanc, 0, bekapcsolodok) : esemenyKoinoja(e) === koino) };
  if (teljes && !kapottak && lanc.length) {
    if (teljesNezetek.size >= NEZET_EMLEK) teljesNezetek.delete(teljesNezetek.keys().next().value);
    teljesNezetek.set(koino, nezet);
  }
  return nezet;
}

/**
 * ⭐⭐ A KOINO-SZABÁLY: a koino eseménye; a lánc egy születése; vagy egy ős eseménye a vágása előtt.
 * @param {Object} e
 * @param {string} koino
 * @param {Set<string>} szuletesek - a lánc születései
 * @param {Map<string, {vagas: number, lanc: string, sorszam: number}>} osok
 */
export function koinohozTartozik(e, koino, szuletesek, osok) {
  if (!e || typeof e !== 'object') return false;
  const k = esemenyKoinoja(e);
  if (k === koino) return true;
  if (szuletesek.has(e.azonosito)) return true;
  const o = osok.get(k);
  if (!o) return false;
  // ⭐ A létrehozó LÁNCA a lánc-pontja szerint (a sorszám), minden más (⭐⭐ D128: a létrehozó többi készüléke is) az óra szerint.
  if (lancKulcsa(e) === o.lanc) return Number.isSafeInteger(e.sorszam) && e.sorszam < o.sorszam;
  return Number.isSafeInteger(e.ido) && e.ido <= o.vagas;
}

// ===================================
// ③ — A JELEN RÉTEGE: a szerkezet mindenkié, a súly csak a bekapcsolódóké
// ===================================
//
// ⭐⭐ D118/1: súlyt csak a bekapcsolódó hoz. A koino jelen rétegébe a saját eseményei kerülnek, és az ősökéből a SZERKEZET (a
// létrehozások — gondolat, kategória, gondolattípus — és az ellentmondás bizonyítéka) mindenkié, minden más (pont, javaslat,
// szavazat, érték javaslat, állásfoglalás, a tagsági és az identitás-események) CSAK a bekapcsolódóké, a lánc-pontjuk előtt —
// KZ6 (A): a nem bekapcsolódó nyitott javaslata így nem folytatódik. Ami a múlt rétegéé (az ős születése, a döntési csomag, a
// lezárási összegzés, a tagsági csomag), az a jelenbe nem kerül.
//
// ⭐ A BEKAPCSOLÓDÓK nemzedékenként: a létrehozó a SZÜLETÉSÉVEL bekapcsolódik (a születés az ő láncát folytatja — a lánc-pontja a
// születés sorszáma); a többiek bekapcsolódása a ④.

// ⭐⭐ D128 (9.9): a keret mozgása (átadás, átvétel) koinonként él — a gyermek jelenébe nem jön át (a gyermek keretét a saját
// horgonya osztja ki).
// ⭐⭐ D130 (③a): a döntés tömör alakja (KoinonOsszegzes) — mint a lezárási összegzés, a múlt rétegéé.
const JELENBOL_KIZART = new Set(['KoinoLetrehozas', 'DontesiCsomag', 'LezarasiOsszegzes', 'KoinonOsszegzes', 'TagsagiCsomag',
  'KeretAtadas', 'KeretAtvetel']);
const MINDENKIE = new Set(['GondolatLetrehozas', 'Ellentmondas']);

/**
 * A bekapcsolódók nemzedékenként: `[k]` = a `lanc[k + 1]` → `lanc[k]` bekapcsolódás LÁNCAI a lánc-pontjukkal (lánc → az első
 * sorszám, ami már a gyermeké). ⭐ A létrehozó a születésével (a születés sorszáma). ⭐⭐ D128: a lánc a készüléké — egy
 * azonosság minden készüléke a saját bekapcsolódásával hozza a láncát.
 * @param {Array<Object>} lanc - a születések a gyermektől a gyökér felé
 * @param {Map<string, number>} [tobbi] - a legfelső bekapcsolódás további bekapcsolódói (a ③ próbáinak — a bekapcsolódás a ④)
 * @returns {Array<Map<string, number>>}
 */
export function lancBekapcsolodoi(lanc, tobbi = null, esemenyek = null) {
  return lanc.slice(0, -1).map((sz, k) => {
    // ⭐ D119 (A): a létrehozó is elhagyhat (a születése `elhagy`-a — a koino-verzió kártyáira tett pontja nem bekapcsolódik).
    const m = new Map([[lancKulcsa(sz), { pont: sz.sorszam,
      elhagy: new Set(Array.isArray(sz.adat?.elhagy) ? sz.adat.elhagy : []) }]]);
    // ⭐⭐ ④a: a BEKAPCSOLÓDÁSOK (a gyermek eseményei a bemenetből) — a lánc-pont a bekapcsolódás sorszáma (az előtte lévő
    // szülőbeli eseményeit hozza), és az elhagyott entitásokra a hozott pont nem jön (KZ3 (A)).
    for (const e of esemenyek ?? []) {
      if (!bekapcsolodasE(e) || esemenyKoinoja(e) !== sz.azonosito || e.adat?.szulo !== lanc[k + 1].azonosito) continue;
      if (m.has(lancKulcsa(e))) continue;   // a létrehozó a születésével bekapcsolódott; egy láncnak egy bekapcsolódása számít
      m.set(lancKulcsa(e), { pont: e.sorszam, elhagy: new Set(Array.isArray(e.adat.elhagy) ? e.adat.elhagy : []) });
    }
    if (k === 0 && tobbi) {
      for (const [l, pont] of tobbi) if (!m.has(l)) m.set(l, { pont, elhagy: new Set() });
    }
    return m;
  });
}

/** Melyik nemzedék (`lanc` indexe, `i` után) a `k` nevű koino — -1, ha egyik sem. */
function nemzedeke(lanc, i, k) {
  for (let n = i + 1; n < lanc.length; n++) if (lanc[n].azonosito === k) return n;
  return -1;
}

/**
 * ⭐⭐ D118 (⑤b): a `lanc[i]` koinoban a szerző LÁNCÁNAK része-e az esemény — a koino saját eseménye igen; az ősé, ha a
 * szerzője minden nemzedéken át bekapcsolódott, és az esemény a lánc-pontja előtt van (a hozott előtag). ⛔ A nem bekapcsolódó
 * ős-eseménye NEM: az a múlt szerkezete, a gyermekbeli lánca külön indul (4.5: „a beköltözés a láncom első eseménye ott”) —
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
  const j = nemzedeke(lanc, i, k);
  if (j < 0) return false;
  for (let m = i; m < j; m++) if (!bekapcsolodok[m]?.get(lancKulcsa(e))) return false;
  return Number.isSafeInteger(e.sorszam) && e.sorszam < bekapcsolodok[j - 1].get(lancKulcsa(e)).pont;
}

/**
 * ⭐⭐ D118 (⑤b): A SZERZŐ LÁNCA EGY KOINOBAN, a tár szerint — melyik esemény tartozik hozzá (`tagja`: `lancbanVan`), melyik
 * számít a kiosztásba (`szamit`: a jelen réteg — `jelenbenSzamit`; a kizárt típusok és az elhagyott pontok nélkül), és melyik
 * HOZOTT (`hozott`: más koinoé — a kiosztásban a számított összeggel, mint a szabály-rétegben). A `kulcs` a nézet lenyomata
 * (a gyorsítótár ehhez köt: ha a szerző azóta bekapcsolódott, más a lánca). Szülő nélküli (és régi alakú) koinoban a koino saját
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
 * ⭐⭐ Számít-e az esemény a `lanc[i]` koino JELEN rétegében? A koino saját eseménye igen; az ősé, ha szerkezet, vagy ha a
 * szerzője minden nemzedéken át bekapcsolódott, és az esemény a lánc-pontja előtt van (`e.sorszam` < a pont annál a
 * bekapcsolódásnál, ahol az ős eseményéből a következő nemzedékbe lépett).
 * @param {Object} e
 * @param {Array<Object>} lanc
 * @param {number} i - melyik nemzedék jelene (0: maga a koino)
 * @param {Array<Map<string, number>>} bekapcsolodok - `lancBekapcsolodoi`
 */
export function jelenbenSzamit(e, lanc, i, bekapcsolodok) {
  if (!e || typeof e !== 'object') return false;
  const k = esemenyKoinoja(e);
  if (k === lanc[i]?.azonosito) return true;
  const j = nemzedeke(lanc, i, k);
  if (j < 0 || JELENBOL_KIZART.has(e.tipus)) return false;
  if (MINDENKIE.has(e.tipus)) return true;
  // ⭐ D118 (⑤b): a súly a szerző LÁNCÁN van (a hozott előtag — `lancbanVan`), egy szabállyal a lánc-véggel és a lánc-gyökérrel.
  if (!lancbanVan(e, lanc, i, bekapcsolodok)) return false;
  // ⭐ KZ3 (A): amit a bekapcsolódó a bekapcsolódásakor elhagyott, arra a hozott pontja nem jön (egyik nemzedéken át sem).
  if (e.tipus === 'TudatpontRendezes') {
    for (let m = i; m < j; m++) if (bekapcsolodok[m].get(lancKulcsa(e)).elhagy.has(e.adat?.entitas)) return false;
  }
  return true;
}
