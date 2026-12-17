// meres/bekapcsolodasProba.js — ⭐⭐ D118 (a bekapcsolódás ④a): a bekapcsolódás
//
// Azt bizonyítja, hogy a tő tagja a bekapcsolódásával a sarjba viszi a súlyát és a tagságát: a bekapcsolódás a
// tőbeli láncát a vágás előtti utolsó eseménye után folytatja, és a tagsági bizonyítékát hozza; a kapu a koino és a
// tő létrejöttével ellenőriz (a nem tagot, a rossz lánc-pontot, a más koinoból jövőt, a hamis bizonyítékot elveti — a
// tagsági csomagba csomagolt hamis bekapcsolódást is); ⭐⭐ D132 (KV1 (A)): a létrejötte UTÁN felvett tag is bekapcsolódhat, és aki
// a vágás előtt nem volt a tőben, lánc-pont nélkül (a sarjbeli lánca elölről); a sarjban a bekapcsolódás tagsági horgony;
// a koino képe a bekapcsolódásokból tudja, ki bekapcsolódott (a lánc-pontjával, és ami a bekapcsolódó elhagyott — KZ3 (A)); és a
// művelet bemondott összege ugyanezt számolja.

import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { probaGyujtemeny, ujEember, probaKiseroval } from './probaFuttato.js';
import { esemenyLetrehozasa } from '../js/esemeny/esemeny.js';
import { esemenyTarNyitasa } from '../js/tar/fajlTar.js';
import { esemenyMentese, koinoBemenete } from '../js/tar/esemenyTar.js';
import { koinoKepe } from '../js/allapot/ketReteg.js';
import { tagsagiIndex, szerzoTagsaga, tagsagiLanc, TAGSAGI_CSOMAG, horgonyTagsaga } from '../js/allapot/tagsag.js';
import { tudatpontRendezese, belepes, meghivas, gondolatLetrehozasa } from '../js/muveletek.js';
import { lepcso2E, tanusithatE, ujIdentitasNezet, tagE } from '../js/allapot/identitas.js';
import { beolvasztas } from '../js/csere/csere.js';
import { vallalasSzamitasa } from '../js/allapot/vallalas.js';
import { lancNezete } from '../js/allapot/koinoLanc.js';
import { lancGyokerLancbol, azonosLancGyoker, koinoKerete } from '../js/allapot/lancGyoker.js';
import { lancKerdesek, lancKiszolgalo, lancValaszokFeldolgozasa, memoriaLancTarolo } from '../js/allapot/lancEllenorzes.js';
import { bejegyzesekEpitese, bejegyzesTartalma, keresoTarNyitasa, bejegyzesBefogadasa } from '../js/tar/keresoTar.js';
import { atmenetiTarNyitasa } from '../js/tar/atmenetiTar.js';
import { helyTalalatai, talalatokEllenorzese } from '../js/csere/kereses.js';
import { teljesSzabalyok } from '../js/esemeny/koinoSzabalyok.js';

const { proba, futtatas } = probaGyujtemeny('A bekapcsolódás (D118 ④a)');

const NAP = 86400 * 1000;
const T0 = Date.UTC(2026, 0, 1);
const VAGAS = T0 + 10 * NAP;
/** ⭐ D132 (KV8): egy profil-darab lenyomata (a próbában csak az alakja számít). */
const PROFIL_L = 'PrOfIl'.padEnd(43, 'x');

/**
 * A tő (A alapítja, B tag), a sarj (A hozza létre a vágáskor), és B bekapcsolódása. B a tőben: Y gondolat (100 pont),
 * W gondolat (100 pont), egy nyitott javaslat Y-ra. A bekapcsolódás B vágás előtti utolsó eseménye után folytatja a láncát.
 * @param {Object} [b]
 * @param {Array<string>} [b.elhagy] - B a bekapcsolódáskor elhagyja (KZ3)
 * @param {boolean} [b.kesoMeghivas] - B meghívása a vágás UTÁN (a létrejötte után felvett tag — D132: ő is bekapcsolódhat)
 * @param {boolean} [b.csomag] - ⑤b: B a tőben egy tagsági csomagot is kiad (a jelen rétegből kizárt típus a láncában)
 * @param {Array<string>} [b.toveProfil] - ⭐ D132 (KV8): a tő kötelező profil-mezői (B profilját A a meghívással tanúsítja)
 * @param {Array<string>} [b.sarjProfil] - ⭐ D132 (KV8): a sarj kötelező profil-mezői
 * @param {Array<string>} [b.mondottProfil] - ⭐ D132 (KV8): amit B a bekapcsolódásában a tőéként mond (alapból a tőé)
 */
async function bekapcsolodas({ elhagy, kesoMeghivas = false, sarjKeret = null, csomag = false, toveProfil = null,
  sarjProfil = null, mondottProfil } = {}) {
  const A = await ujEember('');
  const P = await A.tesz('KoinoLetrehozas', { nev: 'Tő', leiras: null, alapitok: [], zart: true,
    szabalyok: teljesSzabalyok(), ...(toveProfil ? { profil: toveProfil } : {}) }, T0);
  A.koinotValt(P.azonosito);
  const B = await ujEember(P.azonosito);
  const bBe = await B.tesz('Belepes', {}, T0 + 10);
  // ⭐ D132 (KV8): ha a tő profilt kér, B profilja (a lenyomata) a horgonyán, és A meghívása ezt tanúsítja
  const bPr = toveProfil ? await B.tesz('Profil', { lenyomat: PROFIL_L }, T0 + 10, { entitas: bBe.azonosito }) : null;
  const bM = await A.tesz('Meghivas', { kit: B.szerzo, sajatBelepes: P.azonosito, ...(bPr ? { profil: PROFIL_L } : {}) },
    kesoMeghivas ? VAGAS + 100 : T0 + 11, { entitas: bBe.azonosito });
  const Y = await B.tesz('GondolatLetrehozas', { cim: 'Y', meret: 10 }, T0 + 100);
  const yp = await B.tesz('TudatpontRendezes', { entitas: Y.azonosito, pont: 100 }, T0 + 101);
  const tcs = csomag ? await B.tesz('TagsagiCsomag', { lanc: [P, bBe, bM] }, T0 + 150, { entitas: bBe.azonosito }) : null;
  const W = await B.tesz('GondolatLetrehozas', { cim: 'W', meret: 10 }, T0 + 200);
  const wp = await B.tesz('TudatpontRendezes', { entitas: W.azonosito, pont: 100 }, T0 + 201);
  const p = [P, bBe, ...(bPr ? [bPr] : []), bM, Y, yp, ...(tcs ? [tcs] : []), W, wp];
  const c = wp;   // B vágás előtti utolsó tőbeli eseménye
  // ----- a sarj (A, a vágáskor) -----
  A.koinotValt('');
  const K = await A.tesz('KoinoLetrehozas', { nev: 'Sarj', leiras: null, alapitok: [], zart: true, tove: P.azonosito,
    toveTagsag: { horgony: P.azonosito, lanc: [] }, ...(sarjProfil ? { profil: sarjProfil } : {}),
    szabalyok: teljesSzabalyok(sarjKeret ? { tudatpontKeret: sarjKeret } : {}) }, VAGAS);
  A.koinotValt(K.azonosito);
  // ----- ⭐ D127: B a tőben a vágás után is dolgozik (a láncának tőbeli ága — ott megmaradt), és bekapcsolódik a sarjba -----
  const tovabb = await esemenyLetrehozasa({ koino: P.azonosito, tipus: 'TudatpontRendezes',
    adat: { entitas: W.azonosito, pont: 120, kiosztva: 220 }, elozo: c.azonosito, sorszam: c.sorszam + 1, ido: VAGAS + 500,
    entitas: W.azonosito, entitasSorszam: wp.entitasSorszam + 1, latott: [] }, B.kulcspar);
  B.koinotValt(K.azonosito);
  const mondott = mondottProfil ?? toveProfil;
  const bek = await B.tesz('Bekapcsolodas', { tove: P.azonosito,
    lanc: { sorszam: c.sorszam, azonosito: c.azonosito }, toveTagsag: { horgony: bBe.azonosito, lanc: [bBe, ...(bPr ? [bPr] : []), bM] },
    ...(elhagy ? { elhagy } : {}), ...(mondott?.length ? { toveProfil: mondott } : {}) }, VAGAS + 600);
  return { A, B, P, K, Y, W, bBe, bM, tovabb, bek, p, c };
}

