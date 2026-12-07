// meres/koinonCsomagProba.js

// Felelősség: ⭐⭐ D130 (②) — AZ EGYEZMÉNY TÖMÖR ALAKJÁNAK PRÓBÁJA (`js/allapot/koinonCsomag.js`, `lezarasiOsszegzes.js`
// `onalloMintaHelyek`): a csomag épül, és a nyers szavazatok nélkül, az építő nélkül ellenőrizhető; a minta-helyek az összegzés
// saját lenyomatából jönnek (ugyanabból ugyanaz, másból más; véletlen helyekre készült mintát az ellenőrző elvet); minden hamisítás
// elbukik; az elvetett egyezmény csomagja elvetettnek mondja magát.
//
// Használja: meres/mind.js (`koinoncsomag` — az `allapot` csoportban).

import { probaGyujtemeny, ujEember, tagokkal, probaKiseroval } from './probaFuttato.js';
import { allapotSzamitasa } from '../js/allapot/allapotSzamitas.js';
import { koinonCsomagEpitese, koinonCsomagEllenorzese, KOINON_CSOMAG, koinonOsszegzesAdata, koinonOsszegzesEllenorzese, KOINON_OSSZEGZES }
  from '../js/allapot/koinonCsomag.js';
import { onalloMintaHelyek, lezarasiMintaHelyek, lezarasiOsszegzesEpitese, lezarasiMintakValasza, lezarasiSzamokEllenorzese }
  from '../js/allapot/lezarasiOsszegzes.js';
import { ALLASPONT_MUVELET } from '../js/allapot/szabalyok.js';
import { kiseroNelkul, KISERO_MEZO, szelet, bejelentesHelyei, alakiHiba } from '../js/esemeny/esemeny.js';

const { proba, futtatas } = probaGyujtemeny('Az egyezmény tömör alakja (D130 ②)');

const KEZDET = Date.UTC(2026, 10, 20);
const KESOBB = KEZDET + 9 * 24 * 3600 * 1000;
const KUSZOBOK = { elfogadasiKuszob: 51, reszveteliKuszob: 0, minimumDontesiIdo: 3600, maximumDontesiIdo: 7200 };
const masolat = (x) => JSON.parse(JSON.stringify(x));

/**
 * Egy döntés: a hely (egy gondolat) a gazdával és `szavazok` taggal (mind pontot tart rajta), egy javaslat, a szavazatok (az
 * első `ellenzok` ellenez; az utolsó `hallgat` nem szavaz). ⭐⭐ D134: ha mindenki szavazott, az általános korán zárul (az utolsó
 * szavazatkor); az állásfoglalások megszűntek (a csatlakozás és a tiltakozás szavazat — a tömör alakban nincs).
 */
async function dontes({ szavazok = 12, ellenzok = 3, fajta = 'altalanos', hallgat = 0 } = {}) {
  const gazda = await ujEember();
  const ev = [];
  const g = await gazda.tesz('GondolatLetrehozas', { cim: 'A hely', meret: 10 }, KEZDET);
  ev.push(g, await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 100 }, KEZDET),
    await gazda.tesz('ErtekJavaslat', { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));
  const tagok = [];
  for (let i = 0; i < szavazok; i++) {
    const t = await ujEember();
    tagok.push(t);
    ev.push(await t.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET + 10 + i));
  }
  const j = await gazda.tesz('Javaslat', fajta === 'altalanos'
    ? { fajta, erintett: g.azonosito, muvelet: ALLASPONT_MUVELET, valtozas: null, indoklas: 'Ez a közösség álláspontja.' }
    : { fajta, erintett: g.azonosito, muvelet: 'Modositas', valtozas: { cim: 'Új cím' }, indoklas: null }, KEZDET + 1000);
  ev.push(j, ...await gazda.szavaz(j, { szavazat: 'Tamogat' }, KEZDET + 2000));
  for (let i = 0; i < tagok.length - hallgat; i++) {
    ev.push(...await tagok[i].szavaz(j, { szavazat: i < ellenzok ? 'Ellenez' : 'Tamogat' }, KEZDET + 2100 + i));
  }
  const bemenet = await tagokkal(ev);
  const szamitok = allapotSzamitasa(bemenet).szamitok;
  const index = new Map(bemenet.map((e) => [e.azonosito, e]));
  // ⭐⭐ D128: a teljes tartó az eseményeket a készülékük tanúsítványával adja (a kísérő — a programban `kiseroAdo`)
  const olvas = async (az) => probaKiseroval(index.get(az) ?? null);
  const csomag = await koinonCsomagEpitese(szamitok, j, olvas);
  return { gazda, tagok, g, j, szamitok, olvas, csomag };
}

