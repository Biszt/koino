// meres/egyezmenyProba.js — AZ EGYEZMÉNY VÉGREHAJTÁSA (Szakasz 5, 2026-09-06)

// Mit bizonyít ez a lap?
//
// ⛔⛔ Azt a rést, amit a Szakasz 5.3 első órájában MÉRTÜNK: a javaslat elfogadódott, az
// egyezmény megszületett — **a gondolat címe mégis a régi maradt**. A `javaslatSzamitas.js`
// kiszámolta a `valtozas`-t, de az `allapotSzamitas.js` soha nem olvasta.
//
// ⭐ Itt azt mérjük, hogy a hurok BEZÁRUL: az elfogadott szerkesztési egyezmény rákerül az
// entitásra — és **csak az**, csak akkor, és determinisztikus sorrendben.

import { allapotSzamitasa, szetosztottPontok, elakadtPontok } from '../js/allapot/allapotSzamitas.js';
import { javaslatokSzamitasa } from '../js/allapot/javaslatSzamitas.js';
import { szerkesztesiEgyezmenyekAlkalmazasa } from '../js/allapot/szerkesztesiVegrehajtas.js';
import { ALLASPONT_MUVELET, toredekAzonosito } from '../js/allapot/szabalyok.js';
import { haromFazis } from '../js/allapot/ketReteg.js';   // ⭐⭐ D130 (①): a koinon pontja a fázisok közt
import { KOINON, KOINON_PONT } from '../js/esemeny/rendszerEntitas.js';

import { probaGyujtemeny, ujEember, tagokkal } from './probaFuttato.js';

const { proba, futtatas } = probaGyujtemeny('AZ EGYEZMÉNY VÉGREHAJTÁSA');

const KEZDET = Date.UTC(2026, 0, 1);
const KESOBB = KEZDET + 30 * 24 * 3600 * 1000;      // jóval a döntési idő után
const KUSZOBOK = {
  elfogadasiKuszob: 51, reszveteliKuszob: 0,
  minimumDontesiIdo: 3600, maximumDontesiIdo: 7200
};

// ===================================
// SEGÉDEK
// ===================================

/**
 * Egy gondolat + egy javaslat + egy támogató szavazat.
 * @returns {Promise<Object>} { esemenyek, gondolat, javaslat, gazda }
 */
async function eset({ muvelet = 'Modositas', valtozas = { cim: 'ÚJ CÍM' },
                      fajta = 'szerkesztesi', szavazat = 'Tamogat', masodik = null } = {}) {
  const gazda = await ujEember();
  const esemenyek = [];

  const gondolat = await gazda.tesz('GondolatLetrehozas',
    { cim: 'EREDETI CÍM', szoveg: 'eredeti szöveg', meret: 100 }, KEZDET);
  esemenyek.push(gondolat);
  esemenyek.push(await gazda.tesz('TudatpontRendezes',
    { entitas: gondolat.azonosito, pont: 100 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat',
    { entitas: gondolat.azonosito, ertekek: KUSZOBOK }, KEZDET));

  const javaslat = await gazda.tesz('Javaslat',
    { fajta, erintett: gondolat.azonosito, muvelet, valtozas, indoklas: null }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat }, KEZDET + 2000));

  // Elhagyható MÁSODIK javaslat ugyanarra az entitásra (a sorrend méréséhez).
  let masodikJavaslat = null;
  if (masodik) {
    masodikJavaslat = await gazda.tesz('Javaslat',
      { fajta: 'szerkesztesi', erintett: gondolat.azonosito, muvelet: 'Modositas',
        valtozas: masodik, indoklas: null }, KEZDET + 5000);
    esemenyek.push(masodikJavaslat);
    esemenyek.push(...await gazda.szavaz(masodikJavaslat, { szavazat: 'Tamogat' }, KEZDET + 6000));
  }

  return { esemenyek, gondolat, javaslat, masodikJavaslat, gazda };
}

/** A három fázis — ugyanaz, amit a `koino.js` és a `pakli.js` futtat. */
async function kep(esemenyek, most = KESOBB) {
  const allapot = allapotSzamitasa(await tagokkal(esemenyek));
  const javaslatok = javaslatokSzamitasa(allapot.szamitok, allapot, most);
  const eredmeny = await szerkesztesiEgyezmenyekAlkalmazasa(allapot, javaslatok);
  return { allapot, javaslatok, ...eredmeny };
}

const cime = (k, gondolat) => k.allapot.entitasok.get(gondolat.azonosito)?.cim;

// ===================================
// 1. A HUROK BEZÁRUL
// ===================================

proba('⭐⭐⭐ AZ ELFOGADOTT egyezmény ÁTÍRJA a címet — ez volt a mért rés', async () => {
  const e = await eset();
  const k = await kep(e.esemenyek);
  return cime(k, e.gondolat) === 'ÚJ CÍM' && k.alkalmazottak.length === 1;
});

proba('⛔ A FOLYAMATBAN lévő javaslat NEM ír át semmit (nem hat előre)', async () => {
  const e = await eset();
  // Közvetlenül a javaslat után: a döntési idő még nem telt le.
  const k = await kep(e.esemenyek, KEZDET + 3000);
  return cime(k, e.gondolat) === 'EREDETI CÍM' && k.alkalmazottak.length === 0;
});

proba('⛔ Az ELVETETT javaslat nem ír át semmit', async () => {
  const e = await eset({ szavazat: 'Ellenez' });
  const k = await kep(e.esemenyek);
  return cime(k, e.gondolat) === 'EREDETI CÍM' && k.alkalmazottak.length === 0;
});

proba('⛔⛔ Az ÁLTALÁNOS egyezményből nem következik entitás-változás (D27)', async () => {
  const e = await eset({ fajta: 'altalanos' });
  const k = await kep(e.esemenyek);
  // Az egyezmény MEGSZÜLETIK — csak nem hajtódik végre.
  const j = k.javaslatok.get(e.javaslat.azonosito);
  return j.egyezmeny !== null
    && cime(k, e.gondolat) === 'EREDETI CÍM'
    && k.alkalmazottak.length === 0;
});

// ===================================
// 2. MIT ÍR ÁT — ÉS MIT NEM
// ===================================

proba('A szöveg is átírható', async () => {
  const e = await eset({ valtozas: { szoveg: 'ÚJ SZÖVEG' } });
  const k = await kep(e.esemenyek);
  const entitas = k.allapot.entitasok.get(e.gondolat.azonosito);
  return entitas.szoveg === 'ÚJ SZÖVEG' && entitas.cim === 'EREDETI CÍM';
});

proba('⭐ CSAK a megnevezett mező változik — a cím-csere nem törli a szöveget', async () => {
  const e = await eset({ valtozas: { cim: 'ÚJ CÍM' } });
  const k = await kep(e.esemenyek);
  const entitas = k.allapot.entitasok.get(e.gondolat.azonosito);
  return entitas.cim === 'ÚJ CÍM' && entitas.szoveg === 'eredeti szöveg';
});

proba('⛔ A mezőt nem nevező változás kihagyva, indoklással', async () => {
  const e = await eset({ valtozas: { valamiMas: 'x' } });
  const k = await kep(e.esemenyek);
  return k.alkalmazottak.length === 0
    && k.kihagyottak.length === 1
    && k.kihagyottak[0].ok.includes('nem nevezett meg mezőt');
});

// ===================================
// 3. ⭐ A SORREND — determinizmus
// ===================================

proba('⭐ KÉT egyezmény ugyanarra: a KÉSŐBBI nyer', async () => {
  const e = await eset({ valtozas: { cim: 'ELSŐ' }, masodik: { cim: 'MÁSODIK' } });
  const k = await kep(e.esemenyek);
  return cime(k, e.gondolat) === 'MÁSODIK' && k.alkalmazottak.length === 2;
});

proba('⭐⭐ …ÉS EZ NEM A BEJÁRÁSI SORRENDTŐL FÜGG: kevert bemenettel is ugyanaz', async () => {
  const e = await eset({ valtozas: { cim: 'ELSŐ' }, masodik: { cim: 'MÁSODIK' } });

  // Ugyanaz a halmaz, más sorrendben — mint két gépen a csere után.
  const kevert = [...e.esemenyek].reverse();
  const a = await kep(e.esemenyek);
  const b = await kep(kevert);
  return cime(a, e.gondolat) === cime(b, e.gondolat) && cime(b, e.gondolat) === 'MÁSODIK';
});

// ⚠️⚠️ ÉS A PRÓBA, AMI NÉLKÜL A RENDEZÉS MÉRETLEN MARADNA.
//
// A fenti két próba akkor is átment, amikor a `sort`-ot KIVETTÜK — mert a javaslatok
// **természetes bejárási sorrendje** (szerző + sorszám, a `rendezettBemenet` szerint)
// véletlenül épp egyezett a helyes sorrenddel. ⭐ A rendezés csak akkor mérhető, ha a kettő
// SZÉTVÁLIK: itt az ELSŐNEK LÉTREHOZOTT javaslat érik be KÉSŐBB (későbbi `ido`), tehát a
// helyes eredmény az ő változása — a bejárási sorrend viszont a másikat adná.
proba('⭐⭐⭐ A SORREND a LEJÁRAT szerint dől el, nem a bejárás szerint', async () => {
  const gazda = await ujEember();
  const esemenyek = [];

  const gondolat = await gazda.tesz('GondolatLetrehozas',
    { cim: 'EREDETI CÍM', meret: 100 }, KEZDET);
  esemenyek.push(gondolat);
  esemenyek.push(await gazda.tesz('TudatpontRendezes',
    { entitas: gondolat.azonosito, pont: 100 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat',
    { entitas: gondolat.azonosito, ertekek: KUSZOBOK }, KEZDET));

  // ELŐBB létrehozva (kisebb sorszám → a bejárásban ELÖL), de KÉSŐBBI időponttal —
  // tehát KÉSŐBB jár le, és a helyes sorrendben ez az UTOLSÓ.
  const kesoi = await gazda.tesz('Javaslat',
    { fajta: 'szerkesztesi', erintett: gondolat.azonosito, muvelet: 'Modositas',
      valtozas: { cim: 'A KÉSŐBB LEJÁRÓ' }, indoklas: null }, KEZDET + 900000);
  esemenyek.push(kesoi);
  esemenyek.push(...await gazda.szavaz(kesoi, { szavazat: 'Tamogat' }, KEZDET + 900000));

  // UTÓBB létrehozva (nagyobb sorszám → a bejárásban HÁTUL), de KORÁBBI időponttal.
  const korai = await gazda.tesz('Javaslat',
    { fajta: 'szerkesztesi', erintett: gondolat.azonosito, muvelet: 'Modositas',
      valtozas: { cim: 'A KORÁBBAN LEJÁRÓ' }, indoklas: null }, KEZDET + 1000);
  esemenyek.push(korai);
  esemenyek.push(...await gazda.szavaz(korai, { szavazat: 'Tamogat' }, KEZDET + 1000));

  const k = await kep(esemenyek);

  // ⭐ A helyes eredmény a KÉSŐBB lejáró változása — a bejárási sorrend a másikat adná.
  return k.alkalmazottak.length === 2
    && cime(k, gondolat) === 'A KÉSŐBB LEJÁRÓ';
});

// ===================================
// 4. ÁTHELYEZÉS — és a kör-csapda
// ===================================

/** Szülő + gyerek, és egy áthelyezési javaslat a gyerekre. */
async function faEset(ujSzulo) {
  const gazda = await ujEember();
  const esemenyek = [];

  const szulo = await gazda.tesz('GondolatLetrehozas', { cim: 'SZÜLŐ', meret: 10 }, KEZDET);
  esemenyek.push(szulo);
  esemenyek.push(await gazda.tesz('TudatpontRendezes',
    { entitas: szulo.azonosito, pont: 100 }, KEZDET));

  const gyerek = await gazda.tesz('GondolatLetrehozas',
    { cim: 'GYEREK', meret: 10, szulo: szulo.azonosito }, KEZDET);
  esemenyek.push(gyerek);
  esemenyek.push(await gazda.tesz('TudatpontRendezes',
    { entitas: gyerek.azonosito, pont: 100 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat',
    { entitas: szulo.azonosito, ertekek: KUSZOBOK }, KEZDET));

  // A javaslat a SZÜLŐT helyezné a gyerek alá (kör!), vagy gyökérre (rendben).
  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi', erintett: szulo.azonosito, muvelet: 'Athelyezes',
    valtozas: { szulo: ujSzulo === 'gyerek' ? gyerek.azonosito : null }, indoklas: null
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));

  return { esemenyek, szulo, gyerek };
}

proba('⭐ ÁTHELYEZÉS: a gyökérre helyezés végrehajtódik', async () => {
  const e = await faEset('gyoker');
  const k = await kep(e.esemenyek);
  return k.allapot.entitasok.get(e.szulo.azonosito).szulo === null
    && k.alkalmazottak.length === 1;
});

proba('⛔⛔ ÁTHELYEZÉS, AMI KÖRT CSINÁLNA: kihagyva, és megmondja, miért', async () => {
  const e = await faEset('gyerek');
  const k = await kep(e.esemenyek);
  return k.alkalmazottak.length === 0
    && k.kihagyottak.length === 1
    && k.kihagyottak[0].ok.includes('KÖRT')
    // ⭐ És a fa ÉRINTETLEN maradt.
    && k.allapot.entitasok.get(e.szulo.azonosito).szulo === null
    && k.allapot.entitasok.get(e.gyerek.azonosito).szulo === e.szulo.azonosito;
});

// ===================================
// 5. ⛔ AMI NINCS MEGÉPÍTVE — de LÁTSZIK
// ===================================

// ⚠️ ITT ÁLLT a „⛔ ISMERT, de végrehajtó nélküli művelet" próba. 2026-09-07 óta **mind a
// négy műveletnek van végrehajtója**, tehát a próbának elfogyott az alanya — nem töröltük
// szó nélkül, hanem ide írjuk, hogy miért nincs. *(Az ág maga megmaradt a kódban: ha egy
// újabb változat új műveletet vezet be, a régebbi készülék azt fogja felsorolni.)*