async function ujTar(koino) {
  return esemenyTarNyitasa(koino, await mkdtemp(join(tmpdir(), 'koino-bekapcsolodas-')));
}

/** A tárba: a tő (a vágás előtti) eseményei, a sarj létrejötte, és amit még kér. */
async function tarba(s, ...tobbi) {
  const tar = await ujTar(s.K.azonosito);
  for (const e of [...s.p, s.K, ...tobbi]) {
    const m = await esemenyMentese(tar, e);
    if (!m.mentve) throw new Error('nem menthető (' + e.tipus + '): ' + m.ok);
  }
  return tar;
}

// ===================================
// 1. A KAPU
// ===================================

proba('⭐⭐ D118 (④a): a bekapcsolódás a kapun — a koino és a tő létrejöttével átmegy; nélkülük nem (de nem végleg)', async () => {
  const s = await bekapcsolodas();
  const ures = await ujTar(s.K.azonosito);
  const nincsKoino = await esemenyMentese(ures, s.bek);
  if (!(await esemenyMentese(ures, s.P)).mentve) return false;
  const nincsKoino2 = await esemenyMentese(ures, s.bek);   // a tő megvan, a koino még nem
  const tar = await tarba(s);
  const jo = await esemenyMentese(tar, s.bek);
  return !nincsKoino.mentve && nincsKoino.hianyzik === true && !nincsKoino2.mentve && nincsKoino2.hianyzik === true
    && jo.mentve === true;
});

proba('⛔ D118 (④a): a kapu elveti a hamis bekapcsolódást — nem tag, rossz lánc-pont, más tőből, átírt bizonyíték',
  async () => {
    const tar = async (s) => tarba(s);
    // ⚠️ A változatok ugyanarról a lánc-pontról, mint a bekapcsolódás (`elagaztat`) — különben a lánc-pont bukna, nem a hiba.
    // (a) nem tag: a bizonyítékból hiányzik a meghívás
    const a = await bekapcsolodas();
    const nemTag = await a.B.elagaztat('Bekapcsolodas', { ...a.bek.adat, toveTagsag: { horgony: a.bBe.azonosito, lanc: [a.bBe] } });
    // (⭐ D132: a vágás utáni meghívás már nem hiba — lent a saját próbája)
    // (c) rossz lánc-pont: a bekapcsolódás nem a megnevezett esemény után folytat
    const c = await bekapcsolodas();
    const rosszPont = await c.B.elagaztat('Bekapcsolodas', { ...c.bek.adat, lanc: { sorszam: c.c.sorszam - 1, azonosito: c.p[3].azonosito } });
    // (d) más tőből: a bekapcsolódás egy másik koinot nevez meg tőnek
    const d = await bekapcsolodas();
    const masik = await bekapcsolodas();
    const masTove = await d.B.elagaztat('Bekapcsolodas', { ...d.bek.adat, tove: masik.P.azonosito });
    // (e) átírt bizonyíték-esemény (az aláírás a régi)
    const e = await bekapcsolodas();
    const atirt = await e.B.elagaztat('Bekapcsolodas', { ...e.bek.adat,
      toveTagsag: { horgony: e.bBe.azonosito, lanc: [e.bBe, { ...e.bM, ido: e.bM.ido + 1 }] } });
    const r = [
      [await esemenyMentese(await tar(a), nemTag), /nem tagja a tőnek/],
      [await esemenyMentese(await tar(c), rosszPont), /folytatja/],
      [await esemenyMentese(await tar(d), masTove), /nem a koino tövéből/],
      [await esemenyMentese(await tar(e), atirt), /nem hiteles/]
    ];
    const ok = r.every(([m, minta]) => !m.mentve && minta.test(m.ok));
    if (!ok) process.stderr.write('    (' + JSON.stringify(r.map(([m]) => m.ok)) + ')\n');
    return ok;
  });

// ===================================
// 1b. ⭐⭐ D132 (KV1 (A)): A TŐ MINDEN TAGJA BEKAPCSOLÓDHAT
// ===================================
//
// Csaba (2026-11-30): a szigorúbb felvételt „a csatlakozásnál, kell megtennie, mindenkinek, függetlenűl attól, hogy a szülő
// koino-ba mikor regisztrált” — a D118/3 vágáskori tagsága megszűnt (az időhatár semmit nem védett).

/**
 * C a sarj létrejötte UTÁN lép a tőbe (B hívja meg, szintén a vágás után), ott ír egy gondolatot (Z, 50 pont), és lánc-pont
 * nélkül kapcsolódik be: a sarjbeli lánca ELÖLRŐL indul (ugyanaz a készülék, a sarjban az 1. sorszám, előző nélkül).
 */
async function kesoBelepo() {
  const s = await bekapcsolodas();
  const C = await ujEember(s.P.azonosito);
  const cBe = await C.tesz('Belepes', {}, VAGAS + 1000);
  // B meghívása a tőben, a vágás után (B tőbeli ágán, a `tovabb` után)
  const cM = await esemenyLetrehozasa({ koino: s.P.azonosito, tipus: 'Meghivas',
    adat: { kit: C.szerzo, sajatBelepes: s.bBe.azonosito }, elozo: s.tovabb.azonosito, sorszam: s.tovabb.sorszam + 1,
    ido: VAGAS + 1100, entitas: cBe.azonosito, entitasSorszam: 1, latott: [] }, s.B.kulcspar);
  const Z = await C.tesz('GondolatLetrehozas', { cim: 'Z', meret: 10 }, VAGAS + 1200);
  const zp = await C.tesz('TudatpontRendezes', { entitas: Z.azonosito, pont: 50 }, VAGAS + 1201);
  // a sarjban: ugyanaz a készülék, a lánca 1-ről (egy új számláló)
  const Ck = await ujEember(s.K.azonosito, C.kulcspar);
  const toveTagsag = { horgony: cBe.azonosito, lanc: [s.bBe, s.bM, cBe, cM] };
  const cBek = await Ck.tesz('Bekapcsolodas', { tove: s.P.azonosito, lanc: null, toveTagsag }, VAGAS + 2000);
  return { ...s, C, Ck, cBe, cM, Z, zp, cBek, toveTagsag };
}

// Rontás: a bizonyíték időfeltétele vissza (a D118/3 — `toveTagsagaEllenorzese`) → a kapu mindkettőt elveti → bukik.
proba('⭐⭐ D132 (KV1 (A)): a sarj létrejötte UTÁN meghívott tag is bekapcsolódhat — a kapu átengedi, a sarjban tag, a hozott pontjai élnek',
  async () => {
    const s = await bekapcsolodas({ kesoMeghivas: true });
    const tar = await tarba(s);
    const m = await esemenyMentese(tar, s.bek);
    const t = szerzoTagsaga(tagsagiIndex(await koinoBemenete(tar, s.K.azonosito), s.K.azonosito), s.B.szerzo);
    const kep = await koinoKepe([...s.p, s.K, s.bek], { koino: s.K.azonosito, most: VAGAS + 30 * NAP });
    const ok = m.mentve === true && t.igen === true && t.horgony === s.bek.azonosito
      && kep.allapot.entitasok.get(s.Y.azonosito)?.osszesPont === 100;
    if (!ok) process.stderr.write('    (' + JSON.stringify({ m: m.ok, t: t.ok, y: kep.allapot.entitasok.get(s.Y.azonosito)?.osszesPont }) + ')\n');
    return ok;
  });