/** A csomag egy eseménye a táblából (az azonosítója szerint). */
const tablabol = (cs, az) => cs.esemenyek.find((e) => e.azonosito === az) ?? null;

/** Egy (kísérős) esemény a csomag táblájába — a hamisításokhoz: ugyanúgy, ahogy az építő teszi (kísérő nélkül + a tanúsítvány). */
function tablaba(cs, e) {
  if (e[KISERO_MEZO] && !cs.tanusitvanyok.some((t) => t.keszulek === e.keszulek)) cs.tanusitvanyok.push(e[KISERO_MEZO]);
  if (!cs.esemenyek.some((x) => x.azonosito === e.azonosito)) cs.esemenyek.push(kiseroNelkul(e));
  return e.azonosito;
}

// Rontás: (a) a minta-helyek valódi véletlenből (nem a lenyomatból) → az ellenőrzés bukik; (b) az ellenőrző véletlen helyeket
// sorsol → bukik; (c) az eseményeket nem egyszer tartja (a minták beágyazva) → a méret-határ bukik.
proba('⭐⭐ D130 ②: a tömör alak épül, és a nyers szavazatok és az építő NÉLKÜL ellenőrizhető — az elfogadott általános egyezmény (⭐⭐ D134: korán zárult — mindenki szavazott; állásfoglalások nélkül); minden esemény és tanúsítvány egyszer, a mérete korlátos',
  async () => {
    const d = await dontes();
    const v = await koinonCsomagEllenorzese(d.csomag);
    const meret = Buffer.byteLength(JSON.stringify(d.csomag));
    const azonositok = d.csomag.esemenyek.map((e) => e.azonosito);
    const o = d.csomag.reszek[0]?.osszegzes;
    const r = {
      alak: d.csomag?.fajta === KOINON_CSOMAG && d.csomag.reszek.length === 1 && d.csomag.javaslat === d.j.azonosito,
      rendben: v.rendben === true && v.elfogadva === true && v.ellenorzott >= 8,
      // ⭐⭐ D134 (9.): a 13 tagú körben mindenki szavazott → a lezárás az utolsó szavazat ideje, a 7 napos határidő előtt
      koraiZaras: o?.lezaras === KEZDET + 2100 + 11 && o?.reszLezaras === o?.lezaras,
      allasfoglalasNelkul: !('allasfoglalasok' in d.csomag),
      egyszer: new Set(azonositok).size === azonositok.length && d.csomag.esemenyek.every((e) => !(KISERO_MEZO in e))
        && new Set(d.csomag.tanusitvanyok.map((t) => t.keszulek)).size === d.csomag.tanusitvanyok.length,
      meret: meret < 48 * 1024
    };
    process.stdout.write('    (a tömör alak 13 szavazóval: ' + (meret / 1024).toFixed(1).replace('.', ',') + ' KB — ' + azonositok.length
      + ' esemény, ' + d.csomag.tanusitvanyok.length + ' tanúsítvány)\n');
    if (!Object.values(r).every(Boolean)) { process.stderr.write('    (' + JSON.stringify({ r, v, meret }) + ')\n'); return false; }
    return true;
  });

// Rontás: (a) a lenyomat csak a javaslatot nézi (nem az egész összegzést) → a más összegzés ugyanazt adja → bukik; (b) a véletlen
// helyekre készült minta is átmegy (az ellenőrző a csomag helyeit hinné) → bukik.
proba('⭐⭐ D130 ②: a minta-helyek az összegzés SAJÁT lenyomatából — ugyanabból ugyanazok, egy más összegzésből mások; egy véletlen helyekre készült mintát az ellenőrző elvet (az építő nem választhat helyet)',
  async () => {
    const d = await dontes();
    const o = d.csomag.reszek[0].osszegzes;
    const h1 = JSON.stringify(onalloMintaHelyek(o));
    const h2 = JSON.stringify(onalloMintaHelyek(masolat(o)));
    const h3 = JSON.stringify(onalloMintaHelyek({ ...masolat(o), lezaras: o.lezaras + 1 }));
    // egy építő, aki a saját (véletlen) helyeire válaszol — a csomag alakjában (a táblával), hogy csak a helyek legyenek rosszak
    const ep = await lezarasiOsszegzesEpitese(d.szamitok, d.j, o.entitas);
    const nyers = await lezarasiMintakValasza(ep.epito, lezarasiMintaHelyek(ep.osszegzes), d.olvas);
    const veletlen = masolat(d.csomag);
    const at = (m) => (m && m.esemeny ? { ...m, esemeny: tablaba(veletlen, m.esemeny) } : m);
    veletlen.reszek = [{ osszegzes: ep.osszegzes, mintak: { szavazat: nyers.szavazat.map(at), nevezo: nyers.nevezo.map(at),
      ertek: Object.fromEntries(Object.entries(nyers.ertek).map(([n, l]) => [n, l.map(at)])) } }];
    const vv = await koinonCsomagEllenorzese(veletlen);
    const r = { ugyanaz: h1 === h2, mas: h1 !== h3, veletlenElvetve: vv.rendben === false && /nem a kért helyre/.test(vv.ok ?? '') };
    if (!Object.values(r).every(Boolean)) { process.stderr.write('    (' + JSON.stringify({ r, vv }) + ')\n'); return false; }
    return true;
  });