// ===================================
// ⛔⛔ AZ ELAKADT PONTOK (2026-09-07, Csaba kérdéséből)
// ===================================
//
// *„Ha nem veszi vissza, akkor az entitás hogyan törlődik, hiszen rajta van a készülékén
// tudatponttal?"* — a válasz: az entitás **törlődik**, mert az eltűnés SZÁMÍTÁS az
// egyezményből, nem a pontok nullázódásának következménye. A pont viszont a keretben marad.

proba('⭐⭐ A TÖRLÉS UTÁN A KIOSZTOTT ÖSSZEG NEM CSÖKKEN — a pont elakad, nem tűnik el', async () => {
  const e = await eset({ muvelet: 'Torles', valtozas: null });
  const k = await kep(e.esemenyek);

  // ⛔ EZ VOLT A MÉRT HIBA: a „mennyit osztottam ki" az ÉLŐ entitásokból számolt (0), a
  // szabály-réteg viszont a saját láncból (100) — és a következő tudatpont-eseményem
  // „hazugságként" bukott el. A kettőnek UGYANAZT kell mondania.
  // ⭐ D85/2: +1 pont a javaslaton (a szavazati jogához) — azt a törlési egyezmény viszi, nem akad el.
  return szetosztottPontok(k.allapot, e.gazda.szerzo) === 101
    && elakadtPontok(k.allapot, e.gazda.szerzo).length === 1
    && elakadtPontok(k.allapot, e.gazda.szerzo)[0].pont === 100;
});

proba('⭐ …ÉS A TÖRLÉS UTÁN IS LEHET ÚJ GONDOLATOT LÉTREHOZNI (a lánc és a bemondás egyezik)', async () => {
  const e = await eset({ muvelet: 'Torles', valtozas: null });
  const k = await kep(e.esemenyek);

  // A készülék a `szetosztottPontok`-ból mondja be az összeget — ahogy a `koino.js` teszi.
  const uj = await e.gazda.tesz('GondolatLetrehozas', { cim: 'ÚJ', meret: 10 }, KESOBB);
  const pont = await e.gazda.tesz('TudatpontRendezes', {
    entitas: uj.azonosito, pont: 50,
    kiosztva: szetosztottPontok(k.allapot, e.gazda.szerzo) + 50
  }, KESOBB);

  const utana = await kep([...e.esemenyek, uj, pont]);
  return utana.allapot.kivetelek.length === 0
    && utana.allapot.entitasok.has(uj.azonosito);
});

// ===================================
// ⭐⭐⭐ EGYESÍTÉS (2026-09-07)
// ===================================
//
// Csaba döntése: **nem születik új azonosító — az ELSŐ érintett olvasztja be a többit.**
// Így minden azonosító egy aláírt esemény lenyomata marad.

/** N gondolat közös szülő alatt, mindegyiken a gazda pontjaival. */
async function egyesitesEset({ szulok = [null, null], gyerekhez = null } = {}) {
  const gazda = await ujEember();
  const masik = await ujEember();
  const esemenyek = [];
  const forrasok = [];

  for (let i = 0; i < szulok.length; i++) {
    const g = await gazda.tesz('GondolatLetrehozas',
      { cim: 'FORRÁS ' + (i + 1), meret: 10, szulo: szulok[i] }, KEZDET);
    esemenyek.push(g);
    esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET));
    // ⭐ AZ ELSŐ forráson EGY MÁSIK ember is tart pontot — így (a) mérhető, hogy a pontok
    // emberenként összeadódnak, és (b) a FEJSZÁM szerint ez a forrás a győztes.
    if (i === 0) {
      esemenyek.push(await masik.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 7 }, KEZDET));
    }
    esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));
    forrasok.push(g);
  }

  // Elhagyható gyerek a MÁSODIK forrás alatt (az átkötés méréséhez).
  let gyerek = null;
  if (gyerekhez !== null) {
    gyerek = await gazda.tesz('GondolatLetrehozas',
      { cim: 'GYEREK', meret: 10, szulo: forrasok[gyerekhez].azonosito }, KEZDET);
    esemenyek.push(gyerek);
    esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: gyerek.azonosito, pont: 5 }, KEZDET));
  }

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: forrasok.map((f, i) => ({
      entitas: f.azonosito,
      muvelet: 'Egyesites',
      valtozas: i === 0 ? { cim: 'EGYESÍTETT' } : null
    }))
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  // ⭐ D85/5 (T1): több érintettnél a TÖREDÉKEK az entitások, a pont rájuk kerül (a csoportnak nincs
  // saját entitása). Töredékenként 5 — mint régen a javaslatra.
  const toredekek = forrasok.map((f) => toredekAzonosito(javaslat.azonosito, f.azonosito));
  for (const t of toredekek) {
    esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: t, pont: 5 }, KEZDET + 1500));
  }
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));

  return { esemenyek, forrasok, gyerek, javaslat, toredekek, gazda, masik };
}

proba('⭐⭐⭐ A TÖBB GAZDÁJÚ FORRÁS NYER — és a pontok EMBERENKÉNT összeadódnak', async () => {
  const e = await egyesitesEset();
  const k = await kep(e.esemenyek);
  const elnyelo = k.allapot.entitasok.get(e.forrasok[0].azonosito);

  return k.allapot.entitasok.has(e.forrasok[1].azonosito) === false   // a második beolvadt
    && elnyelo !== undefined                                          // az első megmaradt
    && elnyelo.cim === 'EGYESÍTETT'
    // ⭐ A gazda 10 + 10 = 20 pontja EGY bejegyzés lett, a másiké külön marad.
    && elnyelo.hozzajarulok.get(e.gazda.szerzo).pont === 20
    && elnyelo.hozzajarulok.get(e.masik.szerzo).pont === 7
    && elnyelo.osszesPont === 27
    && k.alkalmazottak[0].muvelet === 'Egyesites'
    && k.alkalmazottak[0].beolvasztott.length === 1;
});

proba('⭐⭐ A BEOLVASZTOTT GONDOLAT GYEREKE AZ ELNYELŐHÖZ KERÜL — nem a nagyszülőhöz', async () => {
  // ⛔ EZ A SORREND-CSAPDA: ha a gyerekeket a források eltűnése UTÁN gyűjtenénk, az
  // árva-szabály már felvitte volna őket a nagyszülőhöz. A prototípus épp ezért gyűjt
  // a törlés ELŐTT (Csaba döntése, 2026-07-22).
  const e = await egyesitesEset({ gyerekhez: 1 });     // a gyerek a MÁSODIK forrás alatt
  const k = await kep(e.esemenyek);

  return k.allapot.entitasok.get(e.gyerek.azonosito).szulo === e.forrasok[0].azonosito
    // ⭐ …és ettől az ág-méret is helyes: az elnyelő ága tartalmazza a gyereket.
    && k.allapot.entitasok.get(e.forrasok[0].azonosito).agMeret === 20;
});

proba('⭐ AZ EGYESÍTETT GONDOLAT A LEGKÖZELEBBI KÖZÖS ŐS ALÁ KERÜL', async () => {
  // Két külön ágban lévő forrás: a közös ős a gyökér alatti közös felmenő.
  const gazda = await ujEember();
  const esemenyek = [];

  const kozos = await gazda.tesz('GondolatLetrehozas', { cim: 'KÖZÖS ŐS', meret: 10 }, KEZDET);
  esemenyek.push(kozos, await gazda.tesz('TudatpontRendezes', { entitas: kozos.azonosito, pont: 10 }, KEZDET));

  const forrasok = [];
  for (const nev of ['BAL', 'JOBB']) {
    const ag = await gazda.tesz('GondolatLetrehozas', { cim: nev, meret: 10, szulo: kozos.azonosito }, KEZDET);
    esemenyek.push(ag, await gazda.tesz('TudatpontRendezes', { entitas: ag.azonosito, pont: 10 }, KEZDET));
    const f = await gazda.tesz('GondolatLetrehozas', { cim: nev + '-FORRÁS', meret: 10, szulo: ag.azonosito }, KEZDET);
    esemenyek.push(f, await gazda.tesz('TudatpontRendezes', { entitas: f.azonosito, pont: 10 }, KEZDET));
    esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: f.azonosito, ertekek: KUSZOBOK }, KEZDET));
    forrasok.push(f);
  }

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: forrasok.map((f) => ({ entitas: f.azonosito, muvelet: 'Egyesites', valtozas: null }))
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));

  const k = await kep(esemenyek);
  // ⭐ A BAL-FORRÁS a BAL alatt volt; egyesítés után a KÖZÖS ŐS alá kerül.
  return k.allapot.entitasok.get(forrasok[0].azonosito).szulo === kozos.azonosito
    && k.allapot.entitasok.has(forrasok[1].azonosito) === false;
});

// ⭐⭐ A nagy ⓘ-bővítés C2 (2026-12-04): az egyesítés KIMONDOTT helye (`valtozas.szulo` az első érintetten) — a lap eddig nem adta
// át, a végrehajtás vakon elfogadta. Ha a hely rossz (nem létezik, maga is forrás, egy forrás leszármazottja), az egyesítés
// megtörténik, de a közös ős alá, és a `kihagyottak` megmondja, miért. Rontás: (a) a végrehajtás ellenőrzése nélkül a
// leszármazott-eset KÖRT csinál → bukik; (b) a kimondott hely figyelmen kívül → a „CÉL” és a gyökér esete bukik.
proba('⭐⭐ AZ EGYESÍTÉS KIMONDOTT HELYE: a megnevezett szülő alá kerül (a gyökérre is) — a rossz hely (egy forrás leszármazottja, maga a forrás, nem létező) a közös ős, és bejelenti; KÖR nem lesz',
  async () => {
    /** Egy egyesítés a kimondott hellyel (`hely(azonositok)` adja), és a kép. */
    const egyesitesHellyel = async (hely) => {
      const gazda = await ujEember();
      const esemenyek = [];
      const uj = async (cim, szulo) => {
        const g = await gazda.tesz('GondolatLetrehozas', { cim, meret: 10, ...(szulo ? { szulo } : {}) }, KEZDET);
        esemenyek.push(g, await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET));
        return g;
      };
      const kozos = await uj('KÖZÖS ŐS');
      const cel = await uj('CÉL');
      const forrasok = [];
      for (const nev of ['BAL', 'JOBB']) {
        const f = await uj(nev + '-FORRÁS', kozos.azonosito);
        esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: f.azonosito, ertekek: KUSZOBOK }, KEZDET));
        forrasok.push(f);
      }
      const unoka = await uj('A JOBB GYEREKE', forrasok[1].azonosito);
      const szulo = hely({ kozos, cel, forrasok, unoka });
      const javaslat = await gazda.tesz('Javaslat', {
        fajta: 'szerkesztesi',
        erintettek: forrasok.map((f, i) => ({ entitas: f.azonosito, muvelet: 'Egyesites',
          valtozas: i === 0 ? { cim: 'EGYESÍTETT', szulo } : null }))
      }, KEZDET + 1000);
      esemenyek.push(javaslat, ...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
      const k = await kep(esemenyek);
      const e = (g) => k.allapot.entitasok.get(g.azonosito);
      return { k, e, kozos, cel, forrasok, unoka };
    };
    /** Kör-e a fa valahol (a szülő-láncok bejárása). */
    const vanKor = (k) => [...k.allapot.entitasok.keys()].some((az) => {
      const latott = new Set();
      for (let j = az; j; j = k.allapot.entitasok.get(j)?.szulo ?? null) { if (latott.has(j)) return true; latott.add(j); }
      return false;
    });
    const kihagyva = (r, minta) => r.k.kihagyottak.some((x) => x.muvelet === 'Egyesites' && minta.test(x.ok));

    const celba = await egyesitesHellyel(({ cel }) => cel.azonosito);
    const gyokerre = await egyesitesHellyel(() => null);
    const leszarmazott = await egyesitesHellyel(({ unoka }) => unoka.azonosito);
    const forrasba = await egyesitesHellyel(({ forrasok }) => forrasok[1].azonosito);
    const nemLetezo = await egyesitesHellyel(() => 'x'.repeat(43));
    const hibak = [];
    if (celba.e(celba.forrasok[0])?.szulo !== celba.cel.azonosito || celba.e(celba.forrasok[0])?.cim !== 'EGYESÍTETT'
      || celba.k.kihagyottak.length) hibak.push('a CÉL alá');
    if (gyokerre.e(gyokerre.forrasok[0])?.szulo !== null) hibak.push('a gyökérre');
    if (leszarmazott.e(leszarmazott.forrasok[0])?.szulo !== leszarmazott.kozos.azonosito || vanKor(leszarmazott.k)
      || !kihagyva(leszarmazott, /leszármazott/)) hibak.push('egy forrás leszármazottja');
    // ⭐ …és az unoka (a beolvadt JOBB gyereke) az egyesített alá került — a fa egyben van
    if (leszarmazott.e(leszarmazott.unoka)?.szulo !== leszarmazott.forrasok[0].azonosito) hibak.push('az unoka helye');
    if (forrasba.e(forrasba.forrasok[0])?.szulo !== forrasba.kozos.azonosito || !kihagyva(forrasba, /maga is egyesítendő/)) hibak.push('maga a forrás');
    if (nemLetezo.e(nemLetezo.forrasok[0])?.szulo !== nemLetezo.kozos.azonosito || !kihagyva(nemLetezo, /nem létezik/)) hibak.push('nem létező');
    if (hibak.length) console.log('    ' + hibak.join(' · '));
    return hibak.length === 0;
  });

proba('⛔⛔ A BEOLVASZTOTT FORRÁS NEM „ELAKADT PONT" — a pontja átment, nem veszett el', async () => {
  // ⚠️ EZ EGY CSAPDA, amit a felszabadítás tervezése hozott elő. A beolvasztott forrás
  // ugyanúgy „eltűnt", mint a törölt — de a pont sorsa ELLENTÉTES. Ha a felszabadítás a
  // puszta „eltűnt" listát nézné, ráírna egy `pont: 0`-t a forrásra, és a következő
  // számításnál az egyesítés **már nem találná meg a pontjaimat**. *Ugyanaz a szó, két
  // ellentétes következmény.*
  const e = await egyesitesEset();
  const k = await kep(e.esemenyek);

  return elakadtPontok(k.allapot, e.gazda.szerzo).length === 0
    && elakadtPontok(k.allapot, e.masik.szerzo).length === 0
    // ⭐ …és a kiosztott összeg is stimmel: a pont ott van, csak az elnyelőn — és a töredékeken (D85/5).
    && szetosztottPontok(k.allapot, e.gazda.szerzo)
       === k.allapot.entitasok.get(e.forrasok[0].azonosito).hozzajarulok.get(e.gazda.szerzo).pont
        + e.toredekek.reduce((sum, t) => sum
          + k.allapot.entitasok.get(t).hozzajarulok.get(e.gazda.szerzo).pont, 0);
});

