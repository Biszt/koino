// meres/koinoLancProba.js — ⭐⭐ D118 (a bekapcsolódás ②a): a sarj létrejötte és a létrejöttek lánca
//
// Azt bizonyítja, hogy egy koino a tövére épülhet, és ezt bárki ellenőrizheti a két létrejöttéből: a sarj létrejötte a
// létrehozó tagsági bizonyítékát hozza a tőben (KZ2), a zárt tőnek csak zárt sarja lehet (D118/5), és a kapu a
// hamisat — a nem tag létrehozót, az átírt vagy idegen bizonyítékot — elveti. ⭐ A létrejöttek lánca a gyökértől jön: a
// beolvasztás a kapott létrejöttekből és a tárból együtt követi, és a koino töveinek létrejöttét (más koino-névvel) is beveszi
// — ami nincs a láncon, az idegen marad.

import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { probaGyujtemeny, ujEember, tesztKeszulek } from './probaFuttato.js';
import { esemenyEllenorzese, esemenyLetrehozasa } from '../js/esemeny/esemeny.js';
import { esemenyTarNyitasa } from '../js/tar/fajlTar.js';
import { esemenyMentese } from '../js/tar/esemenyTar.js';
import { beolvasztas } from '../js/csere/csere.js';
import {
  sarjLetrejotteEllenorzese, toveTagsagaEpitese, letrejotteLanc, sarjLetrejotteE, koinoNezete
} from '../js/allapot/koinoLanc.js';
import { egyeztetettEsemenyek, GYOKER_KULCS } from '../js/csere/szeletEgyeztetes.js';

const { proba, futtatas } = probaGyujtemeny('A sarj létrejötte és a létrejöttek lánca (D118 ②a)');

// ===== SEGÉDEK =====

/** Egy új alakú koino (a neve a létrejötte lenyomata) — az alapító utána a koino nevén ír. */
async function ujKoino(alapito, { zart = true, nev = 'Tő' } = {}) {
  alapito.koinotValt('');
  const sz = await alapito.tesz('KoinoLetrehozas', { nev, leiras: null, alapitok: [], zart });
  alapito.koinotValt(sz.azonosito);
  return sz;
}

/** A sarj létrejötte: `ki` írja alá, a tő `P`, a bizonyíték `toveTagsag`. */
async function sarjLetrejotte(ki, P, toveTagsag, { zart = true, nev = 'Sarj' } = {}) {
  const vissza = P;
  ki.koinotValt('');
  const e = await ki.tesz('KoinoLetrehozas', { nev, leiras: null, alapitok: [], zart, tove: P, toveTagsag });
  ki.koinotValt(vissza);
  return e;
}

async function ujTar(koino) {
  return esemenyTarNyitasa(koino, await mkdtemp(join(tmpdir(), 'koino-koinolanc-')));
}

/** A tagság a tőben: belép, az alapító meghívja. */
async function meghivott(alapito, sz) {
  const tag = await ujEember(sz.azonosito);
  const be = await tag.tesz('Belepes', {});
  const m = await alapito.tesz('Meghivas', { kit: tag.szerzo, sajatBelepes: sz.azonosito }, undefined, { entitas: be.azonosito });
  return { tag, be, m };
}

// ===================================
// 1. A KAPU — a tő létrejöttével együtt
// ===================================

proba('⭐⭐ D118 (②a): az alapító sarja a kapun — a tő létrejötte nélkül nem (de nem végleg), vele igen', async () => {
  const alapito = await ujEember('');
  const sz = await ujKoino(alapito);
  const gy = await sarjLetrejotte(alapito, sz.azonosito, { horgony: sz.azonosito, lanc: [] });
  const tar = await ujTar(gy.azonosito);
  const elotte = await esemenyMentese(tar, gy);
  if (elotte.mentve || !elotte.hianyzik || !/tő létrejötte még nincs meg/.test(elotte.ok)) return false;
  return (await esemenyMentese(tar, sz)).mentve === true && (await esemenyMentese(tar, gy)).mentve === true
    && sarjLetrejotteE(gy) && !sarjLetrejotteE(sz);
});

