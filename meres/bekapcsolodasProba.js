// meres/bekapcsolodasProba.js — ⭐⭐ D118 (a bekapcsolódás ④a): a bekapcsolódás
//
// Azt bizonyítja, hogy a szülő tagja a bekapcsolódásával a gyermekbe viszi a súlyát és a tagságát: a bekapcsolódás a
// szülőbeli láncát a vágás előtti utolsó eseménye után folytatja, és a tagsági bizonyítékát hozza; a kapu a koino és a
// szülő születésével ellenőriz (a nem tagot, a rossz lánc-pontot, a más koinoból jövőt, a hamis bizonyítékot elveti — a
// tagsági csomagba csomagolt hamis bekapcsolódást is); ⭐⭐ D132 (KV1 (A)): a születés UTÁN felvett tag is bekapcsolódhat, és aki
// a vágás előtt nem volt a szülőben, lánc-pont nélkül (a gyermekbeli lánca elölről); a gyermekben a bekapcsolódás tagsági horgony;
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
 * A szülő (A alapítja, B tag), a gyermek (A hozza létre a vágáskor), és B bekapcsolódása. B a szülőben: Y gondolat (100 pont),
 * W gondolat (100 pont), egy nyitott javaslat Y-ra. A bekapcsolódás B vágás előtti utolsó eseménye után folytatja a láncát.
 * @param {Object} [b]
 * @param {Array<string>} [b.elhagy] - B a bekapcsolódáskor elhagyja (KZ3)
 * @param {boolean} [b.kesoMeghivas] - B meghívása a vágás UTÁN (a születés után felvett tag — D132: ő is bekapcsolódhat)
 * @param {boolean} [b.csomag] - ⑤b: B a szülőben egy tagsági csomagot is kiad (a jelen rétegből kizárt típus a láncában)
 * @param {Array<string>} [b.szuloProfil] - ⭐ D132 (KV8): a szülő kötelező profil-mezői (B profilját A a meghívással tanúsítja)
 * @param {Array<string>} [b.gyermekProfil] - ⭐ D132 (KV8): a gyermek kötelező profil-mezői
 * @param {Array<string>} [b.mondottProfil] - ⭐ D132 (KV8): amit B a bekapcsolódásában a szülőéként mond (alapból a szülőé)
 */
async function bekapcsolodas({ elhagy, kesoMeghivas = false, gyermekKeret = null, csomag = false, szuloProfil = null,
  gyermekProfil = null, mondottProfil } = {}) {
  const A = await ujEember('');
  const P = await A.tesz('KoinoLetrehozas', { nev: 'Szülő', leiras: null, alapitok: [], zart: true,
    szabalyok: teljesSzabalyok(), ...(szuloProfil ? { profil: szuloProfil } : {}) }, T0);
  A.koinotValt(P.azonosito);
  const B = await ujEember(P.azonosito);
  const bBe = await B.tesz('Belepes', {}, T0 + 10);
  // ⭐ D132 (KV8): ha a szülő profilt kér, B profilja (a lenyomata) a horgonyán, és A meghívása ezt tanúsítja
  const bPr = szuloProfil ? await B.tesz('Profil', { lenyomat: PROFIL_L }, T0 + 10, { entitas: bBe.azonosito }) : null;
  const bM = await A.tesz('Meghivas', { kit: B.szerzo, sajatBelepes: P.azonosito, ...(bPr ? { profil: PROFIL_L } : {}) },
    kesoMeghivas ? VAGAS + 100 : T0 + 11, { entitas: bBe.azonosito });
  const Y = await B.tesz('GondolatLetrehozas', { cim: 'Y', meret: 10 }, T0 + 100);
  const yp = await B.tesz('TudatpontRendezes', { entitas: Y.azonosito, pont: 100 }, T0 + 101);
  const tcs = csomag ? await B.tesz('TagsagiCsomag', { lanc: [P, bBe, bM] }, T0 + 150, { entitas: bBe.azonosito }) : null;
  const W = await B.tesz('GondolatLetrehozas', { cim: 'W', meret: 10 }, T0 + 200);
  const wp = await B.tesz('TudatpontRendezes', { entitas: W.azonosito, pont: 100 }, T0 + 201);
  const p = [P, bBe, ...(bPr ? [bPr] : []), bM, Y, yp, ...(tcs ? [tcs] : []), W, wp];
  const c = wp;   // B vágás előtti utolsó szülőbeli eseménye
  // ----- a gyermek (A, a vágáskor) -----
  A.koinotValt('');
  const K = await A.tesz('KoinoLetrehozas', { nev: 'Gyermek', leiras: null, alapitok: [], zart: true, szulo: P.azonosito,
    szuloTagsag: { horgony: P.azonosito, lanc: [] }, ...(gyermekProfil ? { profil: gyermekProfil } : {}),
    szabalyok: teljesSzabalyok(gyermekKeret ? { tudatpontKeret: gyermekKeret } : {}) }, VAGAS);
  A.koinotValt(K.azonosito);
  // ----- ⭐ D127: B a szülőben a vágás után is dolgozik (a láncának szülőbeli ága — ott megmaradt), és bekapcsolódik a gyermekbe -----
  const tovabb = await esemenyLetrehozasa({ koino: P.azonosito, tipus: 'TudatpontRendezes',
    adat: { entitas: W.azonosito, pont: 120, kiosztva: 220 }, elozo: c.azonosito, sorszam: c.sorszam + 1, ido: VAGAS + 500,
    entitas: W.azonosito, entitasSorszam: wp.entitasSorszam + 1, latott: [] }, B.kulcspar);
  B.koinotValt(K.azonosito);
  const mondott = mondottProfil ?? szuloProfil;
  const bek = await B.tesz('Bekapcsolodas', { szulo: P.azonosito,
    lanc: { sorszam: c.sorszam, azonosito: c.azonosito }, szuloTagsag: { horgony: bBe.azonosito, lanc: [bBe, ...(bPr ? [bPr] : []), bM] },
    ...(elhagy ? { elhagy } : {}), ...(mondott?.length ? { szuloProfil: mondott } : {}) }, VAGAS + 600);
  return { A, B, P, K, Y, W, bBe, bM, tovabb, bek, p, c };
}