// ⭐⭐ D85/5 (T1, Csaba, 2026-10-02): több érintettnél a TÖREDÉKEK az entitások — érintettenként egy,
// levezetett azonosítóval, a SAJÁT érintettje gyerekeként (a prototípus töredék-modellje); a csoportnak
// nincs saját entitása, a döntése a javaslat azonosítója alatt marad.
proba('⭐⭐ D85/5: több érintettnél a TÖREDÉKEK az entitások — mindegyik a saját érintettje alatt', async () => {
  const e = await egyesitesEset({ szulok: [null, null, null] });
  // ⚠️ A végrehajtás ELŐTTI állapot: a forrásokat még nem olvasztotta be az egyezmény.
  const allapot = allapotSzamitasa(await tagokkal(e.esemenyek));
  const darab = e.forrasok.length;
  const jok = e.toredekek.every((t, i) => {
    const ent = allapot.entitasok.get(t);
    return ent !== undefined && ent.tipus === 'Javaslat'
      && ent.szulo === e.forrasok[i].azonosito
      && ent.toredek?.csoport === e.javaslat.azonosito
      && ent.toredek.sorszam === i + 1 && ent.toredek.darab === darab
      && ent.osszesPont === 5;
  });
  return jok
    && new Set(e.toredekek).size === darab                         // mind különböző
    && !allapot.entitasok.has(e.javaslat.azonosito)               // ⛔ a csoportnak nincs entitása
    && e.toredekek[0] === toredekAzonosito(e.javaslat.azonosito, e.forrasok[0].azonosito);
});

proba('⭐ HÁROM FORRÁS is összevonható, egy lépésben', async () => {
  const e = await egyesitesEset({ szulok: [null, null, null] });
  const k = await kep(e.esemenyek);

  return k.allapot.entitasok.has(e.forrasok[1].azonosito) === false
    && k.allapot.entitasok.has(e.forrasok[2].azonosito) === false
    && k.allapot.entitasok.get(e.forrasok[0].azonosito).osszesPont === 37;   // 10+10+7+10
});

// ===================================
// ⭐⭐ TÖRLÉS (2026-09-07)
// ===================================
//
// A prototípusban a törlés NEM külön mechanizmus: `tudatpontokVisszaosztasa` — mindenki
// visszakapja a pontjait, és az entitás ettől szűnik meg létezni (D14). A koinoban a
// visszaosztást nem tehetjük meg más nevében (aláírt esemény), de az EREDMÉNY ugyanaz.

proba('⭐⭐ A TÖRLÉSI egyezmény MEGSZÜNTETI az entitást', async () => {
  const e = await eset({ muvelet: 'Torles', valtozas: null });
  const k = await kep(e.esemenyek);

  return k.allapot.entitasok.has(e.gondolat.azonosito) === false
    && k.allapot.elfelejtettek.includes(e.gondolat.azonosito)
    && k.alkalmazottak.length === 1
    && k.alkalmazottak[0].muvelet === 'Torles';
});

proba('⛔ …DE CSAK ELFOGADÁS UTÁN — a folyamatban lévő törlés nem tüntet el semmit', async () => {
  const e = await eset({ muvelet: 'Torles', valtozas: null });
  const k = await kep(e.esemenyek, KEZDET + 3000);        // a döntési idő még nem telt le
  return k.allapot.entitasok.has(e.gondolat.azonosito) === true
    && k.alkalmazottak.length === 0;
});

proba('⭐⭐⭐ A TÖRÖLT ENTITÁS GYEREKEI FELKERÜLNEK A NAGYSZÜLŐHÖZ (a prototípus kaszkádja)', async () => {
  const gazda = await ujEember();
  const esemenyek = [];

  // nagyszülő → szülő (ezt töröljük) → gyerek
  const nagyszulo = await gazda.tesz('GondolatLetrehozas', { cim: 'NAGYSZÜLŐ', meret: 10 }, KEZDET);
  esemenyek.push(nagyszulo);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: nagyszulo.azonosito, pont: 10 }, KEZDET));

  const szulo = await gazda.tesz('GondolatLetrehozas',
    { cim: 'SZÜLŐ', meret: 10, szulo: nagyszulo.azonosito }, KEZDET);
  esemenyek.push(szulo);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: szulo.azonosito, pont: 10 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: szulo.azonosito, ertekek: KUSZOBOK }, KEZDET));

  const gyerek = await gazda.tesz('GondolatLetrehozas',
    { cim: 'GYEREK', meret: 10, szulo: szulo.azonosito }, KEZDET);
  esemenyek.push(gyerek);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: gyerek.azonosito, pont: 10 }, KEZDET));

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: [{ entitas: szulo.azonosito, muvelet: 'Torles', valtozas: null }]
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  // ⚠️ A javaslat IS entitás: tudatpont nélkül a D14 szerint nem létezne, és akkor az
  // „egyezmény helye" kérdésnek sem lenne alanya.
  esemenyek.push(await gazda.tesz('TudatpontRendezes',
    { entitas: javaslat.azonosito, pont: 10 }, KEZDET + 1500));
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));

  const k = await kep(esemenyek);

  return k.allapot.entitasok.has(szulo.azonosito) === false
    // ⭐ A gyerek NEM tűnt el, és NEM lóg a semmiben: a nagyszülőhöz került.
    && k.allapot.entitasok.get(gyerek.azonosito)?.szulo === nagyszulo.azonosito
    // ⭐ …és ettől az ág-méret is helyes: a nagyszülő ága tartalmazza a gyereket.
    && k.allapot.entitasok.get(nagyszulo.azonosito).agMeret === 20
    // ⭐⭐ ÉS AZ EGYEZMÉNY HELYE: a javaslat-entitás szülője az érintett volt — az eltűnt,
    // tehát ő is a nagyszülőhöz került. Ez a leltár 2.2 pontja, külön szabály nélkül.
    && k.allapot.entitasok.get(javaslat.azonosito)?.szulo === nagyszulo.azonosito;
});

proba('⛔ ISMERETLEN művelet: szintén kihagyva, megnevezve', async () => {
  const e = await eset({ muvelet: 'Elkobzas', valtozas: { cim: 'x' } });
  const k = await kep(e.esemenyek);
  return k.kihagyottak.length === 1 && k.kihagyottak[0].ok.includes('ismeretlen művelet');
});

proba('⚠️ A HIÁNYZÓ entitás nem hiba, csak „nem hajtható végre" (D14/D19)', async () => {
  const e = await eset();
  // A gazda elveszi a tudatpontját → az entitás megszűnik létezni (D14), a javaslat marad.
  //
  // ⚠️⚠️ A LEZÁRÁS UTÁN veszi el, és ez nem részletkérdés: 2026-09-07 óta csak a
  // JOGOSULT szavazat számít, és a jogosultság a lezárás pillanatában érvényes állapot
  // szerint dől el. Ha a döntési időn BELÜL szállna ki, a saját szavazata sem számítana,
  // az egyezmény meg sem születne — és ez a próba **nem azt mérné, amit ígér**
  // (a végrehajtáskor hiányzó entitást), hanem némán a szavazás-szabályt.
  const elvesz = await e.gazda.tesz('TudatpontRendezes',
    { entitas: e.gondolat.azonosito, pont: 0 }, KEZDET + 3 * 3600 * 1000);
  const k = await kep([...e.esemenyek, elvesz]);

  // ⭐ D85/2: a gondolat eltűnt; a javaslat (az 1 pontjával, ami a szavazati joghoz kellett) megmarad.
  return !k.allapot.entitasok.has(e.gondolat.azonosito)
    && k.kihagyottak.length === 1
    && k.kihagyottak[0].ok.includes('nem létezik');
});

// ===================================
// 6. ⭐ AZ ÁLLAPOTBAN IS LÁTSZIK
// ===================================

proba('⭐ Az alkalmazások és a kihagyások az ÁLLAPOTBAN is ott vannak (D19)', async () => {
  const e = await eset();
  const k = await kep(e.esemenyek);
  return Array.isArray(k.allapot.szerkesztesiAlkalmazasok)
    && k.allapot.szerkesztesiAlkalmazasok.length === 1
    && Array.isArray(k.allapot.szerkesztesiKihagyasok)
    && k.allapot.szerkesztesiAlkalmazasok[0].mezok.includes('cim');
});

// ===================================
// 7. ⭐⭐ TÖBB ÉRINTETT ENTITÁS (2026-09-07)
// ===================================
//
// A prototípus javaslata `erintettEntitasok` TÖMBÖT hordoz, és **minden elemen saját
// `muvelet` van** — egy csomagban az egyik gondolat módosul, a másik áthelyeződik.
// Itt azt mérjük, hogy a végrehajtás ezt a tömböt járja, elemenként.

/**
 * KÉT gondolat + EGY javaslat, ami mindkettőt érinti — elemenként más művelettel.
 * @param {Array} erintettek - a javaslat `adat.erintettek` tömbje (a hívó építi föl)
 */
async function csomagEset(epit) {
  const gazda = await ujEember();
  const esemenyek = [];
  const gondolatok = [];

  for (const cim of ['ELSŐ', 'MÁSODIK']) {
    const g = await gazda.tesz('GondolatLetrehozas', { cim, szoveg: 'sz', meret: 100 }, KEZDET);
    esemenyek.push(g);
    esemenyek.push(await gazda.tesz('TudatpontRendezes',
      { entitas: g.azonosito, pont: 50 }, KEZDET));
    esemenyek.push(await gazda.tesz('ErtekJavaslat',
      { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));
    gondolatok.push(g);
  }

  const javaslat = await gazda.tesz('Javaslat',
    { fajta: 'szerkesztesi', erintettek: epit(gondolatok), indoklas: null }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));

  return { esemenyek, gondolatok, javaslat, gazda };
}

proba('⭐⭐ KÉT ÉRINTETT, KÉT KÜLÖNBÖZŐ MŰVELET — mindkettő végrehajtódik', async () => {
  const e = await csomagEset(([a, b]) => [
    { entitas: a.azonosito, muvelet: 'Modositas', valtozas: { cim: 'ÁTÍRVA' } },
    { entitas: b.azonosito, muvelet: 'Athelyezes', valtozas: { szulo: a.azonosito } }
  ]);
  const k = await kep(e.esemenyek);
  const [a, b] = e.gondolatok;

  return k.alkalmazottak.length === 2
    && k.allapot.entitasok.get(a.azonosito).cim === 'ÁTÍRVA'
    && k.allapot.entitasok.get(b.azonosito).szulo === a.azonosito
    // ⭐ ÉS MEGNEVEZI, MELYIK ELEM MIT CSINÁLT — nem egy összevont sor.
    && k.alkalmazottak.some((x) => x.erintett === a.azonosito && x.muvelet === 'Modositas')
    && k.alkalmazottak.some((x) => x.erintett === b.azonosito && x.muvelet === 'Athelyezes');
});

proba('⛔⛔ EGY ELEM ELAKADÁSA NEM DÖNTI EL A TÖBBIT — és megmondja, melyik akadt el', async () => {
  const e = await csomagEset(([a, b]) => [
    { entitas: a.azonosito, muvelet: 'Modositas', valtozas: { cim: 'ÁTÍRVA' } },
    // ⚠️ Ez elakad: nem létező szülő alá helyezné (a másik elemnek ehhez semmi köze).
    { entitas: b.azonosito, muvelet: 'Athelyezes', valtozas: { szulo: 'nincs-ilyen-entitas' } }
  ]);
  const k = await kep(e.esemenyek);
  const [a, b] = e.gondolatok;

  return k.alkalmazottak.length === 1
    && k.alkalmazottak[0].erintett === a.azonosito
    && k.allapot.entitasok.get(a.azonosito).cim === 'ÁTÍRVA'
    && k.kihagyottak.length === 1
    && k.kihagyottak[0].erintett === b.azonosito
    && k.kihagyottak[0].muvelet === 'Athelyezes';
});

proba('⭐ A RÉGI ALAK (egyetlen `erintett`) VÁLTOZATLANUL fut — az aláírás nem írható át', async () => {
  // ⚠️ Ez a lap TÖBBI próbája mind a régi alakot használja (`eset()`), tehát a
  // visszafelé-olvasás amúgy is mérve van. Itt azt fogjuk meg, hogy a KETTŐ UGYANAZ:
  // a régi alakból számolt egyezmény ugyanúgy egy elemű listát mutat.
  const e = await eset();
  const k = await kep(e.esemenyek);
  const j = k.javaslatok.get(e.javaslat.azonosito);

  return j.erintettek.length === 1
    && j.erintettek[0].entitas === e.gondolat.azonosito
    && j.erintettek[0].muvelet === 'Modositas'
    && j.egyezmeny.erintettek.length === 1
    && k.alkalmazottak[0].erintett === e.gondolat.azonosito;
});

proba('⛔ ISMERETLEN MŰVELET A TÖMB EGYIK ELEMÉN: csak AZ az elem esik ki', async () => {
  // ⭐ A szabály-réteg NEM dobja el a javaslatot (újabb program-változat is lehet) —
  // a végrehajtás mondja meg őszintén, hogy ezt nem tudja.
  const e = await csomagEset(([a, b]) => [
    { entitas: a.azonosito, muvelet: 'Elkobzas', valtozas: { cim: 'x' } },
    { entitas: b.azonosito, muvelet: 'Modositas', valtozas: { cim: 'ÁTÍRVA' } }
  ]);
  const k = await kep(e.esemenyek);
  const [, b] = e.gondolatok;

  return k.kihagyottak.length === 1
    && k.kihagyottak[0].ok.includes('ismeretlen művelet')
    && k.alkalmazottak.length === 1
    && k.allapot.entitasok.get(b.azonosito).cim === 'ÁTÍRVA';
});


