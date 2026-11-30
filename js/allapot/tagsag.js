// js/allapot/tagsag.js

// Felelősség: A TAGSÁG (1. lépcső) TISZTA SZÁMÍTÁSA (D56, D59, D93) — egy esemény-halmazból, SZINKRON, EGY HELYEN.
// A szabály-réteg (D93/1: a döntésben csak az ellenőrzött tag számít), a tagsági csomag (D93/2) ellenőrzése és az
// `identitas.js` tár-alapú kérdése (`tagE`) mind ezt hívja — egy szabály, egy forrás (a „két másolat” csapdája ellen).
//
// ===== A SZABÁLY =====
//
//   · ALAPÍTÓ (a rekurzió alapesete, mélység 0): a koino létrehozója (a horgonya maga a `KoinoLetrehozas`), vagy akit a
//     létrehozás az `alapitok` közt megnevez, és a `Belepes`-e erre hivatkozik (`adat.alapitas`);
//   · TAG: a `Belepes`-e szeletében van egy ÉRVÉNYES meghívás egy TAGTÓL — a meghívás neki szól (`kit` = a horgony
//     szerzője), nem önmagáé, a meghívó horgonya (`sajatBelepes`) a meghívás szerzőjéé; ⭐ D93/5: ha a koino profil-
//     mezőket vár, a meghívás megnevezi a profil lenyomatát, és a tagnak van ilyen `Profil` eseménye;
//   · ⭐ a LEGRÖVIDEBB lánc számít, és legfeljebb `MELYSEG_KORLAT` mély (D59, D93/2, D113 — a „végtelen”: a bizonyíték
//     így felülről korlátos; a mélyen ülő becsületes tag egy közelebbi tag ingyenes meghívásával rövidít — 63. mérés).
//
// ⚠️ A hiány nem vád (D19): ha a lánc egy eseménye hiányzik, „nem ellenőrizhető”, nem „nem tag”. A kör nem szül tagságot.
//
// ===== A TAGSÁGI CSOMAG (D93/2) =====
//
// A tag a SAJÁT azonosság-szeletébe tesz egy aláírt csomagot a legrövidebb lánca eseményeinek másolatával az alapítóig
// (a D85 T3 döntési csomag mintája). A kapu ellenőrzi (`tagsagiCsomagEllenorzese`: minden belső esemény hiteles, egy
// koinoé, és a lánc ezen a szabályon tagságot ad), az index a tartalmát is beolvassa — így a tagság a lánc ősei
// szeleteinek tartása nélkül is számítható.
//
// Használják: a szabály-réteg (`szabalyok.js`), az `identitas.js`, a kapu (`esemenyTar.js`), a művelet-réteg (a
// csomag kiadása), a próbák.

import { esemenyEllenorzese, azonositoAlaku, esemenyKoinoja, koinoSzuleteseListabol, tanusitvanyKereso, lancKulcsa }
  from '../esemeny/esemeny.js';

/**
 * A meghívási lánc legnagyobb mélysége (D59 biztonsági szelepe — a bizonyíték hosszának őre). ⭐ D113 (Csaba,
 * 2026-10-19 — a D106 (A) szabálya): 256. A korlát a LEGMÉLYEBB tagnál dönt, nem az átlagnál (78. mérés): véletlen
 * meghívónál a fa magassága e·ln n, a 64-et a legmélyebb tag már ~1,3·10^11 tagnál elérte volna (az emberiség ~13-szoros),
 * a 256-ot a koino saját határáig (2^128) sem éri el (~234; aktív meghívóknál ~156). A 2. lépcső szúrópróbájának útja is
 * ezt használja (`identitas.js` `seta`). ⚠️ Állapotot befolyásoló állandó (D66).
 */
export const MELYSEG_KORLAT = 256;
export const TAGSAGI_CSOMAG = 'TagsagiCsomag';
export const PROFIL = 'Profil';
/** Egy tagsági csomagban legfeljebb ennyi esemény (lépésenként a belépés, a meghívás, a profil + a gyökér). */
export const CSOMAG_ESEMENY_KORLAT = 3 * (MELYSEG_KORLAT + 1) + 2;