async function ujTar(koino) {
  return esemenyTarNyitasa(koino, await mkdtemp(join(tmpdir(), 'koino-bekapcsolodas-')));
}

/** A tárba: a szülő (a vágás előtti) eseményei, a gyermek születése, és amit még kér. */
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

proba('⭐⭐ D118 (④a): a bekapcsolódás a kapun — a koino és a szülő születésével átmegy; nélkülük nem (de nem végleg)', async () => {
  const s = await bekapcsolodas();
  const ures = await ujTar(s.K.azonosito);
  const nincsKoino = await esemenyMentese(ures, s.bek);
  if (!(await esemenyMentese(ures, s.P)).mentve) return false;
  const nincsKoino2 = await esemenyMentese(ures, s.bek);   // a szülő megvan, a koino még nem
  const tar = await tarba(s);
  const jo = await esemenyMentese(tar, s.bek);
  return !nincsKoino.mentve && nincsKoino.hianyzik === true && !nincsKoino2.mentve && nincsKoino2.hianyzik === true
    && jo.mentve === true;
});

proba('⛔ D118 (④a): a kapu elveti a hamis bekapcsolódást — nem tag, rossz lánc-pont, más szülőből, átírt bizonyíték',
  async () => {
    const tar = async (s) => tarba(s);
    // ⚠️ A változatok ugyanarról a lánc-pontról, mint a bekapcsolódás (`elagaztat`) — különben a lánc-pont bukna, nem a hiba.
    // (a) nem tag: a bizonyítékból hiányzik a meghívás
    const a = await bekapcsolodas();
    const nemTag = await a.B.elagaztat('Bekapcsolodas', { ...a.bek.adat, szuloTagsag: { horgony: a.bBe.azonosito, lanc: [a.bBe] } });
    // (⭐ D132: a vágás utáni meghívás már nem hiba — lent a saját próbája)
    // (c) rossz lánc-pont: a bekapcsolódás nem a megnevezett esemény után folytat
    const c = await bekapcsolodas();
    const rosszPont = await c.B.elagaztat('Bekapcsolodas', { ...c.bek.adat, lanc: { sorszam: c.c.sorszam - 1, azonosito: c.p[3].azonosito } });
    // (d) más szülőből: a bekapcsolódás egy másik koinot nevez meg szülőnek
    const d = await bekapcsolodas();
    const masik = await bekapcsolodas();
    const masSzulo = await d.B.elagaztat('Bekapcsolodas', { ...d.bek.adat, szulo: masik.P.azonosito });
    // (e) átírt bizonyíték-esemény (az aláírás a régi)
    const e = await bekapcsolodas();
    const atirt = await e.B.elagaztat('Bekapcsolodas', { ...e.bek.adat,
      szuloTagsag: { horgony: e.bBe.azonosito, lanc: [e.bBe, { ...e.bM, ido: e.bM.ido + 1 }] } });
    const r = [
      [await esemenyMentese(await tar(a), nemTag), /nem tagja a szülőnek/],
      [await esemenyMentese(await tar(c), rosszPont), /folytatja/],
      [await esemenyMentese(await tar(d), masSzulo), /nem a koino szülőjéből/],
      [await esemenyMentese(await tar(e), atirt), /nem hiteles/]
    ];
    const ok = r.every(([m, minta]) => !m.mentve && minta.test(m.ok));
    if (!ok) process.stderr.write('    (' + JSON.stringify(r.map(([m]) => m.ok)) + ')\n');
    return ok;
  });

// ===================================
// 1b. ⭐⭐ D132 (KV1 (A)): A SZÜLŐ MINDEN TAGJA BEKAPCSOLÓDHAT
// ===================================
//
// Csaba (2026-11-30): a szigorúbb felvételt „a csatlakozásnál, kell megtennie, mindenkinek, függetlenűl attól, hogy a szülő
// koino-ba mikor regisztrált” — a D118/3 vágáskori tagsága megszűnt (az időhatár semmit nem védett).

/**
 * C a gyermek születése UTÁN lép a szülőbe (B hívja meg, szintén a vágás után), ott ír egy gondolatot (Z, 50 pont), és lánc-pont
 * nélkül kapcsolódik be: a gyermekbeli lánca ELÖLRŐL indul (ugyanaz a készülék, a gyermekben az 1. sorszám, előző nélkül).
 */