proba('⛔ D118/5: a ZÁRT tőnek csak zárt sarja lehet — a nyílt tőnek nyílt is', async () => {
  const alapito = await ujEember('');
  const zart = await ujKoino(alapito, { zart: true });
  const nyiltGy = await sarjLetrejotte(alapito, zart.azonosito, { horgony: zart.azonosito, lanc: [] }, { zart: false });
  const z = await sarjLetrejotteEllenorzese(nyiltGy, zart);
  const masik = await ujEember('');
  const nyilt = await ujKoino(masik, { zart: false });
  const nyiltGy2 = await sarjLetrejotte(masik, nyilt.azonosito, { horgony: nyilt.azonosito, lanc: [] }, { zart: false });
  return !z.rendben && /zárt tőnek csak zárt sarja/.test(z.ok)
    && (await sarjLetrejotteEllenorzese(nyiltGy2, nyilt)).rendben === true;
});

// ===================================
// 2. KZ2 — a létrehozó a tő tagja
// ===================================

proba('⭐⭐ KZ2: a meghívott TAG sarja a kapun — a bizonyíték a tő eseményeiből épül (a tő létrejötte nélkül)', async () => {
  const alapito = await ujEember('');
  const sz = await ujKoino(alapito);
  const { tag, be, m } = await meghivott(alapito, sz);
  const bizonyitek = toveTagsagaEpitese([sz, be, m], sz.azonosito, be.azonosito);
  if (!bizonyitek || bizonyitek.lanc.some((e) => e.tipus === 'KoinoLetrehozas') || bizonyitek.lanc.length !== 2) return false;
  const gy = await sarjLetrejotte(tag, sz.azonosito, bizonyitek);
  const r = await sarjLetrejotteEllenorzese(gy, sz);
  return r.rendben === true && r.melyseg === 1;
});

proba('⛔ KZ2: aki csak BELÉPETT (senki nem hívta meg), az nem hozhat létre sarjat — se az építő, se a kapu nem engedi', async () => {
  const alapito = await ujEember('');
  const sz = await ujKoino(alapito);
  const idegen = await ujEember(sz.azonosito);
  const be = await idegen.tesz('Belepes', {});
  const epito = toveTagsagaEpitese([sz, be], sz.azonosito, be.azonosito);
  const gy = await sarjLetrejotte(idegen, sz.azonosito, { horgony: be.azonosito, lanc: [be] });
  const r = await sarjLetrejotteEllenorzese(gy, sz);
  return epito === null && !r.rendben && /nem tagja a tőnek/.test(r.ok);
});

proba('⛔ KZ2: a HAMIS bizonyíték elbukik — átírt esemény, más horgonya, a tő létrejötte vagy egy idegen koino eseménye a láncban',
  async () => {
    const alapito = await ujEember('');
    const sz = await ujKoino(alapito);
    const { tag, be, m } = await meghivott(alapito, sz);
    const jo = toveTagsagaEpitese([sz, be, m], sz.azonosito, be.azonosito);
    // (a) átírt esemény: a meghívás adata más, az aláírás a régi
    const atirt = { ...m, adat: { ...m.adat, kit: alapito.szerzo } };
    const a = await sarjLetrejotteEllenorzese(await sarjLetrejotte(tag, sz.azonosito, { horgony: be.azonosito, lanc: [be, atirt] }), sz);
    // (b) a TAG bizonyítéka egy idegen létrehozóval
    const nemTag = await ujEember(sz.azonosito);
    const b = await sarjLetrejotteEllenorzese(await sarjLetrejotte(nemTag, sz.azonosito, jo), sz);
    // (c) a tő létrejötte a láncban
    const c = await sarjLetrejotteEllenorzese(await sarjLetrejotte(tag, sz.azonosito, { ...jo, lanc: [...jo.lanc, sz] }), sz);
    // (d) egy másik koino eseménye
    const masAlapito = await ujEember('');
    const mas = await ujKoino(masAlapito, { nev: 'Más' });
    const masBe = await (await ujEember(mas.azonosito)).tesz('Belepes', {});
    const d = await sarjLetrejotteEllenorzese(await sarjLetrejotte(tag, sz.azonosito, { ...jo, lanc: [...jo.lanc, masBe] }), sz);
    // ⚠️ A jó bizonyíték ugyanígy átmegy (különben egy mindent elvető kapu is zöld lenne).
    const ok = (await sarjLetrejotteEllenorzese(await sarjLetrejotte(tag, sz.azonosito, jo), sz)).rendben;
    return ok === true && !a.rendben && /nem hiteles/.test(a.ok) && !b.rendben && /horgonya nem a létrehozóé/.test(b.ok)
      && !c.rendben && /idegen esemény/.test(c.ok) && !d.rendben && /idegen esemény/.test(d.ok);
  });