// ⭐⭐ D118 (④a): a BEKAPCSOLÓDÁS is a lánc része — a gyermekben a bekapcsolódó horgonya, és tagságot ad (a szülőbeli tagsága —
// ⭐⭐ D132 (KV1 (A)): bármikori, nem csak a vágáskori —; a kapu a szülő születésével ellenőrzi, `koinoLanc.js` `bekapcsolodasEllenorzese`).
export const LANC_TIPUSOK = new Set(['KoinoLetrehozas', 'Belepes', 'Meghivas', PROFIL, 'Bekapcsolodas']);
/** Az azonosság-horgonyok típusai: a koino születése (az alapítóé), a belépés, és a bekapcsolódás (a bekapcsolódóé — D118). */
export const HORGONY_TIPUSOK = new Set(['KoinoLetrehozas', 'Belepes', 'Bekapcsolodas']);

/**
 * A TAGSÁGI INDEX egy esemény-halmazból (egy koinoé): a horgonyok, a horgonyonkénti meghívások és profilok — a
 * tagsági csomagok TARTALMÁVAL együtt (azokat a kapu már ellenőrizte).
 * @param {Array<Object>} esemenyek
 * @param {string|null} [koino] - ha nincs megadva, az első `KoinoLetrehozas` koinoja
 */
export function tagsagiIndex(esemenyek, koino = null) {
  const idx = { koino: null, koinoAzonosito: koino, horgonyok: new Map(), meghivasok: new Map(), profilok: new Map(),
    szerzoHorgonyai: new Map(), memo: new Map() };
  const lista = Array.isArray(esemenyek) ? esemenyek : [];
  const csomagokbol = lista.flatMap((e) => (e?.tipus === TAGSAGI_CSOMAG && Array.isArray(e.adat?.lanc)
    ? e.adat.lanc.slice(0, CSOMAG_ESEMENY_KORLAT) : []));
  // ⭐⭐ D118/2: a koino születése EGY szabállyal (`koinoSzuleteseListabol` — az állapot, a kapu és a belépő tér is ezt
  // hívja). Lenyomat-nevű koinonál csak az az esemény lehet, amelyiknek az azonosítója maga a név: egy második, azonos
  // nevű születés nem veheti át az alapító helyét (a lelet — eddig a lista ELSŐ születése lett az alapító).
  const szuletes = koinoSzuleteseListabol([...lista, ...csomagokbol], idx.koinoAzonosito);
  if (!idx.koinoAzonosito) idx.koinoAzonosito = szuletes ? esemenyKoinoja(szuletes) : null;
  idx.koino = szuletes;
  const felvesz = (e) => {
    if (!e || typeof e !== 'object' || esemenyKoinoja(e) !== idx.koinoAzonosito) return;
    if (e.tipus === 'KoinoLetrehozas') {
      if (e !== szuletes && e.azonosito !== szuletes?.azonosito) return;   // nem a koino születése: nem horgony
      idx.horgonyok.set(e.azonosito, e);
      szerzohoz(idx, e.szerzo, e.azonosito);
    } else if (e.tipus === 'Belepes' || e.tipus === 'Bekapcsolodas') {
      idx.horgonyok.set(e.azonosito, e);
      szerzohoz(idx, e.szerzo, e.azonosito);
    } else if (e.tipus === 'Meghivas' && typeof e.entitas === 'string') {
      const l = idx.meghivasok.get(e.entitas) ?? new Map();
      l.set(e.azonosito, e);
      idx.meghivasok.set(e.entitas, l);
    } else if (e.tipus === PROFIL && typeof e.entitas === 'string' && typeof e.adat?.lenyomat === 'string') {
      const p = idx.profilok.get(e.entitas) ?? new Map();
      p.set(e.adat.lenyomat, e);
      idx.profilok.set(e.entitas, p);
    }
  };
  for (const e of lista) {
    if (e?.tipus === TAGSAGI_CSOMAG && Array.isArray(e.adat?.lanc)) for (const b of e.adat.lanc.slice(0, CSOMAG_ESEMENY_KORLAT)) felvesz(b);
    else felvesz(e);
  }
  return idx;
}

// ===================================
// ⭐⭐ D128 (9.9): A LÁNC ALAPJA — melyik készülék kapja a koino keretét
// ===================================
//
// Egy azonosság több készülékkel ír; a tudatpont-keret készülékenként osztott (KU1 (B)). Az ALAP — a koino teljes kerete —
// annak a láncnak jár, amelyik az azonosság HORGONYÁT írta ebben a koinoban (a belépés, a születés, a bekapcsolódás); minden más
// láncé 0, és az átvétellel kap (9.9). ⭐ Ha több horgony van (pl. két készülékről lépett be), a LEGKORÁBBI (idő, holtversenyben a
// kisebb azonosító) — EGY szabály a szabály-rétegnek és a műveletnek (`lancGyoker.js` `lancAlapjai`).