async function kesoBelepo() {
  const s = await bekapcsolodas();
  const C = await ujEember(s.P.azonosito);
  const cBe = await C.tesz('Belepes', {}, VAGAS + 1000);
  // B meghívása a szülőben, a vágás után (B szülőbeli ágán, a `tovabb` után)
  const cM = await esemenyLetrehozasa({ koino: s.P.azonosito, tipus: 'Meghivas',
    adat: { kit: C.szerzo, sajatBelepes: s.bBe.azonosito }, elozo: s.tovabb.azonosito, sorszam: s.tovabb.sorszam + 1,
    ido: VAGAS + 1100, entitas: cBe.azonosito, entitasSorszam: 1, latott: [] }, s.B.kulcspar);
  const Z = await C.tesz('GondolatLetrehozas', { cim: 'Z', meret: 10 }, VAGAS + 1200);
  const zp = await C.tesz('TudatpontRendezes', { entitas: Z.azonosito, pont: 50 }, VAGAS + 1201);
  // a gyermekben: ugyanaz a készülék, a lánca 1-ről (egy új számláló)
  const Ck = await ujEember(s.K.azonosito, C.kulcspar);
  const szuloTagsag = { horgony: cBe.azonosito, lanc: [s.bBe, s.bM, cBe, cM] };
  const cBek = await Ck.tesz('Bekapcsolodas', { szulo: s.P.azonosito, lanc: null, szuloTagsag }, VAGAS + 2000);
  return { ...s, C, Ck, cBe, cM, Z, zp, cBek, szuloTagsag };
}