// Rontás: az alakja (`esemeny.js`) vagy a kapu (`bekapcsolodasEllenorzese`) a `lanc: null`-t nem engedi → C nem jut be → bukik;
// a hozott múlt a lánc-pont nélkül is a tőbeli láncot számolná → Z vagy a pontja a sarjban → bukik.
proba('⭐⭐ D132 (KV1 (A)): aki a létrejötte UTÁN lépett a tőbe, lánc-pont nélkül kapcsolódik be — tag, a tőbeli múltja nem jön, a sarjban tehet pontot',
  async () => {
    const s = await kesoBelepo();
    const tar = await tarba(s, s.bek);
    const m = await esemenyMentese(tar, s.cBek);
    // a tőbeli (vágás utáni) gondolata és pontja: ha a tárba kerül is, a sarj bemenetébe nem (a koino-szabály az olvasásé
    // és a cseréé — `koinoBemenete`, `csere.js`)
    await esemenyMentese(tar, s.Z);
    await esemenyMentese(tar, s.zp);
    const bemenet = await koinoBemenete(tar, s.K.azonosito);
    const zBe = { mentve: bemenet.some((e) => e.azonosito === s.Z.azonosito || e.azonosito === s.zp.azonosito) };
    const t = szerzoTagsaga(tagsagiIndex(bemenet, s.K.azonosito), s.C.szerzo);
    // a sarjban pontot tesz a létrejötte előtti Y-ra (a lánca: a bekapcsolódás után a 2.)
    const cy = await s.Ck.tesz('TudatpontRendezes', { entitas: s.Y.azonosito, pont: 30 }, VAGAS + 2100);
    const cyBe = await esemenyMentese(tar, cy);
    const kep = await koinoKepe(await koinoBemenete(tar, s.K.azonosito), { koino: s.K.azonosito, most: VAGAS + 30 * NAP });
    const ok = s.cBek.sorszam === 1 && s.cBek.elozo === null && m.mentve === true && !zBe.mentve && t.igen === true
      && t.horgony === s.cBek.azonosito && cyBe.mentve === true && kep.allapot.entitasok.get(s.Y.azonosito)?.osszesPont === 130
      && !kep.allapot.entitasok.has(s.Z.azonosito);
    if (!ok) {
      process.stderr.write('    (' + JSON.stringify({ m: m.ok, z: zBe.mentve, t: t.ok, cy: cyBe.ok,
        y: kep.allapot.entitasok.get(s.Y.azonosito)?.osszesPont, zKep: kep.allapot.entitasok.has(s.Z.azonosito) }) + ')\n');
    }
    return ok;
  });

// Rontás: a `lanc: null` ágon a sorszám/előző feltétele ki → a lánc közepén „elölről induló” bekapcsolódás átmegy → bukik.
proba('⛔ D132 (KV1 (A)): a lánc-pont nélküli bekapcsolódás csak a sarjbeli lánc ELEJE lehet, és csak taggal — különben a kapu elveti',
  async () => {
    const s = await kesoBelepo();
    // (a) lánc-pont nélkül, de a lánc közepén (C tőbeli számlálójával: a Z pontja után)
    s.C.koinotValt(s.K.azonosito);
    const kozepen = await s.C.tesz('Bekapcsolodas', { tove: s.P.azonosito, lanc: null, toveTagsag: s.toveTagsag }, VAGAS + 2000);
    // (b) elölről, de nem tag: a bizonyítékból hiányzik a meghívás
    const D = await ujEember(s.P.azonosito);
    const dBe = await D.tesz('Belepes', {}, VAGAS + 1000);
    const Dk = await ujEember(s.K.azonosito, D.kulcspar);
    const nemTag = await Dk.tesz('Bekapcsolodas', { tove: s.P.azonosito, lanc: null,
      toveTagsag: { horgony: dBe.azonosito, lanc: [dBe] } }, VAGAS + 2000);
    const a = await esemenyMentese(await tarba(s), kozepen);
    const b = await esemenyMentese(await tarba(s), nemTag);
    const ok = !a.mentve && /első eseménye/.test(a.ok) && !b.mentve && /nem tagja a tőnek/.test(b.ok);
    if (!ok) process.stderr.write('    (' + JSON.stringify([a.ok, b.ok]) + ')\n');
    return ok;
  });

// ===================================
// 1c. ⭐⭐ D132 (KV8 (A)): A SARJ FELVÉTELI SZABÁLYA A BEKAPCSOLÓDÁSKOR — a kötelező profil-mezők
// ===================================
//
// Csaba elve: ha a sarj szigorúbban vesz fel (ma: profil-mezőket kér — D93/5), azt a bekapcsolódáskor kell nézni,
// mindenkinél. Ha a tő ugyanazokat (vagy többet) kérte, a tőbeli tanúsítás átjön; ha nem, egy sarjbeli tag tanúsítja.

// Rontás: a `tagsag.js` a bekapcsolódást a profil-kéréstől függetlenül tagnak veszi (a régi) → előtte is tag → bukik; a bekapcsolódás
// a meghívások ciklusába nem jut (a „horgony nem belépés”) → a tanúsítás után sem tag → bukik.
proba('⭐⭐ D132 (KV8 (A)): ha a sarj profilt kér, amit a tő nem — a bekapcsolódó csak egy sarjbeli tag tanúsításával tag (a meghívás a bekapcsolódására szól, a profiljával)',
  async () => {
    const s = await bekapcsolodas({ sarjProfil: ['nev', 'telepules'] });
    const tar = await tarba(s, s.bek);
    const tagja = async () => szerzoTagsaga(tagsagiIndex(await koinoBemenete(tar, s.K.azonosito), s.K.azonosito), s.B.szerzo);
    const elotte = await tagja();
    // az ok a horgony szintjén (a szerzőé összefoglal: „nem tag”)
    const miert = horgonyTagsaga(tagsagiIndex(await koinoBemenete(tar, s.K.azonosito), s.K.azonosito), s.bek.azonosito);
    // ⭐ az identitás-réteg kérdése (a `tagsag` parancs, az automatikus meghívás) ugyanígy ítél — a tárból gyűjtve
    const tagEelotte = await tagE(tar, s.K.azonosito, s.bek.azonosito);
    // B profilja a sarjban (a bekapcsolódása szeletén), és A (a létrehozó, tag) meghívása, ami ezt tanúsítja
    const bPr = await s.B.tesz('Profil', { lenyomat: PROFIL_L }, VAGAS + 650, { entitas: s.bek.azonosito });
    const aM = await s.A.tesz('Meghivas', { kit: s.B.szerzo, sajatBelepes: s.K.azonosito, profil: PROFIL_L }, VAGAS + 700,
      { entitas: s.bek.azonosito });
    const m1 = await esemenyMentese(tar, bPr);
    const m2 = await esemenyMentese(tar, aM);
    const utana = await tagja();
    const tagEutana = await tagE(tar, s.K.azonosito, s.bek.azonosito);
    const ok = elotte.igen !== true && /KV8/.test(miert.ok) && tagEelotte.igen !== true && tagEutana.igen === true
      && m1.mentve === true && m2.mentve === true
      && utana.igen === true && utana.melyseg === 1 && utana.horgony === s.bek.azonosito;
    if (!ok) process.stderr.write('    (' + JSON.stringify({ elotte: elotte.ok, tagEelotte: tagEelotte.ok, tagEutana: tagEutana.ok,
      m1: m1.ok, m2: m2.ok, utana: utana.ok, mely: utana.melyseg }) + ')\n');
    return ok;
  });