// ===================================
// ⭐⭐⭐ KÜLÖNVÁLÁS (2026-09-08)
// ===================================
//
// *„Aki elmegy, viszi a súlyát."* A módosítás átment, tehát a főágon a MÓDOSÍTOTT szöveg
// él tovább — aki viszont ellenezte ÉS kért külön ágat, az elviszi a RÉGI változatot.

/**
 * Egy gondolat két gazdával + módosítási javaslat + szavazatok.
 * @param {Array} szavazok - [{ szavazat, kulonvalasIgeny, pont }]
 */
async function kulonvalasEset(szavazok) {
  const gazda = await ujEember();
  const esemenyek = [];

  const g = await gazda.tesz('GondolatLetrehozas',
    { cim: 'EREDETI', szoveg: 'régi szöveg', meret: 100 }, KEZDET);
  esemenyek.push(g);
  esemenyek.push(await gazda.tesz('TudatpontRendezes',
    { entitas: g.azonosito, pont: 60 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat',
    { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));

  // ⭐ EGY MÁSODIK TÁMOGATÓ: enélkül egyetlen ellenszavazat már 50%-ra viszi az arányt, és
  // a javaslat elvetve — akkor pedig nincs egyezmény, amiből különválás lehetne.
  const masodik = await ujEember();
  esemenyek.push(await masodik.tesz('TudatpontRendezes',
    { entitas: g.azonosito, pont: 20 }, KEZDET));

  const emberek = [];
  for (const sz of szavazok) {
    const ember = await ujEember();
    emberek.push(ember);
    esemenyek.push(await ember.tesz('TudatpontRendezes',
      { entitas: g.azonosito, pont: sz.pont ?? 10 }, KEZDET));
  }

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: [{ entitas: g.azonosito, muvelet: 'Modositas', valtozas: { cim: 'ÚJ CÍM' } }]
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat', kulonvalasIgeny: false }, KEZDET + 2000));
  esemenyek.push(...await masodik.szavaz(javaslat, { szavazat: 'Tamogat', kulonvalasIgeny: false }, KEZDET + 2000));

  for (let i = 0; i < szavazok.length; i++) {
    esemenyek.push(...await emberek[i].szavaz(javaslat, { szavazat: szavazok[i].szavazat,
      kulonvalasIgeny: szavazok[i].kulonvalasIgeny === true }, KEZDET + 2000));
  }

  return { esemenyek, gondolat: g, javaslat, gazda, masodik, emberek };
}

proba('⭐⭐⭐ AZ ELLENZŐ KÜLÖN ÁGRA LÉP A RÉGI VÁLTOZATTAL — a pontjával együtt', async () => {
  const e = await kulonvalasEset([{ szavazat: 'Ellenez', kulonvalasIgeny: true, pont: 10 }]);
  const k = await kep(e.esemenyek);

  const foag = k.allapot.entitasok.get(e.gondolat.azonosito);
  const ujId = k.kulonvalasok[0]?.kulonvaltAg;
  const ujAg = k.allapot.entitasok.get(ujId);

  return k.kulonvalasok.length === 1
    && foag.cim === 'ÚJ CÍM'                       // a főágon a módosítás
    && ujAg !== undefined
    && ujAg.cim === 'EREDETI'                      // ⭐ a különváló a RÉGIT viszi
    && ujAg.szoveg === 'régi szöveg'
    // ⭐⭐ A PONT ÁTKERÜL, NEM DUPLÁZÓDIK: a főág prioritása ennyivel csökken.
    && ujAg.osszesPont === 10
    && foag.osszesPont === 80
    && foag.hozzajarulok.has(e.emberek[0].szerzo) === false;
});

proba('⭐⭐ A KÉT ÁG ÖSSZE VAN KÖTVE — a kártya „Másik ág" fülének alakjában', async () => {
  const e = await kulonvalasEset([{ szavazat: 'Ellenez', kulonvalasIgeny: true }]);
  const k = await kep(e.esemenyek);

  const foag = k.allapot.entitasok.get(e.gondolat.azonosito);
  const ujAg = k.allapot.entitasok.get(k.kulonvalasok[0].kulonvaltAg);

  return foag.kulonvalasok?.length === 1
    && foag.kulonvalasok[0].testverId === ujAg.azonosito
    && foag.kulonvalasok[0].agSzerep === 'foag'
    && ujAg.kulonvalasok[0].testverId === foag.azonosito
    && ujAg.kulonvalasok[0].agSzerep === 'mellekag'
    && ujAg.kulonvalasok[0].testverCim === 'ÚJ CÍM';
});

proba('⛔ AKI NEM KÉRT KÜLÖN ÁGAT, AZ MARAD — az ellenzés önmagában nem elég', async () => {
  const e = await kulonvalasEset([{ szavazat: 'Ellenez', kulonvalasIgeny: false }]);
  const k = await kep(e.esemenyek);
  return k.kulonvalasok.length === 0
    && k.allapot.entitasok.get(e.gondolat.azonosito).osszesPont === 90;
});

proba('⛔⛔ A TARTÓZKODÓ SOHA NEM VÁLIK KÜLÖN — akkor sem, ha az esemény azt mondja', async () => {
  // ⚠️ A `muveletek.js` már hamisra állítja, de egy KÉZZEL ÍRT esemény hazudhat — és a
  // számításnak akkor is helyesen kell döntenie. *Amit a számítás nem ellenőriz, az nem
  // szabály, csak illemtan.*
  const e = await kulonvalasEset([{ szavazat: 'Tartozkodik', kulonvalasIgeny: true }]);
  const k = await kep(e.esemenyek);
  return k.kulonvalasok.length === 0;
});

proba('⛔⛔ HA MINDENKI KÜLÖN VÁLNA, NEM TÖRTÉNIK SZÉTVÁLÁS — és ez LÁTSZIK', async () => {
  // ⚠️⚠️ EZT A PRÓBÁT ELŐSZÖR VAKRA ÍRTAM: elvetett javaslattal, ami el sem jut az őrig.
  // A rontás-próba buktatta le (az őrt kikapcsolva semmi nem bukott). ⭐ A valódi eset
  // ravaszabb: a TÁMOGATÓK a szavazás UTÁN veszik el a pontjaikat, tehát a döntés
  // elfogadva marad (a lezárás pillanata szerint), de a végrehajtáskor már CSAK a
  // különválni akaró ellenző a gazda. Ha ilyenkor is szétválna, a főág gazdátlanul
  // eltűnne (D14) — vagyis a „szétválás" valójában elvinné az egészet.
  const e = await kulonvalasEset([{ szavazat: 'Ellenez', kulonvalasIgeny: true }]);

  // A lezárás UTÁN mindkét támogató elveszi a pontját.
  const utana = KEZDET + 30 * 24 * 3600 * 1000 - 1000;
  e.esemenyek.push(await e.gazda.tesz('TudatpontRendezes',
    { entitas: e.gondolat.azonosito, pont: 0 }, utana));
  e.esemenyek.push(await e.masodik.tesz('TudatpontRendezes',
    { entitas: e.gondolat.azonosito, pont: 0 }, utana));

  const k = await kep(e.esemenyek);

  return k.javaslatok.get(e.javaslat.azonosito).statusz === 'elfogadva'   // a döntés áll
    && k.kulonvalasok.length === 0                                        // de nincs szétválás
    && k.kihagyottak.some((x) => x.muvelet === 'Kulonvalas'
         && x.ok.includes('nem maradna főág'))                            // ⭐ és LÁTSZIK
    && k.allapot.entitasok.has(e.gondolat.azonosito);                     // a gondolat megvan
});

proba('⭐ A SZÁRMAZTATOTT AZONOSÍTÓ MINDEN GÉPEN UGYANAZ — kevert bemenettel is', async () => {
  const e = await kulonvalasEset([{ szavazat: 'Ellenez', kulonvalasIgeny: true }]);
  const a = await kep(e.esemenyek);
  const b = await kep([...e.esemenyek].reverse());

  return a.kulonvalasok[0].kulonvaltAg === b.kulonvalasok[0].kulonvaltAg
    // ⭐ …és ugyanolyan ALAKÚ, mint bármelyik másik azonosító: 43 karakteres lenyomat.
    && a.kulonvalasok[0].kulonvaltAg.length === 43;
});


// ===================================
// ⭐⭐ A LESZÁRMAZOTTAK SZÉTOSZTÁSA (2026-09-08)
// ===================================
//
// Három kimenet, leszármazottanként külön: MARAD · KÖLTÖZIK · DUPLÁZÓDIK.
// ⭐ És a duplázódásnál a FEJSZÁM dönti el, ki tartja az eredeti azonosítót (Csaba).

/**
 * Gyökér + egy leszármazott, megadható tulajdonosokkal.
 * @param {Array<string>} gyerekGazdai - 'gazda' | 'masodik' | 'ellenzo'
 */
async function agEset(gyerekGazdai, extraEllenzok = 0) {
  const gazda = await ujEember();
  const masodik = await ujEember();
  // ⭐ HÁROM támogató, hogy két ellenszavazat mellett is átmenjen az 51%-os küszöb.
  const harmadik = await ujEember();
  const ellenzok = [];
  for (let i = 0; i < 1 + extraEllenzok; i++) ellenzok.push(await ujEember());
  const esemenyek = [];

  const gyoker = await gazda.tesz('GondolatLetrehozas',
    { cim: 'GYÖKÉR', szoveg: 'régi', meret: 100 }, KEZDET);
  esemenyek.push(gyoker);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: gyoker.azonosito, pont: 60 }, KEZDET));
  esemenyek.push(await masodik.tesz('TudatpontRendezes', { entitas: gyoker.azonosito, pont: 20 }, KEZDET));
  esemenyek.push(await harmadik.tesz('TudatpontRendezes', { entitas: gyoker.azonosito, pont: 20 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: gyoker.azonosito, ertekek: KUSZOBOK }, KEZDET));
  for (const el of ellenzok) {
    esemenyek.push(await el.tesz('TudatpontRendezes', { entitas: gyoker.azonosito, pont: 10 }, KEZDET));
  }

  // A leszármazott — a megadott emberek tesznek rá pontot.
  const nevek = { gazda, masodik, harmadik };
  ellenzok.forEach((e, i) => { nevek['ellenzo' + (i || '')] = e; });
  const gyerek = await gazda.tesz('GondolatLetrehozas',
    { cim: 'GYEREK', meret: 50, szulo: gyoker.azonosito }, KEZDET);
  esemenyek.push(gyerek);
  for (const nev of gyerekGazdai) {
    esemenyek.push(await nevek[nev].tesz('TudatpontRendezes',
      { entitas: gyerek.azonosito, pont: 5 }, KEZDET));
  }

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: [{ entitas: gyoker.azonosito, muvelet: 'Modositas', valtozas: { cim: 'ÚJ' } }]
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await masodik.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await harmadik.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  for (const el of ellenzok) {
    esemenyek.push(...await el.szavaz(javaslat, { szavazat: 'Ellenez', kulonvalasIgeny: true }, KEZDET + 2000));
  }

  return { esemenyek, gyoker, gyerek, javaslat, gazda, masodik, harmadik, ellenzok };
}

proba('⭐ MARAD: akin a különválóknak nincs pontja, az a főágon marad', async () => {
  const e = await agEset(['gazda']);
  const k = await kep(e.esemenyek);
  const gyerek = k.allapot.entitasok.get(e.gyerek.azonosito);

  return k.kulonvalasok[0].leszarmazottak.marad === 1
    && gyerek.szulo === e.gyoker.azonosito;     // a főág gyökere alatt maradt
});

proba('⭐⭐ KÖLTÖZIK: akin CSAK a különválónak van pontja, az átvándorol — a pontjaival', async () => {
  const e = await agEset(['ellenzo']);
  const k = await kep(e.esemenyek);
  const gyerek = k.allapot.entitasok.get(e.gyerek.azonosito);
  const ujAg = k.kulonvalasok[0].kulonvaltAg;

  return k.kulonvalasok[0].leszarmazottak.koltozott === 1
    && gyerek.szulo === ujAg                    // ⭐ az ÚJ ág alá került
    && gyerek.osszesPont === 5;                 // a pontja vele ment
});

proba('⭐⭐⭐ DUPLÁZÓDIK: mindkét oldalnak van pontja → mindkét ágon kell egy példány', async () => {
  const e = await agEset(['gazda', 'ellenzo']);
  const k = await kep(e.esemenyek);

  const eredeti = k.allapot.entitasok.get(e.gyerek.azonosito);
  const uj = k.kulonvalasok[0].leszarmazottak.ujak[0];
  const masolat = k.allapot.entitasok.get(uj.masolat);

  return k.kulonvalasok[0].leszarmazottak.duplazodott === 1
    && masolat !== undefined
    && masolat.cim === 'GYEREK'
    // ⭐ A pontok szétosztva: egy-egy ember mindkét oldalon.
    && eredeti.osszesPont === 5 && masolat.osszesPont === 5
    // ⭐ A SZERZŐ MÁSOLÓDIK (Csaba)
    && masolat.szerzo === eredeti.szerzo
    // ⭐ …és a két példány testvér, a kártya „Másik ág" fülének alakjában
    && eredeti.kulonvalasok.some((x) => x.testverId === masolat.azonosito);
});

// ⭐ A prototípus különválása CSAK a gondolat-leszármazottakat osztja szét (`kulonvalasService.js`).
// D85/2 óta az ellenzőknek is pontjuk van a javaslaton (a szavazati jogukhoz) — ezért kell kimondani:
// az elfogadott egyezmény a főágon marad, nem költözik és nem duplázódik a külön ágra.
proba('⭐⭐ D85: a különválás NEM viszi el az egyezményt — a főágon marad, másolat nélkül', async () => {
  const e = await agEset(['gazda', 'ellenzo']);
  const k = await kep(e.esemenyek);
  const egyezmeny = k.allapot.entitasok.get(e.javaslat.azonosito);
  const ujAg = k.kulonvalasok[0]?.kulonvaltAg;
  const masolatok = [...k.allapot.entitasok.values()].filter((x) => x.tipus === 'Javaslat');
  return egyezmeny !== undefined
    && egyezmeny.szulo === e.gyoker.azonosito                         // a főág gondolata alatt
    && egyezmeny.hozzajarulok.has(e.ellenzok[0].szerzo)               // az ellenző pontja is rajta
    && masolatok.length === 1                                         // nincs belőle másolat
    && ![...k.allapot.entitasok.values()].some((x) => x.szulo === ujAg && x.tipus === 'Javaslat');
});