// ===================================
// 3. AZ ALAK
// ===================================

proba('⛔ D118 (②a): a tő csak új alakú létrejöttén állhat, a bizonyítékával — az alak a kapun (aláírás után is)', async () => {
  const kp = await tesztKeszulek();
  const alap = { tipus: 'KoinoLetrehozas', elozo: null, sorszam: 1 };
  const P = 'A'.repeat(43);
  const adat = (tobbi) => ({ nev: 'X', leiras: null, alapitok: [], zart: true, ...tobbi });
  const ell = async (leiras) => (await esemenyEllenorzese(await esemenyLetrehozasa(leiras, kp)));
  const regiAlak = await ell({ ...alap, koino: 'regi', adat: adat({ tove: P, toveTagsag: { horgony: P, lanc: [] } }) });
  const nemNev = await ell({ ...alap, koino: '', adat: adat({ tove: 'rövid', toveTagsag: { horgony: P, lanc: [] } }) });
  const nincsBizonyitek = await ell({ ...alap, koino: '', adat: adat({ tove: P }) });
  const csakBizonyitek = await ell({ ...alap, koino: '', adat: adat({ toveTagsag: { horgony: P, lanc: [] } }) });
  const jo = await ell({ ...alap, koino: '', adat: adat({ tove: P, toveTagsag: { horgony: P, lanc: [] } }) });
  return !regiAlak.rendben && /új alakú létrejötte/.test(regiAlak.ok) && !nemNev.rendben && !nincsBizonyitek.rendben
    && /tagsági bizonyítékát/.test(nincsBizonyitek.ok) && !csakBizonyitek.rendben && /tövet megnevező/.test(csakBizonyitek.ok)
    && jo.rendben === true;
});

// ===================================
// 4. A LÁNC ÉS A BEOLVASZTÁS
// ===================================

/** Három szint ugyanattól az embertől: G → P → C. */
async function haromSzint() {
  const ember = await ujEember('');
  const G = await ujKoino(ember, { nev: 'Tő töve' });
  const P = await sarjLetrejotte(ember, G.azonosito, { horgony: G.azonosito, lanc: [] }, { nev: 'Tő' });
  const C = await sarjLetrejotte(ember, P.azonosito, { horgony: P.azonosito, lanc: [] }, { nev: 'Sarj' });
  return { ember, G, P, C };
}

proba('⭐ D118 (②a): a létrejöttek lánca a sarjtól a gyökérig — teljes, vagy kimondja, melyik hiányzik', async () => {
  const { G, P, C } = await haromSzint();
  const tar = await ujTar(C.azonosito);
  for (const e of [G, P, C]) if (!(await esemenyMentese(tar, e)).mentve) return false;
  const l = await letrejotteLanc(tar, C.azonosito);
  const csonka = await letrejotteLanc(await ujTar(C.azonosito), C.azonosito, new Map([[C.azonosito, C], [G.azonosito, G]]));
  return l.teljes && l.lanc.map((e) => e.azonosito).join() === [C, P, G].map((e) => e.azonosito).join()
    && !csonka.teljes && csonka.hianyzik === P.azonosito && csonka.lanc.length === 1;
});