/** Az azonosság alap-horgonya a horgony-eseményei közül (a legkorábbi) — vagy null. */
export function alapHorgony(horgonyEsemenyek) {
  let h = null;
  for (const e of horgonyEsemenyek ?? []) {
    if (!e || !HORGONY_TIPUSOK.has(e.tipus)) continue;
    if (!h || e.ido < h.ido || (e.ido === h.ido && e.azonosito < h.azonosito)) h = e;
  }
  return h;
}

/**
 * Egy azonosság láncainak ALAPJAI adatként (⛔ D123 PR2: nem beadott függvény — a mag maga számol belőle): a koino kerete és a
 * horgony lánca (null, ha nem ismert — akkor mindegyik láncé a koino kerete: a tagság nélküli pont úgysem számít — D93/1).
 * @returns {{keret: number, horgonyLanca: string|null}}
 */
export function azonossagAlapjai(idx, szerzo, keret) {
  const h = alapHorgony((idx.szerzoHorgonyai.get(szerzo) ?? []).map((az) => idx.horgonyok.get(az)));
  return { keret, horgonyLanca: h ? lancKulcsa(h) : null };
}

/** Egy lánc alapja az azonosság alapjaiból (`azonossagAlapjai`, `lancGyoker.js` `lancAlapjai`). */
export function alapokAlapja(alapok, lanc) {
  if (!alapok) return 0;
  return alapok.horgonyLanca === null || alapok.horgonyLanca === undefined || lanc === alapok.horgonyLanca ? alapok.keret : 0;
}

function szerzohoz(idx, szerzo, az) {
  const l = idx.szerzoHorgonyai.get(szerzo) ?? [];
  if (!l.includes(az)) l.push(az);
  idx.szerzoHorgonyai.set(szerzo, l);
}

/** Vár-e a koino profil-mezőket (D28/3, D93/5)? */
export function profilKell(idx) {
  const p = idx.koino?.adat?.profil;
  return Array.isArray(p) && p.length > 0;
}

/**
 * ⭐⭐ D132 (KV8 (A)): a bekapcsolódó szülőbeli tagsága FEDI-e a gyermek profil-kérését — a gyermek minden kötelező mezőjét a szülő
 * is kérte (a bekapcsolódás `szuloProfil`-ja — a kapu a szülő születésével nézte, hogy nem mond többet). Ha igen, a szülőbeli
 * meghívása már ezekkel a mezőkkel tanúsította a profilját.
 */
export function szuloProfilFedi(idx, bekapcsolodas) {
  const kert = idx.koino?.adat?.profil ?? [];
  const mondott = Array.isArray(bekapcsolodas?.adat?.szuloProfil) ? bekapcsolodas.adat.szuloProfil : [];
  return kert.every((m) => mondott.includes(m));
}

/**
 * ⭐ TAG-E AZ, AKINEK EZ A HORGONYA? — a legrövidebb érvényes lánc (`MELYSEG_KORLAT`-ig).
 * @returns {{igen: boolean, ok: string, ellenorizheto: boolean, melyseg?: number, meghivas?: Object}}
 */
