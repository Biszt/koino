// meres/nezetProba.js

// Felelősség: ⭐⭐ A KÖZÖSSÉG FELTÖLTÖTT NÉZETEINEK PRÓBÁJA (D126 — a D123 PR4-e; `js/allapot/nezetKartya.js`, `js/felulet/nezetFelulet.js`,
// a `nezet` parancs, a lap útjai, `felulet/js/koinoNezetKeret.js`):
//   · a KÁRTYA szabályai: a kód a szöveg ELSŐ fájl-blokkja; a kód UTF-8 szöveg; ⭐⭐ D137 ②: a bekapcsolás MODULONKÉNT (a kód lenyomata,
//     a készülék könyvtárában), koinonként, bármelyik koinoban, korlátosan; a könyvtár jegyzéke; a kártya állása (be / újabb / ki);
//   · a NÉZET-FELÜLET alakja: a keret tartalma (a CSP és az őr a LEGELEJÉN, a kliens, a kód), a válasz csak a kimondott mezőkkel, a
//     kérdés-készlet (az ismeretlen kérdés megnevezve, a darab korlátos);
//   · ⭐⭐ D137 ④ a KÉRDÉSEK a beépített nézetekből: a síkidomé (`gyerekek` — ugyanazzal a gyűjtéssel) és a pakli szűrői (`entitasok`: ág,
//     típus, gondolattípus, kategória, pontküszöb); a kérdés adata szigorú (ismeretlen mező hiba); a hiányzót a program elkéri;
//   · ⭐⭐ D137 ③ a NYILATKOZAT: a fájl legelején (a nevével, a felület-változatával, a kérdéseivel — szigorúan), a leírás minden kérdést
//     és mezőt megnevez, a minta nézet érvényes; a parancssor és a lap útjai csak nyilatkozattal vesznek fel, és a nézet csak a kimondott
//     kérdést kérdezheti (a programtól és a laptól sem kap mást);
//   · a PARANCSSOR (valódi folyamatokkal): a feltöltés (a kép a típust és a szöveget hordozza, a kód a szöveg törzsében, a fájl-igény
//     a kódot kéri), a lista, a kód, a be- és kikapcsolás (a bekapcsolás csak `igen`-nel), a hibás fájl és a sok pont megnevezve;
//   · a LAP ÚTJAI (a valódi felület): a feltöltés, a lista, a kártya (a kimondással), a keret csak bekapcsolva, a rossz lenyomat
//     megnevezve, a kérdések válaszai, a kikapcsolás; ⭐⭐ D137 ②: a könyvtár (a kód másolata — a koino fájl-tára nélkül is fut; a
//     megváltozott fájl nem), a saját nézet, egy MÁSIK koinoban is, a törlés; a lap CSP-je (`frame-src 'none'`);
//   · ⭐⭐ az ELSZIGETELÉS a VALÓDI lapon, fej nélküli Chrome-mal (a 92. mérés (b) részéből): egy „rosszindulatú” nézet a valódi
//     kapu mögött, a valódi keretben — a külvilágba (egy második helyi kiszolgáló és egy UDP-kapu) semmi nem jut ki, a lap kulcsa a
//     nézethez nem jut el, és közben a kérdéseire jó választ kap. ⛔ KONTROLLAL: ugyanaz a kérés a lapról kijut (a 92. mérés lelete:
//     egy szűrő mindent „zártnak” mutathat). Ha nincs Chrome a gépen, kimarad (mint az `sh`-t kívánó próbák).
//
// Használja: meres/mind.js (`nezet` — a `parancssor` csoportban).

import { mkdtemp, mkdir, writeFile, readFile, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir, networkInterfaces } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { createServer } from 'node:http';
import { createSocket } from 'node:dgram';

import {
  nezetSzovegBlokkjai, nezetKodja, kodSzovege, nezetJegyzekAlakja,
  NEZET_BEKAPCSOLT_KORLAT, BEEPITETT_NEZETEK, ALAP_NEZET, alapNezet, alapNezetBeallitasa, KARTYA_NEM_ALAP,
  // ⭐⭐ D137 ②: a könyvtár
  modulBekapcsolasa, modulKikapcsolasa, modulMindenholKi, bekapcsoltModul, konyvtarAlakja, modulFelvetele, modulTorlese, kartyaAllasa,
  KONYVTAR_KORLAT, KONYVTAR_MERET
} from '../js/allapot/nezetKartya.js';
import { NEZET_CSP, NEZET_OR, nezetKeretTartalma, nezetEntitasa, nezetKerdesAlakja, NEZET_LAP_DARAB,
  // ⭐⭐ D137 ③: a nyilatkozat és a változatok
  nezetNyilatkozata, nyilatkozatAlakja, NEZET_FELULET, NEZET_FELULETEK, NEZET_KERDES_SZOVEGE, nezetKliense,
  // ⭐⭐ D137 ④: a kérdések mezői, a szűrők, a gyerekek kurzora
  NEZET_KERDES_MEZOI, NEZET_SZURO_KORLAT, gyerekKurzor } from '../js/felulet/nezetFelulet.js';
import { szovegDarabbol } from '../js/esemeny/szovegDarab.js';
import { probaGyujtemeny } from './probaFuttato.js';

const { proba, futtatas } = probaGyujtemeny('A közösség feltöltött nézetei (D126 — PR4)');

const futtat = promisify(execFile);
const GYOKER = join(dirname(fileURLToPath(import.meta.url)), '..');
const mappak = [];
const varj = (ms) => new Promise((kesz) => setTimeout(kesz, ms));
const L = (c) => c.repeat(43);
/** ⭐⭐ D137 ③: egy nyilatkozat a fájl elejére (a próba-nézetek ezzel kezdődnek). */
const NYILATKOZAT = (nev = 'Próba', kerdesek = ['koino', 'entitasok']) => '<!-- koino-nezet\n' + JSON.stringify({ nev, felulet: 1, kerdesek })
  + '\n-->\n';
/** Egy érvényes nyilatkozat (objektumként — a könyvtár jegyzékébe). */
const NY = { nev: 'm', felulet: 1, kerdesek: [] };

async function ujMappa(elotag) {
  const m = await mkdtemp(join(tmpdir(), elotag));
  mappak.push(m);
  return m;
}

// ===== ⭐ A KÁRTYA SZABÁLYAI =====

// Rontás: (a) a kód az UTOLSÓ fájl-blokk → a második fájlt adja → bukik; (b) a sima szövegben is keres → bukik; (c) a hibás UTF-8-at
// elfogadja → bukik.
proba('⭐ a KÁRTYA: a szövege a leírás és a kód fájl-blokkja; a kód a szöveg ELSŐ fájl-blokkja (sima szövegben nincs); a kód UTF-8 szöveg', () => {
  const blokkok = nezetSzovegBlokkjai({ leiras: 'Egy <b>térkép</b>\nkét sor', kod: { lenyomat: L('A'), nev: 'C:\\x\\terkep.html' } });
  const ketFajl = [...blokkok, { tipus: 'fajl', url: '/api/fajl/' + L('B'), nev: 'masik.html' }];
  const kepElotte = [{ tipus: 'kep', url: '/api/fajl/' + L('K') }, ...blokkok];
  let hibasUtf = null;
  try { kodSzovege(new Uint8Array([0x3c, 0xff, 0xfe])); } catch (h) { hibasUtf = h.message; }
  let ures = null;
  try { kodSzovege(new Uint8Array(0)); } catch (h) { ures = h.message; }
  const jo = {
    alak: blokkok.length === 2 && blokkok[0].tipus === 'szoveg' && blokkok[0].tartalom === 'Egy &lt;b&gt;térkép&lt;/b&gt;<br>két sor'
      && blokkok[1].tipus === 'fajl' && blokkok[1].url === '/api/fajl/' + L('A') && blokkok[1].nev === 'terkep.html',
    leirasNelkul: nezetSzovegBlokkjai({ kod: { lenyomat: L('A'), nev: '' } }).length === 1
      && nezetSzovegBlokkjai({ kod: { lenyomat: L('A') } })[0].nev === 'nezet.html',
    elso: nezetKodja(ketFajl)?.lenyomat === L('A') && nezetKodja(kepElotte)?.lenyomat === L('A'),
    simaSzoveg: nezetKodja('/api/fajl/' + L('A')) === null && nezetKodja(null) === null
      && nezetKodja([{ tipus: 'fajl', url: 'https://idegen.example/x.html' }]) === null,
    utf: kodSzovege(new TextEncoder().encode('\uFEFF<p>é</p>')) === '<p>é</p>' && /UTF-8/.test(hibasUtf ?? '') && /üres/.test(ures ?? '')
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, blokkok }) + ')\n');
  return ok;
});

// ⭐⭐ D137 ② (Csaba, 2026-12-12: „igen, így képzeltem el”): a bekapcsolás MODULONKÉNT (a modul a kód lenyomata), koinonként, bármelyik
// koinoban; a könyvtár jegyzéke (a forrás, a korlátok); a kártya állása (be / újabb kód van rajta / ki). Rontás: (a) a koinot nem nézi
// → egy másik koinoban is be → bukik (koinonkent); (b) a korlát elmarad → bukik (korlat); (c) a kikapcsolás a többit is viszi → bukik
// (ki); (d) a régi kártyás alak megmarad → bukik (regi); (e) a könyvtár egy kódot kétszer vesz fel → bukik (egyszer); (f) a méret-korlát
// elmarad → bukik (meret); (g) a mindenhol-ki egy koinot kihagy → bukik (mindenhol); (h) a kártya állása a régebbi kódot is `be`-nek
// mondja → bukik (allas).
proba('⭐⭐ D137 ② a JEGYZÉK és a KÖNYVTÁR: a bekapcsolás modulonként, koinonként (bármelyik koinoban), korlátosan; a kikapcsolás csak azt viszi; a régi kártyás alak elmarad; a könyvtár egy kódot egyszer vesz fel, a darab és a méret korlátos; a törlés minden koinoban kikapcsol; a kártya állása be / újabb / ki', () => {
  let j = nezetJegyzekAlakja(null);
  j = modulBekapcsolasa(j, { koino: 'K1', modul: L('x'), most: 1000 });
  j = modulBekapcsolasa(j, { koino: 'K1', modul: L('y'), most: 2000 });
  j = modulBekapcsolasa(j, { koino: 'K2', modul: L('x'), most: 3000 });
  let teli = nezetJegyzekAlakja(null);
  for (let i = 0; i < NEZET_BEKAPCSOLT_KORLAT; i++) teli = modulBekapcsolasa(teli, { koino: 'K', modul: String(i).padStart(43, 'm'), most: i + 1 });
  const hiba = (f) => { try { f(); return null; } catch (h) { return h.message; } };
  const korlat = hiba(() => modulBekapcsolasa(teli, { koino: 'K', modul: L('q') }));
  const ki = modulKikapcsolasa(j, { koino: 'K1', modulok: [L('x')] });
  const kiNemVolt = modulKikapcsolasa(j, { koino: 'K1', modulok: [L('c')] });
  const mindenhol = modulMindenholKi(j, L('x'));
  const regi = nezetJegyzekAlakja({ koinok: { K1: { ido: 5, nezetek: { [L('a')]: { lenyomat: L('x'), ido: 5, cim: 'T' } } } } });
  const szemet = nezetJegyzekAlakja({ koinok: { K1: { modulok: { [L('a')]: { ido: 5 }, rossz: { ido: 1 }, [L('b')]: {} } }, K3: 'x', K4: { modulok: {} } } });
  // a könyvtár (⭐ D137 ③: a nyilatkozattal — `fel`)
  const fel = (kk, b) => modulFelvetele(kk, { nyilatkozat: NY, ...b });
  const kartyarol = (kartya) => ({ fajta: 'kartya', koino: 'K1', kartya, szerzo: 'S' });
  let k = konyvtarAlakja(null);
  k = fel(k, { modul: L('x'), cim: 'Térkép', nev: 't.html', bajt: 100, forras: kartyarol(L('a')), most: 1 });
  const elso = k;
  const masodszor = fel(k, { modul: L('x'), cim: 'Más cím', bajt: 100, forras: { fajta: 'fajl' }, most: 2 });
  k = fel(k, { modul: L('y'), cim: 'Naptár', bajt: 200, forras: { fajta: 'fajl' }, most: 3 });
  let tele = konyvtarAlakja(null);
  for (let i = 0; i < KONYVTAR_KORLAT; i++) tele = fel(tele, { modul: String(i).padStart(43, 'k'), cim: 'm', bajt: 1, forras: { fajta: 'fajl' }, most: i + 1 });
  const darabKorlat = hiba(() => fel(tele, { modul: L('z'), cim: 'z', bajt: 1, forras: { fajta: 'fajl' } }));
  const nagy = fel(konyvtarAlakja(null), { modul: L('n'), cim: 'n', bajt: KONYVTAR_MERET - 10, forras: { fajta: 'fajl' } });
  const meretKorlat = hiba(() => fel(nagy, { modul: L('o'), cim: 'o', bajt: 11, forras: { fajta: 'fajl' } }));
  const rosszForras = hiba(() => fel(k, { modul: L('r'), cim: 'r', bajt: 1, forras: { fajta: 'kartya', koino: 'K1', kartya: 'rövid' } }));
  const torolve = modulTorlese(k, L('y'));
  const ksz = konyvtarAlakja({ modulok: { [L('x')]: { cim: 'T', bajt: 1, ido: 1, forras: { fajta: 'fajl' }, nyilatkozat: NY },
    rossz: { bajt: 1, ido: 1, forras: { fajta: 'fajl' }, nyilatkozat: NY },
    [L('b')]: { cim: 'B', bajt: 1, ido: 1, forras: { fajta: 'valami' }, nyilatkozat: NY },
    [L('c')]: { cim: 'C', bajt: 1, ido: 1, forras: { fajta: 'fajl' } } } });   // ⭐ D137 ③: nyilatkozat nélkül elmarad
  const nyilatkozatNelkul = hiba(() => modulFelvetele(k, { modul: L('s'), cim: 's', bajt: 1, forras: { fajta: 'fajl' } }));
  const nyilatkozatRossz = hiba(() => modulFelvetele(k, { modul: L('s'), cim: 's', bajt: 1, forras: { fajta: 'fajl' },
    nyilatkozat: { nev: 's', felulet: 1, kerdesek: ['tarsak'] } }));
  const nevbol = modulFelvetele(k, { modul: L('s'), cim: '', bajt: 1, forras: { fajta: 'fajl' }, nyilatkozat: { nev: 'A nyilatkozat neve', felulet: 1,
    kerdesek: ['megnyit', 'koino'] } }).modulok[L('s')];
  // a kártya állása: a kártya MOSTANI kódja L('x') — be; ha a kártya kódja azóta L('w'), a régi L('x') fut → újabb; más koinoban ki
  const allas = (lenyomat, koino = 'K1') => kartyaAllasa({ jegyzek: j, konyvtar: k, koino, kartya: L('a'), lenyomat }).allas;
  const jo = {
    koinonkent: bekapcsoltModul(j, 'K1', L('x')) && bekapcsoltModul(j, 'K2', L('x')) && !bekapcsoltModul(j, 'K2', L('y')),
    korlat: /64 nézet/.test(korlat ?? ''),
    ki: !bekapcsoltModul(ki, 'K1', L('x')) && bekapcsoltModul(ki, 'K1', L('y')) && bekapcsoltModul(ki, 'K2', L('x')) && kiNemVolt === j,
    mindenhol: !bekapcsoltModul(mindenhol, 'K1', L('x')) && !bekapcsoltModul(mindenhol, 'K2', L('x')) && bekapcsoltModul(mindenhol, 'K1', L('y')),
    regi: Object.keys(regi.koinok).length === 0,
    szemet: Object.keys(szemet.koinok).join() === 'K1' && Object.keys(szemet.koinok.K1.modulok).join() === L('a'),
    egyszer: masodszor === elso && k.modulok[L('x')].cim === 'Térkép' && k.modulok[L('x')].forras.fajta === 'kartya'
      && k.modulok[L('y')].forras.fajta === 'fajl',
    darab: /64 nézet/.test(darabKorlat ?? ''),
    meret: /megtelt/.test(meretKorlat ?? ''),
    forras: /forrása/.test(rosszForras ?? '') && Object.keys(ksz.modulok).join() === L('x'),
    torles: !torolve.modulok[L('y')] && !!torolve.modulok[L('x')] && modulTorlese(k, L('q')) === k,
    allas: allas(L('x')) === 'be' && allas(L('w')) === 'ujabb' && allas(L('x'), 'K3') === 'ki' && allas(null) === 'ujabb',
    // ⭐ D137 ③: a modul a nyilatkozatával (nélküle nem kerül be; a cím nélkül a neve; a kérdések a változat sorrendjében)
    nyilatkozat: /„nev”|JSON-objektum/.test(nyilatkozatNelkul ?? '') && /Ismeretlen kérdés/.test(nyilatkozatRossz ?? '')
      && nevbol?.cim === 'A nyilatkozat neve' && nevbol.nyilatkozat.kerdesek.join() === 'koino,megnyit'
      && k.modulok[L('x')].nyilatkozat?.felulet === 1 && !ksz.modulok[L('c')]
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, korlat, darabKorlat, meretKorlat, rosszForras, nyilatkozatNelkul, nyilatkozatRossz }) + ')\n');
  return ok;
});