// Rontás: a fedés feltétele ki (`toveProfilFedi` mindig hamis) → a tő tanúsítása sem fed → az első bukik; a program
// a `toveProfil`-t nem írja — ezt a parancssori próba méri.
proba('⭐⭐ D132 (KV8 (A)): ha a tő is kérte a sarj mezőit, a tőbeli tanúsítás átjön — tanúsítás nélkül tag; ha a sarj TÖBBET kér, nem',
  async () => {
    const fed = await bekapcsolodas({ toveProfil: ['nev', 'telepules'], sarjProfil: ['nev'] });
    const tobbet = await bekapcsolodas({ toveProfil: ['nev'], sarjProfil: ['nev', 'telepules'] });
    const tag = async (s) => {
      const tar = await tarba(s);
      const m = await esemenyMentese(tar, s.bek);
      const idx = tagsagiIndex(await koinoBemenete(tar, s.K.azonosito), s.K.azonosito);
      return { m, t: szerzoTagsaga(idx, s.B.szerzo), h: horgonyTagsaga(idx, s.bek.azonosito) };
    };
    const a = await tag(fed);
    const b = await tag(tobbet);
    const ok = a.m.mentve === true && a.t.igen === true && a.t.melyseg === 0
      && b.m.mentve === true && b.t.igen !== true && /KV8/.test(b.h.ok);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ a: [a.m.ok, a.t.ok], b: [b.m.ok, b.t.ok] }) + ')\n');
    return ok;
  });

// Rontás: a kapu a bemondott tőbeli mezőket nem veti össze a tő létrejöttével → a hazug bekapcsolódás átmegy → bukik.
proba('⛔ D132 (KV8 (A)): a bekapcsolódás nem mondhat a tőének olyan profil-mezőt, amit a tő nem kér — a kapu elveti',
  async () => {
    const hazug = await bekapcsolodas({ sarjProfil: ['nev'], mondottProfil: ['nev'] });
    const r = await esemenyMentese(await tarba(hazug), hazug.bek);
    const ok = !r.mentve && /nem kér/.test(r.ok);
    if (!ok) process.stderr.write('    (' + r.ok + ')\n');
    return ok;
  });

// ===================================
// 2. A TAGSÁG ÁTVÉTELE (D118/3)
// ===================================

proba('⭐⭐ D118/3: a bekapcsolódott a sarjban TAG (a horgonya a bekapcsolódása) — bekapcsolódás nélkül nem', async () => {
  const s = await bekapcsolodas();
  const tar = await tarba(s, s.bek);
  const esemenyek = await koinoBemenete(tar, s.K.azonosito);
  const vele = szerzoTagsaga(tagsagiIndex(esemenyek, s.K.azonosito), s.B.szerzo);
  const nelkule = szerzoTagsaga(tagsagiIndex(esemenyek.filter((e) => e !== s.bek && e.azonosito !== s.bek.azonosito),
    s.K.azonosito), s.B.szerzo);
  return vele.igen === true && vele.horgony === s.bek.azonosito && nelkule.igen !== true;
});

proba('⛔ D118 (④a): a tagsági csomagba csomagolt HAMIS bekapcsolódás nem ad tagságot — a csomag kapuja a létrejöttekkel ellenőrzi',
  async () => {
    const s = await bekapcsolodas();
    const tar = await tarba(s);
    // A jó: B tagsági csomagja a sarjban (a lánca: a bekapcsolódása és a koino létrejötte).
    const idx = tagsagiIndex([s.K, s.bek], s.K.azonosito);
    const lanc = tagsagiLanc(idx, s.bek.azonosito);
    const jo = await s.B.tesz(TAGSAGI_CSOMAG, { lanc }, undefined, { entitas: s.bek.azonosito });
    // A hamis: egy idegen „bekapcsolódása” bizonyíték nélküli tagsággal (a tőben nem tag), csomagba téve.
    const idegen = await ujEember(s.K.azonosito);
    const hamisBek = await idegen.tesz('Bekapcsolodas', { ...s.bek.adat, toveTagsag: { horgony: s.bBe.azonosito, lanc: [s.bBe, s.bM] } });
    const hamisLanc = tagsagiLanc(tagsagiIndex([s.K, hamisBek], s.K.azonosito), hamisBek.azonosito);
    const hamis = await idegen.tesz(TAGSAGI_CSOMAG, { lanc: hamisLanc }, undefined, { entitas: hamisBek.azonosito });
    const h = await esemenyMentese(tar, hamis);
    const j = await esemenyMentese(tar, jo);
    return Array.isArray(hamisLanc) && !h.mentve && /bekapcsolódása nem áll meg/.test(h.ok) && j.mentve === true;
  });

// ===================================
// 3. A KÉPBEN: a súly a bekapcsolódással jön
// ===================================

proba('⭐⭐ D118 (④a): a bekapcsolódott súlya a képben — a hozott pontjai élnek, amit elhagyott, az nem (KZ3 (A)); bekapcsolódás nélkül egyik sem',
  async () => {
    const s = await bekapcsolodas();
    const e = await bekapcsolodas({ elhagy: [] });
    const most = VAGAS + 30 * NAP;
    const vele = await koinoKepe([...s.p, s.K, s.bek], { koino: s.K.azonosito, most });
    const nelkule = await koinoKepe([...s.p, s.K], { koino: s.K.azonosito, most });
    const el = await bekapcsolodas();
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.Y.azonosito] });
    const reszben = await koinoKepe([...el.p, el.K, elhagyva], { koino: el.K.azonosito, most });
    return vele.allapot.entitasok.get(s.Y.azonosito)?.osszesPont === 100 && vele.allapot.entitasok.get(s.W.azonosito)?.osszesPont === 100
      && !nelkule.allapot.entitasok.has(s.Y.azonosito) && !nelkule.allapot.entitasok.has(s.W.azonosito)
      && !reszben.allapot.entitasok.has(el.Y.azonosito) && reszben.allapot.entitasok.get(el.W.azonosito)?.osszesPont === 100
      && (await koinoKepe([...e.p, e.K, e.bek], { koino: e.K.azonosito, most })).allapot.entitasok.has(e.Y.azonosito);
  });

// Rontás: a bekapcsolódás a tőből „elviszi” a súlyt (a régi, áthelyező értelmezés: a tőbeli pont 0-ra) → a tőben Y és W
// eltűnik → bukik; a tőbeli későbbi esemény a sarjba is átszivárog → a sarjban W 120 → bukik.
proba('⭐⭐ D127 (KÖ3): a bekapcsolódó a TŐBEN megmarad — a pontjai ott élnek, a bekapcsolódás után írt tőbeli eseménye is számít; a sarjban a hozott (vágáskori) súlya — a két koino párhuzamos',
  async () => {
    const s = await bekapcsolodas();
    const most = VAGAS + 30 * NAP;
    const tove = await koinoKepe([...s.p, s.tovabb], { koino: s.P.azonosito, most });
    const sarj = await koinoKepe([...s.p, s.K, s.bek], { koino: s.K.azonosito, most });
    const pont = (kep, e) => kep.allapot.entitasok.get(e.azonosito)?.osszesPont ?? null;
    const sajat = (kep, e) => kep.allapot.entitasok.get(e.azonosito)?.hozzajarulok?.get(s.B.szerzo)?.pont ?? null;
    const jo = {
      tove: pont(tove, s.Y) === 100 && pont(tove, s.W) === 120 && sajat(tove, s.W) === 120,
      sarj: pont(sarj, s.Y) === 100 && pont(sarj, s.W) === 100 && sajat(sarj, s.W) === 100,
      nincsTovebenEsemeny: !s.p.some((e) => e.tipus === 'Kikoltozes') && s.tovabb.koino === s.P.azonosito
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, sy: pont(tove, s.Y), sw: pont(tove, s.W), gy: pont(sarj, s.Y), gw: pont(sarj, s.W) }) + ')\n');
    return ok;
  });