export function horgonyTagsaga(idx, horgony, folyamatban = new Set()) {
  if (idx.memo.has(horgony)) return idx.memo.get(horgony);
  if (folyamatban.has(horgony)) return { igen: false, ok: 'kör a meghívási láncban', ellenorizheto: true, kor: true };
  folyamatban.add(horgony);
  try {
    const e = idx.horgonyok.get(horgony);
    if (!e) return veg(idx, horgony, { igen: false, ok: 'nem ellenőrizhető: hiányzik a horgony-esemény', ellenorizheto: false });
    if (e.tipus === 'KoinoLetrehozas') {
      return veg(idx, horgony, idx.koino && e.azonosito === idx.koino.azonosito
        ? { igen: true, ok: 'a koino létrehozója', ellenorizheto: true, melyseg: 0 }
        : { igen: false, ok: 'más koino létrehozása', ellenorizheto: true });
    }
    // ⭐⭐ D118 (④a), D132 (KV1 (A)): a bekapcsolódás TAG — a szülő tagja, aki bekapcsolódott (a bizonyítékát a kapu nézte).
    // ⭐⭐ D132 (KV8 (A)) — Csaba: a szigorúbb felvételt „a csatlakozásnál, kell megtennie, mindenkinek”: ha a gyermek profilt kér,
    // és a szülő nem kérte ugyanazokat a mezőket, a bekapcsolódó úgy lesz tag, mint egy belépő — egy tag meghívásával, ami a
    // profilját tanúsítja (a meghívás a bekapcsolódás szeletébe szól; lent, a meghívások ciklusa).
    if (e.tipus === 'Bekapcsolodas' && (!profilKell(idx) || szuloProfilFedi(idx, e))) {
      return veg(idx, horgony, { igen: true, ok: 'bekapcsolódott (a szülő tagja)', ellenorizheto: true, melyseg: 0 });
    }
    if (e.tipus !== 'Belepes' && e.tipus !== 'Bekapcsolodas') {
      return veg(idx, horgony, { igen: false, ok: 'a horgony nem belépés', ellenorizheto: true });
    }
    // Alapító (a létrehozás megnevezte, a belépése erre hivatkozik)?
    if (typeof e.adat?.alapitas === 'string') {
      if (!idx.koino || idx.koino.azonosito !== e.adat.alapitas) {
        if (!idx.koino) return veg(idx, horgony, { igen: false, ok: 'nem ellenőrizhető: hiányzik a koino létrehozása', ellenorizheto: false });
      } else if (Array.isArray(idx.koino.adat?.alapitok) && idx.koino.adat.alapitok.includes(e.szerzo)) {
        return veg(idx, horgony, { igen: true, ok: 'alapító', ellenorizheto: true, melyseg: 0 });
      }
    }
    // A meghívások — a legrövidebb érvényes lánc.
    let legjobb = null;
    let nemEllenorizheto = false;
    let kor = false;
    const kellProfil = profilKell(idx);
    for (const m of (idx.meghivasok.get(horgony) ?? new Map()).values()) {
      if (m.adat?.kit !== e.szerzo || m.szerzo === e.szerzo) continue;
      if (kellProfil) {
        const l = m.adat?.profil;
        if (typeof l !== 'string') continue;                         // a meghívó nem tanúsította a profilt
        if (!idx.profilok.get(horgony)?.has(l)) { nemEllenorizheto = true; continue; }
      }
      const ah = m.adat?.sajatBelepes;
      if (typeof ah !== 'string') continue;
      const ae = idx.horgonyok.get(ah);
      if (!ae) { nemEllenorizheto = true; continue; }
      if (ae.szerzo !== m.szerzo) continue;
      const r = horgonyTagsaga(idx, ah, folyamatban);
      if (r.kor) kor = true;
      if (!r.ellenorizheto) nemEllenorizheto = true;
      if (!r.igen) continue;
      const melyseg = r.melyseg + 1;
      if (melyseg > MELYSEG_KORLAT) continue;
      if (!legjobb || melyseg < legjobb.melyseg) legjobb = { igen: true, ok: 'tag hívta be (' + melyseg + '. szint)', ellenorizheto: true, melyseg, meghivas: m };
    }
    const ered = legjobb ?? { igen: false, ellenorizheto: !nemEllenorizheto,
      ok: nemEllenorizheto ? 'nem ellenőrizhető: a meghívási lánc egy része hiányzik'
        : e.tipus === 'Bekapcsolodas' ? 'bekapcsolódott, de a koino profilt kér, amit a szülő nem — egy tag tanúsítása (meghívása) kell (D132 KV8)'
          : 'nincs érvényes meghívása tagtól' };
    // ⚠️ Ami egy kör közepén született „nem”, az nem végleges (egy másik úton lehet „igen”) — azt nem jegyezzük meg.
    if (kor && !ered.igen) return { ...ered, kor: true };
    return veg(idx, horgony, ered);
  } finally {
    folyamatban.delete(horgony);
  }
}

function veg(idx, horgony, ered) {
  idx.memo.set(horgony, ered);
  return ered;
}

/**
 * Tag-e a SZERZŐ? — bármelyik horgonya (a koino létrehozása vagy egy belépése) tagságot ad; a legrövidebb számít.
 * @returns {{igen: boolean, ok: string, ellenorizheto: boolean, horgony?: string, melyseg?: number}}
 */