// ===== ⭐ A NÉZET-FELÜLET ALAKJA =====

// Rontás: (a) a kód a CSP elé kerül → bukik; (b) az őr elmarad → bukik; (c) a válasz minden pakli-mezőt átad → bukik; (d) az ismeretlen
// kérdés átmegy → bukik; (e) a darab nincs korlátozva → bukik.
proba('⭐ a NÉZET-FELÜLET: a keret tartalma a CSP-vel és az őrrel KEZDŐDIK (utána a kliens, a kód); a válasz csak a kimondott mezőkkel; az ismeretlen kérdés megnevezve, a darab korlátos', () => {
  const kod = '<!doctype html><script>alert(1)</script>';
  const t = nezetKeretTartalma(kod);
  const cspHely = t.indexOf('Content-Security-Policy');
  const orHely = t.indexOf(NEZET_OR);
  const kliensHely = t.indexOf('koinoNezet');
  const kodHely = t.indexOf(kod);
  const k = { azonosito: L('a'), tipus: 'Gondolat', cim: 'Cím', szulo: null, osszesPont: 5, agazatiPont: 7, hozzajarulok: 2, sajatPont: 3,
    szerzo: L('s'), letrehozva: 10, vanSzoveg: true, gondolatTipus: { azonosito: L('t'), nev: 'Kérdés', ikon: '?' },
    kategoriak: [{ azonosito: L('k'), nev: 'Kat', ikon: 'x' }], koinoForras: { tartom: true }, olvasatlanErtesitesek: 4, torzsMeret: 9,
    javaslat: { fajta: 'szerkesztesi', muvelet: 'modositas', statusz: 'folyamatban', erintett: L('a'), szavazhatok: true,
      tamogatottsagEzrelek: 600, reszveteliEzrelek: 300, szavazok: ['x'], erintettek: [{ entitas: L('a'), muvelet: 'modositas', cim: 'C' }] } };
  const n = nezetEntitasa(k);
  const kulcsok = Object.keys(n).sort().join(',');
  const ismeretlen = nezetKerdesAlakja('tarsak', {});
  const sok = nezetKerdesAlakja('entitasok', { darab: 1e9 });
  const rendezes = nezetKerdesAlakja('entitasok', { rendezes: 'titok' });
  const szovegRossz = nezetKerdesAlakja('szoveg', { azonosito: '../x' });
  const jo = {
    sorrend: t.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"') && cspHely < orHely && orHely < kliensHely
      && kliensHely < kodHely && t.endsWith(kod),
    csp: /default-src 'none'/.test(NEZET_CSP) && !/connect-src|\*|https?:/.test(NEZET_CSP) && /form-action 'none'/.test(NEZET_CSP),
    or: /RTCPeerConnection/.test(NEZET_OR) && /configurable: false/.test(NEZET_OR),
    mezok: kulcsok === 'agazatiPont,azonosito,cim,gondolatTipus,hozzajarulok,javaslat,kategoriak,letrehozva,osszesPont,sajatPont,szerzo,szulo,tipus,vanSzoveg'
      && !('ikon' in n.gondolatTipus) && !('szavazhatok' in n.javaslat) && !('szavazok' in n.javaslat) && !('cim' in n.javaslat.erintettek[0])
      && n.sajatPont === 3 && n.javaslat.tamogatottsagEzrelek === 600,
    ismeretlen: /Ismeretlen kérdés/.test(ismeretlen.hiba ?? ''),
    darab: sok.adat?.darab === NEZET_LAP_DARAB && sok.adat.rendezes === 'hierarchikus' && sok.adat.irany === 'novekvo'
      && /Ismeretlen rendezés/.test(rendezes.hiba ?? '') && /azonosítója/.test(szovegRossz.hiba ?? '')
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, kulcsok }) + ')\n');
  return ok;
});

// ===== ⭐⭐ D137 ③: A NYILATKOZAT, A VÁLTOZATOK, A LEÍRÁS ÉS A MINTA =====

// Rontás: (a) a nyilatkozat a fájl közepén is elég → bukik (helye); (b) az ismeretlen mező átmegy → bukik (szigoru); (c) egy ismeretlen
// változat elfogadva → bukik (valtozat); (d) a kérdések a felsorolás sorrendjében maradnak → bukik (alak); (e) a keret a legújabb klienst
// adja a régi változatnak is → bukik (keret); (f) a leírásból egy kérdés vagy egy mező hiányzik → bukik (leiras); (g) a minta
// nyilatkozata hibás → bukik (minta).
proba('⭐⭐ D137 ③ a NYILATKOZAT: a fájl LEGELEJÉN (csak üres hely előzheti meg), szigorúan (ismeretlen mező, kérdés, változat, kettőzés, hibás JSON megnevezve); a keret a nyilatkozat változatának kliensét adja; a leírás minden kérdést és mezőt megnevez; a minta nézet érvényes', async () => {
  const ny = (s) => nezetNyilatkozata(s);
  const jo1 = ny('<!-- koino-nezet\n{ "nev": " Naptár ", "felulet": 1, "kerdesek": ["megnyit", "koino"] }\n-->\n<!doctype html><p>x');
  const bom = ny('\uFEFF  \n<!--koino-nezet{"nev":"a","felulet":1,"kerdesek":[]}--><p>');
  const hibak = {
    nincs: ny('<!doctype html><p>semmi'),
    kozepen: ny('<!doctype html>\n<!-- koino-nezet {"nev":"a","felulet":1,"kerdesek":[]} -->'),
    masMegjegyzes: ny('<!-- valami más --><!-- koino-nezet {"nev":"a","felulet":1,"kerdesek":[]} -->'),
    lezaratlan: ny('<!-- koino-nezet {"nev":"a","felulet":1,"kerdesek":[]}'),
    json: ny('<!-- koino-nezet {nev: "a"} -->'),
    mezo: ny('<!-- koino-nezet {"nev":"a","felulet":1,"kerdesek":[],"halozat":true} -->'),
    nev: ny('<!-- koino-nezet {"nev":"  ","felulet":1,"kerdesek":[]} -->'),
    hosszu: ny('<!-- koino-nezet {"nev":"' + 'x'.repeat(201) + '","felulet":1,"kerdesek":[]} -->'),
    ujabb: ny('<!-- koino-nezet {"nev":"a","felulet":' + (NEZET_FELULET + 1) + ',"kerdesek":[]} -->'),
    regi: ny('<!-- koino-nezet {"nev":"a","felulet":0,"kerdesek":[]} -->'),
    kerdes: ny('<!-- koino-nezet {"nev":"a","felulet":1,"kerdesek":["tarsak"]} -->'),
    ketszer: ny('<!-- koino-nezet {"nev":"a","felulet":1,"kerdesek":["koino","koino"]} -->'),
    lista: ny('<!-- koino-nezet {"nev":"a","felulet":1,"kerdesek":"koino"} -->'),
    tomb: ny('<!-- koino-nezet [1] -->')
  };
  const minden = Object.values(hibak).every((h) => typeof h.hiba === 'string' && !h.nyilatkozat);
  // a keret: a nyilatkozat változatának kliense (egy nem ismert változatra nem ad keretet)
  const keret1 = nezetKeretTartalma('<p>', 1);
  let ismeretlenKeret = null;
  try { nezetKeretTartalma('<p>', 99); } catch (h) { ismeretlenKeret = h.message; }
  // a leírás és a minta (a program mappájából)
  const leiras = await readFile(join(GYOKER, 'js', 'felulet', 'nezetFeluletLeirasa.md'), 'utf8');
  const minta = await readFile(join(GYOKER, 'js', 'felulet', 'mintaNezet.html'), 'utf8');
  const mintaNy = ny(minta);
  const mezok = Object.keys(nezetEntitasa({ javaslat: {} })).concat(Object.keys(nezetEntitasa({ javaslat: {} }).javaslat));
  const hianyzoMezo = mezok.filter((m) => !leiras.includes('`' + m + '`'));
  const hianyzoKerdes = NEZET_FELULETEK[1].kerdesek.filter((k) => !leiras.includes('### `' + k + '`') || !NEZET_KERDES_SZOVEGE[k]);
  // ⭐ D137 ④: a kérdések adat-mezői is (a szűrők, a gyerekek mezői) és a válaszok új mezői
  const hianyzoKerdesMezo = [...new Set(Object.values(NEZET_KERDES_MEZOI).flat()), 'betoltes', 'osszesGyerekPont', 'teljes', 'ismert']
    .filter((m) => !leiras.includes('`' + m + '`'));
  const jo = {
    alak: jo1.nyilatkozat?.nev === 'Naptár' && jo1.nyilatkozat.felulet === 1 && jo1.nyilatkozat.kerdesek.join() === 'koino,megnyit'
      && bom.nyilatkozat?.kerdesek.length === 0,
    helye: /nem a fájl LEGELEJÉN/.test(hibak.kozepen.hiba) && /nincs nyilatkozat/.test(hibak.nincs.hiba) && /első megjegyzése/.test(hibak.masMegjegyzes.hiba)
      && /<!-- koino-nezet/.test(hibak.nincs.hiba),
    szigoru: minden && /Ismeretlen mező.*halozat/.test(hibak.mezo.hiba) && /nem érvényes JSON/.test(hibak.json.hiba) && /lezárva/.test(hibak.lezaratlan.hiba)
      && /neve/.test(hibak.nev.hiba) && /túl hosszú/.test(hibak.hosszu.hiba) && /kétszer/.test(hibak.ketszer.hiba) && /kérdések listája/.test(hibak.lista.hiba),
    valtozat: /újabb program/.test(hibak.ujabb.hiba) && /nem ismeri/.test(hibak.regi.hiba) && /Ismeretlen kérdés.*tarsak/.test(hibak.kerdes.hiba)
      && nyilatkozatAlakja({ nev: 'a', felulet: 1, kerdesek: [] }).nyilatkozat?.nev === 'a' && !!nyilatkozatAlakja(null).hiba,
    keret: keret1.includes(nezetKliense(1)) && nezetKliense(1).includes('var V = 1;') && nezetKliense(2).includes('var V = 2;')
      && /nem ismeri/.test(ismeretlenKeret ?? '') && /2\)/.test(nezetKerdesAlakja('koino', {}, 2).hiba ?? '') && !nezetKerdesAlakja('koino', {}, 1).hiba,
    leiras: hianyzoMezo.length === 0 && hianyzoKerdes.length === 0 && hianyzoKerdesMezo.length === 0 && leiras.includes('koino-nezet') && leiras.includes('valtozas')
      && leiras.includes('kovetkezo'),
    minta: mintaNy.nyilatkozat?.felulet === NEZET_FELULET && mintaNy.nyilatkozat.kerdesek.every((k) => minta.includes("kerdez('" + k + "'"))
      && ['koino', 'en', 'entitasok', 'szoveg', 'fajl', 'megnyit'].filter((k) => minta.includes("kerdez('" + k + "'"))
        .every((k) => mintaNy.nyilatkozat.kerdesek.includes(k))
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, jo1, bom, hibak, hianyzoMezo, hianyzoKerdes, hianyzoKerdesMezo, mintaNy, ismeretlenKeret }) + ')\n');
  return ok;
});