// Rontás: a bizonyíték időfeltétele vissza (a D118/3 — `szuloTagsagaEllenorzese`) → a kapu mindkettőt elveti → bukik.
proba('⭐⭐ D132 (KV1 (A)): a gyermek születése UTÁN meghívott tag is bekapcsolódhat — a kapu átengedi, a gyermekben tag, a hozott pontjai élnek',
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
// a hozott múlt a lánc-pont nélkül is a szülőbeli láncot számolná → Z vagy a pontja a gyermekben → bukik.
proba('⭐⭐ D132 (KV1 (A)): aki a születés UTÁN lépett a szülőbe, lánc-pont nélkül kapcsolódik be — tag, a szülőbeli múltja nem jön, a gyermekben tehet pontot',
  async () => {
    const s = await kesoBelepo();
    const tar = await tarba(s, s.bek);
    const m = await esemenyMentese(tar, s.cBek);
    // a szülőbeli (vágás utáni) gondolata és pontja: ha a tárba kerül is, a gyermek bemenetébe nem (a koino-szabály az olvasásé
    // és a cseréé — `koinoBemenete`, `csere.js`)
    await esemenyMentese(tar, s.Z);
    await esemenyMentese(tar, s.zp);
    const bemenet = await koinoBemenete(tar, s.K.azonosito);
    const zBe = { mentve: bemenet.some((e) => e.azonosito === s.Z.azonosito || e.azonosito === s.zp.azonosito) };
    const t = szerzoTagsaga(tagsagiIndex(bemenet, s.K.azonosito), s.C.szerzo);
    // a gyermekben pontot tesz a születés előtti Y-ra (a lánca: a bekapcsolódás után a 2.)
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
proba('⛔ D132 (KV1 (A)): a lánc-pont nélküli bekapcsolódás csak a gyermekbeli lánc ELEJE lehet, és csak taggal — különben a kapu elveti',
  async () => {
    const s = await kesoBelepo();
    // (a) lánc-pont nélkül, de a lánc közepén (C szülőbeli számlálójával: a Z pontja után)
    s.C.koinotValt(s.K.azonosito);
    const kozepen = await s.C.tesz('Bekapcsolodas', { szulo: s.P.azonosito, lanc: null, szuloTagsag: s.szuloTagsag }, VAGAS + 2000);
    // (b) elölről, de nem tag: a bizonyítékból hiányzik a meghívás
    const D = await ujEember(s.P.azonosito);
    const dBe = await D.tesz('Belepes', {}, VAGAS + 1000);
    const Dk = await ujEember(s.K.azonosito, D.kulcspar);
    const nemTag = await Dk.tesz('Bekapcsolodas', { szulo: s.P.azonosito, lanc: null,
      szuloTagsag: { horgony: dBe.azonosito, lanc: [dBe] } }, VAGAS + 2000);
    const a = await esemenyMentese(await tarba(s), kozepen);
    const b = await esemenyMentese(await tarba(s), nemTag);
    const ok = !a.mentve && /első eseménye/.test(a.ok) && !b.mentve && /nem tagja a szülőnek/.test(b.ok);
    if (!ok) process.stderr.write('    (' + JSON.stringify([a.ok, b.ok]) + ')\n');
    return ok;
  });

// ===================================
// 1c. ⭐⭐ D132 (KV8 (A)): A GYERMEK FELVÉTELI SZABÁLYA A BEKAPCSOLÓDÁSKOR — a kötelező profil-mezők
// ===================================
//
// Csaba elve: ha a gyermek szigorúbban vesz fel (ma: profil-mezőket kér — D93/5), azt a bekapcsolódáskor kell nézni,
// mindenkinél. Ha a szülő ugyanazokat (vagy többet) kérte, a szülőbeli tanúsítás átjön; ha nem, egy gyermekbeli tag tanúsítja.

// Rontás: a `tagsag.js` a bekapcsolódást a profil-kéréstől függetlenül tagnak veszi (a régi) → előtte is tag → bukik; a bekapcsolódás
// a meghívások ciklusába nem jut (a „horgony nem belépés”) → a tanúsítás után sem tag → bukik.
proba('⭐⭐ D132 (KV8 (A)): ha a gyermek profilt kér, amit a szülő nem — a bekapcsolódó csak egy gyermekbeli tag tanúsításával tag (a meghívás a bekapcsolódására szól, a profiljával)',
  async () => {
    const s = await bekapcsolodas({ gyermekProfil: ['nev', 'telepules'] });
    const tar = await tarba(s, s.bek);
    const tagja = async () => szerzoTagsaga(tagsagiIndex(await koinoBemenete(tar, s.K.azonosito), s.K.azonosito), s.B.szerzo);
    const elotte = await tagja();
    // az ok a horgony szintjén (a szerzőé összefoglal: „nem tag”)
    const miert = horgonyTagsaga(tagsagiIndex(await koinoBemenete(tar, s.K.azonosito), s.K.azonosito), s.bek.azonosito);
    // ⭐ az identitás-réteg kérdése (a `tagsag` parancs, az automatikus meghívás) ugyanígy ítél — a tárból gyűjtve
    const tagEelotte = await tagE(tar, s.K.azonosito, s.bek.azonosito);
    // B profilja a gyermekben (a bekapcsolódása szeletén), és A (a létrehozó, tag) meghívása, ami ezt tanúsítja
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

// Rontás: a fedés feltétele ki (`szuloProfilFedi` mindig hamis) → a szülő tanúsítása sem fed → az első bukik; a program
// a `szuloProfil`-t nem írja — ezt a parancssori próba méri.
proba('⭐⭐ D132 (KV8 (A)): ha a szülő is kérte a gyermek mezőit, a szülőbeli tanúsítás átjön — tanúsítás nélkül tag; ha a gyermek TÖBBET kér, nem',
  async () => {
    const fed = await bekapcsolodas({ szuloProfil: ['nev', 'telepules'], gyermekProfil: ['nev'] });
    const tobbet = await bekapcsolodas({ szuloProfil: ['nev'], gyermekProfil: ['nev', 'telepules'] });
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

// Rontás: a kapu a bemondott szülőbeli mezőket nem veti össze a szülő születésével → a hazug bekapcsolódás átmegy → bukik.
proba('⛔ D132 (KV8 (A)): a bekapcsolódás nem mondhat a szülőének olyan profil-mezőt, amit a szülő nem kér — a kapu elveti',
  async () => {
    const hazug = await bekapcsolodas({ gyermekProfil: ['nev'], mondottProfil: ['nev'] });
    const r = await esemenyMentese(await tarba(hazug), hazug.bek);
    const ok = !r.mentve && /nem kér/.test(r.ok);
    if (!ok) process.stderr.write('    (' + r.ok + ')\n');
    return ok;
  });

// ===================================
// 2. A TAGSÁG ÖRÖKLÉSE (D118/3)
// ===================================

proba('⭐⭐ D118/3: a bekapcsolódott a gyermekben TAG (a horgonya a bekapcsolódása) — bekapcsolódás nélkül nem', async () => {
  const s = await bekapcsolodas();
  const tar = await tarba(s, s.bek);
  const esemenyek = await koinoBemenete(tar, s.K.azonosito);
  const vele = szerzoTagsaga(tagsagiIndex(esemenyek, s.K.azonosito), s.B.szerzo);
  const nelkule = szerzoTagsaga(tagsagiIndex(esemenyek.filter((e) => e !== s.bek && e.azonosito !== s.bek.azonosito),
    s.K.azonosito), s.B.szerzo);
  return vele.igen === true && vele.horgony === s.bek.azonosito && nelkule.igen !== true;
});

proba('⛔ D118 (④a): a tagsági csomagba csomagolt HAMIS bekapcsolódás nem ad tagságot — a csomag kapuja a születésekkel ellenőrzi',
  async () => {
    const s = await bekapcsolodas();
    const tar = await tarba(s);
    // A jó: B tagsági csomagja a gyermekben (a lánca: a bekapcsolódása és a koino születése).
    const idx = tagsagiIndex([s.K, s.bek], s.K.azonosito);
    const lanc = tagsagiLanc(idx, s.bek.azonosito);
    const jo = await s.B.tesz(TAGSAGI_CSOMAG, { lanc }, undefined, { entitas: s.bek.azonosito });
    // A hamis: egy idegen „bekapcsolódása” bizonyíték nélküli tagsággal (a szülőben nem tag), csomagba téve.
    const idegen = await ujEember(s.K.azonosito);
    const hamisBek = await idegen.tesz('Bekapcsolodas', { ...s.bek.adat, szuloTagsag: { horgony: s.bBe.azonosito, lanc: [s.bBe, s.bM] } });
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

// Rontás: a bekapcsolódás a szülőből „elviszi” a súlyt (a régi, áthelyező értelmezés: a szülőbeli pont 0-ra) → a szülőben Y és W
// eltűnik → bukik; a szülőbeli későbbi esemény a gyermekbe is átszivárog → a gyermekben W 120 → bukik.
proba('⭐⭐ D127 (KÖ3): a bekapcsolódó a SZÜLŐBEN megmarad — a pontjai ott élnek, a bekapcsolódás után írt szülőbeli eseménye is számít; a gyermekben a hozott (vágáskori) súlya — a két koino párhuzamos',
  async () => {
    const s = await bekapcsolodas();
    const most = VAGAS + 30 * NAP;
    const szulo = await koinoKepe([...s.p, s.tovabb], { koino: s.P.azonosito, most });
    const gyermek = await koinoKepe([...s.p, s.K, s.bek], { koino: s.K.azonosito, most });
    const pont = (kep, e) => kep.allapot.entitasok.get(e.azonosito)?.osszesPont ?? null;
    const sajat = (kep, e) => kep.allapot.entitasok.get(e.azonosito)?.hozzajarulok?.get(s.B.szerzo)?.pont ?? null;
    const jo = {
      szulo: pont(szulo, s.Y) === 100 && pont(szulo, s.W) === 120 && sajat(szulo, s.W) === 120,
      gyermek: pont(gyermek, s.Y) === 100 && pont(gyermek, s.W) === 100 && sajat(gyermek, s.W) === 100,
      nincsSzulobenEsemeny: !s.p.some((e) => e.tipus === 'Kikoltozes') && s.tovabb.koino === s.P.azonosito
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, sy: pont(szulo, s.Y), sw: pont(szulo, s.W), gy: pont(gyermek, s.Y), gw: pont(gyermek, s.W) }) + ')\n');
    return ok;
  });

proba('⛔⛔ D118 (④a): a bekapcsolódott új pontja a gyermekben a hozott pontjaival (és az elhagyottak nélkül) mondja be az összegét',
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

proba('⭐⭐ KZ3 (A): a gyermek kisebb keretébe (150) a hozott pontok a SZÁMÍTOTT összeggel férnek — elhagyás nélkül a második nem fér, Y elhagyásával a W befér (a szülőbeli bemondása 200)',
  async () => {
    const most = VAGAS + 30 * NAP;
    const s = await bekapcsolodas({ gyermekKeret: 150 });
    const kep = await koinoKepe([...s.p, s.K, s.bek], { koino: s.K.azonosito, most });
    const el = await bekapcsolodas({ gyermekKeret: 150 });
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.Y.azonosito] });
    const kep2 = await koinoKepe([...el.p, el.K, elhagyva], { koino: el.K.azonosito, most });
    // A művelet ugyanígy: B új pontja az elhagyott Y-ra (40) — a bemondás a hozott W 100-zal 140.
    const tar = await tarba(el, elhagyva);
    const uj = await tudatpontRendezese({ koino: el.K.azonosito, kulcspar: el.B.kulcspar, szerzo: el.B.szerzo, tar },
      el.Y.azonosito, 40);
    // ⚠️ A próba nem vak: a W pont-eseménye a szülőben 200-at mondott be (Y + W) — a bemondás szerint a 150-be nem férne.
    return uj?.adat?.kiosztva === 140
      && el.p.find((e) => e.adat?.entitas === el.W.azonosito)?.adat?.kiosztva === 200
      && kep.allapot.entitasok.get(s.Y.azonosito)?.osszesPont === 100 && !kep.allapot.entitasok.has(s.W.azonosito)
      && kep.allapot.kivetelek.some((k) => /túllépné a gyermek keretét/.test(k.ok))
      && !kep2.allapot.entitasok.has(el.Y.azonosito) && kep2.allapot.entitasok.get(el.W.azonosito)?.osszesPont === 100;
  });

// ===================================
// 5. ⛔ A BIZONYÍTÉKBAN UTAZÓ BEKAPCSOLÓDÁS — több nemzedéken
// ===================================
//
// B a nagyszülőből a szülőbe bekapcsolódott (a szülőbeli horgonya a bekapcsolódása), és onnan tovább a gyermekbe: a gyermekbeli
// bekapcsolódása bizonyítékában a SZÜLŐBELI bekapcsolódása utazik. A kapu ezt is ellenőrzi (a tár születéseivel) — különben egy
// hamis szülőbeli bekapcsolódás ingyen tagságot adna a gyermekben.
proba('⛔⛔ D118 (④a): a bizonyítékban utazó szülőbeli bekapcsolódást a kapu a születésekkel ellenőrzi — a valódi átmegy, a hamis (nem tag a nagyszülőben) nem',
  async () => {
    const A = await ujEember('');
    const G = await A.tesz('KoinoLetrehozas', { nev: 'Nagyszülő', leiras: null, alapitok: [], zart: true,
      szabalyok: teljesSzabalyok() }, T0);
    A.koinotValt(G.azonosito);
    const B = await ujEember(G.azonosito);
    const bBe = await B.tesz('Belepes', {}, T0 + 10);
    const bM = await A.tesz('Meghivas', { kit: B.szerzo, sajatBelepes: G.azonosito }, T0 + 11, { entitas: bBe.azonosito });
    const E = await ujEember(G.azonosito);
    const eBe = await E.tesz('Belepes', {}, T0 + 20);   // E-t senki nem hívta meg
    A.koinotValt('');
    const P = await A.tesz('KoinoLetrehozas', { nev: 'Szülő', leiras: null, alapitok: [], zart: true, szulo: G.azonosito,
      szuloTagsag: { horgony: G.azonosito, lanc: [] }, szabalyok: teljesSzabalyok() }, T0 + 10 * NAP);
    B.koinotValt(P.azonosito);
    const bPB = await B.tesz('Bekapcsolodas', { szulo: G.azonosito,
      lanc: { sorszam: bBe.sorszam, azonosito: bBe.azonosito }, szuloTagsag: { horgony: bBe.azonosito, lanc: [bBe, bM] } },
    T0 + 10 * NAP + 100);
    E.koinotValt(P.azonosito);
    const ePB = await E.tesz('Bekapcsolodas', { szulo: G.azonosito,
      lanc: { sorszam: eBe.sorszam, azonosito: eBe.azonosito }, szuloTagsag: { horgony: eBe.azonosito, lanc: [eBe] } },
    T0 + 10 * NAP + 200);
    A.koinotValt('');
    const K = await A.tesz('KoinoLetrehozas', { nev: 'Gyermek', leiras: null, alapitok: [], zart: true, szulo: P.azonosito,
      szuloTagsag: { horgony: P.azonosito, lanc: [] }, szabalyok: teljesSzabalyok() }, T0 + 20 * NAP);
    const tovabb = async (ki, pb) => {
      ki.koinotValt(K.azonosito);
      return ki.tesz('Bekapcsolodas', { szulo: P.azonosito,
        lanc: { sorszam: pb.sorszam, azonosito: pb.azonosito }, szuloTagsag: { horgony: pb.azonosito, lanc: [pb] } },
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
// 6. ⭐⭐ ④c — A 2. LÉPCSŐ ÖRÖKLÉSE (4.6) és az alapító a gyermekben (4.2)
// ===================================
//
// A szülőben háromtagú alapító kör (A, A2, A3); M-et ők hárman tanúsítják (2. lépcsős), N-et senki. A hozza létre a
// gyermeket, M és N bekapcsolódik. A gyermekben: A és M a szülőbeli állapotát hozza (2. lépcsős, A tanúsíthat is — a szülőben
// alapító kör); N nem; és ⛔ B2 (a szülő tagja, de nem 2. lépcsős) gyermekében B2 a létrehozóként NEM kap hatalmat (4.2:
// az alapító nem a fa gyökere). A vágás után N-nek adott tanúsítás nem öröklődik (a kapu nem engedi a gyermekbe).

async function lepcsosSzulo() {
  const A = await ujEember('');
  const A2 = await ujEember('');
  const A3 = await ujEember('');
  const P = await A.tesz('KoinoLetrehozas', { nev: 'Szülő', leiras: null, alapitok: [A2.szerzo, A3.szerzo], zart: true,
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

/** A gyermek (`ki` hozza létre, a szülőbeli horgonyával) és a bekapcsolódók. */
async function lepcsosGyermek(s, ki, kiHorgony, kiLanc, beko = [], szabalyok = {}) {
  ki.koinotValt('');
  const K = await ki.tesz('KoinoLetrehozas', { nev: 'Gyermek', leiras: null, alapitok: [], zart: true, szulo: s.P.azonosito,
    szuloTagsag: { horgony: kiHorgony, lanc: kiLanc }, szabalyok: teljesSzabalyok(szabalyok) }, VAGAS);
  ki.koinotValt(s.P.azonosito);
  const k = [K];
  for (const t of beko) {
    t.x.koinotValt(K.azonosito);
    k.push(await t.x.tesz('Bekapcsolodas', { szulo: s.P.azonosito,
      lanc: { sorszam: t.be.sorszam, azonosito: t.be.azonosito }, szuloTagsag: { horgony: t.be.azonosito, lanc: [t.be, t.m] } },
    VAGAS + 100));
    t.x.koinotValt(s.P.azonosito);
  }
  return { K, k };
}

proba('⭐⭐ D118 (④c): a 2. lépcső a vágáskori állapotból öröklődik — A (alapító kör) és M (3 tanúsítás) igen, N nem; a vágás utáni tanúsítás nem számít',
  async () => {
    const s = await lepcsosSzulo();
    // N EGY tanúsítást kap a szülőben (a vágás előtt): a szülő szabálya (3) szerint nem 2. lépcsős — ⚠️ a gyermeké 1, és ha a
    // szülő kérdése a gyermek szabályával futna, N tévesen örökölne (a próba így a szülő szabályát is méri).
    s.p.push(await s.A.tesz('Tanusitas', { kit: s.N.x.szerzo, sajatBelepes: s.P.azonosito }, T0 + 200, { entitas: s.N.be.azonosito }));
    // ⚠️ M és N bekapcsolódása: a lánc-pontjuk az utolsó vágás előtti eseményük (a belépésük — a tanúsítás másoké)
    const { K, k } = await lepcsosGyermek(s, s.A, s.P.azonosito, [], [s.M, s.N], { tanusitasKell: 1 });
    // a vágás után N-nek adott tanúsítás (a szülőben)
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
    const ok = aL.igen && /örökölt/.test(aL.ok) && aT.igen && mL.igen && /örökölt/.test(mL.ok) && !mT.igen && !nL.igen
      && r.idegen >= 1;
    if (!ok) process.stderr.write('    (' + JSON.stringify({ aL: aL.ok, aT: aT.ok, mL: mL.ok, mT: mT.ok, nL: nL.ok, idegen: r.idegen }) + ')\n');
    return ok;
  });

proba('⛔ D118 (④c, 4.2): a gyermek létrehozója NEM kap hatalmat a születéssel — aki a szülőben nem 2. lépcsős, a gyermekében sem az, és nem tanúsíthat',
  async () => {
    const s = await lepcsosSzulo();
    // B2 gyermeke, és benne N mint MEGNEVEZETT alapító (a belépése a gyermek születésére hivatkozik)
    s.B2.x.koinotValt('');
    const K = await s.B2.x.tesz('KoinoLetrehozas', { nev: 'Gyermek', leiras: null, alapitok: [s.N.x.szerzo], zart: true,
      szulo: s.P.azonosito, szuloTagsag: { horgony: s.B2.be.azonosito, lanc: [s.B2.be, s.B2.m] }, szabalyok: teljesSzabalyok() },
    VAGAS);
    s.N.x.koinotValt(K.azonosito);
    const nAlap = await s.N.x.tesz('Belepes', { alapitas: K.azonosito }, VAGAS + 10);
    const tar = await ujTar(K.azonosito);
    const r = await beolvasztas(tar, [...s.p, K, nAlap], K.azonosito);
    if (r.elutasitva.length) { process.stderr.write('    (elutasítva: ' + JSON.stringify(r.elutasitva) + ')\n'); return false; }
    const l = await lepcso2E(tar, K.azonosito, K.azonosito, ujIdentitasNezet());
    const t = await tanusithatE(tar, K.azonosito, K.azonosito, ujIdentitasNezet());
    const nl = await lepcso2E(tar, K.azonosito, nAlap.azonosito, ujIdentitasNezet());
    // ⚠️ A próba nem vak: a régi szabály a születés horgonyát és a megnevezett alapítót is az alapító körbe sorolta volna.
    return l.igen === false && t.igen === false && !/alapító kör/.test(l.ok) && nl.igen === false && !/alapító kör/.test(nl.ok);
  });

// ===================================
// 7. ⭐⭐ ⑤a — A TÖBBI RÉTEG A HOZOTT ENTITÁSOKRA
// ===================================

proba('⭐⭐ D118 (⑤a): a vállalás a hozott entitásokra — a bekapcsolódó tartja őket (a kisebb keretnél is, a számított összeggel), amit elhagyott, azt nem',
  async () => {
    const el = await bekapcsolodas({ gyermekKeret: 150 });
    const elhagyva = await el.B.elagaztat('Bekapcsolodas', { ...el.bek.adat, elhagy: [el.Y.azonosito] });
    const tar = await tarba(el, elhagyva);
    const sajat = await tar.lancEsemenyei(el.B.kulcspar.keszulek);
    // ⭐ ⑤b: a láncom (a hozott előtaggal) és a jelen réteg szűrője — mint a parancssorban (`sajatLancomNezete`)
    const { nezet, lanc } = await bLanca(tar, el);
    const jelen = lanc.filter(nezet.szamit);
    const v = vallalasSzamitasa(lanc, { koino: el.K.azonosito, tudatpontKeret: 150, koinoSzuletes: el.K.azonosito,
      szamit: nezet.szamit });
    // ⚠️ A próba nem vak: a csak gyermekbeli lánc (a régi szűrő) a hozottakat nem látná, a bemondás szerinti mérleg (a
    // szülőben 200) a W-t a 150-es keret fölöttinek látná.
    const regi = vallalasSzamitasa(sajat.filter((e) => e.koino === el.K.azonosito), { tudatpontKeret: 150 });
    const bemondassal = vallalasSzamitasa(jelen, { tudatpontKeret: 150 });
    return v.szeletek.has(el.W.azonosito) && !v.szeletek.has(el.Y.azonosito) && v.szeletek.has(elhagyva.azonosito)
      && !regi.szeletek.has(el.W.azonosito) && !bemondassal.szeletek.has(el.W.azonosito);
  });

proba('⭐ D118 (⑤a): a hozott entitás kereső-bejegyzése a gyermekben — az ősök eseményeivel elfogadott, nélkülük „más koino eseménye”',
  async () => {
    const A = await ujEember('');
    const P = await A.tesz('KoinoLetrehozas', { nev: 'Szülő', leiras: null, alapitok: [], zart: true, szabalyok: teljesSzabalyok() }, T0);
    A.koinotValt(P.azonosito);
    const B = await ujEember(P.azonosito);
    const g = await B.tesz('GondolatLetrehozas', { cim: 'Közösségi kert', meret: 10 }, T0 + 10);
    const bp = await B.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 100 }, T0 + 11);
    const ap = await A.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 50 }, T0 + 12);
    // ⭐⭐ D128: A pont-eseménye a lánca közepéről (az első eseménye a szülő születése) — a tanúsítványával utazik.
    const b = bejegyzesekEpitese({ szuletes: g, pontEsemenyek: [bp, probaKiseroval(ap)] })[0];
    if (!b) return false;
    const K = 'K'.repeat(43);
    const vele = bejegyzesTartalma({ ...b, m: null }, K, T0 + 100, new Set([P.azonosito]));
    const nelkule = bejegyzesTartalma({ ...b, m: null }, K, T0 + 100);
    // ⭐ A kereső-tár útja is (a kapu, a felvétel, az index): az ősök neveivel a régióban, nélkülük nem.
    const nyit = async (osok) => keresoTarNyitasa(K, await mkdtemp(join(tmpdir(), 'koino-bekapcsolodas-kt-')),
      { most: () => T0 + 100, ...(osok ? { osok: () => osok } : {}) });
    const kt = await nyit(new Set([P.azonosito]));
    const be = await bejegyzesBefogadasa(kt, { ...b, m: null });
    const kt2 = await nyit(null);
    const be2 = await bejegyzesBefogadasa(kt2, { ...b, m: null });
    // ⭐ És a kérdés két oldala: a tartó találata és a kérdező ellenőrzése.
    const kerdes = { kerdes: 'közösségi', koino: K, most: T0 + 100 };
    const talal = helyTalalatai([{ ...b, m: null }], { ...kerdes, osok: new Set([P.azonosito]) });
    const ellenor = talalatokEllenorzese(talal, { ...kerdes, osok: new Set([P.azonosito]) });
    const ok = vele.rendben === true && !nelkule.rendben && /más koino/.test(nelkule.ok)
      && be.uj === true && kt.regioHalmaza(0, 0n).includes(be.azonosito) && !be2.uj && kt2.darab() === 0
      && talal.length === 1 && helyTalalatai([{ ...b, m: null }], kerdes).length === 0
      && ellenor.length === 1 && talalatokEllenorzese(talal, kerdes).length === 0;
    if (!ok) process.stderr.write('    (' + JSON.stringify([vele.ok, be.ok, be2.ok]) + ')\n');
    return ok;
  });

proba('⭐ D118 (⑤a): az átmeneti tár az ős eseményét is megtartja (a kérelem válasza) — az újranyitás után is', async () => {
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

proba('⭐⭐ D118 (⑤b): a bekapcsolódó gyermekbeli eseménye LÁNC-GYÖKERET hordoz — a napló a szülőbeli előtagot is fedi, a kiosztás a hozott (az elhagyott nélkül); és a hazug bemondása a hozott tagsági csomag mellett is ELVETVE, nem csak jelzés',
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
    // ⚠️ A próba nem vak: B szülőbeli láncában egy tagsági csomag áll (a jelenből kizárt típus) — ha a helye hézagnak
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

proba('⛔⛔ D118 (⑤b): a NEM BEKAPCSOLÓDÓ gyermekbeli lánca 1-ről indul (a szülőbeli múltja nem a lánca) — és ha a múltja a gyermek tárában van, a gyermekbeli gondolata megmarad: nem elágazás, nem idő-visszalépés',
  async () => {
    const s = await bekapcsolodas();
    // N a szülőben él (belépés, egy gondolat a vágás előtt), de nem bekapcsolódik.
    const N = await ujEember(s.P.azonosito);
    const nBe = await N.tesz('Belepes', {}, T0 + 20);
    const nG = await N.tesz('GondolatLetrehozas', { cim: 'N szülőbeli', meret: 10 }, T0 + 30);
    const tar = await tarba(s, nBe, nG);
    // A gyermekben (a művelettel): N belép, A (a létrehozó) meghívja, N gondolatot ír és pontot tesz rá.
    const kornyezetN = { koino: s.K.azonosito, kulcspar: N.kulcspar, szerzo: N.szerzo, tar };
    const kornyezetA = { koino: s.K.azonosito, kulcspar: s.A.kulcspar, szerzo: s.A.szerzo, tar };
    const kBe = await belepes(kornyezetN);
    await meghivas(kornyezetA, { kit: N.szerzo, horgonya: kBe.azonosito, sajatBelepes: s.K.azonosito });
    const kG = await gondolatLetrehozasa(kornyezetN, { cim: 'N gyermekbeli' });
    const kGp = await tudatpontRendezese(kornyezetN, kG.azonosito, 40);
    const kep = await koinoKepe(await koinoBemenete(tar, s.K.azonosito), { koino: s.K.azonosito, most: kGp.ido + NAP });
    // ⚠️ A próba nem vak: a gyermekbeli gondolat és a szülőbeli ugyanazt a sorszámot viseli (2) — egy lánc-ágon elágazás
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

proba('⛔ D118 (⑤b): ha a koino születése még NEM érkezett meg, a láncom a koino saját eseményei — a bemondott összeg a korábbi pontjaimmal (a ③ óta az üres lánc jelen-szűrője mindent kizárt)',
  async () => {
    const A = await ujEember('');
    const P = await A.tesz('KoinoLetrehozas', { nev: 'Szülő', leiras: null, alapitok: [], zart: true,
      szabalyok: teljesSzabalyok() }, T0);
    const B = await ujEember(P.azonosito);
    const tar = await ujTar(P.azonosito);   // a születés nélkül (a vendég a csere előtt lép be)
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
    // ⚠️ A lista nem vak: a nézet nélkül a szülőbeli W 100 (az elhagyott) is benne volna.
    const ok = kerdesek.length === 1 && q.i.some(([s]) => s <= el.c.sorszam) && v?.f === 1
      && r.igazolt === q.i.length + 1 && r.leletek.length === 0 && r.fuggo === 0
      && JSON.stringify(v?.k) === JSON.stringify([[el.Y.azonosito, 100]]);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ kerdesek: kerdesek.length, i: q?.i?.map((t) => t[0]), f: v?.f ?? null,
      r, k: v?.k ?? null }) + ')\n');
    return ok;
  });

export default futtatas;