export function szerzoTagsaga(idx, szerzo) {
  const horgonyok = idx.szerzoHorgonyai.get(szerzo) ?? [];
  let legjobb = null;
  let nemEllenorizheto = horgonyok.length === 0 ? false : false;
  for (const h of horgonyok) {
    const r = horgonyTagsaga(idx, h);
    if (r.igen && (!legjobb || r.melyseg < legjobb.melyseg)) legjobb = { ...r, horgony: h };
    if (!r.ellenorizheto) nemEllenorizheto = true;
  }
  if (legjobb) return legjobb;
  if (!horgonyok.length) return { igen: false, ok: 'nem ellenőrizhető: nincs ismert belépése', ellenorizheto: false };
  return { igen: false, ok: nemEllenorizheto ? 'nem ellenőrizhető: a meghívási lánc egy része hiányzik' : 'nem tag',
    ellenorizheto: !nemEllenorizheto };
}

/**
 * A legrövidebb tagsági lánc eseményei (a csomaghoz): a horgonytól az alapítóig — lépésenként a belépés, a meghívás
 * és (ha kell) a profil; a végén az alapító horgonya és a koino létrehozása. Ha nem tag, null.
 */
export function tagsagiLanc(idx, horgony) {
  const ki = [];
  let h = horgony;
  for (let lepes = 0; lepes <= MELYSEG_KORLAT + 1; lepes++) {
    const r = horgonyTagsaga(idx, h);
    if (!r.igen) return null;
    const e = idx.horgonyok.get(h);
    ki.push(e);
    if (r.melyseg === 0) {
      if ((e.tipus === 'Belepes' || e.tipus === 'Bekapcsolodas') && idx.koino) ki.push(idx.koino);
      return [...new Map(ki.map((x) => [x.azonosito, x])).values()];
    }
    ki.push(r.meghivas);
    if (profilKell(idx)) ki.push(idx.profilok.get(h).get(r.meghivas.adat.profil));
    h = r.meghivas.adat.sajatBelepes;
  }
  return null;
}

/**
 * ⭐ A TAGSÁGI CSOMAG ELLENŐRZÉSE (a kapu hívja): a csomag a SZERZŐ saját azonosság-szeletébe szól (`entitas` = az ő
 * horgonya), minden belső esemény hiteles (aláírás), ugyanannak a koinonak a lánc-típusa, és a lánc EZEN a szabályon
 * tagságot ad a horgonynak. Egy hamis belső esemény az egészet elveti.
 * ⭐⭐ D128: a belső események készülék-tanúsítványa a csomagból (a láncok első eseményei) vagy az `alap`-ból (a kapu: a tár).
 * @param {Object} esemeny
 * @param {Object|Function|null} [alap]
 * @returns {Promise<{rendben: boolean, ok?: string, melyseg?: number}>}
 */
export async function tagsagiCsomagEllenorzese(esemeny, alap = null) {
  const lanc = esemeny?.adat?.lanc;
  if (!Array.isArray(lanc) || !lanc.length || lanc.length > CSOMAG_ESEMENY_KORLAT) return { rendben: false, ok: 'hibás tagsági csomag' };
  if (!azonositoAlaku(esemeny.entitas)) return { rendben: false, ok: 'a tagsági csomag a horgonyhoz szól' };
  const kereso = await tanusitvanyKereso(lanc, alap, Array.isArray(esemeny.adat?.tanusitvanyok) ? esemeny.adat.tanusitvanyok.slice(0, CSOMAG_ESEMENY_KORLAT) : []);
  for (const b of lanc) {
    if (!b || typeof b !== 'object' || !LANC_TIPUSOK.has(b.tipus) || esemenyKoinoja(b) !== esemenyKoinoja(esemeny)) {
      return { rendben: false, ok: 'a tagsági csomagban idegen esemény' };
    }
    const al = await esemenyEllenorzese(b, { tanusitvany: kereso });
    if (!al.rendben) return { rendben: false, ok: 'a tagsági csomag egy eseménye nem hiteles: ' + al.ok };
  }
  const idx = tagsagiIndex(lanc, esemeny.koino);
  const h = idx.horgonyok.get(esemeny.entitas);
  if (!h || h.szerzo !== esemeny.szerzo) return { rendben: false, ok: 'a tagsági csomag csak a saját azonosság-szeletbe szólhat' };
  const r = horgonyTagsaga(idx, esemeny.entitas);
  if (!r.igen) return { rendben: false, ok: 'a tagsági csomag nem ad tagságot: ' + r.ok };
  return { rendben: true, melyseg: r.melyseg };
}