// Rontás: (a) a javaslat aláírását nem nézi → átmegy → bukik; (b) a fajtát nem nézi → átmegy; (c) a részek számát nem nézi →
// átmegy; (d) a táblában nem talált esemény helyett a régit adja vissza → átmegy.
proba('⭐⭐ D130 ②: a hamisítás elbukik — egy minta eseménye kicserélve, az összegzés számai átírva, átírt javaslat, szerkesztési javaslat, hiányzó rész, hiányzó esemény a táblában, átírt tanúsítvány',
  async () => {
    const d = await dontes();
    const cs = d.csomag;
    const valtozat = (fv) => { const m = masolat(cs); fv(m); return m; };
    const elsoMinta = cs.reszek[0].mintak.szavazat[0]?.esemeny;
    // (a hamisított elemek is kísérővel és a táblában — hogy CSAK a célzott ellenőrzés fogja meg őket)
    const masikSzavazat = cs.esemenyek.find((e) => e.tipus === 'Szavazat' && e.azonosito !== elsoMinta)?.azonosito;
    const szerk = await dontes({ fajta: 'szerkesztesi' });
    const esetek = {
      mintaEsemeny: valtozat((m) => { m.reszek[0].mintak.szavazat[0].esemeny = masikSzavazat; }),
      szamok: valtozat((m) => { m.reszek[0].osszegzes.szamok.tamogatok += 1; }),
      atirtJavaslat: valtozat((m) => { tablabol(m, m.javaslat).adat.indoklas = 'Más indoklás.'; }),
      szerkesztesi: szerk.csomag,
      hianyzoResz: valtozat((m) => { m.reszek = []; }),
      hianyzoEsemeny: valtozat((m) => { m.esemenyek = m.esemenyek.filter((e) => e.azonosito !== elsoMinta); }),
      atirtTanusitvany: valtozat((m) => {
        const e = tablabol(m, elsoMinta);
        const t = m.tanusitvanyok.find((x) => x.keszulek === e?.keszulek);
        if (t) t.ido = (t.ido ?? 0) + 1; else m.tanusitvanyok = [];
      })
    };
    const ered = {};
    for (const [nev, c] of Object.entries(esetek)) ered[nev] = await koinonCsomagEllenorzese(c);
    const eredeti = await koinonCsomagEllenorzese(cs);
    const ok = eredeti.rendben === true && !!masikSzavazat && Object.values(ered).every((v) => v.rendben === false);
    if (!ok) process.stderr.write('    (' + JSON.stringify({ eredeti, ered: Object.fromEntries(Object.entries(ered).map(([k, v]) => [k, v.rendben + ' ' + (v.ok ?? '')])) }) + ')\n');
    return ok;
  });

proba('⭐ D130 ②: az ELVETETT általános javaslat csomagja is ellenőrizhető — és elvetettnek mondja magát (a koinon pontját nem kapja meg)',
  async () => {
    const d = await dontes({ szavazok: 12, ellenzok: 10 });
    const v = await koinonCsomagEllenorzese(d.csomag);
    if (!(v.rendben === true && v.elfogadva === false)) { process.stderr.write('    (' + JSON.stringify(v) + ')\n'); return false; }
    return true;
  });