proba('⭐⭐⭐ A FEJSZÁM DÖNT: ha a különválók TÖBBEN vannak, ŐK tartják az azonosítót', async () => {
  // Egy maradó (gazda) és KÉT különváló az adott leszármazotton.
  const e = await agEset(['gazda', 'ellenzo', 'ellenzo1'], 1);
  const k = await kep(e.esemenyek);

  const uj = k.kulonvalasok[0].leszarmazottak.ujak[0];
  const eredeti = k.allapot.entitasok.get(e.gyerek.azonosito);
  const masolat = k.allapot.entitasok.get(uj.masolat);
  const ujAg = k.kulonvalasok[0].kulonvaltAg;

  return uj.eredetiOldal === 'kulonvalok'          // ⭐ az EREDETI a különválóké lett
    && uj.fejszam.viszik === 2 && uj.fejszam.maradok === 1
    && eredeti.szulo === ujAg                      // az eredeti a különvált ágon
    && eredeti.osszesPont === 10                   // két különváló pontja
    && masolat.szulo === e.gyoker.azonosito        // a másolat a főágon
    && masolat.osszesPont === 5;
});

proba('⭐ …ÉS EGYENLŐSÉGNÉL A FŐÁG TARTJA — a próba nem vak', async () => {
  // ⭐ EGYETLEN különbség az előzőhöz képest: egy különválóval kevesebb ezen a gyereken.
  const e = await agEset(['gazda', 'ellenzo'], 1);
  const k = await kep(e.esemenyek);
  const uj = k.kulonvalasok[0].leszarmazottak.ujak[0];

  return uj.eredetiOldal === 'foag'
    && uj.fejszam.viszik === 1 && uj.fejszam.maradok === 1
    && k.allapot.entitasok.get(e.gyerek.azonosito).szulo === e.gyoker.azonosito;
});

proba('⭐⭐ ÁRVA-ÁTKÖTÉS: ha a szülő ELKÖLTÖZIK, a maradó gyereke a főágon kap új szülőt', async () => {
  // ⚠️ Ezt a próbát a rontás-próba hiánya követelte ki: az árva-átkötés ága addig
  // MÉRETLEN volt (kikapcsolva semmi nem bukott). Kell hozzá KÉT szint: a középső
  // elköltözik (csak a különválónak van rajta pontja), az alsó marad (csak a gazdának).
  // ⛔ Enélkül az alsó egy olyan szülőre mutatna, ami már a MÁSIK ágon van.
  const gazda = await ujEember();
  const masodik = await ujEember();
  const ellenzo = await ujEember();
  const esemenyek = [];

  const gyoker = await gazda.tesz('GondolatLetrehozas', { cim: 'GYÖKÉR', meret: 100 }, KEZDET);
  esemenyek.push(gyoker);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: gyoker.azonosito, pont: 60 }, KEZDET));
  esemenyek.push(await masodik.tesz('TudatpontRendezes', { entitas: gyoker.azonosito, pont: 20 }, KEZDET));
  esemenyek.push(await ellenzo.tesz('TudatpontRendezes', { entitas: gyoker.azonosito, pont: 10 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: gyoker.azonosito, ertekek: KUSZOBOK }, KEZDET));

  // KÖZÉP: csak az ellenzőnek van rajta pontja → KÖLTÖZIK
  const kozep = await gazda.tesz('GondolatLetrehozas',
    { cim: 'KÖZÉP', meret: 10, szulo: gyoker.azonosito }, KEZDET);
  esemenyek.push(kozep);
  esemenyek.push(await ellenzo.tesz('TudatpontRendezes', { entitas: kozep.azonosito, pont: 5 }, KEZDET));

  // ALSÓ: csak a gazdának van rajta pontja → MARAD (de a szülője elköltözik!)
  const also = await gazda.tesz('GondolatLetrehozas',
    { cim: 'ALSÓ', meret: 10, szulo: kozep.azonosito }, KEZDET);
  esemenyek.push(also);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: also.azonosito, pont: 5 }, KEZDET));

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: [{ entitas: gyoker.azonosito, muvelet: 'Modositas', valtozas: { cim: 'ÚJ' } }]
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await masodik.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await ellenzo.szavaz(javaslat, { szavazat: 'Ellenez', kulonvalasIgeny: true }, KEZDET + 2000));

  const k = await kep(esemenyek);
  const ujAg = k.kulonvalasok[0].kulonvaltAg;

  return k.allapot.entitasok.get(kozep.azonosito).szulo === ujAg      // a közép átment
    // ⭐ …és az alsó NEM ment vele: a legközelebbi MEGMARADT őshöz került.
    && k.allapot.entitasok.get(also.azonosito).szulo === gyoker.azonosito
    && k.kulonvalasok[0].leszarmazottak.koltozott === 1
    && k.kulonvalasok[0].leszarmazottak.marad === 1;
});

// ===================================
// ⭐⭐⭐ A TÜKÖR-ESET: ELVETETT JAVASLAT (2026-09-08)
// ===================================
//
// *„Elfogadott javaslatnál az ELLENZŐK viszik a RÉGI állapotot; elvetettnél a TÁMOGATÓK a
// MÓDOSÍTOTTAT."* ⚠️ Az elvetett javaslatnak nincs egyezménye — ez MÁSIK belépési pont
// ugyanabba a gépezetbe.

/** Egy gondolat, ahol a javaslat ELBUKIK, és a támogató külön ágat kért. */
async function tukorEset({ tamogatoKer = true } = {}) {
  const gazda = await ujEember();         // ő ellenzi (és nyer)
  const masodik = await ujEember();       // ő is ellenzi
  const tamogato = await ujEember();      // ő javasol és támogat
  const esemenyek = [];

  const g = await gazda.tesz('GondolatLetrehozas',
    { cim: 'EREDETI', szoveg: 'régi szöveg', meret: 100 }, KEZDET);
  esemenyek.push(g);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 60 }, KEZDET));
  esemenyek.push(await masodik.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 20 }, KEZDET));
  esemenyek.push(await tamogato.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));

  const javaslat = await tamogato.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: [{ entitas: g.azonosito, muvelet: 'Modositas',
                   valtozas: { cim: 'AMIT ŐK AKARTAK' } }]
  }, KEZDET + 1000);
  esemenyek.push(javaslat);

  esemenyek.push(...await tamogato.szavaz(javaslat, { szavazat: 'Tamogat', kulonvalasIgeny: tamogatoKer }, KEZDET + 2000));
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Ellenez' }, KEZDET + 2000));
  esemenyek.push(...await masodik.szavaz(javaslat, { szavazat: 'Ellenez' }, KEZDET + 2000));

  return { esemenyek, gondolat: g, javaslat, gazda, masodik, tamogato };
}

proba('⭐⭐⭐ ELVETETT JAVASLAT: a TÁMOGATÓ viszi a MÓDOSÍTOTT változatot külön ágra', async () => {
  const e = await tukorEset();
  const k = await kep(e.esemenyek);

  const foag = k.allapot.entitasok.get(e.gondolat.azonosito);
  const ujAg = k.allapot.entitasok.get(k.kulonvalasok[0]?.kulonvaltAg);

  return k.javaslatok.get(e.javaslat.azonosito).statusz === 'elvetve'
    && k.kulonvalasok.length === 1
    && k.kulonvalasok[0].elvetett === true
    // ⛔ A FŐÁG NEM VÁLTOZOTT: az elvetett javaslat nem ír át semmit.
    && foag.cim === 'EREDETI'
    && foag.osszesPont === 80
    // ⭐ A támogató viszi, AMIT AKART — és a pontját is.
    && ujAg.cim === 'AMIT ŐK AKARTAK'
    && ujAg.szoveg === 'régi szöveg'
    && ujAg.osszesPont === 10;
});

proba('⛔ HA A TÁMOGATÓ NEM KÉRT KÜLÖN ÁGAT, nem történik semmi', async () => {
  const e = await tukorEset({ tamogatoKer: false });
  const k = await kep(e.esemenyek);
  return k.kulonvalasok.length === 0
    && k.allapot.entitasok.get(e.gondolat.azonosito).osszesPont === 90;
});

proba('⛔⛔ A FOLYAMATBAN LÉVŐ javaslatnál MÉG NINCS különválás — a döntés nem dőlt el', async () => {
  const e = await tukorEset();
  const k = await kep(e.esemenyek, KEZDET + 3000);    // a döntési idő még nem telt le
  return k.javaslatok.get(e.javaslat.azonosito).statusz === 'folyamatban'
    && k.kulonvalasok.length === 0;
});

proba('⭐⭐ AZ ÉRTÉK JAVASLATOK IS ÁTVÁNDOROLNAK — ezért lehet más a két ág küszöbe', async () => {
  // ⚠️ A prototípus a pont-átvitel UTÁN viszi át őket, mert érték javaslatot csak az adhat,
  // akinek van tudatpontja az entitáson. Itt ugyanez számításként.
  const gazda = await ujEember();
  const masodik = await ujEember();
  const ellenzo = await ujEember();
  const esemenyek = [];

  const g = await gazda.tesz('GondolatLetrehozas', { cim: 'EREDETI', meret: 100 }, KEZDET);
  esemenyek.push(g);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 60 }, KEZDET));
  esemenyek.push(await masodik.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 20 }, KEZDET));
  esemenyek.push(await ellenzo.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET));

  // ⭐ KÉT KÜLÖNBÖZŐ KÜSZÖB-ELKÉPZELÉS: a maradóké 51%, az ellenzőé 90%.
  esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));
  esemenyek.push(await masodik.tesz('ErtekJavaslat', { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));
  esemenyek.push(await ellenzo.tesz('ErtekJavaslat', {
    entitas: g.azonosito,
    ertekek: { ...KUSZOBOK, elfogadasiKuszob: 90 }
  }, KEZDET));

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: [{ entitas: g.azonosito, muvelet: 'Modositas', valtozas: { cim: 'ÚJ' } }]
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await masodik.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await ellenzo.szavaz(javaslat, { szavazat: 'Ellenez', kulonvalasIgeny: true }, KEZDET + 2000));

  const k = await kep(esemenyek);
  const foag = k.allapot.entitasok.get(g.azonosito);
  const ujAg = k.allapot.entitasok.get(k.kulonvalasok[0].kulonvaltAg);

  // ⭐ Az ellenző 90%-os elképzelése VELE MEGY; a főágon a két maradó 51%-a marad.
  return ujAg.kuszobok.elfogadasiKuszob === 90
    && ujAg.kuszobErtekelokSzama === 1
    && foag.kuszobok.elfogadasiKuszob === 51
    && foag.kuszobErtekelokSzama === 2;
});

proba('⭐ HA A KÜLÖNVÁLÓNAK NINCS ÉRTÉK JAVASLATA, a forrás küszöbeit örökli', async () => {
  // ⚠️ Jobb, mint az alapértelmezésre esni: az új ág abból indul, amit eddig ismert.
  const e = await kulonvalasEset([{ szavazat: 'Ellenez', kulonvalasIgeny: true }]);
  const k = await kep(e.esemenyek);
  const ujAg = k.allapot.entitasok.get(k.kulonvalasok[0].kulonvaltAg);

  return ujAg.kuszobok.elfogadasiKuszob === KUSZOBOK.elfogadasiKuszob
    && ujAg.kuszobok.minimumDontesiIdo === KUSZOBOK.minimumDontesiIdo;
});

// ===================================
// ⭐⭐⭐ EGYESÍTÉS: A FEJSZÁM ÉS A RADIKÁLIS ELLENZŐ (2026-09-08)
// ===================================

/**
 * Két gondolat egyesítése, ahol megadható, kinek hány gazdája van, és ki ellenzi.
 */
async function egyesitesFejszamEset({ masodikGazdai = 1, radikalisEllenzo = false } = {}) {
  const gazda = await ujEember();
  const tamogato = await ujEember();
  const ellenzo = await ujEember();
  const tovabbiak = [];
  for (let i = 0; i < masodikGazdai; i++) tovabbiak.push(await ujEember());
  const esemenyek = [];

  const forrasok = [];
  for (const cim of ['ELSŐ', 'MÁSODIK']) {
    const g = await gazda.tesz('GondolatLetrehozas', { cim, meret: 10 }, KEZDET);
    esemenyek.push(g);
    esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET));
    esemenyek.push(await tamogato.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET));
    esemenyek.push(await ellenzo.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 5 }, KEZDET));
    esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: g.azonosito, ertekek: KUSZOBOK }, KEZDET));
    forrasok.push(g);
  }
  // ⭐ A MÁSODIK forrásra további gazdák — ettől lehet ő a fejszám-győztes.
  for (const t of tovabbiak) {
    esemenyek.push(await t.tesz('TudatpontRendezes',
      { entitas: forrasok[1].azonosito, pont: 3 }, KEZDET));
  }

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'szerkesztesi',
    erintettek: forrasok.map((f, i) => ({
      entitas: f.azonosito, muvelet: 'Egyesites',
      valtozas: i === 0 ? { cim: 'EGYESÍTETT' } : null
    }))
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await tamogato.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
  esemenyek.push(...await ellenzo.szavaz(javaslat, { szavazat: 'Ellenez', kulonvalasIgeny: radikalisEllenzo }, KEZDET + 2000));

  return { esemenyek, forrasok, javaslat, gazda, tamogato, ellenzo, tovabbiak };
}