proba('⛔⛔ D118 (④a): a bekapcsolódott új pontja a sarjban a hozott pontjaival (és az elhagyottak nélkül) mondja be az összegét',
  async () => {
    const el = await bekapcsolodas();
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.Y.azonosito] });
    const tar = await tarba(el, elhagyva);
    const kornyezet = { koino: el.K.azonosito, kulcspar: el.B.kulcspar, szerzo: el.B.szerzo, tar };
    // Az új pont az ELHAGYOTT Y-ra: a hozott W 100 megmarad, az Y-on a hozott 100 nem jön — a bemondás 100 + 150 = 250.
    // ⚠️ A próba nem vak: a hozott pontok nélkül 150 volna, az elhagyás nélkül (a régi Y 100 helyére) szintén 250, de akkor a
    // kép az Y-t 150-nel és a láncot ellentmondással mutatná.
    const uj = await tudatpontRendezese(kornyezet, el.Y.azonosito, 150);
    const kep = await koinoKepe(await koinoBemenete(tar, el.K.azonosito), { koino: el.K.azonosito, most: VAGAS + 30 * NAP });
    return uj?.adat?.kiosztva === 250 && kep.allapot.entitasok.get(el.Y.azonosito)?.osszesPont === 150
      && kep.allapot.entitasok.get(el.W.azonosito)?.osszesPont === 100
      && !kep.allapot.kivetelek.some((x) => x.azonosito === uj.azonosito)
      && !kep.allapot.nemEllenorizhetok.some((x) => x.azonosito === uj.azonosito);
  });

// ===================================
// 4. KZ3 — A KISEBB KERET: a bekapcsolódó elhagy, és a többi befér
// ===================================

proba('⭐⭐ KZ3 (A): a sarj kisebb keretébe (150) a hozott pontok a SZÁMÍTOTT összeggel férnek — elhagyás nélkül a második nem fér, Y elhagyásával a W befér (a tőbeli bemondása 200)',
  async () => {
    const most = VAGAS + 30 * NAP;
    const s = await bekapcsolodas({ sarjKeret: 150 });
    const kep = await koinoKepe([...s.p, s.K, s.bek], { koino: s.K.azonosito, most });
    const el = await bekapcsolodas({ sarjKeret: 150 });
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.Y.azonosito] });
    const kep2 = await koinoKepe([...el.p, el.K, elhagyva], { koino: el.K.azonosito, most });
    // A művelet ugyanígy: B új pontja az elhagyott Y-ra (40) — a bemondás a hozott W 100-zal 140.
    const tar = await tarba(el, elhagyva);
    const uj = await tudatpontRendezese({ koino: el.K.azonosito, kulcspar: el.B.kulcspar, szerzo: el.B.szerzo, tar },
      el.Y.azonosito, 40);
    // ⚠️ A próba nem vak: a W pont-eseménye a tőben 200-at mondott be (Y + W) — a bemondás szerint a 150-be nem férne.
    return uj?.adat?.kiosztva === 140
      && el.p.find((e) => e.adat?.entitas === el.W.azonosito)?.adat?.kiosztva === 200
      && kep.allapot.entitasok.get(s.Y.azonosito)?.osszesPont === 100 && !kep.allapot.entitasok.has(s.W.azonosito)
      && kep.allapot.kivetelek.some((k) => /túllépné a sarj keretét/.test(k.ok))
      && !kep2.allapot.entitasok.has(el.Y.azonosito) && kep2.allapot.entitasok.get(el.W.azonosito)?.osszesPont === 100;
  });

// ===================================
// 5. ⛔ A BIZONYÍTÉKBAN UTAZÓ BEKAPCSOLÓDÁS — több szinten
// ===================================
//
// B a tő tövéből a tőbe bekapcsolódott (a tőbeli horgonya a bekapcsolódása), és onnan tovább a sarjba: a sarjbeli
// bekapcsolódása bizonyítékában a TŐBELI bekapcsolódása utazik. A kapu ezt is ellenőrzi (a tár létrejötteivel) — különben egy
// hamis tőbeli bekapcsolódás ingyen tagságot adna a sarjban.
proba('⛔⛔ D118 (④a): a bizonyítékban utazó tőbeli bekapcsolódást a kapu a létrejöttekkel ellenőrzi — a valódi átmegy, a hamis (nem tag a tő tövében) nem',
  async () => {
    const A = await ujEember('');
    const G = await A.tesz('KoinoLetrehozas', { nev: 'Tő töve', leiras: null, alapitok: [], zart: true,
      szabalyok: teljesSzabalyok() }, T0);
    A.koinotValt(G.azonosito);
    const B = await ujEember(G.azonosito);
    const bBe = await B.tesz('Belepes', {}, T0 + 10);
    const bM = await A.tesz('Meghivas', { kit: B.szerzo, sajatBelepes: G.azonosito }, T0 + 11, { entitas: bBe.azonosito });
    const E = await ujEember(G.azonosito);
    const eBe = await E.tesz('Belepes', {}, T0 + 20);   // E-t senki nem hívta meg
    A.koinotValt('');
    const P = await A.tesz('KoinoLetrehozas', { nev: 'Tő', leiras: null, alapitok: [], zart: true, tove: G.azonosito,
      toveTagsag: { horgony: G.azonosito, lanc: [] }, szabalyok: teljesSzabalyok() }, T0 + 10 * NAP);
    B.koinotValt(P.azonosito);
    const bPB = await B.tesz('Bekapcsolodas', { tove: G.azonosito,
      lanc: { sorszam: bBe.sorszam, azonosito: bBe.azonosito }, toveTagsag: { horgony: bBe.azonosito, lanc: [bBe, bM] } },
    T0 + 10 * NAP + 100);
    E.koinotValt(P.azonosito);
    const ePB = await E.tesz('Bekapcsolodas', { tove: G.azonosito,
      lanc: { sorszam: eBe.sorszam, azonosito: eBe.azonosito }, toveTagsag: { horgony: eBe.azonosito, lanc: [eBe] } },
    T0 + 10 * NAP + 200);
    A.koinotValt('');
    const K = await A.tesz('KoinoLetrehozas', { nev: 'Sarj', leiras: null, alapitok: [], zart: true, tove: P.azonosito,
      toveTagsag: { horgony: P.azonosito, lanc: [] }, szabalyok: teljesSzabalyok() }, T0 + 20 * NAP);
    const tovabb = async (ki, pb) => {
      ki.koinotValt(K.azonosito);
      return ki.tesz('Bekapcsolodas', { tove: P.azonosito,
        lanc: { sorszam: pb.sorszam, azonosito: pb.azonosito }, toveTagsag: { horgony: pb.azonosito, lanc: [pb] } },
      T0 + 20 * NAP + 100);
    };
    const bKB = await tovabb(B, bPB);
    const eKB = await tovabb(E, ePB);
    const tar = await ujTar(K.azonosito);
    for (const e of [G, P, K]) if (!(await esemenyMentese(tar, e)).mentve) return false;
    const hamis = await esemenyMentese(tar, eKB);
    const valodi = await esemenyMentese(tar, bKB);
    return !hamis.mentve && /bekapcsolódása nem áll meg/.test(hamis.ok) && valodi.mentve === true;
  });