// Rontás: (a) az esemény nem jelentődik be az érintettnél → bukik; (b) a szelet-kulcsát nem nézi (más szeletben is elfogadja) →
// bukik; (c) a táblák nem kerülnek bele → bukik.
proba('⭐⭐ D130 ③a: a döntés tömör alakja egy ALÁÍRT eseményben (KoinonOsszegzes, KO7 (A)) — a csomagból írva, ÖNMAGÁBÓL ellenőrizve (a beágyazott táblákból, tár nélkül); a javaslat szeletében él, az érintettnél is bejelentődik; állásfoglalás nincs benne (⭐⭐ D134); a meghamisított, a hiányos és a más szeletű elbukik',
  async () => {
    const d = await dontes();
    const adat = koinonOsszegzesAdata(d.csomag);
    const e = await d.gazda.tesz(KOINON_OSSZEGZES, adat, KESOBB, { entitas: d.j.azonosito });
    process.stdout.write('    (a KoinonOsszegzes esemény 13 szavazóval: ' + (JSON.stringify(e).length / 1024).toFixed(1).replace('.', ',')
      + ' KB — ' + e.adat.esemenyek.length + ' esemény, ' + e.adat.tanusitvanyok.length + ' tanúsítvány)\n');
    const v = await koinonOsszegzesEllenorzese(e);
    const hamis = masolat(e);
    hamis.adat.reszek[0].osszegzes.szamok.tamogatok += 1;
    const elsoMinta = adat.reszek[0].mintak.szavazat[0]?.esemeny;
    const hianyosE = masolat(e);
    hianyosE.adat.esemenyek = hianyosE.adat.esemenyek.filter((x) => x.azonosito !== elsoMinta);
    const hianyos = await koinonOsszegzesEllenorzese(hianyosE);
    const masSzelet = { ...masolat(e), entitas: d.g.azonosito };
    const r = {
      rendben: v.rendben === true && v.elfogadva === true && v.osszegzesek?.length === 1 && v.osszegzesek[0].entitas === d.g.azonosito,
      szelet: szelet(e) === d.j.azonosito && bejelentesHelyei(e).includes(d.g.azonosito),
      kapu: alakiHiba(e) === null,
      allasfoglalasNelkul: !('allasfoglalasok' in e.adat),
      tablak: Array.isArray(e.adat.esemenyek) && e.adat.esemenyek.length > 0 && Array.isArray(e.adat.tanusitvanyok),
      hamis: (await koinonOsszegzesEllenorzese(hamis)).rendben === false,
      hianyos: typeof elsoMinta === 'string' && hianyos.rendben === false,
      masSzelet: (await koinonOsszegzesEllenorzese(masSzelet)).rendben === false
    };
    if (!Object.values(r).every(Boolean)) { process.stderr.write('    (' + JSON.stringify({ r, v, hianyos }) + ')\n'); return false; }
    return true;
  });

// ⭐⭐ D134 (9.): A KORAI ZÁRÁS az összegzésben — csak teljes részvételnél. Rontás: (a) az ellenőrző a korai zárást feltétel nélkül
// elfogadja → a hamis korai zárás átmegy → bukik; (b) az építő a korai zárást a rész lezárásába nem írja → a becsületes korai zárás
// alakja hibás (a lezárás a rész lezárása előtt) → bukik.
proba('⭐⭐ D134 (9.): a lezárási összegzés a KORAI zárást csak akkor fogadja el, ha a számok szerint a kör minden tagja szavazott — ha egy tag hallgat, a határidő előtti lezárás hamis',
  async () => {
    const becsuletes = await dontes();                          // mindenki szavazott → korai zárás
    const ob = becsuletes.csomag.reszek[0].osszegzes;
    const vb = lezarasiSzamokEllenorzese(ob, becsuletes.j);
    const hallgat = await dontes({ hallgat: 1 });               // egy tag hallgat → a 7. napon zárul
    const oh = hallgat.csomag.reszek[0].osszegzes;
    const hamis = { ...masolat(oh), lezaras: KEZDET + 3000, reszLezaras: KEZDET + 3000 };
    const vh = lezarasiSzamokEllenorzese(hamis, hallgat.j);
    const r = {
      becsuletes: vb.rendben === true && ob.lezaras < hallgat.j.ido + 7 * 24 * 3600 * 1000 && vb.allas.lezarasIdeje === ob.reszLezaras,
      hallgatHataridon: oh.lezaras === hallgat.j.ido + 7 * 24 * 3600 * 1000 && lezarasiSzamokEllenorzese(oh, hallgat.j).rendben === true,
      hamisKorai: vh.rendben === false && /határidő/.test(vh.ok ?? '')
    };
    if (!Object.values(r).every(Boolean)) process.stderr.write('    (' + JSON.stringify({ r, vb: vb.ok, vh: vh.ok, oh: [oh.lezaras, oh.reszLezaras] }) + ')\n');
    return Object.values(r).every(Boolean);
  });

export default futtatas;