proba('⭐⭐⭐ A FEJSZÁM DÖNTI EL, MELYIK AZONOSÍTÓ MARAD — nem a felsorolás sorrendje', async () => {
  // A MÁSODIK forrásnak több gazdája van (3+1=4 vs 3) → ő a győztes, pedig ő a második.
  const e = await egyesitesFejszamEset({ masodikGazdai: 1 });
  const k = await kep(e.esemenyek);

  return k.allapot.entitasok.has(e.forrasok[0].azonosito) === false   // az ELSŐ olvadt be
    && k.allapot.entitasok.get(e.forrasok[1].azonosito) !== undefined
    // ⭐ …és a győztes viseli az egyesített címet, amit a javaslat mondott.
    && k.allapot.entitasok.get(e.forrasok[1].azonosito).cim === 'EGYESÍTETT';
});

proba('⭐ …ÉS HOLTVERSENYNÉL AZ ELSŐ ÉRINTETT nyer — a próba nem vak', async () => {
  // ⭐ EGYETLEN különbség: nincs plusz gazda a másodikon → 3 : 3 → az első nyer.
  const e = await egyesitesFejszamEset({ masodikGazdai: 0 });
  const k = await kep(e.esemenyek);

  return k.allapot.entitasok.get(e.forrasok[0].azonosito) !== undefined
    && k.allapot.entitasok.has(e.forrasok[1].azonosito) === false;
});

proba('⭐⭐⭐ RADIKÁLIS ELLENZŐVEL a VESZTES gondolat MEGMARAD — eredetiben', async () => {
  // Csaba modellje: *„Ha voltak olyan ellenzők, akik meg szeretnék tartani az eredeti
  // gondolatot, akkor megmarad a vesztes gondolat eredetiben, de a támogatók, tartózkodók
  // és az összes passzív tulajdonos tudatpontjai átkerülnek a győztes gondolatra."*
  const e = await egyesitesFejszamEset({ masodikGazdai: 0, radikalisEllenzo: true });
  const k = await kep(e.esemenyek);

  const gyoztes = k.allapot.entitasok.get(e.forrasok[0].azonosito);
  const vesztes = k.allapot.entitasok.get(e.forrasok[1].azonosito);

  return vesztes !== undefined                       // ⭐ NEM tűnt el
    && vesztes.cim === 'MÁSODIK'                     // ⭐ …és EREDETIBEN maradt
    // ⭐ Csak a radikális ellenző pontja maradt rajta.
    && vesztes.osszesPont === 5
    && vesztes.hozzajarulok.size === 1
    && vesztes.hozzajarulok.has(e.ellenzo.szerzo)
    // ⭐ A többiek pontja a győztesre került (10+10 a sajátja + 10+10 a vesztesről).
    && gyoztes.cim === 'EGYESÍTETT'
    && gyoztes.osszesPont === 45                     // 10+10+5 + 10+10
    // ⭐ …és a két ág össze van kötve
    && gyoztes.kulonvalasok?.some((x) => x.testverId === vesztes.azonosito);
});

proba('⛔ RADIKÁLIS IGÉNY NÉLKÜL viszont teljesen beolvad — a próba nem vak', async () => {
  const e = await egyesitesFejszamEset({ masodikGazdai: 0, radikalisEllenzo: false });
  const k = await kep(e.esemenyek);
  return k.allapot.entitasok.has(e.forrasok[1].azonosito) === false
    && k.allapot.entitasok.get(e.forrasok[0].azonosito).osszesPont === 50;   // minden pont
});

// ===================================
// ⭐⭐⭐ AZ ÁLTALÁNOS JAVASLAT SAJÁT GÉPEZETE ÉS AZ EGYEZMÉNY ÉLŐ ÁLLÁSA (D27; ⭐⭐ D134 — a két szavazás külön, 2026-12-07)
// ===================================
//
// *„A TÉNY örök — az ÁLLÁS viszont él: hányan állnak mögötte MOST."* ⭐⭐ D134: a csatlakozás és a tiltakozás SZAVAZAT (ET-1/4 —
// az `Allasfoglalas` megszűnt), a kör a hely tulajdonosai (ET-1/3 — a javaslatra nem kell pont), rögzített szavazási idő (vagy
// korai zárás, ha a körben mindenki szavazott), saját küszöbök (alapból 51% és 10%, 7 nap).

const NAP_MS = 24 * 3600 * 1000;

/** Egy gondolat + egy általános javaslat alatta; a gazda támogatja. `tobbiek`: további aktív tulajdonosok (a körben). */
async function altalanosEset({ tobbiek = 0, ertekek = KUSZOBOK } = {}) {
  const gazda = await ujEember();
  const esemenyek = [];

  const g = await gazda.tesz('GondolatLetrehozas', { cim: 'A TÉMA', meret: 10 }, KEZDET);
  esemenyek.push(g);
  esemenyek.push(await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 50 }, KEZDET));
  esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: g.azonosito, ertekek }, KEZDET));
  const kor = [];
  for (let i = 0; i < tobbiek; i++) {
    const t = await ujEember();
    kor.push(t);
    esemenyek.push(await t.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 5 }, KEZDET));
  }

  const javaslat = await gazda.tesz('Javaslat', {
    fajta: 'altalanos',
    erintettek: [{ entitas: g.azonosito, muvelet: ALLASPONT_MUVELET, valtozas: { cim: 'FOGADJUK EL EZT AZ ELVET' } }],
    indoklas: 'mert így jó'
  }, KEZDET + 1000);
  esemenyek.push(javaslat);
  esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));

  return { esemenyek, gondolat: g, javaslat, gazda, kor };
}

/** Egy NYERS szavazat (a javaslatra tett pont nélkül — a `szavaz` segéd azt is tenne). */
const nyersSzavazat = (ki, javaslat, szavazat, ido) => ki.tesz('Szavazat', { javaslat: javaslat.azonosito, szavazat }, ido);

// Rontás: (a) a lezárás utáni szavazat nem számít az élő állásba (`eloIg` nélkül) → bukik; (b) a pillanatkép az élő állásból
// jön → bukik.
proba('⭐⭐ D134 (10., ET-1/4): az ÉLŐ ÁLLÁS — a csatlakozás és a tiltakozás SZAVAZAT, a lezárás UTÁN is számít; a tény (a pillanatkép) nem változik',
  async () => {
    const e = await altalanosEset({ tobbiek: 2 });
    const [csatlakozo, tiltakozo] = e.kor;
    // a kör 3 (a gazda és a két tulajdonos) — a gazda egyedül szavazott, így a lezárás a 7. napon (részvétel 1/3 ≥ 10%: elfogadva)
    e.esemenyek.push(...await csatlakozo.szavaz(e.javaslat, { szavazat: 'Tamogat' }, KESOBB));
    e.esemenyek.push(...await tiltakozo.szavaz(e.javaslat, { szavazat: 'Ellenez' }, KESOBB));
    const k = await kep(e.esemenyek, KESOBB + 1000);
    const j = k.javaslatok.get(e.javaslat.azonosito);
    const p = j.egyezmeny?.pillanatkep;
    const a = j.egyezmeny?.eloAllas;
    const r = {
      elfogadva: j.statusz === 'elfogadva' && j.egyezmeny.megszuletett === e.javaslat.ido + 7 * NAP_MS,
      teny: p?.tamogatok === 1 && p?.szavazok === 1 && p?.nevezo === 3,
      elo: a?.tamogatok === 2 && a?.ellenzok === 1 && a?.nemak === 0 && a?.nevezo === 3 && a?.tamogatottsagEzrelek === 667,
      nemKesoi: j.kesoiSzavazatok === 0,
      // ⛔ …és az entitás NEM változott: az általánosból nem következik semmi (D27).
      hely: k.allapot.entitasok.get(e.gondolat.azonosito).cim === 'A TÉMA'
    };
    if (!Object.values(r).every(Boolean)) process.stdout.write('    (' + JSON.stringify({ r, p, a }) + ')\n');
    return Object.values(r).every(Boolean);
  });

proba('⭐⭐ D134 (10.): AZ UTOLSÓ NYER az élő állásban — aki támogatott, majd ellenez, az ELLENZŐ (két szavazata nem gyűlik)', async () => {
  const e = await altalanosEset({ tobbiek: 1 });
  const [ember] = e.kor;
  e.esemenyek.push(...await ember.szavaz(e.javaslat, { szavazat: 'Tamogat' }, KESOBB));
  e.esemenyek.push(...await ember.szavaz(e.javaslat, { szavazat: 'Ellenez' }, KESOBB + 1000));
  const a = (await kep(e.esemenyek, KESOBB + 2000)).javaslatok.get(e.javaslat.azonosito).egyezmeny?.eloAllas;
  return a?.tamogatok === 1 && a?.ellenzok === 1 && a?.szavazok === 2;
});

// Rontás: (a) az általánosnál is kell a javaslaton tett pont → a nyers szavazat nem számít → bukik; (b) a szerkesztésinél sem kell →
// a szerkesztési nyers szavazata számít → bukik.
proba('⭐⭐ D134 (6., ET-1/3): A KÖR A HELYBŐL — a hely tulajdonosának nyers szavazata számít (a javaslatra nem kell pont), a kívülállóé nem; a szerkesztésinél a javaslaton tett pont kell (D85/2)',
  async () => {
    const e = await altalanosEset({ tobbiek: 1 });
    const [tag] = e.kor;
    const kivulallo = await ujEember();            // ⛔ semmi pontja a helyen
    e.esemenyek.push(await nyersSzavazat(tag, e.javaslat, 'Tamogat', KESOBB));
    e.esemenyek.push(...await kivulallo.szavaz(e.javaslat, { szavazat: 'Ellenez' }, KESOBB));
    const a = (await kep(e.esemenyek, KESOBB + 1000)).javaslatok.get(e.javaslat.azonosito).egyezmeny?.eloAllas;
    // a szerkesztési párja: ugyanaz a nyers szavazat egy szerkesztési javaslatra nem számít
    const sz = await eset();
    const szTag = await ujEember();
    sz.esemenyek.push(await szTag.tesz('TudatpontRendezes', { entitas: sz.gondolat.azonosito, pont: 5 }, KEZDET));
    sz.esemenyek.push(await nyersSzavazat(szTag, sz.javaslat, 'Ellenez', KEZDET + 2500));
    const szj = (await kep(sz.esemenyek)).javaslatok.get(sz.javaslat.azonosito);
    const r = { altalanos: a?.tamogatok === 2 && a?.ellenzok === 0, szerkesztesi: szj.ellenzok === 0 && szj.tamogatok === 1 };
    if (!Object.values(r).every(Boolean)) process.stdout.write('    (' + JSON.stringify({ r, a, sz: { t: szj.tamogatok, e: szj.ellenzok } }) + ')\n');
    return Object.values(r).every(Boolean);
  });

proba('⭐ D134 (6., ET-1/3): a LESZÁRMAZOTTON lévő pont NEM elég — a kör a hely saját tulajdonosai (a régi D27/4 hatókör lefelé terjedt)',
  async () => {
    const e = await altalanosEset();
    const ember = await ujEember();
    const gyerek = await e.gazda.tesz('GondolatLetrehozas', { cim: 'RÉSZKÉRDÉS', meret: 10, szulo: e.gondolat.azonosito }, KEZDET);
    e.esemenyek.push(gyerek);
    e.esemenyek.push(await ember.tesz('TudatpontRendezes', { entitas: gyerek.azonosito, pont: 5 }, KEZDET));
    e.esemenyek.push(await nyersSzavazat(ember, e.javaslat, 'Ellenez', KESOBB));
    const a = (await kep(e.esemenyek, KESOBB + 1000)).javaslatok.get(e.javaslat.azonosito).egyezmeny?.eloAllas;
    return a?.ellenzok === 0 && a?.tamogatok === 1;
  });

proba('⛔ A SZERKESZTÉSI egyezménynek NINCS élő állása — az egyszeri, eldőlt, végrehajtódott', async () => {
  const e = await eset();
  const k = await kep(e.esemenyek);
  return k.javaslatok.get(e.javaslat.azonosito).egyezmeny.eloAllas === null;
});

// Rontás: (a) az általános is a bizonyossági mutatóval zárul → a 3. napon már lezárt → bukik; (b) nincs korai zárás → az egyedüli
// tulajdonos javaslata 7 napig folyamatban → bukik; (c) a korai zárás a nevező nélkül (minden szavazat után) → az (A) bukik.
proba('⭐⭐ D134 (9.): RÖGZÍTETT SZAVAZÁSI IDŐ — egyöntetű támogatás mellett sem zárul korábban (bizonyossági mutató nélkül); CSAK ha a körben mindenki szavazott — akkor az utolsó szavazat idején',
  async () => {
    // (A) a kör 2: a gazda támogat, a másik nem szavaz → a 7. napon zárul
    const a = await altalanosEset({ tobbiek: 1 });
    const harmadik = (await kep(a.esemenyek, KEZDET + 3 * NAP_MS)).javaslatok.get(a.javaslat.azonosito);
    const nyolcadik = (await kep(a.esemenyek, KEZDET + 8 * NAP_MS)).javaslatok.get(a.javaslat.azonosito);
    // (B) a kör 1 (csak a gazda): a szavazatával mindenki szavazott → azonnal zárul
    const b = await altalanosEset();
    const bj = (await kep(b.esemenyek, KEZDET + 3000)).javaslatok.get(b.javaslat.azonosito);
    // (C) a kör 2, a másik a 2. napon szavaz → akkor zárul
    const c = await altalanosEset({ tobbiek: 1 });
    c.esemenyek.push(...await c.kor[0].szavaz(c.javaslat, { szavazat: 'Tamogat' }, KEZDET + 2 * NAP_MS));
    const cj = (await kep(c.esemenyek, KEZDET + 2 * NAP_MS + 1000)).javaslatok.get(c.javaslat.azonosito);
    const r = {
      a: harmadik.statusz === 'folyamatban' && nyolcadik.statusz === 'elfogadva'
        && nyolcadik.lezarasIdeje === a.javaslat.ido + 7 * NAP_MS && nyolcadik.dontesiIdo === 7 * 24 * 3600,
      b: bj.statusz === 'elfogadva' && bj.lezarasIdeje === KEZDET + 2000,
      c: cj.statusz === 'elfogadva' && cj.lezarasIdeje === KEZDET + 2 * NAP_MS
    };
    if (!Object.values(r).every(Boolean)) {
      process.stdout.write('    (' + JSON.stringify({ r, a3: harmadik.statusz, a8: [nyolcadik.statusz, nyolcadik.lezarasIdeje - a.javaslat.ido],
        b: [bj.statusz, bj.lezarasIdeje - KEZDET], c: [cj.statusz, cj.lezarasIdeje - KEZDET] }) + ')\n');
    }
    return Object.values(r).every(Boolean);
  });