proba('⭐⭐ D118 (②a): a beolvasztás a lánc létrejötteit akármilyen sorrendből a gyökértől veszi be — az idegen létrejöttét nem',
  async () => {
    const { G, P, C } = await haromSzint();
    const idegenAlapito = await ujEember('');
    const idegen = await ujKoino(idegenAlapito, { nev: 'Idegen' });
    const tar = await ujTar(C.azonosito);
    const r = await beolvasztas(tar, [C, idegen, G, P], C.azonosito);
    const tarban = (await tar.betolt()).map((e) => e.azonosito);
    // Hiányos lánc: a középső nélkül a sarj a kapun akad el (nem végleg), a tő töve nincs a láncon — idegen.
    const tar2 = await ujTar(C.azonosito);
    const r2 = await beolvasztas(tar2, [C, G], C.azonosito);
    const r3 = await beolvasztas(tar2, [P, C, G], C.azonosito);
    return r.uj === 3 && r.idegen === 1 && tarban.join() === [G, P, C].map((e) => e.azonosito).join()
      && r2.uj === 0 && r2.idegen === 1 && r2.elutasitva.some((x) => x.azonosito === C.azonosito)
      && r3.uj === 3;
  });

// ===================================
// 5. ⭐⭐ ②b — A KAPU KOINO-SZABÁLYA: a tő vágás előtti eseményei a sarjba tartoznak
// ===================================
//
// Egy esemény a sarjé, ha a sarjé; vagy a lánc egy létrejötte; vagy egy tő eseménye a vágása előtt — a nem bekapcsolódóé
// az óra szerint (`ido` ≤ annak a szintnek a létrejötte, amelyik tőle átvett), ⭐ a létrehozóé a LÁNC-PONT szerint (a
// sorszáma a sarj létrejöttéé alatt): az óra-csúszás így sem engedheti be a vágás utáni tőbeli eseményét, ami a
// sarjbeli folytatással egy sorszámot viselne.

/** Három szint két szereplővel: az `ember` hozza létre mindet; a `tag` a P-ben ír a vágás előtt és után. */
async function szintekTaggal() {
  const ember = await ujEember('');
  const kezdet = Date.UTC(2026, 0, 1);
  ember.koinotValt('');
  const G = await ember.tesz('KoinoLetrehozas', { nev: 'Tő töve', leiras: null, alapitok: [], zart: true }, kezdet);
  ember.koinotValt(G.azonosito);
  const gElotte = await ember.tesz('GondolatLetrehozas', { cim: 'G előtte', meret: 10 }, kezdet + 10);
  ember.koinotValt('');
  const P = await ember.tesz('KoinoLetrehozas', { nev: 'Tő', leiras: null, alapitok: [], zart: true, tove: G.azonosito,
    toveTagsag: { horgony: G.azonosito, lanc: [] } }, kezdet + 100);
  ember.koinotValt(G.azonosito);
  const gUtana = await ember.tesz('GondolatLetrehozas', { cim: 'G utána', meret: 10 }, kezdet + 150);
  ember.koinotValt(P.azonosito);
  const tag = await ujEember(P.azonosito);
  const be = await tag.tesz('Belepes', {}, kezdet + 200);
  const m = await ember.tesz('Meghivas', { kit: tag.szerzo, sajatBelepes: P.azonosito }, kezdet + 210, { entitas: be.azonosito });
  const tElotte = await tag.tesz('GondolatLetrehozas', { cim: 'P előtte', meret: 10 }, kezdet + 300);
  const eElotte = await ember.tesz('GondolatLetrehozas', { cim: 'P a létrehozótól', meret: 10 }, kezdet + 310);
  ember.koinotValt('');
  const C = await ember.tesz('KoinoLetrehozas', { nev: 'Sarj', leiras: null, alapitok: [], zart: true, tove: P.azonosito,
    toveTagsag: { horgony: P.azonosito, lanc: [] } }, kezdet + 400);
  ember.koinotValt(P.azonosito);
  const tUtana = await tag.tesz('GondolatLetrehozas', { cim: 'P utána', meret: 10 }, kezdet + 500);
  // ⛔ A létrehozó vágás UTÁNI tőbeli eseménye — az órája szerint a vágás ELŐTT (csúszik): a tőben ugyanarról a
  // pontról folytatja a láncát, mint a sarj létrejötte (azonos sorszám és `elozo` — `elagaztat`).
  const eUtanaCsuszo = await ember.elagaztat('GondolatLetrehozas', { cim: 'P a létrehozótól, utána', meret: 10 }, kezdet + 350);
  ember.koinotValt(C.azonosito);
  const cSajat = await ember.tesz('GondolatLetrehozas', { cim: 'C saját', meret: 10 }, kezdet + 600);
  return { G, P, C, gElotte, gUtana, be, m, tElotte, eElotte, tUtana, eUtanaCsuszo, cSajat };
}