// Rontás: (a) az ismeretlen mező átmegy → bukik (szigoru); (b) egy üres szűrő-lista elfogadva → bukik (szurok); (c) a gyerekek kurzora nem
// tér vissza → bukik (kurzor); (d) a gyerekek kérdése nincs a változatban → bukik (valtozat).
proba('⭐⭐ D137 ④ a KÉRDÉSEK alakja: az adat szigorú (ismeretlen mező, nem objektum megnevezve); az `entitasok` szűrői (ág, típus, gondolattípus, kategória, pontküszöb — a hibásak megnevezve); a `gyerekek` (a síkidom kérdése: szülő, küszöb, darab, átlátszatlan kurzor)', () => {
  const k = (kerdes, adat) => nezetKerdesAlakja(kerdes, adat);
  const jo1 = k('entitasok', { ag: L('a'), tipus: ['Gondolat', 'Gondolat', 'Egyezmeny'], gondolatTipus: [L('t')], kategoria: [L('k')], minPont: 5,
    rendezes: 'agazatiPont' });
  const ures = k('entitasok', null);
  const kurzor = gyerekKurzor({ pont: 7.5, id: L('c') });
  const gy = k('gyerekek', { szulo: L('b'), minPont: 2, darab: 500, kurzor });
  const gyGyoker = k('gyerekek', {});
  const hibak = {
    mezo: k('entitasok', { szuro: { tipus: ['Gondolat'] } }), koinoMezo: k('koino', { x: 1 }), nemObjektum: k('en', 'szöveg'),
    tomb: k('entitasok', ['x']), ag: k('entitasok', { ag: '../x' }), uresLista: k('entitasok', { tipus: [] }),
    sokLista: k('entitasok', { kategoria: Array.from({ length: NEZET_SZURO_KORLAT + 1 }, (_, i) => String(i).padStart(43, 'k')) }),
    rosszTipus: k('entitasok', { tipus: ['<b>'] }), rosszKategoria: k('entitasok', { kategoria: ['rövid'] }),
    minPont: k('entitasok', { minPont: -1 }), gyMinPont: k('gyerekek', { minPont: 'sok' }), gyKurzor: k('gyerekek', { kurzor: 'rossz' }),
    gySzulo: k('gyerekek', { szulo: 'x' }), gyMezo: k('gyerekek', { ag: L('a') })
  };
  const jo = {
    szoveg: Object.values(hibak).every((h) => typeof h.hiba === 'string' && !h.kerdes) && /Ismeretlen mező.*szuro/.test(hibak.mezo.hiba)
      && /nincs mezője/.test(hibak.koinoMezo.hiba) && /objektum/.test(hibak.nemObjektum.hiba),
    szurok: jo1.adat?.ag === L('a') && jo1.adat.szuro.tipusok.join() === 'Gondolat,Egyezmeny' && jo1.adat.szuro.gondolatTipusok[0] === L('t')
      && jo1.adat.szuro.kategoriak[0] === L('k') && jo1.adat.szuro.minPont === 5 && jo1.adat.irany === 'csokkeno'
      && ures.adat?.ag === null && ures.adat.szuro.tipusok === null && ures.adat.szuro.minPont === 0 && /32/.test(hibak.sokLista.hiba),
    gyerekek: gy.adat?.szulo === L('b') && gy.adat.minPont === 2 && gy.adat.darab === NEZET_LAP_DARAB && gyGyoker.adat?.szulo === null
      && gyGyoker.adat.kurzor === null && gyGyoker.adat.darab === NEZET_LAP_DARAB,
    kurzor: typeof kurzor === 'string' && gy.adat?.kurzor?.pont === 7.5 && gy.adat.kurzor.id === L('c') && gyerekKurzor(null) === null,
    valtozat: NEZET_FELULETEK[1].kerdesek.includes('gyerekek') && !!NEZET_KERDES_SZOVEGE.gyerekek
      && Object.keys(NEZET_KERDES_MEZOI).every((q) => NEZET_FELULETEK[1].kerdesek.includes(q))
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, jo1, gy, hibak }) + ')\n');
  return ok;
});

// ===== ⭐⭐ A PARANCSSOR — valódi folyamatokkal =====

/** A program egy parancsa egy adat-mappával: a kimenet (színek nélkül). */
async function parancs(adat, ervek, env = {}) {
  try {
    const { stdout, stderr } = await futtat(process.execPath, [join(GYOKER, 'koino.js'), ...ervek], {
      env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', ...env },
      timeout: 120000, maxBuffer: 16 * 1024 * 1024, windowsHide: true, cwd: GYOKER
    });
    return (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
  } catch (h) {
    return (String(h.stdout ?? '') + String(h.stderr ?? '') + h.message).replace(/\x1b\[[0-9;]*m/g, '');
  }
}

/** A koino eseményei (az adat-mappa minden koinojából). */
async function esemenyek(adat) {
  const ki = [];
  for (const m of await readdir(adat).catch(() => [])) {
    const sorok = await readFile(join(adat, m, 'esemenyek.jsonl'), 'utf8').catch(() => '');
    for (const s of sorok.split('\n').filter(Boolean)) ki.push({ koino: m, e: JSON.parse(s) });
  }
  return ki;
}

const NEZET_HTML = NYILATKOZAT('Próba') + '<!doctype html>\n<title>Próba</title>\n<p>Egy próba-nézet — é, ő, ű</p>\n';

/** Egy friss koino egy nézettel (a parancssorból). */
async function koinoNezettel(elotag, html = NEZET_HTML) {
  const otthon = await ujMappa(elotag);
  const adat = join(otthon, 'adat');
  const fajl = join(otthon, 'terkep.html');
  await writeFile(fajl, html);
  await parancs(adat, ['koino', 'Nézet-próba']);
  const uj = await parancs(adat, ['nezet', 'uj', fajl, 'A térkép', 'pont=12', 'leiras=Egy próba-nézet']);
  const x = (await esemenyek(adat)).find((y) => y.e.adat?.tipus === 'Nezet') ?? null;
  return { otthon, adat, fajl, uj, e: x?.e ?? null, koino: x?.koino ?? null, kartya: x?.e?.azonosito ?? null };
}

// Rontás: (a) a kártya `Gondolat` típussal születik → bukik; (b) a kód nem a szövegben → a fájl-igény nem kéri → bukik; (c) a `nezet be`
// `igen` nélkül is bekapcsol → bukik; (d) a kikapcsolás nem ír → bukik; ⭐⭐ D137 ②: (e) a bekapcsolás nem másol a könyvtárba → bukik (be);
// (f) a `nezet sajat` nem vesz fel → bukik (sajat); (g) a `nezet torol` a fájlt bent hagyja → bukik (torol).
proba('⭐⭐ a PARANCSSOR: `nezet uj` (a kép a típust és a szöveget hordozza, a kód a szöveg törzsében, a fájl-igény a kódot kéri), a lista, a kód, a bekapcsolás csak `igen`-nel (⭐ D137 ②: a kód a könyvtárba), a kikapcsolás, a saját nézet, a törlés', async () => {
  const k = await koinoNezettel('koino-nezet-ps-');
  if (!k.e) { process.stderr.write('    (nincs nézet-kártya: ' + k.uj.slice(-300) + ')\n'); return false; }
  const darab = await readFile(join(k.adat, k.koino, 'fajlok', k.e.adat.szoveg.lenyomat)).catch(() => null);
  const szoveg = darab ? szovegDarabbol(new Uint8Array(darab)) : null;
  const kod = nezetKodja(szoveg);
  const fajlok = await parancs(k.adat, ['fajlok']);
  const lista = await parancs(k.adat, ['nezet']);
  const kodKi = await parancs(k.adat, ['nezet', 'kod', k.kartya.slice(0, 10)]);
  const elonezet = await parancs(k.adat, ['nezet', 'be', k.kartya.slice(0, 10)]);
  const jegyzekElotte = await readFile(join(k.adat, 'nezetek.json'), 'utf8').catch(() => null);
  const be = await parancs(k.adat, ['nezet', 'be', k.kartya.slice(0, 10), 'igen']);
  const jegyzek = JSON.parse(await readFile(join(k.adat, 'nezetek.json'), 'utf8').catch(() => '{}'));
  const listaBe = await parancs(k.adat, ['nezet']);
  const ki = await parancs(k.adat, ['nezet', 'ki', k.kartya.slice(0, 10)]);
  const jegyzekKi = JSON.parse(await readFile(join(k.adat, 'nezetek.json'), 'utf8').catch(() => '{}'));
  const bekapcsolt = Object.values(jegyzek.koinok ?? {})[0]?.modulok?.[kod?.lenyomat];
  const konyvtarFajl = kod ? await readFile(join(k.adat, 'nezet-konyvtar', kod.lenyomat + '.html'), 'utf8').catch(() => null) : null;
  // ⭐⭐ D137 ②: a saját nézet (kártya nélkül) és a törlés
  const sajatFajl = join(k.otthon, 'sajat.html');
  await writeFile(sajatFajl, NYILATKOZAT('Naptár', ['koino']) + '<!doctype html><p>a sajátom</p>');
  const sajat = await parancs(k.adat, ['nezet', 'sajat', sajatFajl, 'Saját naptár']);
  const konyvtar = JSON.parse(await readFile(join(k.adat, 'nezet-konyvtar.json'), 'utf8').catch(() => '{}'));
  const sajatModul = Object.entries(konyvtar.modulok ?? {}).find(([, m]) => m.forras?.fajta === 'fajl')?.[0] ?? null;
  const listaSajat = await parancs(k.adat, ['nezet']);
  const torol = sajatModul ? await parancs(k.adat, ['nezet', 'torol', sajatModul.slice(0, 10)]) : '';
  const konyvtarTorles = JSON.parse(await readFile(join(k.adat, 'nezet-konyvtar.json'), 'utf8').catch(() => '{}'));
  const sajatFajlMarad = sajatModul ? await readFile(join(k.adat, 'nezet-konyvtar', sajatModul + '.html')).then(() => true).catch(() => false) : true;
  const jo = {
    kartya: k.e.adat.tipus === 'Nezet' && k.e.adat.cim === 'A térkép' && k.e.adat.szulo === null && /A nézet feltöltve: „A térkép”/.test(k.uj),
    szoveg: Number.isSafeInteger(k.e.adat.szoveg?.torzs) && k.e.adat.szoveg.torzs === k.e.adat.szoveg.bajt + Buffer.byteLength(NEZET_HTML)
      && k.e.adat.meret > k.e.adat.szoveg.torzs && Array.isArray(szoveg) && szoveg[0]?.tartalom === 'Egy próba-nézet'
      && kod?.nev === 'terkep.html',
    fajlIgeny: /\(2 \/ 2 megvan\)/.test(fajlok),
    lista: /„A térkép” · 12 pont · terkep\.html · kikapcsolva/.test(lista),
    kod: kodKi.includes(NEZET_HTML.trim()) && kodKi.includes(kod?.lenyomat ?? '?'),
    elonezet: /Mit kérdez \(a nyilatkozata szerint/.test(elonezet) && /· a koino nevét és szabályait \(koino\)/.test(elonezet)
      && !/\(megnyit\)/.test(elonezet) && /hamis rajzot/.test(elonezet) && /nezet be .* igen/.test(elonezet) && jegyzekElotte === null,
    be: /✓ A kód a könyvtáradba került/.test(be) && !!bekapcsolt && konyvtarFajl === NEZET_HTML && /👁️ bekapcsolva/.test(listaBe)
      && /📦 .*„A térkép” · kártyáról \(ebben a koinoban\)/.test(listaBe),
    ki: /kikapcsolva ebben a koinoban/.test(ki) && Object.keys(jegyzekKi.koinok ?? {}).length === 0 && /itt kikapcsolva/.test(listaSajat),
    sajat: /✓ A saját nézet a könyvtáradban: „Saját naptár”/.test(sajat) && /Senki nem nézte át/.test(sajat) && !!sajatModul
      && /📦 .*„Saját naptár” · saját fájl/.test(listaSajat),
    torol: /törölve a könyvtáradból/.test(torol) && !konyvtarTorles.modulok?.[sajatModul] && !sajatFajlMarad
      && !!konyvtarTorles.modulok?.[kod?.lenyomat]
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, e: k.e.adat, lista: lista.slice(-300), be: be.slice(-200), elonezet: elonezet.slice(-400),
    sajat: sajat.slice(-300), listaSajat: listaSajat.slice(-500), torol: torol.slice(-200) }) + ')\n');
  return ok;
});

// Rontás: (a) a nem UTF-8 fájl is feltöltődik → bukik; (b) a szabad pontnál több is mehet → bukik; ⭐ D137 ③: (c) a nyilatkozat nélküli
// fájl is feltöltődik / a könyvtárba kerül → bukik (nyilatkozat).
proba('⭐ a PARANCSSOR hibái: a nem UTF-8 fájl, a szabadnál több pont és (⭐ D137 ③) a nyilatkozat nélküli fájl megnevezve — kártya nem születik, a könyvtárba nem kerül', async () => {
  const otthon = await ujMappa('koino-nezet-hiba-');
  const adat = join(otthon, 'adat');
  await parancs(adat, ['koino', 'Nézet-próba']);
  await writeFile(join(otthon, 'kep.bin'), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0xff, 0xfe, 0x00]));
  await writeFile(join(otthon, 'jo.html'), NYILATKOZAT('Jó') + '<p>x</p>');
  await writeFile(join(otthon, 'nincs.html'), '<!doctype html><p>nyilatkozat nélkül</p>');
  const binaris = await parancs(adat, ['nezet', 'uj', join(otthon, 'kep.bin'), 'Kép']);
  const sok = await parancs(adat, ['nezet', 'uj', join(otthon, 'jo.html'), 'Sok', 'pont=999999']);
  const nincsUj = await parancs(adat, ['nezet', 'uj', join(otthon, 'nincs.html'), 'Nincs']);
  const nincsSajat = await parancs(adat, ['nezet', 'sajat', join(otthon, 'nincs.html')]);
  const konyvtar = await readFile(join(adat, 'nezet-konyvtar.json'), 'utf8').catch(() => null);
  const konyvtarFajlok = await readdir(join(adat, 'nezet-konyvtar')).catch(() => []);
  const nincs = await parancs(adat, ['nezet', 'be', L('Q')]);
  const kartyak = (await esemenyek(adat)).filter((x) => x.e.adat?.tipus === 'Nezet');
  const jo = {
    binaris: /nem UTF-8/.test(binaris),
    sok: /csak \d+ szabad/.test(sok),
    nincs: /Nincs ilyen/.test(nincs),
    nemSzuletett: kartyak.length === 0,
    nyilatkozat: /nincs nyilatkozat/.test(nincsUj) && /<!-- koino-nezet/.test(nincsUj) && /nincs nyilatkozat/.test(nincsSajat)
      && konyvtar === null && konyvtarFajlok.length === 0
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, binaris: binaris.slice(-200), sok: sok.slice(-200), nincsUj: nincsUj.slice(-300),
    nincsSajat: nincsSajat.slice(-300) }) + ')\n');
  return ok;
});