// Rontás: (a) az általános a szerkesztési küszöbbel dönt → (A) elvetve → bukik; (b) a részvételi küszöb a szerkesztésié (0) →
// (B) elfogadva → bukik; (c) az érték javaslat általános mezője nem számít a mediánba → (C) elfogadva → bukik.
proba('⭐⭐ D134 (11–13.): az általános a SAJÁT küszöbeivel dönt — a szerkesztési 90% nem hat rá; az alap 10%-os részvétel igen; az érték javaslat általános mezője is',
  async () => {
    const szigoru = { ...KUSZOBOK, elfogadasiKuszob: 90 };
    // (A) 2 igen, 1 nem (67%) — a szerkesztési 90% elvetné, az általános 51% elfogad
    const a = await altalanosEset({ tobbiek: 2, ertekek: szigoru });
    a.esemenyek.push(...await a.kor[0].szavaz(a.javaslat, { szavazat: 'Tamogat' }, KEZDET + 3000));
    a.esemenyek.push(...await a.kor[1].szavaz(a.javaslat, { szavazat: 'Ellenez' }, KEZDET + 3000));
    const aj = (await kep(a.esemenyek)).javaslatok.get(a.javaslat.azonosito);
    // (B) a kör 11, csak a gazda szavaz (1/11 = 9% < 10%) → elvetve a 7. napon
    const b = await altalanosEset({ tobbiek: 10 });
    const bj = (await kep(b.esemenyek)).javaslatok.get(b.javaslat.azonosito);
    // (C) ugyanaz, mint az (A), de az érték javaslat az általános elfogadást 75%-ra teszi → 67% < 75%: elvetve
    const c = await altalanosEset({ tobbiek: 2, ertekek: { ...KUSZOBOK, altalanosElfogadasiKuszob: 75 } });
    c.esemenyek.push(...await c.kor[0].szavaz(c.javaslat, { szavazat: 'Tamogat' }, KEZDET + 3000));
    c.esemenyek.push(...await c.kor[1].szavaz(c.javaslat, { szavazat: 'Ellenez' }, KEZDET + 3000));
    const cj = (await kep(c.esemenyek)).javaslatok.get(c.javaslat.azonosito);
    const r = {
      a: aj.statusz === 'elfogadva' && aj.kuszobok.elfogadasiKuszob === 90 && aj.kuszobok.altalanosElfogadasiKuszob === 51,
      b: bj.statusz === 'elvetve' && bj.reszvetelTeljesul === false && bj.kuszobok.altalanosReszveteliKuszob === 10,
      c: cj.statusz === 'elvetve' && cj.kuszobok.altalanosElfogadasiKuszob === 75
    };
    if (!Object.values(r).every(Boolean)) process.stdout.write('    (' + JSON.stringify({ r, a: aj.statusz, b: bj.statusz, c: cj.statusz }) + ')\n');
    return Object.values(r).every(Boolean);
  });

// ===================================
// ⭐⭐ D130 (①) → D134 (K5–K6): A KOINON PONTJA — CSAK A KOINO TÖBBSÉGE ÁLTAL TÁMOGATOTT ÁLTALÁNOS EGYEZMÉNYEN
// ===================================
//
// Csaba (2026-11-19): „az általános egyezmények, mikor megszületnek, akkor azok kapnak, 1 tudatpontot a koinon-tól is”. ⭐⭐ D134
// (2026-12-07): *„csak akkor rakjon rá pontot, ha … az adott koino létszám, legalább 51%”* — a TÁMOGATÓK. A létszámot az ET-8 hozza
// (ma senki nem adja — `koinoLetszam` nélkül egy sem); a próba a három fázist a valódi úton, megadott létszámmal hívja.

/** A három fázis — a koinon pontjával (a program útja), a koino létszámával (az ET-8 adja majd). */
async function kepKoinonnal(esemenyek, most = KESOBB, koinoLetszam = null) {
  return haromFazis(await tagokkal(esemenyek), null, most, koinoLetszam === null ? {} : { koinoLetszam });
}
const koinonja = (k, az) => k.allapot.entitasok.get(az)?.hozzajarulok.get(KOINON) ?? null;

// Rontás: (a) a létszám nélkül is kap → bukik; (b) a támogatók helyett a szavazók → (a 2-es létszám) bukik; (c) minden egyezmény
// kapja (a szerkesztési is) → bukik; (d) az elvetett is → bukik; (e) a folyamatban lévő is → bukik; (f) aktív szereppel → bukik.
proba('⭐⭐ D134 (K5–K6): koinon-pontot az ELFOGADOTT általános egyezmény csak akkor kap, ha a támogatói ≥ a koino létszámának 51%-a — létszám nélkül (ma) egy sem; a folyamatban lévő, az elvetett és a szerkesztési sem',
  async () => {
    const e = await eset({ fajta: 'altalanos' });        // 1 támogató (a gazda)
    const elotte = (await kep(e.esemenyek)).allapot.entitasok.get(e.javaslat.azonosito).osszesPont;
    const k1 = await kepKoinonnal(e.esemenyek, KESOBB, 1);    // 1 ≥ 51% × 1
    const k2 = await kepKoinonnal(e.esemenyek, KESOBB, 2);    // 1 < 51% × 2
    const kNull = await kepKoinonnal(e.esemenyek, KESOBB);    // nincs létszám
    const j = k1.allapot.entitasok.get(e.javaslat.azonosito);
    const folyamatban = await kepKoinonnal(e.esemenyek, KEZDET + 1500, 1);   // a gazda szavazata előtt
    const elvetett = await eset({ fajta: 'altalanos', szavazat: 'Ellenez' });
    const kElvetett = await kepKoinonnal(elvetett.esemenyek, KESOBB, 1);
    const szerk = await eset();
    const kSzerk = await kepKoinonnal(szerk.esemenyek, KESOBB, 1);
    const r = {
      elfogadva: k1.javaslatok.get(e.javaslat.azonosito).statusz === 'elfogadva'
        && koinonja(k1, e.javaslat.azonosito)?.pont === KOINON_PONT && koinonja(k1, e.javaslat.azonosito)?.szerep === 'passziv'
        && j.osszesPont === elotte + KOINON_PONT,
      kisebbseg: koinonja(k2, e.javaslat.azonosito) === null,
      letszamNelkul: koinonja(kNull, e.javaslat.azonosito) === null,
      folyamatban: koinonja(folyamatban, e.javaslat.azonosito) === null,
      elvetett: kElvetett.javaslatok.get(elvetett.javaslat.azonosito).statusz === 'elvetve'
        && koinonja(kElvetett, elvetett.javaslat.azonosito) === null,
      szerkesztesi: kSzerk.javaslatok.get(szerk.javaslat.azonosito).statusz === 'elfogadva'
        && koinonja(kSzerk, szerk.javaslat.azonosito) === null
    };
    if (!Object.values(r).every(Boolean)) { process.stderr.write('    (' + JSON.stringify({ r, elotte, utana: j?.osszesPont }) + ')\n'); return false; }
    return true;
  });

// Rontás: (a) az újraszámolás elmarad (csak a helyben adás) → az egyezmény elfelejtődik → bukik; (b) az újraszámolás a halmaz nélkül
// → bukik; (c) a gyerek a felmenőjéhez kerül → bukik; (d) létszám nélkül is megmarad → bukik.
proba('⭐⭐ D130 ① + D134 (K6): ha mindenki leveszi róla a pontját, a koinonon lévő általános egyezmény MEGMARAD (a koinon pontjával, a helyén, a gyerekeivel) — létszám nélkül (ma) elfelejtődik, mint egy gondolat; az elvetett elfelejtődik, a gyereke feljebb kerül',
  async () => {
    const leveszi = async (e) => {
      // egy gondolat AZ EGYEZMÉNY ALÁ (pontot tartanak rajta), és a lezárás után mindenki leveszi a pontját az egyezményről
      const gyerek = await e.gazda.tesz('GondolatLetrehozas', { cim: 'Az egyezmény alatt', szulo: e.javaslat.azonosito, meret: 10 },
        KEZDET + 5 * NAP_MS);
      const pont = await e.gazda.tesz('TudatpontRendezes', { entitas: gyerek.azonosito, pont: 10 }, KEZDET + 5 * NAP_MS);
      const le = await e.gazda.tesz('TudatpontRendezes', { entitas: e.javaslat.azonosito, pont: 0 }, KEZDET + 6 * NAP_MS);
      return { gyerek, esemenyek: [...e.esemenyek, gyerek, pont, le] };
    };
    const e = await eset({ fajta: 'altalanos' });
    const { gyerek, esemenyek } = await leveszi(e);
    const k = await kepKoinonnal(esemenyek, KESOBB, 1);
    const kNull = await kepKoinonnal(esemenyek, KESOBB);
    const j = k.allapot.entitasok.get(e.javaslat.azonosito);
    const ev = await eset({ fajta: 'altalanos', szavazat: 'Ellenez' });
    const lev = await leveszi(ev);
    const kEv = await kepKoinonnal(lev.esemenyek, KESOBB, 1);
    const r = {
      megmaradt: !!j && j.osszesPont === KOINON_PONT && j.hozzajarulok.size === 1 && koinonja(k, e.javaslat.azonosito)?.pont === KOINON_PONT
        && !k.allapot.elfelejtettek.includes(e.javaslat.azonosito),
      helyen: j?.szulo === e.gondolat.azonosito && k.allapot.entitasok.get(gyerek.azonosito)?.szulo === e.javaslat.azonosito,
      dontes: k.javaslatok.get(e.javaslat.azonosito).statusz === 'elfogadva',
      letszamNelkulElfelejtve: !kNull.allapot.entitasok.has(e.javaslat.azonosito)
        && kNull.allapot.entitasok.get(gyerek.azonosito)?.szulo === e.gondolat.azonosito,
      elvetettElfelejtve: !kEv.allapot.entitasok.has(ev.javaslat.azonosito)
        && kEv.allapot.entitasok.get(lev.gyerek.azonosito)?.szulo === ev.gondolat.azonosito
    };
    if (!Object.values(r).every(Boolean)) {
      process.stderr.write('    (' + JSON.stringify({ r, j: j && { osszesPont: j.osszesPont, szulo: j.szulo, h: [...j.hozzajarulok.keys()] },
        gyerekSzulo: k.allapot.entitasok.get(gyerek.azonosito)?.szulo, statusz: k.javaslatok.get(e.javaslat.azonosito).statusz }) + ')\n');
      return false;
    }
    return true;
  });

export default futtatas;

// ===================================
// ⭐⭐ D133: A GONDOLAT BESOROLÁSA SZERKESZTÉSI JAVASLATTAL (Csaba, 2026-12-05: „lehessen, módosítani, és csináljuk most”)
// ===================================
//
// A módosítás eddig csak a címet és a szöveget írta át — a lap típus- és kategória-választása némán elveszett. Most a típus
// (`gondolatTipus` — azonosító vagy `null`) és a kategóriák (`kategoriak` — 0–3 azonosító) is: csak ami meg van nevezve; az
// ELFOGADÁSKOR dől el, érvényes-e (létező gondolattípus, létező kategóriák, gondolatnál) — ha nem, az entitás módosítása elmarad
// (a cím is), kimondva. A különváló a régi besorolást viszi; elvetettnél a támogató a javasoltat.
// Rontás: a végrehajtó nem írja át a besorolást → (A) bukik; a különváló az új besorolást kapja → (A) bukik; az érvénytelen
// besorolásnál a cím mégis átíródik → (C) bukik; a fajta nincs ellenőrizve → (C) bukik; a kategórián is átír → (D) bukik; az
// elvetett ága a régit kapja → (E) bukik.