proba('⭐⭐ ②b: a koino-szabály — a tő vágás előtti eseménye a sarjé (a nem bekapcsolódóé az óra, a létrehozóé a lánc-pont szerint), a vágás utáni nem',
  async () => {
    const n = await szintekTaggal();
    const tar = await ujTar(n.C.azonosito);
    for (const e of [n.G, n.P, n.C]) if (!(await esemenyMentese(tar, e)).mentve) return false;
    const { tartozik } = await koinoNezete(tar, n.C.azonosito);
    const masAlapito = await ujEember('');
    const mas = await ujKoino(masAlapito, { nev: 'Más' });
    const masGondolat = await masAlapito.tesz('GondolatLetrehozas', { cim: 'Más', meret: 10 });
    const igen = [n.G, n.P, n.C, n.cSajat, n.gElotte, n.be, n.m, n.tElotte, n.eElotte];
    const nem = [n.gUtana, n.tUtana, n.eUtanaCsuszo, mas, masGondolat];
    // ⚠️ A csúszó esemény órája a vágás ELŐTT van — a lánc-pont nélkül átjutna (a próba így nem vak).
    if (!(n.eUtanaCsuszo.ido < n.C.ido) || n.eUtanaCsuszo.sorszam !== n.C.sorszam) return false;
    return igen.every((e) => tartozik(e) === true) && nem.every((e) => tartozik(e) === false);
  });

proba('⭐⭐ ②b: a beolvasztás a sarj tárába a vágás előtti tő-eseményeket veszi be (a többi idegen), és a szelet halmaza ugyanezt mondja',
  async () => {
    const n = await szintekTaggal();
    const tar = await ujTar(n.C.azonosito);
    const r = await beolvasztas(tar, [n.C, n.P, n.G, n.gElotte, n.gUtana, n.be, n.m, n.tElotte, n.eElotte, n.tUtana, n.eUtanaCsuszo,
      n.cSajat], n.C.azonosito);
    const tarban = new Set((await tar.betolt()).map((e) => e.azonosito));
    const vart = [n.G, n.P, n.C, n.gElotte, n.be, n.m, n.tElotte, n.eElotte, n.cSajat];
    // A szelet halmaza: a tag „P előtte” gondolatának szelete (a létrejötte a saját szelete) — ⚠️ a halmaz szabálya a kapuéval
    // egyezik, különben két készülék minden cserében újraküldené, amit a másik elvet.
    const halmaz = (await egyeztetettEsemenyek(tar, n.C.azonosito, n.tElotte.azonosito)).map((e) => e.azonosito);
    const gyoker = (await egyeztetettEsemenyek(tar, n.C.azonosito, GYOKER_KULCS)).map((e) => e.azonosito);
    return r.uj === vart.length && r.idegen === 3 && vart.every((e) => tarban.has(e.azonosito))
      && !tarban.has(n.tUtana.azonosito) && !tarban.has(n.eUtanaCsuszo.azonosito)
      && halmaz.includes(n.tElotte.azonosito)
      && gyoker.includes(n.tElotte.azonosito) && gyoker.includes(n.cSajat.azonosito) && gyoker.includes(n.gElotte.azonosito);
  });

export default futtatas;