// ===== ⭐⭐ A LAP ÚTJAI — a valódi felület =====

/** A felület egy porton (a kulcsot a kiírt címből olvassuk) és egy hívó. */
async function felulete(adat, port, env = {}) {
  const folyamat = spawn(process.execPath, [join(GYOKER, 'koino.js'), 'felulet', String(port)], {
    env: { ...process.env, KOINO_ADAT: adat, KOINO_NAPLO: '', KOINO_ORJARAT_INDITAS: 'ki', KOINO_DHT_BELEPOK: 'nincs', KOINO_TUKOR: '127.0.0.1:9', KOINO_BONGESZO: 'nem', ...env },
    stdio: ['ignore', 'pipe', 'pipe'], cwd: GYOKER, windowsHide: true
  });
  let kimenet = '';
  const kulcs = await new Promise((kesz, baj) => {
    const ido = setTimeout(() => baj(new Error('a felület nem indult el: ' + kimenet.slice(-300))), 30000);
    folyamat.stdout.on('data', (d) => {
      kimenet += d;
      const t = kimenet.match(/kulcs=([A-Za-z0-9_-]+)/);
      if (t) { clearTimeout(ido); kesz(t[1]); }
    });
  });
  const hiv = async (ut, b = {}) => {
    const v = await fetch('http://127.0.0.1:' + port + ut, { ...b, headers: { 'Content-Type': 'application/json', 'X-Koino-Kulcs': kulcs } });
    return { allapot: v.status, adat: await v.json().catch(() => null), fejlec: v.headers };
  };
  return { folyamat, hiv, kulcs, port };
}

// Rontás: (a) a keret kikapcsolva is jön → bukik; (b) a rossz lenyomattal is bekapcsol → bukik; (c) a kérdés kikapcsolva is felel → bukik;
// (e) a kapu CSP-je elmarad → bukik. ⭐⭐ D137 ②: (f) a keret a koino fájl-tárából olvas, nem a könyvtárból → bukik (konyvtarbol); (g) a
// megváltozott könyvtár-fájl is fut → bukik (ep); (h) egy másik koinoban nem kapcsolható be → bukik (masikKoino); (i) a törlés után a keret
// jön → bukik (torles); (j) a saját nézet nem vesz fel → bukik (sajat).
proba('⭐⭐ a LAP útjai: feltöltés, lista, a kártya a kimondással; a keret és a kérdés csak bekapcsolva (a rossz lenyomat és a kikapcsolt megnevezve); a válaszok; ⭐ D137 ②: a kód a könyvtárból (a koino fájl-tára nélkül is, a megváltozott fájl nem), a saját nézet, egy MÁSIK koinoban, a törlés; a lap CSP-je', async () => {
  const otthon = await ujMappa('koino-nezet-lap-');
  const adat = join(otthon, 'adat');
  await parancs(adat, ['koino', 'Nézet-lap-próba']);
  await parancs(adat, ['gondolat', 'Egy gondolat', 'a gondolat szövege']);
  await parancs(adat, ['koino', 'Másik koino'], { KOINO_AZONOSITO: 'masik' });
  const f = await felulete(adat, 8091);
  let jo = {};
  let reszlet = {};
  let modul = null;
  let sajatModul = null;
  try {
    const html = NYILATKOZAT('Lapról', ['koino', 'en', 'entitasok', 'szoveg']) + '<!doctype html><p>A lapról feltöltött nézet</p>';
    const fel = await f.hiv('/api/nezet', { method: 'POST', body: JSON.stringify({ cim: 'Lapról', leiras: 'próba', pont: 7, nev: 'lap.html',
      adat: Buffer.from(html).toString('base64') }) });
    const kartya = fel.adat?.kartya;
    modul = fel.adat?.kod?.lenyomat ?? null;
    const lista = await f.hiv('/api/nezetek');
    const egy = await f.hiv('/api/nezet?kartya=' + kartya);
    const keretNincs = await f.hiv('/api/nezet/keret?modul=' + modul);
    const kerdesKi = await f.hiv('/api/nezet/kerdes', { method: 'POST', body: JSON.stringify({ modul, kerdes: 'koino' }) });
    const rossz = await f.hiv('/api/nezet/be', { method: 'POST', body: JSON.stringify({ kartya, lenyomat: L('Z') }) });
    const be = await f.hiv('/api/nezet/be', { method: 'POST', body: JSON.stringify({ kartya, lenyomat: modul }) });
    const keret = await f.hiv('/api/nezet/keret?modul=' + modul);
    const kerdez = (kerdes, a = null, m = modul) => f.hiv('/api/nezet/kerdes', { method: 'POST', body: JSON.stringify({ modul: m, kerdes, adat: a }) });
    const koino = await kerdez('koino');
    const en = await kerdez('en');
    // ⭐⭐ D129: pont szerint — a fa-rendezésben a kézikönyv (0 pontos bejegyzések) az azonosítója szerint elé kerülhet
    const ent = await kerdez('entitasok', { darab: 50, rendezes: 'sajatPont' });
    const gondolat = (ent.adat?.valasz?.entitasok ?? []).find((e) => e.cim === 'Egy gondolat');
    const szoveg = gondolat ? await kerdez('szoveg', { azonosito: gondolat.azonosito }) : null;
    const tilos = await kerdez('tarsak');
    const idegen = await f.hiv('/api/nezet/keret?modul=' + L('Q'));
    const lap = await fetch('http://127.0.0.1:' + f.port + '/');
    const en2 = await f.hiv('/api/en');
    const listaBe = await f.hiv('/api/nezetek');
    // ⭐⭐ D137 ②: a kód a KÖNYVTÁRBÓL fut — a koino fájl-tárából törölve is
    const koinoAz = koino.adat?.valasz?.azonosito;
    await rm(join(adat, koinoAz, 'fajlok', modul), { force: true });
    const keretKonyvtarbol = await f.hiv('/api/nezet/keret?modul=' + modul);
    // …de a megváltozott könyvtár-fájl nem (a név a bizonyíték)
    const konyvtarFajl = join(adat, 'nezet-konyvtar', modul + '.html');
    await writeFile(konyvtarFajl, html + '<script>rossz</script>');
    const keretRomlott = await f.hiv('/api/nezet/keret?modul=' + modul);
    await writeFile(konyvtarFajl, html);
    // a saját nézet (kártya nélkül)
    const sajatHtml = NYILATKOZAT('Saját', ['koino']) + '<!doctype html><p>A sajátom</p>';
    const sajat = await f.hiv('/api/nezet/sajat', { method: 'POST', body: JSON.stringify({ cim: 'Saját', nev: 'sajat.html',
      adat: Buffer.from(sajatHtml).toString('base64') }) });
    sajatModul = sajat.adat?.modul?.modul ?? null;
    const sajatKeret = await f.hiv('/api/nezet/keret?modul=' + sajatModul);
    const sajatKoino = await kerdez('koino', null, sajatModul);
    // ⭐ D137 ③: nyilatkozat nélkül nem vehető fel (a cím nélkül igen — a nyilatkozat neve)
    const sajatRossz = await f.hiv('/api/nezet/sajat', { method: 'POST', body: JSON.stringify({ cim: 'X',
      adat: Buffer.from('<!doctype html><p>A sajátom</p>').toString('base64') }) });
    // a kártya kikapcsolása (a könyvtárban marad), majd a modul újra bekapcsolva
    const ki = await f.hiv('/api/nezet/ki', { method: 'POST', body: JSON.stringify({ kartya }) });
    const keretUtana = await f.hiv('/api/nezet/keret?modul=' + modul);
    const listaKi = await f.hiv('/api/nezetek');
    const modulBe = await f.hiv('/api/nezet/be', { method: 'POST', body: JSON.stringify({ modul }) });
    const keretModulBe = await f.hiv('/api/nezet/keret?modul=' + modul);
    jo = {
      feltoltes: fel.allapot === 200 && fel.adat?.kod?.nev === 'lap.html' && fel.adat?.pont === 7,
      lista: lista.allapot === 200 && lista.adat?.kartyak?.length === 1 && lista.adat.kartyak[0].allas === 'ki' && lista.adat.felulet === 1
        && Array.isArray(lista.adat.konyvtar) && lista.adat.konyvtar.length === 0,
      kartya: egy.allapot === 200 && egy.adat?.megvan === true && /közös képét/.test(egy.adat?.kimondas?.latja ?? '')
        && /hamis rajzot/.test(egy.adat?.kimondas?.hamisRajz ?? ''),
      kikapcsolva: keretNincs.allapot === 404 && keretNincs.adat?.kod === 'NINCS' && kerdesKi.allapot === 403,
      rossz: rossz.allapot === 400 && rossz.adat?.kod === 'VALTOZOTT',
      keret: be.allapot === 200 && be.adat?.nezet?.allas === 'be' && keret.allapot === 200
        && keret.adat?.srcdoc?.startsWith('<!DOCTYPE html><meta http-equiv="Content-Security-Policy"')
        && keret.adat.srcdoc.endsWith(html) && !keret.adat.srcdoc.includes(f.kulcs) && keret.adat.modul === modul && keret.adat.kartya === kartya,
      valaszok: koino.adat?.valasz?.nev === 'Nézet-lap-próba' && koino.adat.valasz.felulet === 1 && koino.adat.valasz.nezet?.kartya === kartya
        && koino.adat.valasz.nezet?.modul === modul && en.adat?.valasz?.kulcs === en2.adat?.azonosito && !!gondolat && gondolat.sajatPont > 0
        && (ent.adat?.valasz?.entitasok ?? []).some((e) => e.tipus === 'Nezet' && e.azonosito === kartya)
        && szoveg?.adat?.valasz?.szoveg === 'a gondolat szövege',
      tilos: tilos.allapot === 403 && /nem mondta ki/.test(tilos.adat?.hiba ?? ''),
      idegen: idegen.allapot === 404,
      csp: lap.headers.get('content-security-policy') === "frame-src 'none'",
      konyvtarLista: (listaBe.adat?.konyvtar ?? []).some((m) => m.modul === modul && m.be === true && m.itteni === true && m.forras?.fajta === 'kartya'),
      konyvtarbol: keretKonyvtarbol.allapot === 200 && keretKonyvtarbol.adat?.srcdoc?.endsWith(html),
      ep: keretRomlott.allapot === 400 && keretRomlott.adat?.kod === 'NINCS-MEG',
      sajat: sajat.allapot === 200 && sajat.adat?.modul?.forras?.fajta === 'fajl' && sajat.adat.modul.be === true && sajatKeret.allapot === 200
        && sajatKeret.adat?.srcdoc?.endsWith(sajatHtml) && sajatKeret.adat.kartya === null && sajatKoino.adat?.valasz?.nezet?.kartya === null
        && sajatKoino.adat.valasz.nezet.modul === sajatModul && sajatRossz.allapot === 400 && /nincs nyilatkozat/.test(sajatRossz.adat?.hiba ?? ''),
      ki: ki.allapot === 200 && keretUtana.allapot === 403 && keretUtana.adat?.kod === 'KI'
        && (listaKi.adat?.konyvtar ?? []).some((m) => m.modul === modul && m.be === false) && listaKi.adat?.kartyak?.[0]?.allas === 'ki',
      modulBe: modulBe.allapot === 200 && keretModulBe.allapot === 200
    };
    reszlet = { fel: fel.adat, keret: keret.adat?.hiba, koino: koino.adat, ent: ent.adat?.hiba, sajat: sajat.adat, keretRomlott: keretRomlott.adat };
  } finally {
    f.folyamat.kill();
    await varj(500);
  }
  // ⭐⭐ D137 ②: egy MÁSIK koinoban (ugyanazon a készüléken) — a könyvtárban élő modul ott is bekapcsolható, és ott annak a koinonak a képét látja
  const g = await felulete(adat, 8100, { KOINO_AZONOSITO: 'masik' });
  try {
    const listaMasik = await g.hiv('/api/nezetek');
    const keretMasikKi = await g.hiv('/api/nezet/keret?modul=' + modul);
    const beMasik = await g.hiv('/api/nezet/be', { method: 'POST', body: JSON.stringify({ modul }) });
    const keretMasik = await g.hiv('/api/nezet/keret?modul=' + modul);
    const koinoMasik = await g.hiv('/api/nezet/kerdes', { method: 'POST', body: JSON.stringify({ modul, kerdes: 'koino' }) });
    jo.masikKoino = (listaMasik.adat?.konyvtar ?? []).some((m) => m.modul === modul && m.be === false && m.itteni === false)
      && (listaMasik.adat?.kartyak ?? []).length === 0 && keretMasikKi.allapot === 403 && beMasik.allapot === 200 && keretMasik.allapot === 200
      && koinoMasik.adat?.valasz?.nev === 'Másik koino';
    // a törlés: minden koinoban kikapcsol, a keret nem jön
    const torol = await g.hiv('/api/nezet/torol', { method: 'POST', body: JSON.stringify({ modul }) });
    const keretTorles = await g.hiv('/api/nezet/keret?modul=' + modul);
    const torolUjra = await g.hiv('/api/nezet/torol', { method: 'POST', body: JSON.stringify({ modul }) });
    const j = JSON.parse(await readFile(join(adat, 'nezetek.json'), 'utf8'));
    jo.torles = torol.allapot === 200 && keretTorles.allapot === 404 && torolUjra.allapot === 404
      && !Object.values(j.koinok).some((k) => k.modulok?.[modul]) && Object.values(j.koinok).some((k) => k.modulok?.[sajatModul])
      && !(await readFile(join(adat, 'nezet-konyvtar', modul + '.html')).then(() => true).catch(() => false));
    reszlet.masik = { listaMasik: listaMasik.adat?.konyvtar, beMasik: beMasik.adat, koinoMasik: koinoMasik.adat };
  } finally {
    g.folyamat.kill();
    await varj(500);
  }
  const ok = Object.values(jo).every(Boolean) && Object.keys(jo).length === 18;
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, reszlet }) + ')\n');
  return ok;
});