/** Egy gondolat (a típusa T1, a kategóriája K1), mellette K2–K4 kategória és T2 típus; a javaslat a `valtozas`-t javasolja. */
async function besorolasEset(valtozas, { ellenzoKer = false, tukor = false, erintett = null } = {}) {
  const gazda = await ujEember();
  const masodik = await ujEember();
  const harmadik = await ujEember();
  const esemenyek = [];
  const letrehoz = async (adat) => {
    const e = await gazda.tesz('GondolatLetrehozas', { meret: 10, ...adat }, KEZDET);
    esemenyek.push(e, await gazda.tesz('TudatpontRendezes', { entitas: e.azonosito, pont: 5 }, KEZDET));
    return e.azonosito;
  };
  const K1 = await letrehoz({ cim: 'Gyümölcs', tipus: 'Kategoria' });
  const K2 = await letrehoz({ cim: 'Kert', tipus: 'Kategoria' });
  const K3 = await letrehoz({ cim: 'Konyha', tipus: 'Kategoria' });
  const K4 = await letrehoz({ cim: 'Piac', tipus: 'Kategoria' });
  const T1 = await letrehoz({ cim: 'Ismeret', tipus: 'GondolatTipus' });
  const T2 = await letrehoz({ cim: 'Kérdés', tipus: 'GondolatTipus' });
  const masik = await letrehoz({ cim: 'Egy másik gondolat' });
  const ids = { K1, K2, K3, K4, T1, T2, masik };
  const g = await gazda.tesz('GondolatLetrehozas',
    { cim: 'EREDETI', szoveg: 'régi szöveg', meret: 100, gondolatTipus: T1, kategoriak: [K1] }, KEZDET);
  esemenyek.push(g);
  const cel = erintett ? ids[erintett] : g.azonosito;
  for (const [ki, pont] of [[gazda, 60], [masodik, 20], [harmadik, 10]]) {
    esemenyek.push(await ki.tesz('TudatpontRendezes', { entitas: cel, pont }, KEZDET));
  }
  esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: cel, ertekek: KUSZOBOK }, KEZDET));
  const v = typeof valtozas === 'function' ? valtozas(ids) : valtozas;
  // ⭐ tükör: a harmadik javasol és támogat (külön ágat kér), a két nagy ellenzi; különben a két nagy támogat, a harmadik ellenez
  const javaslo = tukor ? harmadik : gazda;
  const javaslat = await javaslo.tesz('Javaslat', { fajta: 'szerkesztesi',
    erintettek: [{ entitas: cel, muvelet: 'Modositas', valtozas: v }] }, KEZDET + 1000);
  esemenyek.push(javaslat);
  if (tukor) {
    esemenyek.push(...await harmadik.szavaz(javaslat, { szavazat: 'Tamogat', kulonvalasIgeny: true }, KEZDET + 2000));
    esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Ellenez' }, KEZDET + 2000));
    esemenyek.push(...await masodik.szavaz(javaslat, { szavazat: 'Ellenez' }, KEZDET + 2000));
  } else {
    esemenyek.push(...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
    esemenyek.push(...await masodik.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
    esemenyek.push(...await harmadik.szavaz(javaslat, { szavazat: 'Ellenez', kulonvalasIgeny: ellenzoKer }, KEZDET + 2000));
  }
  const k = await kep(esemenyek);
  return { k, ids, g: g.azonosito, cel, javaslat: javaslat.azonosito, foag: k.allapot.entitasok.get(cel) };
}

proba('⭐⭐ D133 (A): az elfogadott szerkesztési javaslat a TÍPUST és a KATEGÓRIÁKAT is átírja (a címmel együtt) — a különváló a RÉGI címet, szöveget ÉS besorolást viszi; a „Lecserélt” a régi besorolást is őrzi',
  async () => {
    const { k, ids, foag } = await besorolasEset((i) => ({ cim: 'ÚJ', gondolatTipus: i.T2, kategoriak: [i.K2, i.K3] }), { ellenzoKer: true });
    const ujAg = k.allapot.entitasok.get(k.kulonvalasok[0]?.kulonvaltAg);
    const a = k.alkalmazottak.find((x) => x.muvelet === 'Modositas');
    const ok = foag.cim === 'ÚJ' && foag.gondolatTipus === ids.T2 && foag.kategoriak.join() === [ids.K2, ids.K3].join()
      && ujAg?.cim === 'EREDETI' && ujAg.gondolatTipus === ids.T1 && ujAg.kategoriak.join() === ids.K1
      && a?.mezok?.join() === 'cim,gondolatTipus,kategoriak' && a.regi?.gondolatTipus === ids.T1 && a.regi?.kategoriak?.join() === ids.K1;
    if (!ok) process.stderr.write('    (' + JSON.stringify({ foag: [foag.cim, foag.gondolatTipus, foag.kategoriak], ujAg: [ujAg?.cim, ujAg?.gondolatTipus, ujAg?.kategoriak], a }) + ')\n');
    return ok;
  });

proba('⭐ D133 (B): csak a besorolás (cím nélkül) — a típus kivehető (`null`), a kategóriák is (`[]`); a cím és a szöveg marad',
  async () => {
    const { foag, k } = await besorolasEset({ gondolatTipus: null, kategoriak: [] });
    const ok = foag.gondolatTipus === null && foag.kategoriak.length === 0 && foag.cim === 'EREDETI' && foag.szoveg === 'régi szöveg'
      && k.kihagyottak.length === 0;
    if (!ok) process.stderr.write('    (' + JSON.stringify({ foag: [foag.cim, foag.gondolatTipus, foag.kategoriak], kihagyottak: k.kihagyottak }) + ')\n');
    return ok;
  });

proba('⛔ D133 (C): érvénytelen besorolás az ELFOGADÁSKOR — nem létező vagy nem kategória, nem gondolattípus, négy kategória, ismétlés: az entitás módosítása ELMARAD (a cím is), és a kihagyottak kimondja, miért',
  async () => {
    const esetek = [
      [(i) => ({ cim: 'ÚJ', kategoriak: [i.masik] }), /nem kategória/],
      [(i) => ({ cim: 'ÚJ', kategoriak: ['N'.repeat(43)] }), /nem létezik/],
      [(i) => ({ cim: 'ÚJ', gondolatTipus: i.K2 }), /nem gondolattípus/],
      [(i) => ({ cim: 'ÚJ', kategoriak: [i.K1, i.K2, i.K3, i.K4] }), /legfeljebb 3/],
      [(i) => ({ cim: 'ÚJ', kategoriak: [i.K2, i.K2] }), /kétszer/]
    ];
    const rossz = [];
    for (const [v, minta] of esetek) {
      const { foag, ids, k } = await besorolasEset(v);
      const ki = k.kihagyottak.find((x) => x.muvelet === 'Modositas');
      if (!(foag.cim === 'EREDETI' && foag.gondolatTipus === ids.T1 && foag.kategoriak.join() === ids.K1 && minta.test(ki?.ok ?? ''))) {
        rossz.push({ minta: String(minta), cim: foag.cim, ok: ki?.ok ?? null });
      }
    }
    if (rossz.length) process.stderr.write('    (' + JSON.stringify(rossz) + ')\n');
    return rossz.length === 0;
  });

proba('⛔ D133 (D): csak GONDOLATNÁL — egy kategória „besorolása” nem változik (a módosítás elmarad, kimondva)',
  async () => {
    const { foag, ids, k } = await besorolasEset((i) => ({ cim: 'Gyümölcsök', gondolatTipus: i.T2 }), { erintett: 'K1' });
    const ki = k.kihagyottak.find((x) => x.muvelet === 'Modositas');
    const ok = foag.cim === 'Gyümölcs' && (foag.gondolatTipus ?? null) === null && /csak gondolatnál/.test(ki?.ok ?? '');
    if (!ok) process.stderr.write('    (' + JSON.stringify({ cim: foag.cim, t: foag.gondolatTipus, ki, T2: ids.T2.slice(0, 6) }) + ')\n');
    return ok;
  });

proba('⭐⭐ D133 (E): ELVETETT szerkesztési javaslat — a főág besorolása nem változik, a támogató külön ága a JAVASOLT besorolást viszi',
  async () => {
    const { foag, ids, k, javaslat } = await besorolasEset((i) => ({ kategoriak: [i.K2], gondolatTipus: i.T2 }), { tukor: true });
    const ujAg = k.allapot.entitasok.get(k.kulonvalasok[0]?.kulonvaltAg);
    const ok = k.javaslatok.get(javaslat).statusz === 'elvetve' && foag.kategoriak.join() === ids.K1 && foag.gondolatTipus === ids.T1
      && ujAg?.kategoriak?.join() === ids.K2 && ujAg.gondolatTipus === ids.T2 && ujAg.cim === 'EREDETI';
    if (!ok) process.stderr.write('    (' + JSON.stringify({ statusz: k.javaslatok.get(javaslat).statusz, foag: [foag.gondolatTipus, foag.kategoriak], ujAg: [ujAg?.cim, ujAg?.gondolatTipus, ujAg?.kategoriak] }) + ')\n');
    return ok;
  });

// ⛔⛔ D133 (F) — a lelet (2026-12-05, a D133 commitja után, Csaba kérdése nyomán — „mi lesz a gondolatokkal, ha a kategória
// módosul?”): az EGYESÍTÉS a győztesre ugyanazt a `modositas`-t futtatja, ami a D133 óta a besorolást is átírja — de itt a
// `besorolasHibaja` ellenőrzése NÉLKÜL. Egy kézzel összerakott egyesítés így egy kategóriának típust adhatott, egy gondolat
// besorolását ellenőrzés nélkül írta át, és egy rossz alakú érték (`kategoriak: 5`, vagy egy szöveg a változás helyén) az EGÉSZ
// számítást eldöntötte (kivétel — mindenkinél). Most az egyesítés csak a címet és a szöveget adja át, és kimondja, ha a
// besorolást is nevezték. ⭐⭐ És (D133 8. — Csaba: „Csak gondolat”) két kategória egyesítése már KIVÉTEL. Rontás: a teljes változás
// a `modositas`-nak → (1), (2) bukik; a bejelentés nélkül → (1) bukik; a kategória újra egyesíthető → (3) bukik; a
// `modositas` alak-őre nélkül → (5) bukik; mindkettő nélkül (a régi kód) → (4) is.
proba('⛔⛔ D133 (F): az EGYESÍTÉS a besorolást nem változtatja — a beleírt típus és kategóriák (a rossz alakú is) nem íródnak át, a számítás nem dől el (a módosítás útján sem); a cím igen, és a kihagyottak kimondja; két kategória egyesítése KIVÉTEL (D133 8.)',
  async () => {
    /** Két forrás egyesítése (`fajta`: két gondolat, T1/K1 besorolással — vagy két kategória), az elsőn a `valtozas(ids)`. */
    const egyesites = async (fajta, valtozas) => {
      const gazda = await ujEember();
      const esemenyek = [];
      const uj = async (adat) => {
        const g = await gazda.tesz('GondolatLetrehozas', { meret: 10, ...adat }, KEZDET);
        esemenyek.push(g, await gazda.tesz('TudatpontRendezes', { entitas: g.azonosito, pont: 10 }, KEZDET));
        return g.azonosito;
      };
      const K1 = await uj({ cim: 'Gyümölcs', tipus: 'Kategoria' });
      const K2 = await uj({ cim: 'Kert', tipus: 'Kategoria' });
      const T1 = await uj({ cim: 'Ismeret', tipus: 'GondolatTipus' });
      const T2 = await uj({ cim: 'Kérdés', tipus: 'GondolatTipus' });
      const ids = { K1, K2, T1, T2 };
      const forrasok = fajta === 'Kategoria' ? [K1, K2]
        : [await uj({ cim: 'BAL', gondolatTipus: T1, kategoriak: [K1] }), await uj({ cim: 'JOBB', gondolatTipus: T1, kategoriak: [K1] })];
      for (const f of forrasok) esemenyek.push(await gazda.tesz('ErtekJavaslat', { entitas: f, ertekek: KUSZOBOK }, KEZDET));
      const javaslat = await gazda.tesz('Javaslat', { fajta: 'szerkesztesi',
        erintettek: forrasok.map((f, i) => ({ entitas: f, muvelet: 'Egyesites', valtozas: i === 0 ? valtozas(ids) : null })) }, KEZDET + 1000);
      esemenyek.push(javaslat, ...await gazda.szavaz(javaslat, { szavazat: 'Tamogat' }, KEZDET + 2000));
      let k;
      try { k = await kep(esemenyek); } catch (hiba) { return { dobott: String(hiba?.message ?? hiba) }; }
      const megvan = forrasok.map((f) => k.allapot.entitasok.get(f)).filter(Boolean);
      return { k, ids, gyoztes: megvan.length === 1 ? megvan[0] : null, statusz: k.javaslatok.get(javaslat.azonosito)?.statusz ?? null,
        bejelentve: k.kihagyottak.some((x) => x.muvelet === 'Egyesites' && /nem változtatja/.test(x.ok)),
        kivetel: k.allapot.kivetelek.find((x) => x.azonosito === javaslat.azonosito) ?? null,
        forrasok: forrasok.map((f) => k.allapot.entitasok.get(f) ?? null) };
    };
    const rossz = [];
    const nezd = (nev, r, feltetel) => {
      const ok = !r.dobott && r.statusz === 'elfogadva' && !!r.gyoztes && feltetel(r);
      if (!ok) rossz.push({ nev, dobott: r.dobott ?? null, statusz: r.statusz, gy: r.gyoztes && [r.gyoztes.cim, r.gyoztes.gondolatTipus, r.gyoztes.kategoriak], bejelentve: r.bejelentve });
    };
    // (1) két gondolat: a beleírt T2 és K2 nem íródik át, a cím igen, kimondva
    nezd('gondolat', await egyesites('Gondolat', (i) => ({ cim: 'EGYESÍTETT', gondolatTipus: i.T2, kategoriak: [i.K2] })),
      (r) => r.gyoztes.cim === 'EGYESÍTETT' && r.gyoztes.gondolatTipus === r.ids.T1 && r.gyoztes.kategoriak.join() === r.ids.K1 && r.bejelentve);
    // (2) a rossz alakú kategóriák (szám) — a számítás nem dől el
    nezd('kategoriak: 5', await egyesites('Gondolat', () => ({ cim: 'EGYESÍTETT', kategoriak: 5 })),
      (r) => r.gyoztes.cim === 'EGYESÍTETT' && r.gyoztes.kategoriak.join() === r.ids.K1 && r.bejelentve);
    // (3) két kategória: ⭐⭐ D133 (8. — Csaba: „Csak gondolat”) óta az egyesítésük KIVÉTEL — mindkettő marad, a régi nevével, típus nélkül
    const kr = await egyesites('Kategoria', (i) => ({ cim: 'Kert és gyümölcs', gondolatTipus: i.T2 }));
    if (kr.dobott || !/nem lehet egyesíteni/.test(kr.kivetel?.ok ?? '') || kr.forrasok.map((e) => e?.cim).join() !== 'Gyümölcs,Kert'
      || kr.forrasok.some((e) => (e?.gondolatTipus ?? null) !== null)) {
      rossz.push({ nev: 'kategória', dobott: kr.dobott ?? null, kivetel: kr.kivetel?.ok ?? null, forrasok: kr.forrasok?.map((e) => e && [e.cim, e.gondolatTipus]) });
    }
    // (4) szöveg a változás helyén — a számítás nem dől el (a cím a régi marad)
    nezd('szöveg-változás', await egyesites('Gondolat', () => 'EGYESÍTETT'), (r) => r.gyoztes.gondolatTipus === r.ids.T1);
    // (5) a MÓDOSÍTÁS útján is: szöveg a változás helyén — nem dől el a számítás, a módosítás elmarad
    try {
      const { foag, ids } = await besorolasEset('EGYESÍTETT');
      if (!(foag.cim === 'EREDETI' && foag.gondolatTipus === ids.T1)) rossz.push({ nev: 'módosítás-szöveg', cim: foag.cim });
    } catch (hiba) { rossz.push({ nev: 'módosítás-szöveg', dobott: String(hiba?.message ?? hiba) }); }
    if (rossz.length) process.stderr.write('    (' + JSON.stringify(rossz) + ')\n');
    return rossz.length === 0;
  });