// ===================================
// 6. ⭐⭐ ④c — A 2. LÉPCSŐ ÁTVÉTELE (4.6) és az alapító a sarjban (4.2)
// ===================================
//
// A tőben háromtagú alapító kör (A, A2, A3); M-et ők hárman tanúsítják (2. lépcsős), N-et senki. A hozza létre a
// sarjat, M és N bekapcsolódik. A sarjban: A és M a tőbeli állapotát hozza (2. lépcsős, A tanúsíthat is — a tőben
// alapító kör); N nem; és ⛔ B2 (a tő tagja, de nem 2. lépcsős) sarjában B2 a létrehozóként NEM kap hatalmat (4.2:
// az alapító nem a fa gyökere). A vágás után N-nek adott tanúsítás nem száll át (a kapu nem engedi a sarjba).

async function lepcsosTove() {
  const A = await ujEember('');
  const A2 = await ujEember('');
  const A3 = await ujEember('');
  const P = await A.tesz('KoinoLetrehozas', { nev: 'Tő', leiras: null, alapitok: [A2.szerzo, A3.szerzo], zart: true,
    szabalyok: teljesSzabalyok() }, T0);
  for (const x of [A, A2, A3]) x.koinotValt(P.azonosito);
  const p = [P];
  const a2Be = await A2.tesz('Belepes', { alapitas: P.azonosito }, T0 + 1);
  const a3Be = await A3.tesz('Belepes', { alapitas: P.azonosito }, T0 + 2);
  p.push(a2Be, a3Be);
  const tag = async (ido) => {
    const x = await ujEember(P.azonosito);
    const be = await x.tesz('Belepes', {}, ido);
    const m = await A.tesz('Meghivas', { kit: x.szerzo, sajatBelepes: P.azonosito }, ido + 1, { entitas: be.azonosito });
    p.push(be, m);
    return { x, be, m };
  };
  const M = await tag(T0 + 10);
  const N = await tag(T0 + 20);
  const B2 = await tag(T0 + 30);
  // M tanúsítása a három alapítótól (az alapító kör tanúsíthat — bemondás nélkül)
  for (const [ki, h] of [[A, P.azonosito], [A2, a2Be.azonosito], [A3, a3Be.azonosito]]) {
    p.push(await ki.tesz('Tanusitas', { kit: M.x.szerzo, sajatBelepes: h }, T0 + 100, { entitas: M.be.azonosito }));
  }
  return { A, A2, A3, P, M, N, B2, p, a2Be, a3Be };
}

/** A sarj (`ki` hozza létre, a tőbeli horgonyával) és a bekapcsolódók. */
async function lepcsosSarj(s, ki, kiHorgony, kiLanc, beko = [], szabalyok = {}) {
  ki.koinotValt('');
  const K = await ki.tesz('KoinoLetrehozas', { nev: 'Sarj', leiras: null, alapitok: [], zart: true, tove: s.P.azonosito,
    toveTagsag: { horgony: kiHorgony, lanc: kiLanc }, szabalyok: teljesSzabalyok(szabalyok) }, VAGAS);
  ki.koinotValt(s.P.azonosito);
  const k = [K];
  for (const t of beko) {
    t.x.koinotValt(K.azonosito);
    k.push(await t.x.tesz('Bekapcsolodas', { tove: s.P.azonosito,
      lanc: { sorszam: t.be.sorszam, azonosito: t.be.azonosito }, toveTagsag: { horgony: t.be.azonosito, lanc: [t.be, t.m] } },
    VAGAS + 100));
    t.x.koinotValt(s.P.azonosito);
  }
  return { K, k };
}

proba('⭐⭐ D118 (④c): a 2. lépcső a vágáskori állapotból átszáll — A (alapító kör) és M (3 tanúsítás) igen, N nem; a vágás utáni tanúsítás nem számít',
  async () => {
    const s = await lepcsosTove();
    // N EGY tanúsítást kap a tőben (a vágás előtt): a tő szabálya (3) szerint nem 2. lépcsős — ⚠️ a sarjé 1, és ha a
    // tő kérdése a sarj szabályával futna, N tévesen átvenne (a próba így a tő szabályát is méri).
    s.p.push(await s.A.tesz('Tanusitas', { kit: s.N.x.szerzo, sajatBelepes: s.P.azonosito }, T0 + 200, { entitas: s.N.be.azonosito }));
    // ⚠️ M és N bekapcsolódása: a lánc-pontjuk az utolsó vágás előtti eseményük (a belépésük — a tanúsítás másoké)
    const { K, k } = await lepcsosSarj(s, s.A, s.P.azonosito, [], [s.M, s.N], { tanusitasKell: 1 });
    // a vágás után N-nek adott tanúsítás (a tőben)
    const utana = await s.A.tesz('Tanusitas', { kit: s.N.x.szerzo, sajatBelepes: s.P.azonosito }, VAGAS + 1000,
      { entitas: s.N.be.azonosito });
    const tar = await ujTar(K.azonosito);
    const r = await beolvasztas(tar, [...s.p, ...k, utana], K.azonosito);
    if (r.elutasitva.length) { process.stderr.write('    (elutasítva: ' + JSON.stringify(r.elutasitva) + ')\n'); return false; }
    const mBek = k.find((e) => e.szerzo === s.M.x.szerzo);
    const nBek = k.find((e) => e.szerzo === s.N.x.szerzo);
    const aL = await lepcso2E(tar, K.azonosito, K.azonosito, ujIdentitasNezet());
    const aT = await tanusithatE(tar, K.azonosito, K.azonosito, ujIdentitasNezet());
    const mL = await lepcso2E(tar, K.azonosito, mBek.azonosito, ujIdentitasNezet());
    const mT = await tanusithatE(tar, K.azonosito, mBek.azonosito, ujIdentitasNezet());
    const nL = await lepcso2E(tar, K.azonosito, nBek.azonosito, ujIdentitasNezet());
    const ok = aL.igen && /átvett/.test(aL.ok) && aT.igen && mL.igen && /átvett/.test(mL.ok) && !mT.igen && !nL.igen
      && r.idegen >= 1;
    if (!ok) process.stderr.write('    (' + JSON.stringify({ aL: aL.ok, aT: aT.ok, mL: mL.ok, mT: mT.ok, nL: nL.ok, idegen: r.idegen }) + ')\n');
    return ok;
  });

proba('⛔ D118 (④c, 4.2): a sarj létrehozója NEM kap hatalmat a létrejöttével — aki a tőben nem 2. lépcsős, a sarjában sem az, és nem tanúsíthat',
  async () => {
    const s = await lepcsosTove();
    // B2 sarja, és benne N mint MEGNEVEZETT alapító (a belépése a sarj létrejöttére hivatkozik)
    s.B2.x.koinotValt('');
    const K = await s.B2.x.tesz('KoinoLetrehozas', { nev: 'Sarj', leiras: null, alapitok: [s.N.x.szerzo], zart: true,
      tove: s.P.azonosito, toveTagsag: { horgony: s.B2.be.azonosito, lanc: [s.B2.be, s.B2.m] }, szabalyok: teljesSzabalyok() },
    VAGAS);
    s.N.x.koinotValt(K.azonosito);
    const nAlap = await s.N.x.tesz('Belepes', { alapitas: K.azonosito }, VAGAS + 10);
    const tar = await ujTar(K.azonosito);
    const r = await beolvasztas(tar, [...s.p, K, nAlap], K.azonosito);
    if (r.elutasitva.length) { process.stderr.write('    (elutasítva: ' + JSON.stringify(r.elutasitva) + ')\n'); return false; }
    const l = await lepcso2E(tar, K.azonosito, K.azonosito, ujIdentitasNezet());
    const t = await tanusithatE(tar, K.azonosito, K.azonosito, ujIdentitasNezet());
    const nl = await lepcso2E(tar, K.azonosito, nAlap.azonosito, ujIdentitasNezet());
    // ⚠️ A próba nem vak: a régi szabály a létrejötte horgonyát és a megnevezett alapítót is az alapító körbe sorolta volna.
    return l.igen === false && t.igen === false && !/alapító kör/.test(l.ok) && nl.igen === false && !/alapító kör/.test(nl.ok);
  });