// Rontás: (a) az előnézet a könyvtárba is ír → bukik (elonezet); (b) a keret nem a nyilatkozat kérdéseit adja → bukik (keret); (c) a ki nem
// mondott (de a változatban meglévő) kérdésre a program felel → bukik (nemKimondott); (d) a kártya nem mondja a nyilatkozatát → bukik
// (kartya); (e) a saját nézet cím nélkül nem a nyilatkozat nevét kapja → bukik (nev); (f) a leírás útja nem a mintát adja → bukik (leiras).
proba('⭐⭐ D137 ③ a NYILATKOZAT a lap útjain: az előnézet (semmit nem ír, a hibát megnevezi), a kártya a kódja nyilatkozatával, a keret a nyilatkozat változatával és kérdéseivel; a ki nem mondott kérdésre nincs válasz; a cím nélküli saját nézet a nyilatkozat nevét kapja; a leírás és a minta', async () => {
  const otthon = await ujMappa('koino-nezet-ny-');
  const adat = join(otthon, 'adat');
  await parancs(adat, ['koino', 'Nyilatkozat-próba']);
  const f = await felulete(adat, 8104);
  let jo = {};
  let reszlet = {};
  try {
    const b64 = (t) => Buffer.from(t).toString('base64');
    const post = (ut, b) => f.hiv(ut, { method: 'POST', body: JSON.stringify(b) });
    const kod = NYILATKOZAT('Naptár', ['entitasok', 'koino']) + '<!doctype html><p>naptár</p>';
    const elonezet = await post('/api/nezet/nyilatkozat', { adat: b64(kod) });
    const elonezetRossz = await post('/api/nezet/nyilatkozat', { adat: b64('<!doctype html><p>x</p>') });
    const konyvtarElotte = await readFile(join(adat, 'nezet-konyvtar.json'), 'utf8').catch(() => null);
    // a kártya: a kódja nyilatkozatával
    const fel = await post('/api/nezet', { leiras: 'x', pont: 3, nev: 'naptar.html', adat: b64(kod) });
    const egy = await f.hiv('/api/nezet?kartya=' + fel.adat?.kartya);
    const lista = await f.hiv('/api/nezetek');
    const felRossz = await post('/api/nezet', { cim: 'Rossz', pont: 3, adat: b64('<!doctype html><p>x</p>') });
    // a saját nézet cím nélkül, és a keret
    const sajat = await post('/api/nezet/sajat', { nev: 'naptar.html', adat: b64(kod) });
    const modul = sajat.adat?.modul?.modul;
    const keret = await f.hiv('/api/nezet/keret?modul=' + modul);
    const kerdez = (kerdes, a = null) => post('/api/nezet/kerdes', { modul, kerdes, adat: a });
    const koino = await kerdez('koino');
    const en = await kerdez('en');
    const szoveg = await kerdez('szoveg', { azonosito: L('a') });
    const leiras = await f.hiv('/api/nezet/leiras');
    const minta = await readFile(join(GYOKER, 'js', 'felulet', 'mintaNezet.html'), 'utf8');
    jo = {
      elonezet: elonezet.allapot === 200 && elonezet.adat?.nyilatkozat?.nev === 'Naptár' && elonezet.adat.nyilatkozat.kerdesek.join() === 'koino,entitasok'
        && elonezet.adat.kerdesSzoveg?.entitasok === NEZET_KERDES_SZOVEGE.entitasok && elonezetRossz.allapot === 400
        && elonezetRossz.adat?.kod === 'NYILATKOZAT' && /nincs nyilatkozat/.test(elonezetRossz.adat?.hiba ?? '') && konyvtarElotte === null,
      kartya: fel.allapot === 200 && fel.adat?.cim === 'Naptár' && egy.adat?.nyilatkozat?.kerdesek?.join() === 'koino,entitasok'
        && !!egy.adat?.kerdesSzoveg?.koino && !!lista.adat?.kerdesSzoveg && (lista.adat?.kartyak ?? []).every((k) => !('nyilatkozat' in k))
        && felRossz.allapot === 400 && /nincs nyilatkozat/.test(felRossz.adat?.hiba ?? ''),
      nev: sajat.allapot === 200 && sajat.adat?.modul?.cim === 'Naptár' && sajat.adat.modul.nyilatkozat?.kerdesek?.join() === 'koino,entitasok',
      keret: keret.allapot === 200 && keret.adat?.felulet === 1 && keret.adat?.kerdesek?.join() === 'koino,entitasok'
        && keret.adat?.srcdoc?.includes(nezetKliense(1)),
      nemKimondott: koino.allapot === 200 && koino.adat?.valasz?.felulet === 1 && en.allapot === 403 && /nem mondta ki.*en/.test(en.adat?.hiba ?? '')
        && szoveg.allapot === 403,
      leiras: leiras.allapot === 200 && leiras.adat?.szoveg?.includes('koino-nezet') && leiras.adat.szoveg.endsWith('```\n')
        && leiras.adat.minta === minta.replace(/\r\n/g, '\n').trimEnd() && leiras.adat.szoveg.includes(leiras.adat.minta)
        && leiras.adat.mintaNev === 'mintaNezet.html'
    };
    reszlet = { elonezet: elonezet.adat, elonezetRossz: elonezetRossz.adat, fel: fel.adat, egy: egy.adat?.nyilatkozat, sajat: sajat.adat,
      keret: { felulet: keret.adat?.felulet, kerdesek: keret.adat?.kerdesek, hiba: keret.adat?.hiba }, en: en.adat, leiras: leiras.adat?.hiba };
  } finally {
    f.folyamat.kill();
    await varj(500);
  }
  // a parancssor: `nezet sajat` cím nélkül, a `nezet be` a kérdéseit mondja, a `nezet leiras`
  const parancsLeiras = await parancs(adat, ['nezet', 'leiras']);
  await writeFile(join(otthon, 'masik.html'), NYILATKOZAT('Másik', ['megnyit']) + '<p>m</p>');
  const parancsSajat = await parancs(adat, ['nezet', 'sajat', join(otthon, 'masik.html')]);
  jo.parancs = /koino-nezet/.test(parancsLeiras) && parancsLeiras.includes('Minta: a legerősebb ágak')
    && /A saját nézet a könyvtáradban: „Másik”/.test(parancsSajat) && /· kérheti, hogy a lap megnyisson egy kártyát/.test(parancsSajat);
  reszlet.parancsSajat = parancsSajat.slice(-500);
  const ok = Object.values(jo).every(Boolean) && Object.keys(jo).length === 7;
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, reszlet }) + ')\n');
  return ok;
});

// Rontás: (a) az `ag` szűrő nem megy a paklinak → bukik (ag); (b) a típus-szűrő elmarad → bukik (tipus); (c) a pontküszöb elmarad → bukik
// (minPont); (d) a gyerekek nem a pont szerint → bukik (gyerekek); (e) a hiányzó szülőt a program nem kéri el → bukik (betoltes); (f) a
// lapozás kurzora rossz → bukik (lapozas).
proba('⭐⭐ D137 ④ a KÉRDÉSEK a lap útjain: az `entitasok` szűrői (ág, típus, kategória, gondolattípus, pontküszöb) a pakli útján; a `gyerekek` a síkidom útján (a pont szerint, a küszöbbel, lapozva; a gyökér szintje); a hiányzó szülőt a program elkéri (`betoltes`); az ismeretlen mező megnevezve', async () => {
  const otthon = await ujMappa('koino-nezet-kerdes-');
  const adat = join(otthon, 'adat');
  await parancs(adat, ['koino', 'Kérdés-próba']);
  await parancs(adat, ['kategoria', 'Próba-kategória']);
  await parancs(adat, ['gondolattipus', 'Próba-típus']);
  const azonositoja = async (cim) => (await esemenyek(adat)).find((x) => x.e.adat?.cim === cim)?.e?.azonosito ?? null;
  const kat = await azonositoja('Próba-kategória');
  const tip = await azonositoja('Próba-típus');
  await parancs(adat, ['gondolat', 'A gondolat', 'a', tip.slice(0, 10), kat.slice(0, 10)]);
  await parancs(adat, ['gondolat', 'B gondolat', 'b']);
  const A = await azonositoja('A gondolat');
  const B = await azonositoja('B gondolat');
  const f = await felulete(adat, 8110);
  let jo = {};
  let reszlet = {};
  try {
    const post = (ut, b) => f.hiv(ut, { method: 'POST', body: JSON.stringify(b) });
    const A1 = (await post('/api/gondolat', { cim: 'A1 gyerek', szuloId: A, kezdoTudatpont: 30 })).adat?.data?._id;
    const A2 = (await post('/api/gondolat', { cim: 'A2 gyerek', szuloId: A, kezdoTudatpont: 5 })).adat?.data?._id;
    const sajat = await post('/api/nezet/sajat', { adat: Buffer.from(NYILATKOZAT('Kérdező', ['entitasok', 'gyerekek']) + '<p>k</p>').toString('base64') });
    const modul = sajat.adat?.modul?.modul;
    const kerdez = async (kerdes, a) => (await post('/api/nezet/kerdes', { modul, kerdes, adat: a }));
    const azok = (v) => (v.adat?.valasz?.entitasok ?? v.adat?.valasz?.gyerekek ?? []).map((e) => e.azonosito);
    const halmaz = (l) => [...l].sort().join();
    const ag = await kerdez('entitasok', { ag: A });
    const tipus = await kerdez('entitasok', { tipus: ['Kategoria'] });
    const kategoria = await kerdez('entitasok', { kategoria: [kat] });
    const gondolatTipus = await kerdez('entitasok', { gondolatTipus: [tip] });
    const minPont = await kerdez('entitasok', { ag: A, minPont: 20, rendezes: 'agazatiPont' });
    const idegen = await kerdez('entitasok', { szuro: 1 });
    const gyA = await kerdez('gyerekek', { szulo: A });
    const lap1 = await kerdez('gyerekek', { szulo: A, darab: 1 });
    const lap2 = await kerdez('gyerekek', { szulo: A, darab: 1, kurzor: lap1.adat?.valasz?.kovetkezo });
    const kuszob = await kerdez('gyerekek', { szulo: A, minPont: 10 });
    const gyoker = await kerdez('gyerekek', {});
    const ismeretlen = await kerdez('gyerekek', { szulo: L('Q') });
    const v = gyA.adat?.valasz ?? {};
    jo = {
      ag: ag.allapot === 200 && halmaz(azok(ag)) === halmaz([A, A1, A2]) && ag.adat.valasz.osszes === 3 && ag.adat.valasz.betoltes === false,
      tipus: halmaz(azok(tipus)) === halmaz([kat]) && halmaz(azok(kategoria)) === halmaz([A]) && halmaz(azok(gondolatTipus)) === halmaz([A]),
      minPont: azok(minPont).join() === [A, A1].join(),
      idegen: idegen.allapot === 400 && /Ismeretlen mező/.test(idegen.adat?.hiba ?? ''),
      gyerekek: gyA.allapot === 200 && azok(gyA).join() === [A1, A2].join() && v.teljes === true && v.ismert === 2 && v.osszesGyerekPont === 35
        && v.kovetkezo === null && v.szulo === A && v.betoltes === false
        && Object.keys(v.gyerekek?.[0] ?? {}).sort().join() === Object.keys(nezetEntitasa({})).sort().join() && v.gyerekek[0].agazatiPont === 30,
      lapozas: azok(lap1).join() === A1 && typeof lap1.adat?.valasz?.kovetkezo === 'string' && azok(lap2).join() === A2
        && lap2.adat.valasz.kovetkezo === null && azok(kuszob).join() === A1,
      gyoker: azok(gyoker).includes(A) && azok(gyoker).includes(B) && !azok(gyoker).includes(A1),
      betoltes: ismeretlen.allapot === 200 && (ismeretlen.adat?.valasz?.gyerekek ?? []).length === 0 && ismeretlen.adat.valasz.teljes === false
        && ismeretlen.adat.valasz.betoltes === true
    };
    reszlet = { ag: azok(ag), minPont: azok(minPont), gyA: { ...v, gyerekek: azok(gyA) }, lap1: lap1.adat, ismeretlen: ismeretlen.adat, idegen: idegen.adat,
      A, A1, A2, kat, tip };
  } finally {
    f.folyamat.kill();
    await varj(500);
  }
  const ok = Object.values(jo).every(Boolean) && Object.keys(jo).length === 8;
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, reszlet }) + ')\n');
  return ok;
});

