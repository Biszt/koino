// meres/bekapcsolodasMeres.js

// Felelősség: ⭐ A 82. MÉRÉS — A BEKAPCSOLÓDÁS ÁRA (D118, a bekapcsolódás ④, 2026-10-24).
//
// Mekkora a bekapcsolódás eseménye (⭐ D127 óta egy: a tőben nem íródik semmi) a tagsági lánc mélységével, mekkora a sarj létrejötte a létrehozó
// láncával, és mennyi a létrejöttek lánca szintenként (a sarj első cseréjének és a csatlakozónak az ára)? Egy szelet
// átvett múltja a vonalon és a lemezen ugyanannyi, mint a tőben volt (a múlt eseményei átírás nélkül jönnek — D118/1).
//
// Nem önpróba: számokat ad. Futtatás: node meres/bekapcsolodasMeres.js

import './naplo.js';
import { ujEember } from './probaFuttato.js';
import { teljesSzabalyok } from '../js/esemeny/koinoSzabalyok.js';
import { esemenyLetrehozasa } from '../js/esemeny/esemeny.js';
import { toveTagsagaEpitese } from '../js/allapot/koinoLanc.js';

const kiir = (s) => process.stdout.write(s + '\n');
const bajt = (e) => Buffer.byteLength(JSON.stringify(e));
const T0 = Date.UTC(2026, 0, 1);

/** Egy tő, és benne egy `d` mélységű meghívási lánc végén a bekapcsolódó (A → t1 → … → td). */
async function lancosTove(d) {
  const A = await ujEember('');
  const P = await A.tesz('KoinoLetrehozas', { nev: 'Tő', leiras: null, alapitok: [], zart: true,
    szabalyok: teljesSzabalyok() }, T0);
  A.koinotValt(P.azonosito);
  const esemenyek = [P];
  let elozo = A, elozoHorgony = P.azonosito, utolso = null;
  for (let i = 0; i < d; i++) {
    const t = await ujEember(P.azonosito);
    const be = await t.tesz('Belepes', {}, T0 + 10 * i + 1);
    const m = await elozo.tesz('Meghivas', { kit: t.szerzo, sajatBelepes: elozoHorgony }, T0 + 10 * i + 2, { entitas: be.azonosito });
    esemenyek.push(be, m);
    elozo = t; elozoHorgony = be.azonosito; utolso = { ember: t, be };
  }
  return { A, P, esemenyek, bekapcsolodo: utolso };
}

kiir('A BEKAPCSOLÓDÁS ESEMÉNYEI (a tagsági lánc mélysége szerint)');
for (const d of [1, 4, 13]) {
  const s = await lancosTove(d);
  const bizonyitek = toveTagsagaEpitese(s.esemenyek, s.P.azonosito, s.bekapcsolodo.be.azonosito);
  // a sarj (A hozza létre — az alapítónak üres a lánca)
  s.A.koinotValt('');
  const K = await s.A.tesz('KoinoLetrehozas', { nev: 'Sarj', leiras: null, alapitok: [], zart: true, tove: s.P.azonosito,
    toveTagsag: { horgony: s.P.azonosito, lanc: [] }, szabalyok: teljesSzabalyok() }, T0 + 1000);
  // a bekapcsolódó sarja (ha ő hozná létre): a létrejötte a láncával
  const t = s.bekapcsolodo.ember;
  t.koinotValt('');
  const Kt = await t.tesz('KoinoLetrehozas', { nev: 'Sarj', leiras: null, alapitok: [], zart: true, tove: s.P.azonosito,
    toveTagsag: bizonyitek, szabalyok: teljesSzabalyok() }, T0 + 1000);
  const bek = await esemenyLetrehozasa({ koino: K.azonosito, tipus: 'Bekapcsolodas', adat: { tove: s.P.azonosito,
    lanc: { sorszam: s.bekapcsolodo.be.sorszam, azonosito: s.bekapcsolodo.be.azonosito },
    toveTagsag: bizonyitek }, elozo: s.bekapcsolodo.be.azonosito, sorszam: s.bekapcsolodo.be.sorszam + 1, ido: T0 + 2000,
    entitas: null, entitasSorszam: 1, latott: [] }, t.kulcspar);
  kiir('  ' + String(d).padStart(2) + ' lépés: bekapcsolódás ' + bajt(bek) + ' B (a bizonyíték '
    + bizonyitek.lanc.length + ' esemény) · a sarj létrejötte: az alapítótól ' + bajt(K) + ' B, a bekapcsolódótól ' + bajt(Kt) + ' B');
}

kiir('');
kiir('A LÉTREJÖTTEK LÁNCA (a csatlakozó első cseréje — a létrejötte-szelet; a létrehozó mindig az előző szint alapítója)');
const A = await ujEember('');
let elozo = null;
const lanc = [];
for (let g = 1; g <= 16; g++) {
  A.koinotValt('');
  const sz = await A.tesz('KoinoLetrehozas', { nev: 'Szint ' + g, leiras: null, alapitok: [], zart: true,
    ...(elozo ? { tove: elozo.azonosito, toveTagsag: { horgony: elozo.azonosito, lanc: [] } } : {}),
    szabalyok: teljesSzabalyok() }, T0 + g * 1000);
  lanc.push(sz);
  elozo = sz;
  if ([1, 2, 4, 8, 16].includes(g)) {
    kiir('  ' + String(g).padStart(2) + ' szint: ' + lanc.reduce((x, e) => x + bajt(e), 0) + ' B (egy létrejötte ~' + bajt(sz) + ' B)');
  }
}