// ===================================
// 7. ⭐⭐ ⑤a — A TÖBBI RÉTEG A HOZOTT ENTITÁSOKRA
// ===================================

proba('⭐⭐ D118 (⑤a): a vállalás a hozott entitásokra — a bekapcsolódó tartja őket (a kisebb keretnél is, a számított összeggel), amit elhagyott, azt nem',
  async () => {
    const el = await bekapcsolodas({ sarjKeret: 150 });
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.Y.azonosito] });
    const tar = await tarba(el, elhagyva);
    const sajat = await tar.lancEsemenyei(el.B.kulcspar.keszulek);
    // ⭐ ⑤b: a láncom (a hozott előtaggal) és a jelen réteg szűrője — mint a parancssorban (`sajatLancomNezete`)
    const { nezet, lanc } = await bLanca(tar, el);
    const jelen = lanc.filter(nezet.szamit);
    const v = vallalasSzamitasa(lanc, { koino: el.K.azonosito, tudatpontKeret: 150, koinoLetrejotte: el.K.azonosito,
      szamit: nezet.szamit });
    // ⚠️ A próba nem vak: a csak sarjbeli lánc (a régi szűrő) a hozottakat nem látná, a bemondás szerinti mérleg (a
    // tőben 200) a W-t a 150-es keret fölöttinek látná.
    const regi = vallalasSzamitasa(sajat.filter((e) => e.koino === el.K.azonosito), { tudatpontKeret: 150 });
    const bemondassal = vallalasSzamitasa(jelen, { tudatpontKeret: 150 });
    return v.szeletek.has(el.W.azonosito) && !v.szeletek.has(el.Y.azonosito) && v.szeletek.has(elhagyva.azonosito)
      && !regi.szeletek.has(el.W.azonosito) && !bemondassal.szeletek.has(el.W.azonosito);
  });

proba('⭐ D118 (⑤a): a hozott entitás kereső-bejegyzése a sarjban — a tövek eseményeivel elfogadott, nélkülük „más koino eseménye”',
  async () => {
    const A = await ujEember('');
    const P = await A.tesz('KoinoLetrehozas', { nev: 'Tő', leiras: null, alapitok: [], zart: true, szabalyok: teljesSzabalyok() }, T0);
    A.koinotValt(P.azonosito);
    const B = await ujEember(P.azonosito);
    const g = await B.tesz('GondolatLetrehozas', { cim: 'Közösségi kert', meret: 10 }, T0 + 10);
    const bp = await B.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 100 }, T0 + 11);
    const ap = await A.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 50 }, T0 + 12);
    // ⭐⭐ D128: A pont-eseménye a lánca közepéről (az első eseménye a tő létrejötte) — a tanúsítványával utazik.
    const b = bejegyzesekEpitese({ letrejotte: g, pontEsemenyek: [bp, probaKiseroval(ap)] })[0];
    if (!b) return false;
    const K = 'K'.repeat(43);
    const vele = bejegyzesTartalma({ ...b, m: null }, K, T0 + 100, new Set([P.azonosito]));
    const nelkule = bejegyzesTartalma({ ...b, m: null }, K, T0 + 100);
    // ⭐ A kereső-tár útja is (a kapu, a felvétel, az index): a tövek neveivel a régióban, nélkülük nem.
    const nyit = async (tovek) => keresoTarNyitasa(K, await mkdtemp(join(tmpdir(), 'koino-bekapcsolodas-kt-')),
      { most: () => T0 + 100, ...(tovek ? { tovek: () => tovek } : {}) });
    const kt = await nyit(new Set([P.azonosito]));
    const be = await bejegyzesBefogadasa(kt, { ...b, m: null });
    const kt2 = await nyit(null);
    const be2 = await bejegyzesBefogadasa(kt2, { ...b, m: null });
    // ⭐ És a kérdés két oldala: a tartó találata és a kérdező ellenőrzése.
    const kerdes = { kerdes: 'közösségi', koino: K, most: T0 + 100 };
    const talal = helyTalalatai([{ ...b, m: null }], { ...kerdes, tovek: new Set([P.azonosito]) });
    const ellenor = talalatokEllenorzese(talal, { ...kerdes, tovek: new Set([P.azonosito]) });
    const ok = vele.rendben === true && !nelkule.rendben && /más koino/.test(nelkule.ok)
      && be.uj === true && kt.regioHalmaza(0, 0n).includes(be.azonosito) && !be2.uj && kt2.darab() === 0
      && talal.length === 1 && helyTalalatai([{ ...b, m: null }], kerdes).length === 0
      && ellenor.length === 1 && talalatokEllenorzese(talal, kerdes).length === 0;
    if (!ok) process.stderr.write('    (' + JSON.stringify([vele.ok, be.ok, be2.ok]) + ')\n');
    return ok;
  });

proba('⭐ D118 (⑤a): az átmeneti tár a tő eseményét is megtartja (a kérelem válasza) — az újranyitás után is', async () => {
  const s = await bekapcsolodas();
  const mappa = await mkdtemp(join(tmpdir(), 'koino-bekapcsolodas-atm-'));
  const atm = await atmenetiTarNyitasa(s.K.azonosito, mappa);
  await atm.hozzafuz(s.Y);
  const ujra = await atmenetiTarNyitasa(s.K.azonosito, mappa);
  await ujra.frissit?.();
  return atm.mind().some((e) => e.azonosito === s.Y.azonosito) && ujra.mind().some((e) => e.azonosito === s.Y.azonosito);
});

// ===================================
// 8. ⭐⭐ ⑤b — A LÁNC A BEKAPCSOLÓDOTT LÁNCON
// ===================================

/** B láncának eseményei a koinoban (a hozott előtaggal), sorszám szerint. */
async function bLanca(tar, s) {
  const nezet = await lancNezete(tar, s.K.azonosito, s.B.kulcspar.keszulek);
  return { nezet, lanc: (await tar.lancEsemenyei(s.B.kulcspar.keszulek)).filter(nezet.tagja).sort((a, b) => a.sorszam - b.sorszam) };
}

proba('⭐⭐ D118 (⑤b): a bekapcsolódó sarjbeli eseménye LÁNC-GYÖKERET hordoz — a napló a tőbeli előtagot is fedi, a kiosztás a hozott (az elhagyott nélkül); és a hazug bemondása a hozott tagsági csomag mellett is ELVETVE, nem csak jelzés',
  async () => {
    const el = await bekapcsolodas({ csomag: true });
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.Y.azonosito] });
    const tar = await tarba(el, elhagyva);
    const kornyezet = { koino: el.K.azonosito, kulcspar: el.B.kulcspar, szerzo: el.B.szerzo, tar };
    const uj = await tudatpontRendezese(kornyezet, el.Y.azonosito, 30);
    const g = uj?.lancGyoker;
    // A gyorsítótáras út és a teljes újraszámolás a láncból ugyanazt adja.
    const { nezet, lanc } = await bLanca(tar, el);
    const vart = await lancGyokerLancbol(lanc.filter((e) => e.sorszam < uj.sorszam), await koinoKerete(tar, el.K.azonosito), nezet);
    // A hazug: W 10-re — a valódi összeg 30 + 10 = 40, ő 90-et mond (lánc-gyökér nélkül, a láncát folytatva).
    // ⚠️ A próba nem vak: B tőbeli láncában egy tagsági csomag áll (a jelenből kizárt típus) — ha a helye hézagnak
    // látszana, a lánc „nem folytonos”, és a hazug bemondás csak jelzés volna.
    const hazug = await esemenyLetrehozasa({ koino: el.K.azonosito, tipus: 'TudatpontRendezes',
      adat: { entitas: el.W.azonosito, pont: 10, kiosztva: 90 }, elozo: uj.azonosito, sorszam: uj.sorszam + 1, ido: uj.ido + 1,
      entitas: el.W.azonosito, entitasSorszam: 9, latott: [] }, el.B.kulcspar);
    if (!(await esemenyMentese(tar, hazug)).mentve) return false;
    const kep = await koinoKepe(await koinoBemenete(tar, el.K.azonosito), { koino: el.K.azonosito, most: uj.ido + NAP });
    const kivetel = kep.allapot.kivetelek.find((x) => x.azonosito === hazug.azonosito);
    const ok = !!g && g.naplo?.d === uj.sorszam - 1 && g.kiosztas?.o?.[0] === 100 && azonosLancGyoker(g, vart)
      && !!uj.adat.bizonyitek && uj.adat.kiosztva === 130 && lanc.some((e) => e.tipus === 'TagsagiCsomag')
      && !kep.allapot.kivetelek.some((x) => x.azonosito === uj.azonosito)
      && !kep.allapot.nemEllenorizhetok.some((x) => x.azonosito === uj.azonosito)
      && /ellentmond a saját láncának/.test(kivetel?.ok ?? '');
    if (!ok) process.stderr.write('    (' + JSON.stringify({ g: !!g, d: g?.naplo?.d, o: g?.kiosztas?.o, sorszam: uj?.sorszam,
      kiosztva: uj?.adat?.kiosztva, kivetel: kivetel?.ok ?? null,
      jelzes: kep.allapot.nemEllenorizhetok.find((x) => x.azonosito === hazug.azonosito)?.ok ?? null }) + ')\n');
    return ok;
  });