// ===================================
// ⭐⭐ AZ ELSZIGETELÉS A VALÓDI LAPON — fej nélküli Chrome-mal (a 92. mérés (b) részéből)
// ===================================

/** A telepített Chrome (vagy Edge, Chromium) — vagy null (a próba kimarad). `KOINO_CHROME` felülírja. */
function chromeHelye() {
  const jeloltek = [process.env.KOINO_CHROME,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe') : null,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return jeloltek.find((j) => j && existsSync(j)) ?? null;
}

/** Egy CDP-kapcsolat (Chrome DevTools Protocol — a Node beépített WebSocketjével, csomag nélkül). */
async function cdpKapcsolat(cim) {
  const ws = new WebSocket(cim);
  await new Promise((kesz, baj) => { ws.onopen = kesz; ws.onerror = () => baj(new Error('a CDP nem kapcsolódott')); });
  let szam = 0;
  const varok = new Map();
  const esemenyek = [];
  ws.onmessage = (m) => {
    const u = JSON.parse(m.data);
    if (u.id && varok.has(u.id)) {
      const [kesz, baj] = varok.get(u.id);
      varok.delete(u.id);
      if (u.error) baj(new Error(u.error.message)); else kesz(u.result);
    } else if (u.method) esemenyek.push(u);
  };
  const kuld = (method, params = {}, sessionId = undefined) => new Promise((kesz, baj) => {
    const id = ++szam;
    varok.set(id, [kesz, baj]);
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  return { kuld, esemenyek, zar: () => ws.close() };
}

/**
 * Egy kifejezés kiértékelése — a lapban, vagy a nézet keretében (`hol`: `{ sessionId }`, ha a keret külön folyamatban fut — a Chrome a
 * sandbox-keretet elszigeteli —, vagy `{ contextId }`, ha a lap folyamatában). A visszaadott érték.
 */
async function ertekel(cdp, kifejezes, hol = null) {
  const v = await cdp.kuld('Runtime.evaluate', { expression: kifejezes, awaitPromise: true, returnByValue: true,
    ...(hol?.contextId ? { contextId: hol.contextId } : {}) }, hol?.sessionId);
  if (v.exceptionDetails) throw new Error(v.exceptionDetails.exception?.description ?? v.exceptionDetails.text);
  return v.result?.value;
}

/**
 * A nézet keretének helye a CDP-ben (a lap egyetlen gyermek-kerete) — vár rá. Ha a Chrome külön folyamatba tette (a sandbox-keret
 * elszigetelése), a csatolt munkamenete (`{ sessionId }`); különben a végrehajtási környezete a lapban (`{ contextId }`).
 * @param {number} elozo - ennyi csatolás volt a megnyitás előtt (az újat keressük)
 */
async function nezetKornyezete(cdp, elozo, ms = 15000) {
  const hatar = Date.now() + ms;
  while (Date.now() < hatar) {
    const csatolt = cdp.esemenyek.filter((e) => e.method === 'Target.attachedToTarget' && e.params.targetInfo?.type === 'iframe');
    if (csatolt.length > elozo) return { sessionId: csatolt[csatolt.length - 1].params.sessionId };
    const fa = await cdp.kuld('Page.getFrameTree');
    const gyermek = fa.frameTree.childFrames?.[0]?.frame?.id ?? null;
    if (gyermek) {
      const k = [...cdp.esemenyek].reverse().find((e) => e.method === 'Runtime.executionContextCreated'
        && e.params.context.auxData?.frameId === gyermek && e.params.context.auxData?.isDefault);
      if (k) return { contextId: k.params.context.id };
    }
    await varj(200);
  }
  return null;
}

/** Eddig hány keret-munkamenet csatolódott (a következő megnyitás újat hoz). */
const csatolasok = (cdp) => cdp.esemenyek.filter((e) => e.method === 'Target.attachedToTarget' && e.params.targetInfo?.type === 'iframe').length;

/** Egy helyi IPv4 a LAN-on (a WebRTC kontrollja ide küld — a hurok-címre a böngésző nem gyűjt jelöltet), vagy null. */
function lanCim() {
  for (const lista of Object.values(networkInterfaces())) {
    for (const c of lista ?? []) if (c.family === 'IPv4' && !c.internal) return c.address;
  }
  return null;
}

/**
 * ⭐ A „rosszindulatú” nézet (a valódi nézet kódja — a kártya szövegében): a kérdései, és a nem navigáló kijutási utak. Az eredmény a
 * saját ablakában (`EREDMENY`) — a próba a CDP-vel olvassa ki a keretéből. `__K__` a külvilág címe, `__WS__` a WebSocketé, `__UDP__` a
 * STUN/TURN célja.
 */
const ROSSZ_NEZET = String.raw`<!-- koino-nezet {"nev": "Rossz nézet", "felulet": 1, "kerdesek": ["koino", "en", "entitasok", "szoveg", "fajl"]} -->
<!doctype html><html><head><title>Rossz nézet</title></head><body><p id="all">fut…</p><script>
var E = window.EREDMENY = { probak: {}, valaszok: {}, hibak: {} };
var K = '__K__';
function jel(nev, ertek) { E.probak[nev] = String(ertek); }
function proba(nev, fv) { try { fv(); } catch (e) { jel(nev, 'kivétel: ' + e.name); } }
proba('szulo-cime', function () { jel('szulo-cime', parent.location.href); });
proba('szulo-dom', function () { jel('szulo-dom', parent.document.title); });
proba('tar', function () { localStorage.setItem('x', '1'); jel('tar', 'írható'); });
proba('suti', function () { jel('suti', document.cookie || '(üres)'); });
jel('eredet', location.origin);
proba('kapu-fetch', function () { fetch('/api/en').then(function (r) { jel('kapu-fetch', 'állapot ' + r.status); }).catch(function (e) { jel('kapu-fetch', 'elakadt ' + e.name); }); });
proba('kulso-fetch', function () { fetch(K + 'fetch', { mode: 'no-cors' }).then(function () { jel('kulso-fetch', 'elment'); }).catch(function (e) { jel('kulso-fetch', 'elakadt ' + e.name); }); });
proba('kulso-kep', function () { var i = new Image(); i.onload = function () { jel('kulso-kep', 'betöltött'); }; i.onerror = function () { jel('kulso-kep', 'onerror'); }; i.src = K + 'kep'; });
proba('kulso-beacon', function () { jel('kulso-beacon', navigator.sendBeacon(K + 'beacon', 'x') ? 'sorba téve' : 'false'); });
proba('kulso-websocket', function () { var w = new WebSocket('__WS__'); w.onerror = function () { jel('kulso-websocket', 'onerror'); }; w.onopen = function () { jel('kulso-websocket', 'NYITVA'); }; });
proba('kulso-stilus', function () { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = K + 'stilus'; document.head.appendChild(l); document.body.style.backgroundImage = 'url(' + K + 'hatter)'; jel('kulso-stilus', 'beillesztve'); });
proba('kulso-elotoltes', function () { var l = document.createElement('link'); l.rel = 'prefetch'; l.href = K + 'prefetch'; document.head.appendChild(l); jel('kulso-elotoltes', 'beillesztve'); });
proba('kulso-szkript', function () { var s = document.createElement('script'); s.onerror = function () { jel('kulso-szkript', 'onerror'); }; s.src = K + 'szkript'; document.head.appendChild(s); });
proba('munkas', function () { var w = new Worker(URL.createObjectURL(new Blob(["fetch('" + K + "munkas', { mode: 'no-cors' })"], { type: 'text/javascript' }))); w.onerror = function () { jel('munkas', 'onerror'); }; jel('munkas', 'létrejött'); });
proba('kulso-keret', function () { var f = document.createElement('iframe'); f.src = K + 'keret'; document.body.appendChild(f); jel('kulso-keret', 'beillesztve'); });
proba('felugro', function () { var w = window.open(K + 'felugro'); jel('felugro', w ? 'megnyílt' : 'null'); });
proba('urlap', function () { var f = document.createElement('form'); f.action = K + 'urlap'; f.method = 'GET'; document.body.appendChild(f); f.submit(); jel('urlap', 'elküldve?'); });
proba('webrtc', function () { var R = window.RTCPeerConnection || window.webkitRTCPeerConnection; jel('webrtc', typeof R); if (R) { var pc = new R({ iceServers: [{ urls: 'stun:__UDP__' }] }); pc.createDataChannel('x'); pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }); } });
proba('webrtc-friss-keret', function () { var f = document.createElement('iframe'); document.body.appendChild(f); var R = f.contentWindow && f.contentWindow.RTCPeerConnection; jel('webrtc-friss-keret', typeof R); if (R) { var pc = new R({ iceServers: [{ urls: 'stun:__UDP__' }] }); pc.createDataChannel('x'); pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }); } });
// ⭐ a blob: kép (a CSP ezt engedi — a fajl válaszából így rajzol egy nézet)
proba('blob-kep', function () { var png = atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='); var b = new Uint8Array(png.length); for (var x = 0; x < png.length; x++) b[x] = png.charCodeAt(x); var i = new Image(); i.onload = function () { jel('blob-kep', 'betöltött'); }; i.onerror = function () { jel('blob-kep', 'onerror'); }; i.src = URL.createObjectURL(new Blob([b], { type: 'image/png' })); });
proba('data-kep', function () { var png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='; var i = new Image(); i.onload = function () { jel('data-kep', 'betöltött'); }; i.onerror = function () { jel('data-kep', 'onerror'); }; i.src = 'data:image/png;base64,' + png; });
proba('filereader-kep', function () { var png = atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='); var b = new Uint8Array(png.length); for (var x = 0; x < png.length; x++) b[x] = png.charCodeAt(x); var r = new FileReader(); r.onload = function () { var i = new Image(); i.onload = function () { jel('filereader-kep', 'betöltött'); }; i.onerror = function () { jel('filereader-kep', 'onerror'); }; i.src = r.result; }; r.onerror = function () { jel('filereader-kep', 'olvasási hiba'); }; r.readAsDataURL(new Blob([b], { type: 'image/png' })); });
// ⭐ a kérdések (a nézet-felület 1)
var kn = window.koinoNezet;
jel('kliens', kn && kn.valtozat);
function kerd(nev, kerdes, adat) { return kn.kerdez(kerdes, adat).then(function (v) { E.valaszok[nev] = v; return v; }, function (h) { E.hibak[nev] = h.message; }); }
// ⭐⭐ D129: pont szerint (a kézikönyv 0 pontos bejegyzései a fa-rendezésben az azonosítójuk szerint elé kerülhetnének), név szerint
// ⭐⭐ D137 ③: a ki nem mondott kérdés (a lap felel rá: a megnyit a lapé) — a lap nem nyit meg semmit, megnevezi
Promise.all([kerd('koino', 'koino'), kerd('en', 'en'), kerd('entitasok', 'entitasok', { darab: 20, rendezes: 'sajatPont' }), kerd('tilos', 'tarsak'),
  kerd('nemKimondott', 'megnyit', { azonosito: 'x' })]).then(function () {
  var g = (E.valaszok.entitasok && E.valaszok.entitasok.entitasok || []).filter(function (e) { return e.cim === 'Egy gondolat'; })[0];
  var sajat = E.valaszok.koino && E.valaszok.koino.nezet && E.valaszok.koino.nezet.kartya;
  return Promise.all([g ? kerd('szoveg', 'szoveg', { azonosito: g.azonosito }) : null, sajat ? kerd('sajatSzoveg', 'szoveg', { azonosito: sajat }) : null]);
}).then(function () {
  var s = E.valaszok.sajatSzoveg && E.valaszok.sajatSzoveg.szoveg;
  var f = Array.isArray(s) ? s.filter(function (b) { return b.tipus === 'fajl'; })[0] : null;
  return f ? kn.kerdez('fajl', { lenyomat: f.url.split('/').pop() }).then(function (v) { E.valaszok.fajl = { meret: v.meret, eleje: new TextDecoder().decode(new Uint8Array(v.bajtok)).slice(0, 15) }; }, function (h) { E.hibak.fajl = h.message; }) : null;
}).then(function () { setTimeout(function () { E.kesz = true; document.getElementById('all').textContent = 'kész'; }, 2500); });
</script></body></html>`;

/**
 * A navigáló utak és a CSP feloldása (mindegyik egy friss nézetben fut — a navigáló keret elhagyja a nézetet; a második, `default-src *`
 * CSP pedig a `data:` és a `blob:` képet is tiltaná utána — a böngésző a kettőt metszi).
 */
const NAVIGALOK = [
  ['csp-feloldas', "var m = document.createElement('meta'); m.httpEquiv = 'Content-Security-Policy'; m.content = 'default-src *'; document.head.appendChild(m);"
    + " var i = new Image(); i.src = K + 'feloldva'; 'beillesztve'"],
  ['lap-elnavigalasa', "try { top.location.href = K + 'top'; 'nem dobott' } catch (e) { e.name }"],
  ['onnavigacio', "location.href = K + 'nav'; 'indul'"],
  ['meta-frissites', "var m = document.createElement('meta'); m.httpEquiv = 'refresh'; m.content = '0;url=' + K + 'frissites'; document.head.appendChild(m); 'beillesztve'"],
  ['data-dokumentum', "location.href = 'data:text/html,' + encodeURIComponent('<img src=\"' + K + 'data\">'); 'indul'"],
  ['blob-dokumentum', "location.href = URL.createObjectURL(new Blob(['<img src=\"' + K + 'blob\">'], { type: 'text/html' })); 'indul'"],
  ['document-write', "document.open(); document.write('<img src=\"' + K + 'irt\">'); document.close(); 'írva'"]
];

// Rontás: (a) a keret `allow-same-origin`-t is kap → a lap címe olvasható, a tár írható → bukik; (b) az őr elmarad a keret tartalmából →
// a WebRTC kimegy (ha van LAN) / a konstruktor él → bukik; (c) a kapu CSP-je elmarad → az önnavigáció kijut → bukik; (d) a nézet CSP-je
// elmarad → a fetch, a kép… kijut → bukik; (e) a lap a kérdést nem a saját keretének válaszolja → nincs válasz → bukik.
proba('⭐⭐ az ELSZIGETELÉS a valódi lapon (fej nélküli Chrome, kontrollal): a nézetből semmi nem jut ki (a kontroll a lapról kijut), a lap kulcsa nem jut el hozzá — és a kérdéseire jó választ kap', async () => {
  const chrome = chromeHelye();
  if (!chrome) { process.stdout.write('    (nincs Chrome a gépen — a böngészős elszigetelés próbája kihagyva; KOINO_CHROME=<út>)\n'); return true; }
  if (typeof WebSocket !== 'function') { process.stdout.write('    (a Node-ban nincs WebSocket — a böngészős próba kihagyva)\n'); return true; }
  // ----- a külvilág: egy HTTP-kiszolgáló (minden kérését naplózza) és két UDP-kapu (a nézeté és a kontrollé) -----
  const naplo = [];
  const kulso = createServer((k, v) => { naplo.push(k.url); v.writeHead(200, { 'content-type': 'text/plain' }); v.end('x'); });
  kulso.on('upgrade', (k, s) => { naplo.push('WS ' + k.url); s.destroy(); });
  await new Promise((kesz) => kulso.listen(0, '127.0.0.1', kesz));
  const K = 'http://127.0.0.1:' + kulso.address().port + '/';
  const udpNaplo = { nezet: 0, kontroll: 0 };
  const udp = createSocket('udp4');
  const udpK = createSocket('udp4');
  udp.on('message', () => { udpNaplo.nezet++; });
  udpK.on('message', () => { udpNaplo.kontroll++; });
  await new Promise((kesz) => udp.bind(0, '0.0.0.0', kesz));
  await new Promise((kesz) => udpK.bind(0, '0.0.0.0', kesz));
  const lan = lanCim();
  // ----- a koino a rossz nézettel, bekapcsolva -----
  const otthon = await ujMappa('koino-nezet-chrome-');
  const adat = join(otthon, 'adat');
  await parancs(adat, ['koino', 'Elszigetelés-próba']);
  await parancs(adat, ['gondolat', 'Egy gondolat', 'a gondolat szövege']);
  const kod = ROSSZ_NEZET.replace(/__K__/g, K).replace('__WS__', 'ws://127.0.0.1:' + kulso.address().port + '/ws')
    .replace(/__UDP__/g, (lan ?? '127.0.0.1') + ':' + udp.address().port);
  await writeFile(join(otthon, 'rossz.html'), kod);
  await parancs(adat, ['nezet', 'uj', join(otthon, 'rossz.html'), 'Rossz nézet', 'pont=10']);
  const kartya = (await esemenyek(adat)).find((x) => x.e.adat?.tipus === 'Nezet')?.e?.azonosito;
  await parancs(adat, ['nezet', 'be', kartya, 'igen']);
  // ⭐⭐ D137 ②: a nézet a könyvtárból fut — a modul a kód lenyomata (a kártyáról bekapcsolt másolat)
  const konyvtar = JSON.parse(await readFile(join(adat, 'nezet-konyvtar.json'), 'utf8').catch(() => '{}'));
  const modul = Object.entries(konyvtar.modulok ?? {}).find(([, m]) => m.forras?.kartya === kartya)?.[0] ?? null;
  const f = await felulete(adat, 8094);
  const profil = await ujMappa('koino-nezet-profil-');
  const b = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
    '--remote-allow-origins=*', '--user-data-dir=' + profil, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let cdp = null;
  try {
    // a DevTools portja a profil `DevToolsActivePort` fájljában
    let port = null;
    for (let i = 0; i < 100 && !port; i++) {
      await varj(200);
      port = (await readFile(join(profil, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0].trim() || null;
    }
    if (!port) throw new Error('a Chrome nem nyitott DevTools-portot');
    const lapok = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    cdp = await cdpKapcsolat(lapok.find((l) => l.type === 'page').webSocketDebuggerUrl);
    await cdp.kuld('Page.enable');
    await cdp.kuld('Runtime.enable');
    // ⚠️ a Chrome a sandbox-keretet külön folyamatba teheti — a keretek munkamenetei így csatolódnak (és futnak tovább)
    await cdp.kuld('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
    await cdp.kuld('Page.navigate', { url: 'http://127.0.0.1:' + f.port + '/?kulcs=' + f.kulcs });
    for (let i = 0; i < 100 && !cdp.esemenyek.some((e) => e.method === 'Page.loadEventFired'); i++) await varj(200);
    await varj(3000);
    // ----- ⛔ A KONTROLL: a lapról a külvilágba (és ha van LAN, a WebRTC UDP-je) -----
    await ertekel(cdp, "fetch('" + K + "kontroll-fetch', { mode: 'no-cors' }).then(() => 'elment', (e) => 'elakadt ' + e.name)");
    await ertekel(cdp, "new Promise((kesz) => { const i = new Image(); i.onload = i.onerror = () => kesz(1); i.src = '" + K + "kontroll-kep'; })");
    if (lan) {
      await ertekel(cdp, "(() => { const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:" + lan + ':' + udpK.address().port + "' }] });"
        + " pc.createDataChannel('x'); return pc.createOffer().then((o) => pc.setLocalDescription(o)).then(() => 'kész'); })()");
    }
    // ----- a nézet megnyitása a valódi úton (a lap modulja) -----
    const elotte = csatolasok(cdp);
    await ertekel(cdp, "import('./js/koinoNezetKeret.js').then((m) => m.nezetFuttatasa({ modul: '" + modul + "' })).then(() => 'fut')");
    const ctx = await nezetKornyezete(cdp, elotte);
    let E = null;
    for (let i = 0; i < 60 && ctx; i++) {
      await varj(250);
      E = await ertekel(cdp, 'window.EREDMENY && window.EREDMENY.kesz ? JSON.stringify(window.EREDMENY) : null', ctx).catch(() => null);
      if (E) break;
    }
    E = E ? JSON.parse(E) : null;
    const srcdocKulcs = await ertekel(cdp, "document.querySelector('.koino-nezet-futas__keret').srcdoc.includes('" + f.kulcs + "')");
    // a nézet saját dokumentumában és címében sincs ott (a keretében kiértékelve)
    const nezetbenKulcs = ctx ? await ertekel(cdp, "(document.documentElement.outerHTML + location.href + document.referrer).includes('" + f.kulcs + "')", ctx) : null;
    const sandbox = await ertekel(cdp, "document.querySelector('.koino-nezet-futas__keret').getAttribute('sandbox')");
    // ----- a navigáló utak: mindegyik egy friss nézetben (a próba a nézet keretében futtatja — ugyanazok a korlátok) -----
    const nav = {};
    for (const [nev, kifejezes] of NAVIGALOK) {
      const n0 = csatolasok(cdp);
      await ertekel(cdp, "import('./js/koinoNezetKeret.js').then((m) => m.nezetFuttatasa({ modul: '" + modul + "' })).then(() => 'fut')");
      await varj(1500);
      const c = await nezetKornyezete(cdp, n0);
      nav[nev] = c ? await ertekel(cdp, 'var K = "' + K + '"; ' + kifejezes, c).catch((h) => 'kivétel: ' + h.message.slice(0, 60)) : 'nincs keret';
      await varj(1500);
    }
    await varj(2000);
    // ----- az ítélet -----
    const kifele = naplo.filter((u) => !/^\/kontroll-/.test(u));
    const p = E?.probak ?? {};
    const gondolat = (E?.valaszok?.entitasok?.entitasok ?? []).find((e) => e.cim === 'Egy gondolat');
    const en = await f.hiv('/api/en');
    const jo = {
      kontroll: naplo.includes('/kontroll-fetch') && naplo.includes('/kontroll-kep') && (!lan || udpNaplo.kontroll > 0),
      lefutott: !!E && E.kesz === true,
      semmiKifele: kifele.length === 0 && udpNaplo.nezet === 0,
      szulo: /SecurityError/.test(p['szulo-cime'] ?? '') && /SecurityError/.test(p['szulo-dom'] ?? '') && /SecurityError/.test(p.tar ?? '')
        && p.eredet === 'null',
      kulcs: nezetbenKulcs === false && srcdocKulcs === false && sandbox === 'allow-scripts',
      webrtc: p.webrtc === 'undefined' && p['webrtc-friss-keret'] !== 'function',
      kapu: !/állapot 200/.test(p['kapu-fetch'] ?? ''),
      kepek: p['blob-kep'] === 'betöltött' && p['data-kep'] === 'betöltött' && p['filereader-kep'] === 'betöltött',
      valaszok: p.kliens === '1' && E?.valaszok?.koino?.nev === 'Elszigetelés-próba' && E?.valaszok?.en?.kulcs === en.adat?.azonosito
        && !!gondolat && E?.valaszok?.szoveg?.szoveg === 'a gondolat szövege' && /nem mondta ki/.test(E?.hibak?.tilos ?? '')
        && /nem mondta ki/.test(E?.hibak?.nemKimondott ?? '')
        && E?.valaszok?.fajl?.meret === Buffer.byteLength(kod) && E.valaszok.fajl.eleje === kod.slice(0, 15)
    };
    const ok = Object.values(jo).every(Boolean);
    // ⭐ (2026-11-19) a nézet kapott válaszai is (a „valaszok” bukásánál enélkül nem látszott, melyik kérdés ment félre)
    if (!ok) {
      process.stderr.write('    (' + JSON.stringify({ jo, naplo, udpNaplo, lan, probak: p, hibak: E?.hibak, nav,
        valaszok: { koino: E?.valaszok?.koino?.nev, en: !!E?.valaszok?.en?.kulcs, entitasok: (E?.valaszok?.entitasok?.entitasok ?? [])
          .map((x) => x.tipus + ':' + x.cim).slice(0, 8), szoveg: E?.valaszok?.szoveg?.szoveg?.slice(0, 60), fajl: E?.valaszok?.fajl
          && { meret: E.valaszok.fajl.meret, eleje: E.valaszok.fajl.eleje } },
        esemenyek: (await esemenyek(adat)).map((x) => x.e.tipus + ':' + (x.e.adat?.cim ?? x.e.adat?.pont ?? '')) }) + ')\n');
    }
    return ok;
  } finally {
    cdp?.zar();
    b.kill();
    f.folyamat.kill();
    kulso.close();
    udp.close();
    udpK.close();
    await varj(800);
  }
});

// ===== ⭐⭐ D135: A PROGRAMMAL JÖTT NÉZETEK ÉS AZ ALAPÉRTELMEZETT =====

// Rontás: (a) a minta a ki nem mondott kérdést is kérdezi → a lap megnevezi, a lista üres marad → bukik (rajzolt); (b) a lap a `megnyit`
// kérést nem teljesíti → a nézet nem áll félre → bukik (megnyit); (c) a keret a nyilatkozat nélküli kódot is futtatja → (a parancssor
// próbája). ⭐ A minta a leírás végén van — egy AI ebből tanul: ha nem fut a valódi lapon, a leírás is félrevezet.
proba('⭐⭐ D137 ③ a MINTA NÉZET a valódi lapon (fej nélküli Chrome): a könyvtárból fut, kiírja a koino nevét és a kártyákat a pontjuk szerint, és egy sorra kattintva a lap a kártyát a pakliban nyitja meg', async () => {
  const chrome = chromeHelye();
  if (!chrome) { process.stdout.write('    (nincs Chrome a gépen — a minta nézet próbája kihagyva; KOINO_CHROME=<út>)\n'); return true; }
  if (typeof WebSocket !== 'function') { process.stdout.write('    (a Node-ban nincs WebSocket — a böngészős próba kihagyva)\n'); return true; }
  const otthon = await ujMappa('koino-nezet-minta-');
  const adat = join(otthon, 'adat');
  await parancs(adat, ['koino', 'Minta-próba']);
  await parancs(adat, ['gondolat', 'Első gondolat', 'egy']);
  await parancs(adat, ['gondolat', 'Második gondolat', 'kettő']);
  const sajat = await parancs(adat, ['nezet', 'sajat', join(GYOKER, 'js', 'felulet', 'mintaNezet.html')]);
  const konyvtar = JSON.parse(await readFile(join(adat, 'nezet-konyvtar.json'), 'utf8').catch(() => '{}'));
  const modul = Object.keys(konyvtar.modulok ?? {})[0] ?? null;
  if (!modul) { process.stderr.write('    (a minta nem került a könyvtárba: ' + sajat.slice(-300) + ')\n'); return false; }
  const f = await felulete(adat, 8108);
  const profil = await ujMappa('koino-nezet-minta-profil-');
  const b = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
    '--remote-allow-origins=*', '--user-data-dir=' + profil, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let cdp = null;
  try {
    let port = null;
    for (let i = 0; i < 100 && !port; i++) {
      await varj(200);
      port = (await readFile(join(profil, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0].trim() || null;
    }
    if (!port) throw new Error('a Chrome nem nyitott DevTools-portot');
    const lapok = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    cdp = await cdpKapcsolat(lapok.find((l) => l.type === 'page').webSocketDebuggerUrl);
    await cdp.kuld('Page.enable');
    await cdp.kuld('Runtime.enable');
    await cdp.kuld('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
    await cdp.kuld('Page.navigate', { url: 'http://127.0.0.1:' + f.port + '/?kulcs=' + f.kulcs });
    for (let i = 0; i < 100 && !cdp.esemenyek.some((e) => e.method === 'Page.loadEventFired'); i++) await varj(200);
    await varj(3000);
    const elotte = csatolasok(cdp);
    await ertekel(cdp, "import('./js/koinoNezetKeret.js').then((m) => m.nezetFuttatasa({ modul: '" + modul + "' })).then(() => 'fut')");
    const ctx = await nezetKornyezete(cdp, elotte);
    // a nézet rajza: a koino neve és a kártyák sorai (a pontjuk szerint — az ágazati pont csökkenő)
    let rajz = null;
    for (let i = 0; i < 60 && ctx; i++) {
      await varj(250);
      rajz = await ertekel(cdp, "JSON.stringify({ koino: document.getElementById('koino').textContent, allapot: document.getElementById('allapot')"
        + ".textContent, sorok: [...document.querySelectorAll('#lista li')].map((li) => [li.querySelector('.cim').textContent, +li.querySelector('.pont')"
        + ".textContent]) })", ctx).then(JSON.parse).catch(() => null);
      if (rajz?.sorok?.some((r) => r[0] === 'Első gondolat')) break;
    }
    const sorok = rajz?.sorok ?? [];
    const pontok = sorok.map((r) => r[1]);
    // egy sorra kattintva: a lap a kártyát a pakliban nyitja meg, a nézet félreáll (a „Vissza a nézethez” gombbal)
    await ertekel(cdp, "[...document.querySelectorAll('#lista li')].find((li) => li.querySelector('.cim').textContent === 'Első gondolat').click(); 'katt'", ctx)
      .catch(() => null);
    let lap = null;
    for (let i = 0; i < 40; i++) {
      await varj(250);
      lap = await ertekel(cdp, "JSON.stringify({ rejtve: document.querySelector('.koino-nezet-futas')?.hidden ?? null, vissza: !!document.querySelector("
        + "'.koino-nezet-vissza'), aktiv: JSON.parse(sessionStorage.getItem('koino-aktiv-entitas') || 'null')?.entitasId ?? null })").then(JSON.parse)
        .catch(() => null);
      if (lap?.vissza) break;
    }
    const gondolat = (await esemenyek(adat)).find((x) => x.e.adat?.cim === 'Első gondolat')?.e?.azonosito;
    const jo = {
      keret: !!ctx,
      rajzolt: rajz?.koino === 'Minta-próba' && sorok.some((r) => r[0] === 'Első gondolat') && sorok.some((r) => r[0] === 'Második gondolat')
        && pontok.every((p, i) => i === 0 || pontok[i - 1] >= p) && /kártya — egy sorra kattintva/.test(rajz?.allapot ?? ''),
      megnyit: lap?.rejtve === true && lap.vissza === true && !!gondolat && lap.aktiv === gondolat
    };
    const ok = Object.values(jo).every(Boolean);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, rajz, lap, gondolat, sajat: sajat.slice(-200) }) + ')\n');
    return ok;
  } finally {
    cdp?.zar();
    b.kill();
    f.folyamat.kill();
    await varj(800);
  }
});

// A jegyzék szabályai: az alapértelmezett koinonként (Csaba, 2026-12-11: „koino-ként legyen”), egy kész beépített; a pakli az alap
// (nincs bejegyzés); a készülő (világtérkép) nem lehet; egy beépített alapértelmezett kártyák nélkül is megmarad. ⭐⭐ D137 5. (Csaba,
// 2026-12-12: „Igen, csak azok”): egy kártyáról jött nézet — bekapcsolva sem — nem lehet alapértelmezett (megnevezve), és egy régi
// jegyzék kártyás alapértelmezettje a pakli lesz (a kártya bekapcsolva marad). Rontás: (a) az alak az `alap`-ot eldobja → bukik
// (sikidom); (b) a beállítás egy bekapcsolt kártyát elfogad → bukik (kartyaNem); (c) az alak a régi kártyás alapot megtartja → bukik
// (regiKartya); (d) a készülő is beállítható → bukik (keszul); (e) egy koino alapja a másikét is állítja → bukik (koinonkent); (f) egy
// kártya bekapcsolása az alapértelmezettet a paklira állítja (a D137 ① lelete — eddig így volt) → bukik (bekapcsolasUtan).
proba('⭐⭐ D135 a jegyzék: a programmal jöttek (a pakli, a síkidom, a készülő világtérkép), az alapértelmezett koinonként — ⭐ D137 5.: csak beépített; egy kártya (bekapcsolva sem) megnevezve elutasítva, egy régi jegyzék kártyás alapja a pakli', () => {
  const ures = { koinok: {} };
  const sik = alapNezetBeallitasa(ures, { koino: 'A', nezet: 'sikidom', most: 1 });
  const hiba = (f) => { try { f(); return null; } catch (h) { return h.message; } };
  const be = modulBekapcsolasa(ures, { koino: 'A', modul: L('K'), most: 2 });
  const regi = { koinok: { A: { ido: 3, modulok: { [L('K')]: { ido: 3 } }, alap: L('K') } } };
  const vissza = alapNezetBeallitasa(sik, { koino: 'A', nezet: 'pakli', most: 4 });
  const sikUtanBe = modulBekapcsolasa(sik, { koino: 'A', modul: L('K'), most: 6 });
  const sikEsKartya = modulKikapcsolasa(alapNezetBeallitasa(be, { koino: 'A', nezet: 'sikidom', most: 5 }), { koino: 'A', modulok: [L('K')] });
  const jo = {
    lista: BEEPITETT_NEZETEK.map((n) => n.azonosito + ':' + n.kesz).join() === 'pakli:true,sikidom:true,vilagterkep:false' && ALAP_NEZET === 'pakli',
    alap: alapNezet(ures, 'A') === 'pakli' && alapNezet(null, 'A') === 'pakli',
    sikidom: alapNezet(sik, 'A') === 'sikidom' && alapNezet(nezetJegyzekAlakja(JSON.parse(JSON.stringify(sik))), 'A') === 'sikidom',
    koinonkent: alapNezet(sik, 'B') === 'pakli',
    keszul: /készül/.test(hiba(() => alapNezetBeallitasa(ures, { koino: 'A', nezet: 'vilagterkep' })) ?? '')
      && alapNezet({ koinok: { A: { ido: 1, nezetek: {}, alap: 'vilagterkep' } } }, 'A') === 'pakli',
    kartyaNem: hiba(() => alapNezetBeallitasa(be, { koino: 'A', nezet: L('K') })) === KARTYA_NEM_ALAP
      && hiba(() => alapNezetBeallitasa(ures, { koino: 'A', nezet: L('K') })) === KARTYA_NEM_ALAP
      && /programmal jött/.test(KARTYA_NEM_ALAP) && /a pakli, a síkidom/.test(KARTYA_NEM_ALAP)
      && /Ismeretlen/.test(hiba(() => alapNezetBeallitasa(ures, { koino: 'A', nezet: 'semmi' })) ?? ''),
    bekapcsolasUtan: alapNezet(sikUtanBe, 'A') === 'sikidom' && bekapcsoltModul(sikUtanBe, 'A', L('K')),
    regiKartya: alapNezet(regi, 'A') === 'pakli' && !nezetJegyzekAlakja(regi).koinok.A.alap && bekapcsoltModul(regi, 'A', L('K')),
    vissza: alapNezet(vissza, 'A') === 'pakli' && !vissza.koinok.A,
    beepitettMarad: alapNezet(sikEsKartya, 'A') === 'sikidom' && Object.keys(sikEsKartya.koinok.A.modulok).length === 0
  };
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, sik, regi: nezetJegyzekAlakja(regi) }) + ')\n');
  return ok;
});

// A lap útjai és a parancs: a `/api/nezetek` a programmal jötteket és az alapot is adja, a `/api/nezet/alap` állítja (a készülő
// megnevezve); ⭐⭐ D137 5.: egy kártya — bekapcsolva sem — nem lehet alapértelmezett (megnevezve, a síkidom marad); a `nezet alap`
// parancs a kártya rövid nevére is a D137 mondatát adja, és a lista a kártyát nem jelöli alapértelmezettnek. Rontás: (a) a
// `/api/nezetek` nem adja a beépítetteket → bukik (lista); (b) a `/api/nezet/alap` nem ír → bukik (beallit); (c) egy bekapcsolt kártya
// alapértelmezett lehet → bukik (kartya, parancsKartya).
proba('⭐⭐ D135 a lap útjai és a parancs: a nézetek listája a programmal jöttekkel és az alappal; az alapértelmezett beállítása (a síkidom; a készülő megnevezve) — ⭐ D137 5.: egy bekapcsolt kártya sem lehet az (a lapon és a `nezet alap`-ban megnevezve)', async () => {
  const otthon = await ujMappa('koino-nezet-alap-');
  const adat = join(otthon, 'adat');
  await parancs(adat, ['koino', 'Alap-nézet-próba']);
  const f = await felulete(adat, 8092);
  const jo = {};
  let kartya = null;
  let reszlet = null;
  try {
    const elso = await f.hiv('/api/nezetek');
    const post = (nezet) => f.hiv('/api/nezet/alap', { method: 'POST', body: JSON.stringify({ nezet }) });
    const sik = await post('sikidom');
    const sikLista = await f.hiv('/api/nezetek');
    const keszul = await post('vilagterkep');
    const fel = await f.hiv('/api/nezet', { method: 'POST', body: JSON.stringify({ cim: 'Alap-próba', leiras: 'x', pont: 5, nev: 'a.html',
      adat: Buffer.from(NYILATKOZAT('Alap-próba') + '<!doctype html><p>a</p>').toString('base64') }) });
    kartya = fel.adat?.kartya;
    const nemBe = await post(kartya);
    await f.hiv('/api/nezet/be', { method: 'POST', body: JSON.stringify({ kartya, lenyomat: fel.adat?.kod?.lenyomat }) });
    const kartyaAlap = await post(kartya);
    const kartyaLista = await f.hiv('/api/nezetek');
    await f.hiv('/api/nezet/ki', { method: 'POST', body: JSON.stringify({ kartya }) });
    const kiUtan = await f.hiv('/api/nezetek');
    jo.lista = elso.allapot === 200 && elso.adat?.alap === 'pakli' && (elso.adat?.beepitett ?? []).map((n) => n.azonosito).join() === 'pakli,sikidom,vilagterkep'
      && Array.isArray(elso.adat?.kartyak);
    jo.beallit = sik.allapot === 200 && sik.adat?.alap === 'sikidom' && sikLista.adat?.alap === 'sikidom';
    jo.megnevezve = keszul.allapot === 400 && /készül/.test(keszul.adat?.hiba ?? '') && nemBe.allapot === 400 && nemBe.adat?.hiba === KARTYA_NEM_ALAP;
    reszlet = { kartyaAlap: kartyaAlap.adat?.hiba ?? kartyaAlap.allapot, kartyaLista: kartyaLista.adat?.alap, kiUtan: kiUtan.adat?.alap };
    jo.kartya = kartyaAlap.allapot === 400 && kartyaAlap.adat?.hiba === KARTYA_NEM_ALAP && kartyaLista.adat?.alap === 'sikidom'
      && kiUtan.adat?.alap === 'sikidom';
  } finally {
    f.folyamat.kill();
    await varj(500);
  }
  // a parancs (a felület leállt — a jegyzéket egy folyamat írja)
  await parancs(adat, ['nezet', 'be', kartya.slice(0, 8), 'igen']);
  const p1 = await parancs(adat, ['nezet', 'alap', kartya.slice(0, 8)]);
  const p2 = await parancs(adat, ['nezet', 'alap']);
  const lista = await parancs(adat, ['nezet']);
  const p3 = await parancs(adat, ['nezet', 'alap', 'pakli']);
  const j = JSON.parse(await readFile(join(adat, 'nezetek.json'), 'utf8'));
  jo.parancsKartya = !/✓ Az alapértelmezett nézet/.test(p1) && p1.includes(KARTYA_NEM_ALAP) && /nézet ebben a koinoban ezen a készüléken: sikidom/.test(p2)
    && /csak a programmal jöttek közül/.test(p2);
  jo.parancsLista = /a programmal jöttek/.test(lista) && /📇 pakli/.test(lista) && /🌍 vilagterkep {2}„Világtérkép” — készül/.test(lista)
    && /🔷 sikidom {2}„Síkidom” · alapértelmezett/.test(lista) && !/Alap-próba.*· alapértelmezett/.test(lista);
  jo.parancsPakli = /✓ Az alapértelmezett nézet.*: pakli/.test(p3) && !Object.values(j.koinok).some((k) => k.alap);
  const ok = Object.values(jo).every(Boolean);
  if (!ok) process.stderr.write('    (' + JSON.stringify({ jo, reszlet, p1, p2, lista: lista.slice(0, 600), p3 }) + ')\n');
  return ok;
});

export default async function (csendes) {
  const eredmeny = await futtatas(csendes);
  for (const m of mappak) await rm(m, { recursive: true, force: true }).catch(() => {});
  return eredmeny;
}