proba('⛔⛔ D118 (⑤b): a NEM BEKAPCSOLÓDÓ sarjbeli lánca 1-ről indul (a tőbeli múltja nem a lánca) — és ha a múltja a sarj tárában van, a sarjbeli gondolata megmarad: nem elágazás, nem idő-visszalépés',
  async () => {
    const s = await bekapcsolodas();
    // N a tőben él (belépés, egy gondolat a vágás előtt), de nem bekapcsolódik.
    const N = await ujEember(s.P.azonosito);
    const nBe = await N.tesz('Belepes', {}, T0 + 20);
    const nG = await N.tesz('GondolatLetrehozas', { cim: 'N tőbeli', meret: 10 }, T0 + 30);
    const tar = await tarba(s, nBe, nG);
    // A sarjban (a művelettel): N belép, A (a létrehozó) meghívja, N gondolatot ír és pontot tesz rá.
    const kornyezetN = { koino: s.K.azonosito, kulcspar: N.kulcspar, szerzo: N.szerzo, tar };
    const kornyezetA = { koino: s.K.azonosito, kulcspar: s.A.kulcspar, szerzo: s.A.szerzo, tar };
    const kBe = await belepes(kornyezetN);
    await meghivas(kornyezetA, { kit: N.szerzo, horgonya: kBe.azonosito, sajatBelepes: s.K.azonosito });
    const kG = await gondolatLetrehozasa(kornyezetN, { cim: 'N sarjbeli' });
    const kGp = await tudatpontRendezese(kornyezetN, kG.azonosito, 40);
    const kep = await koinoKepe(await koinoBemenete(tar, s.K.azonosito), { koino: s.K.azonosito, most: kGp.ido + NAP });
    // ⚠️ A próba nem vak: a sarjbeli gondolat és a tőbeli ugyanazt a sorszámot viseli (2) — egy lánc-ágon elágazás
    // lenne (és a kisebb azonosító nyerne), az idő pedig visszalépne.
    const ok = kBe.sorszam === 1 && (kBe.elozo ?? null) === null && kG.sorszam === nG.sorszam
      && kep.allapot.entitasok.get(kG.azonosito)?.osszesPont === 40
      && !kep.allapot.ellentmondasok.some((x) => x.szerzo === N.szerzo)
      && !kep.allapot.idoEllentmondasok.some((x) => x.szerzo === N.szerzo);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ kBe: kBe.sorszam, kG: kG.sorszam, nG: nG.sorszam,
      pont: kep.allapot.entitasok.get(kG.azonosito)?.osszesPont ?? null,
      elagazas: kep.allapot.ellentmondasok.filter((x) => x.szerzo === N.szerzo).length,
      ido: kep.allapot.idoEllentmondasok.filter((x) => x.szerzo === N.szerzo).length }) + ')\n');
    return ok;
  });

proba('⛔ D118 (⑤b): ha a koino létrejötte még NEM érkezett meg, a láncom a koino saját eseményei — a bemondott összeg a korábbi pontjaimmal (a ③ óta az üres lánc jelen-szűrője mindent kizárt)',
  async () => {
    const A = await ujEember('');
    const P = await A.tesz('KoinoLetrehozas', { nev: 'Tő', leiras: null, alapitok: [], zart: true,
      szabalyok: teljesSzabalyok() }, T0);
    const B = await ujEember(P.azonosito);
    const tar = await ujTar(P.azonosito);   // a létrejötte nélkül (a vendég a csere előtt lép be)
    const k = { koino: P.azonosito, kulcspar: B.kulcspar, szerzo: B.szerzo, tar };
    await belepes(k);
    const g1 = await gondolatLetrehozasa(k, { cim: 'Első' });
    await tudatpontRendezese(k, g1.azonosito, 30);
    const g2 = await gondolatLetrehozasa(k, { cim: 'Második' });
    const p2 = await tudatpontRendezese(k, g2.azonosito, 20);
    const { lanc } = await bLanca(tar, { K: P, B });
    const ok = !(await tar.esemeny(P.azonosito)) && p2.adat.kiosztva === 50 && lanc.length === 5 && p2.sorszam === 5;
    if (!ok) process.stderr.write('    (' + JSON.stringify({ kiosztva: p2.adat.kiosztva, lanc: lanc.length, sorszam: p2.sorszam }) + ')\n');
    return ok;
  });

proba('⭐⭐ D118 (⑤b): a LÁNC-ELLENŐRZÉS a bekapcsolódott láncon — a kérdező a hozott előtagról is kérdez, a szerző felel, minden igazolódik; a teljes kiosztás-lista a hozott (az elhagyott nélkül)',
  async () => {
    const el = await bekapcsolodas({ csomag: true });
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.W.azonosito] });
    const tar = await tarba(el, elhagyva);
    await tudatpontRendezese({ koino: el.K.azonosito, kulcspar: el.B.kulcspar, szerzo: el.B.szerzo, tar }, el.Y.azonosito, 30);
    const kerdesek = await lancKerdesek({ tar, koino: el.K.azonosito, tarolo: memoriaLancTarolo(), veletlen: () => 0 },
      [el.B.kulcspar.keszulek]);   // ⭐⭐ D128: a kérdés egy láncról (a készülékéről)
    const valaszok = await lancKiszolgalo({ tar, koino: el.K.azonosito }).valasz(kerdesek);
    const tarolo = memoriaLancTarolo();
    const r = await lancValaszokFeldolgozasa({ tar, koino: el.K.azonosito, tarolo }, kerdesek, valaszok);
    const q = kerdesek[0];
    const v = valaszok[0];
    // ⚠️ A lista nem vak: a nézet nélkül a tőbeli W 100 (az elhagyott) is benne volna.
    const ok = kerdesek.length === 1 && q.i.some(([s]) => s <= el.c.sorszam) && v?.f === 1
      && r.igazolt === q.i.length + 1 && r.leletek.length === 0 && r.fuggo === 0
      && JSON.stringify(v?.k) === JSON.stringify([[el.Y.azonosito, 100]]);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ kerdesek: kerdesek.length, i: q?.i?.map((t) => t[0]), f: v?.f ?? null,
      r, k: v?.k ?? null }) + ')\n');
    return ok;
  });

export default futtatas;
