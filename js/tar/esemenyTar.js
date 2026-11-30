// js/tar/esemenyTar.js

// Felelősség: az aláírt események megőrzése, és a SAJÁT LÁNC kezelése.
//
// KÉT SZABÁLY, AMI SOHA NEM SÉRÜLHET:
//   1. ELLENŐRIZETLEN ESEMÉNY NEM KERÜL A TÁRBA. Minden mentés előtt ellenőrizzük az
//      aláírást és az azonosítót — akkor is, ha „a sajátunk". Így a tár gondolata
//      önmagában bizonyíték, és soha nem kell utólag megbízni benne.
//   2. AZ ESEMÉNYEKET NEM MÓDOSÍTJUK ÉS NEM TÖRÖLJÜK. Egy esemény megtörtént; ami
//      „változik", az egy ÚJABB esemény a láncban (a szavazat módosítása is új esemény).
//
// ⚠️ A TÁROLÓT KÍVÜLRŐL KAPJA (D29, 2026-08-28). Ez a fájl csak a LOGIKÁT tudja; hogy
// az adat fájlban, memóriában vagy máshol él, az a tároló dolga. Így a szabályok EGY
// példányban léteznek: ha később más tárolót teszünk alá, a lánc-kezelés nem másolódik
// és nem csúszhat szét.
//
// ⭐ A TÁROLÓ MŰVELETEI A 3.2 ÓTA KÉRDEZHETŐK (2026-09-03): `esemeny(azonosito)` ·
// `szerzoLanca(szerzo)` · `szeletEsemenyei(entitas)` · `sorszamSzerint(szerzo, n)` ·
// `hozzafuz(esemeny)`. A régi `betolt()` megmaradt, de **csak a próbák és a kis koino
// állapotszámítása hívja** — a hétköznapi műveletek közül egyetlen sem.
// *Ez a kilencedik szabály: az illesztés ne kényszerítse a teljes betöltést.*
//
// A SAJÁT LÁNC: minden e-ember eseményei egymásra mutatnak (`elozo`), és sorszámozva
// vannak. Ez adja a D17 „saját lánc-következetesség"-ét — és ezért lepleződik le itt,
// MENTÉSKOR, ha valaki két különböző eseményt írt alá ugyanarról a pontról.
//
// Használják: muveletek.js és minden, ami eseményt olvas.

import { esemenyEllenorzese, elagazasE, szelet, esemenyKoinoja, azonositoAlaku, koinoVerzioE, lancKulcsa, tanusitvanyKereso,
  KISERO_MEZO, kiseroNelkul, kiseroval } from '../esemeny/esemeny.js';
// ⭐ D80: az `Ellentmondas` esemény TARTALMA is a kapun megy át (önmagát igazoló bizonyíték).
import { ellentmondasEllenorzese } from '../allapot/ellentmondas.js';
import { kizartE, tarKizarasai, tarKulcscserei, cserenKivulE, tanusitvanyKorszaka, KIZARAS_ESEMENY, KULCSCSERE_ESEMENY }
  from '../allapot/kizaras.js';   // ⭐⭐ D128 (①d, ②b)
import { kezeloKulcsLanc, azonossagNeve, HELYREALLITAS_BEJEGYZES, helyreallitasFelvetele } from '../kulcs/azonossag.js';
import { helyreallitasBizonyitekEllenorzese } from '../allapot/helyreallitas.js';   // ⭐⭐ D128 (②e2)
import { kizarasEllenorzese, kizarasKoinoban } from '../kulcs/keszulek.js';
// ⭐ D81: a pont-esemény a saját bizonyítékát hozza — a kapu ellenőrzi, hogy illik a lánc-gyökeréhez.
import { pontEsemenyOnbizonyitasa, hozottBizonyitekokOnbizonyitasa, keretAtvetelOnbizonyitasa, lancAlapKerete }
  from '../allapot/lancGyoker.js';
import { CSOMAG_TIPUS, dontesiCsomagEllenorzese } from '../allapot/dontesiCsomag.js';
// ⭐ D95/1: a lezárási összegzés alakja.
import { LEZARASI_OSSZEGZES, lezarasiOsszegzesAlakja } from '../allapot/lezarasiOsszegzes.js';
// ⭐ D93/2: a tagsági csomag tartalma is a kapun megy át.
import { TAGSAGI_CSOMAG, tagsagiCsomagEllenorzese } from '../allapot/tagsag.js';
// ⭐⭐ D118 (②a): a gyermek születésének bizonyítéka (a szülő születésével együtt).
import { gyermekSzuleteseE, gyermekSzuletesEllenorzese, koinoNezete, bekapcsolodasE, bekapcsolodasEllenorzese,
  bekapcsolodasokEllenorzese, lancNezete, koinoVerzioEllenorzese } from '../allapot/koinoLanc.js';

// ===================================
// ESEMÉNY MENTÉSE
// ===================================

/**
 * Elment egy eseményt — ellenőrzés után.
 *
 * @param {Object} tar - a tároló (betolt/hozzafuz)
 * @param {Object} esemeny
 * @param {{ujSajat?: boolean}} [beallitas] - ⭐ D70: a SAJÁT, most aláírt esemény — a tár
 *   (az író) csak a lánc VÉGÉRE engedi, különben `ELAVULT` hibát dob, és a hívó újra próbál.
 *   A hálózatról érkezőnél nincs ilyen: ott az elágazás bizonyíték, azt el kell menteni.
 * @returns {Promise<{mentve: boolean, ok?: string, marMegvolt?: boolean, elagazas?: Object}>}
 *   mentve=false + ok      → elutasítva (érvénytelen)
 *   mentve=true + elagazas → elmentve, DE ellentmondás derült ki (lásd lentebb)
 */
export async function esemenyMentese(tar, esemeny, beallitas = {}) {
  console.log('esemenyMentese - KEZDÉS', { azonosito: esemeny?.azonosito, tipus: esemeny?.tipus });
  // ⭐⭐ D128: a kísérő tanúsítvány (az utazó esemény burka) a mellékeltek közé — az esemény NÉLKÜLE megy tovább.
  const kisero = esemeny && typeof esemeny === 'object' ? esemeny[KISERO_MEZO] : null;
  if (kisero) {
    esemeny = kiseroNelkul(esemeny);
    beallitas = { ...beallitas, tanusitvanyok: [...(Array.isArray(beallitas.tanusitvanyok) ? beallitas.tanusitvanyok : []), kisero] };
  }
  const r = await esemenyMenteseEgy(tar, esemeny, beallitas);
  // ⭐⭐ D128: A VÁRAKOZÓK — ha most egy tanúsítvány jött be (a lánc első eseménye, vagy egy mellékelt), a rá várók újra a kapun.
  if (r.mentve && !r.marMegvolt && r.ujTanusitvany) {
    const bejottek = await varakozokUjra(tar, r.ujTanusitvany);
    if (bejottek.length) r.kesobbBejottek = bejottek;
  }
  if (r.hianyzik && esemeny && typeof esemeny.keszulek === 'string') varakozoba(tar, esemeny, beallitas);
  delete r.ujTanusitvany;
  return r;
}

// ===================================
// ⭐⭐ D128: A TANÚSÍTVÁNYRA VÁRÓK
// ===================================
//
// Egy szelet eseményei sokszor ELŐBB érkeznek, mint a szerzőjük láncának első eseménye (a tagsági kísérő a csere végén jön,
// egy kérelem válasza más úton). A kapu ezeket „hiányzik”-kal visszautasítja — ⭐ de nem felejti el: tárolónként egy korlátos,
// memóriabeli sorba teszi, és amint a készülék tanúsítványa bejön, újra a kapun engedi őket. ⚠️ Nem tartós: egy újraindítás
// után a csere újra elkéri (a „hiányzik” rendes útja). Korlátos (9. szabály): készülékenként és összesen is.

const VARAKOZO_KESZULEKENKENT = 512;
const VARAKOZO_OSSZESEN = 8192;
const varakozok = new WeakMap();   // tár → Map(készülék → Map(azonosító → { esemeny, beallitas }))

function varakozoba(tar, esemeny, beallitas) {
  if (!tar || typeof tar !== 'object') return;
  let m = varakozok.get(tar);
  if (!m) { m = new Map(); varakozok.set(tar, m); }
  let osszes = 0;
  for (const v of m.values()) osszes += v.size;
  if (osszes >= VARAKOZO_OSSZESEN) return;
  let k = m.get(esemeny.keszulek);
  if (!k) { k = new Map(); m.set(esemeny.keszulek, k); }
  if (k.size < VARAKOZO_KESZULEKENKENT) k.set(esemeny.azonosito, { esemeny, beallitas: { tanusitvanyok: beallitas.tanusitvanyok } });
}

async function varakozokUjra(tar, keszulek) {
  const m = varakozok.get(tar);
  const k = m?.get(keszulek);
  if (!k) return [];
  m.delete(keszulek);
  const bejottek = [];
  for (const { esemeny, beallitas } of k.values()) {
    const r = await esemenyMentese(tar, esemeny, beallitas);
    if (r.mentve && !r.marMegvolt) bejottek.push(esemeny.azonosito, ...(r.kesobbBejottek ?? []));
  }
  return bejottek;
}

/**
 * ⭐⭐ D128: egy csomag BEÁGYAZOTT eseményei — a tanúsítványaik a csomag szerzőjét is igazolhatják (a tagsági csomag a szerző
 * saját belépését hozza; egy tanúsítvány önmagát igazolja, akárhonnan jön).
 */
function beagyazottak(e) {
  const a = e?.adat;
  if (!a || typeof a !== 'object') return [];
  const lista = [];
  const hozza = (x) => { if (x && typeof x === 'object' && !Array.isArray(x)) lista.push(x); };
  if (Array.isArray(a.lanc)) a.lanc.slice(0, 1024).forEach(hozza);
  if (Array.isArray(a.esemenyek)) a.esemenyek.slice(0, 1024).forEach(hozza);
  if (Array.isArray(a.szuloTagsag?.lanc)) a.szuloTagsag.lanc.slice(0, 1024).forEach(hozza);
  for (const mezo of ['szuletes', 'esemeny', 'masik', 'kovetkezo', 'atadas']) hozza(a[mezo]);   // ⭐⭐ D128: az átvétel átadása
  return lista;
}

/**
 * ⭐⭐ D128 (②e2 — 17. pont): A HELYREÁLLÍTÁSOK NYILVÁNTARTÁSA a kapun — (1) a szerző tárban lévő `Kulcscsere` eseményeinek
 * helyreállításai (a kapu már ellenőrizte őket); (2) egy érkező `Kulcscsere` bizonyítékai — ha átmennek, a jelük is. ⭐ A bizonyíték
 * önmagát igazolja (a segítők eseményei), ezért a jele akkor is felvehető, ha maga az esemény később más okból elbukik. Így a tanúsítvány
 * (és a kézfogás) tár nélkül is tudja, hogy a helyreállítás hiteles (`azonossag.js` `helyreallitasFelvetele`).
 */
async function helyreallitasokFelvetele(tar, esemeny) {
  if (typeof esemeny?.szerzo === 'string') await tarHelyreallitasainakFelvetele(tar, esemeny.szerzo);
  if (esemeny?.tipus !== KULCSCSERE_ESEMENY || !esemeny.adat?.bizonyitekok || !Array.isArray(esemeny.adat.cserek)) return;
  for (const c of esemeny.adat.cserek) {
    if (c?.tipus !== HELYREALLITAS_BEJEGYZES) continue;
    const b = esemeny.adat.bizonyitekok[c.jel];
    if (b && (await helyreallitasBizonyitekEllenorzese(b, c)).rendben) helyreallitasFelvetele(c.jel);
  }
}

/** ⭐⭐ D128 (②e2): egy azonosság tárban lévő helyreállításai a nyilvántartásba (a tárba csak a kapun át jutott be). */
export async function tarHelyreallitasainakFelvetele(tar, azonossag) {
  const lista = typeof tar?.kezelesEsemenyei === 'function' ? await tar.kezelesEsemenyei(azonossag) : [];
  for (const e of lista) {
    if (e?.tipus !== KULCSCSERE_ESEMENY || !Array.isArray(e.adat?.cserek)) continue;
    for (const c of e.adat.cserek) if (c?.tipus === HELYREALLITAS_BEJEGYZES) helyreallitasFelvetele(c.jel);
  }
}

/** ⭐⭐ D128 (②e2): a tár ÖSSZES helyreállítása a nyilvántartásba — a folyamat indulásakor (a kézfogás szinkron, tár nélkül kérdez). */
export async function osszesHelyreallitasFelvetele(tar) {
  if (typeof tar?.kezelesAzonossagai !== 'function') return;
  for (const az of await tar.kezelesAzonossagai()) await tarHelyreallitasainakFelvetele(tar, az);
}

async function esemenyMenteseEgy(tar, esemeny, beallitas = {}) {
  // ⭐⭐ D128 (②e2): előbb a helyreállítások nyilvántartása (a szerző tanúsítványa egy helyreállítás után az új kulccsal szól).
  await helyreallitasokFelvetele(tar, esemeny);
  // ----- 1. ELLENŐRZÉS -----
  // ⭐⭐ D128: az aláírás a készüléké, és a készülék tanúsítványa vagy az eseményben van (a lánc első eseménye), vagy a
  // tárban (a kapu korábban beengedte). Ha egyik sincs: „hiányzik” — nem mentjük, a csere elkérheti. ⭐ Így a tárba
  // csak tanúsított esemény jut, és minden számítás (a tagság, a meghívás is) csak ilyet lát.
  // ⭐⭐ D128: egy esemény a láncán KÍVÜL is utazhat (csomagban, mintában, válaszban) — akkor a tanúsítványát a küldő mellékeli
  // (`beallitas.tanusitvanyok`). ⛔ A tár tudása elsőbb: egy ismert készüléket a mellékelt tanúsítvány nem köthet máshoz.
  // ⭐ A csomag beágyazott eseményeinek és a döntési csomag külön hozott tanúsítványai is (egy tanúsítvány önmagát igazolja).
  const mellekelt = await tanusitvanyKereso(beagyazottak(esemeny), null,
    [...(Array.isArray(beallitas.tanusitvanyok) ? beallitas.tanusitvanyok : []),
      ...(Array.isArray(esemeny?.adat?.tanusitvanyok) ? esemeny.adat.tanusitvanyok.slice(0, 1024) : [])]);
  const kereso = async (k) => (await tarTanusitvanya(tar, k)) ?? (await mellekelt(k));
  const ellenorzes = await esemenyEllenorzese(esemeny, { tanusitvany: kereso });
  if (!ellenorzes.rendben) {
    console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: ellenorzes.ok });
    return { mentve: false, ok: ellenorzes.ok, ...(ellenorzes.hianyzik ? { hianyzik: true } : {}) };
  }
  // ----- ⭐⭐ D128 (①d, 9.10): A KIZÁRÁS ÉS A FOLYTATOTT LÁNC -----
  // A kizárás tanúsítványát az azonosság kulcsa írta alá — önmagát igazolja, ezért bárki beviheti (mint az ellentmondás
  // bizonyítékát, D80). A folytatott láncon (`lanc` mező) csak az ÖRÖKÖS írhat, csak a VÁGÁS UTÁN, és csak ha a koinoban az azonosság
  // kizárása ezt mondja (a felsorolt koinokba az örökös maga hozza, a folytatás előtt).
  if (esemeny.tipus === KIZARAS_ESEMENY) {
    const kv = await kizarasEllenorzese(esemeny.adat.kizaras);
    if (!kv.rendben) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: kv.ok });
      return { mentve: false, ok: 'a kizárás nem hiteles: ' + kv.ok };
    }
  }
  // ⭐⭐ D128 (②b): a KULCSCSERE — a lánc a születésből indul, és minden cserét a lekötött csere-kulcs írt alá (önmagát igazolja:
  // bárki beviheti). És a kulcscsere UTÁN egy régebbi korszakban tanúsított, nem felsorolt készülék új eseménye nem jön be.
  if (esemeny.tipus === KULCSCSERE_ESEMENY) {
    const lc = await kezeloKulcsLanc(esemeny.adat.szuletes, esemeny.adat.cserek, await azonossagNeve(esemeny.adat.szuletes));
    if (!lc.rendben || esemeny.adat.cserek[0].azonossag !== await azonossagNeve(esemeny.adat.szuletes)) {
      const ok = 'a kulcscsere nem hiteles: ' + (lc.ok ?? 'a lánc nem ennek a születésnek a része');
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok });
      return { mentve: false, ok };
    }
  }
  {
    const cserek = await tarKulcscserei(tar, esemeny.szerzo);
    if (cserek.size) {
      const t = esemeny.tanusitvany ?? await tarTanusitvanya(tar, esemeny.keszulek);
      if (t && cserenKivulE(esemeny, cserek, new Map([[esemeny.keszulek, tanusitvanyKorszaka(t)]]),
        await tarKizarasai(tar, esemeny.szerzo))) {   // ⭐⭐ (③f) a mostani kulccsal kizárt régi készülék a vágásig írhat
        const ok = 'a készüléket a kulcscsere nem sorolta fel a megmaradók között (D128 ②b — KC2 (A))';
        console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok });
        return { mentve: false, ok };
      }
    }
  }
  if (esemeny.lanc !== undefined) {
    const k = (await tarKizarasai(tar, esemeny.szerzo)).get(esemeny.lanc);
    const v = k ? kizarasKoinoban(k, esemenyKoinoja(esemeny)) : null;
    if (!v || v.orokos !== esemeny.keszulek || !(esemeny.sorszam > v.vagas)) {
      const ok = 'a folytatott láncot csak a kizárás örököse írhatja, a vágás után (D128 ①d)';
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok });
      return { mentve: false, ok };
    }
  }

  // ⛔ D128: egy készüléket csak EGY azonosság tanúsíthat — így egy lánc egy azonosságé (`lancKulcsa`).
  if (esemeny.tanusitvany) {
    const meglevo = await tarTanusitvanya(tar, esemeny.keszulek);
    if (meglevo && meglevo.azonossag !== esemeny.szerzo) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA: a készülék másé)');
      return { mentve: false, ok: 'a készüléket már egy másik azonosság tanúsította' };
    }
  }

  // ----- 1/a. ⭐ D81: A PONT-ESEMÉNY BIZONYÍTÉKA -----
  // Ha a pont-esemény a lánc-gyökerét hordozza, magával hozza az entitása régi értékének bizonyítékát
  // — és annak illenie kell a saját aláírt kiosztás-gyökeréhez. Ettől a szabály-réteg a bizonyíték
  // számait (az előző összeget és a régi értéket) elhiheti, ahogy az aláírást is.
  const onbizonyitas = await pontEsemenyOnbizonyitasa(esemeny);
  if (!onbizonyitas.rendben) {
    console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: onbizonyitas.ok });
    return { mentve: false, ok: onbizonyitas.ok };
  }

  // ⭐⭐ D128 (9.9): a KERET ÁTVÉTELE — a hozott átadás ép, aláírt, tanúsított esemény (a tanúsítványa a tárból vagy mellékelve), a
  // saját bizonyítékával; és az átvétel bizonyítéka a saját kapott-gyökeréhez illik. Az ítélet (számít-e) a számításé.
  if (esemeny.tipus === 'KeretAtvetel') {
    const at = await esemenyEllenorzese(esemeny.adat.atadas, { tanusitvany: kereso });
    const kv = at.rendben ? await keretAtvetelOnbizonyitasa(esemeny) : { rendben: false, ok: 'az átadás nem ép: ' + at.ok };
    if (!kv.rendben) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: kv.ok });
      return { mentve: false, ok: kv.ok };
    }
  }

  // ⭐ D85/2 (T2): a szavazat és a javaslat hozott bizonyítékai a saját lánc-gyökeréhez illenek-e.
  const szavazatBizonyitek = await hozottBizonyitekokOnbizonyitasa(esemeny);
  if (!szavazatBizonyitek.rendben) {
    console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: szavazatBizonyitek.ok });
    return { mentve: false, ok: szavazatBizonyitek.ok };
  }

  // ----- 1/a2. ⭐ D85 T3: A DÖNTÉSI CSOMAG TARTALMA IS ITT MEGY ÁT -----
  // A csomag a döntés bemenetének aláírt másolatait hordozza — mindegyik ugyanazon a próbán megy át, mintha
  // egyenként jött volna, és csak a döntés bemenete lehet benne (`dontesiCsomag.js`). Egy hamis belső
  // esemény az egész csomagot elveti.
  if (esemeny.tipus === CSOMAG_TIPUS) {
    const csomag = await dontesiCsomagEllenorzese(esemeny, tar);
    if (!csomag.rendben) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: csomag.ok });
      return { mentve: false, ok: csomag.ok };
    }
  }

  // ----- 1/a2b. ⭐ D95/1: A LEZÁRÁSI ÖSSZEGZÉS ALAKJA — a tartalmát a minták ellenőrzik (az összegző tartónál) -----
  if (esemeny.tipus === LEZARASI_OSSZEGZES
      && (!lezarasiOsszegzesAlakja(esemeny.adat) || esemeny.entitas !== esemeny.adat.javaslat)) {
    console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: 'hibás lezárási összegzés' });
    return { mentve: false, ok: 'hibás lezárási összegzés (a javaslat szeletébe szól, a számokkal és a gyökerekkel)' };
  }

  // ----- 1/a3. ⭐ D93/2: A TAGSÁGI CSOMAG — a lánc másolatai is ugyanazon a próbán, és tagságot kell adniuk -----
  if (esemeny.tipus === TAGSAGI_CSOMAG) {
    const csomag = await tagsagiCsomagEllenorzese(esemeny, tar);
    // ⛔ D118 (④a): a csomagban utazó bekapcsolódás is a születésekkel (különben egy hamis bekapcsolódás ingyen tagságot adna).
    const bek = csomag.rendben ? await bekapcsolodasokEllenorzese(esemeny.adat?.lanc, tar) : csomag;
    if (!bek.rendben) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: bek.ok });
      return { mentve: false, ok: bek.ok };
    }
  }

  // ----- 1/a4. ⭐⭐ D118 (②a): A GYERMEK SZÜLETÉSE — a szülő születésével együtt, a létrehozó tagsági bizonyítékával -----
  // KZ2: gyermeket a szülő vágáskori tagja hozhat létre; D118/5: zárt szülőnek csak zárt gyermeke. ⚠️ Ha a szülő születése
  // még nincs a tárban, az elutasítás nem végleges — a csere és a kézi út a láncot a gyökértől hozza.
  if (gyermekSzuleteseE(esemeny)) {
    const gy = await gyermekSzuletesEllenorzese(esemeny, (await tar.esemeny(esemeny.adat.szulo)) ?? null, tar);
    if (!gy.rendben) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: gy.ok });
      return { mentve: false, ok: gy.ok, ...(gy.hianyzik ? { hianyzik: true } : {}) };
    }
  }

  // ----- 1/a4b. ⭐⭐ D119 (①a): A KOINO-VERZIÓ — a beágyazott gyermek-születés a koino (a szülő) születésével -----
  // Ugyanaz a próba, mint a gyermek saját kapuján: egy hamis vagy nem tagtól jött születés nem lesz a szülőben „gyermek”.
  if (koinoVerzioE(esemeny)) {
    const kv = await koinoVerzioEllenorzese(esemeny, (await tar.esemeny(esemenyKoinoja(esemeny))) ?? null, tar);
    if (!kv.rendben) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: kv.ok });
      return { mentve: false, ok: kv.ok, ...(kv.hianyzik ? { hianyzik: true } : {}) };
    }
  }

  // ----- 1/a5. ⭐⭐ D118 (④a): A BEKAPCSOLÓDÁS — a koino és a szülő születésével, a tagsági bizonyítékkal (D132: bármikori) -----
  if (bekapcsolodasE(esemeny)) {
    const bk = await bekapcsolodasEllenorzese(esemeny, (await tar.esemeny(esemenyKoinoja(esemeny))) ?? null,
      (await tar.esemeny(esemeny.adat.szulo)) ?? null, tar);
    if (!bk.rendben) {
      console.log('esemenyMentese - VÉGE (ELUTASÍTVA)', { ok: bk.ok });
      return { mentve: false, ok: bk.ok, ...(bk.hianyzik ? { hianyzik: true } : {}) };
    }
  }

  // ----- 1/b. ⭐ D80: AZ ELLENTMONDÁS BIZONYÍTÉKA IS ITT MEGY ÁT -----
  // Az `Ellentmondas` esemény a vádolt SAJÁT, egymásnak ellentmondó állításait hordozza — és a
  // szabály-réteg ennek alapján hagyja ki a pontjait (D79). ⛔ Ezért a tartalmát is itt ellenőrizzük,
  // az egyetlen kapun (3. szabály): hamis vád nem kerül a tárba, és a szabály a tárban lévőt hiszi el.
  if (esemeny.tipus === 'Ellentmondas') {
    // ⭐ D118/2: a koino kerete a tárból (a születés azonosítója maga a koino neve); ha nincs meg, a mai érték.
    const vad = await ellentmondasEllenorzese(esemeny.adat, esemeny.koino,
      // ⭐⭐ D128 (9.9): a vádolt LÁNCÁNAK kerete (az alap — a horgony lánca kapja).
      { tudatpontKeret: await lancAlapKerete(tar, esemeny.koino, lancKulcsa(esemeny.adat?.esemeny), esemeny.adat?.kit),
        tanusitvany: (k) => tarTanusitvanya(tar, k) });
    // ⚠️ A vádpontot (vagy elágazásnál a vesztest) a bejelentő mondja be — az ellenőrzés vetette össze.
    if (!vad.rendben) {
      console.log('esemenyMentese - VÉGE (HAMIS VÁD)', { ok: vad.ok });
      return { mentve: false, ok: 'a bizonyíték nem áll meg: ' + vad.ok };
    }
  }

  // ----- 2. MÁR MEGVAN? -----
  // Az azonosító a gondolat lenyomata, tehát ha már megvan, akkor BÁJTRA ugyanaz.
  // Ezért az ismételt mentés nem hiba, hanem semmit-nem-csinálás. (Ez teszi a hálózati
  // összefésülést triviálissá.)
  //
  // ⭐ 3.2: EZ MÁR NEM OLVASSA VÉGIG A TÁRAT. Eddig `tar.betolt()` volt itt, ezért minden
  // mentés ára a tár méretével nőtt — mérve: 100 000 eseménynél 495 ms EGYETLEN mentés,
  // vagyis N esemény beírása négyzetes. Most azonosító szerint kérdezünk, ami O(1).
  if (await tar.esemeny(esemeny.azonosito)) {
    console.log('esemenyMentese - VÉGE (már megvolt)');
    return { mentve: true, marMegvolt: true };
  }

  // ----- 2/b. ⭐⭐ D128: A MELLÉKELT TANÚSÍTVÁNY A JEGYZÉKBE — ha ezzel ment át (a tár még nem ismerte) -----
  let ujTanusitvany = esemeny.tanusitvany ? esemeny.keszulek : null;
  // ⭐ A lánc első eseményének tanúsítványa is a jegyzékbe (ha a tárnak van): az átmeneti tár eldobhatja az eseményt, a
  // tanúsítvány tudása ettől nem vész el.
  if (esemeny.tanusitvany && typeof tar.tanusitvanyFelvetele === 'function') await tar.tanusitvanyFelvetele(esemeny.tanusitvany);
  if (!esemeny.tanusitvany && typeof tar.tanusitvanyFelvetele === 'function' && !(await tarTanusitvanya(tar, esemeny.keszulek))) {
    const t = await mellekelt(esemeny.keszulek);
    if (t && await tar.tanusitvanyFelvetele(t)) ujTanusitvany = esemeny.keszulek;
  }

  // ----- 3. ELÁGAZÁS-KERESÉS: a kettős cselekvés leleplezése -----
  // Szintén célzott kérdés: elég a szerző láncának EGYETLEN pontját megnézni — oda
  // ütközhet be egy második esemény.
  // ⭐⭐ D128: a lánc a készüléké — két készülék azonos sorszáma nem ütközés.
  // ⭐⭐ D128 (①d): a kizárt készülék vágás utáni eseménye nem ütközik az örökös folytatásával (nem a szerző eseménye).
  const kizarasok = await tarKizarasai(tar, esemeny.szerzo);
  const ottLevok = (await tar.sorszamSzerint(lancKulcsa(esemeny), esemeny.sorszam)).filter((m) => !kizartE(m, kizarasok));
  const utkozo = kizartE(esemeny, kizarasok) ? undefined : ottLevok.find((meglevo) => elagazasE(meglevo, esemeny));

  // ----- 4. MENTÉS -----
  // Az elágazást is elmentjük! A két esemény EGYÜTT a bizonyíték (D17/D19) — ha az
  // egyiket eldobnánk, épp a bizonyítékot dobnánk el.
  // ⭐ D70: a tár mögött az ÍRÓ áll — neki mondjuk meg, ha ez a saját, most aláírt eseményünk.
  await tar.hozzafuz(esemeny, beallitas);

  // ----- 4/b. ⭐ D82: A BIZONYÍTÉK A VÁDOLT ESEMÉNYEIT IS HOZZA — azok is bejönnek -----
  // Az `Ellentmondas` a vádolt SAJÁT aláírt eseményeit hordozza (az elágazásnál a két ágat). Ha azokat
  // is bevesszük, minden gép, amelyik a bizonyítékot látja, MINDKÉT ágat látja — és a meglévő választás
  // (`elagazasokFeloldasa`: a kisebb azonosító) mindenhol ugyanaz lesz. *(Csak a vesztest kihagyni nem
  // elég: akinél csak az van meg, a nyertest nem ismeri — a villa előtti állapotot számolná.)*
  // ⚠️ Ugyanazon a kapun mennek át (semmiben nem bízunk), és beágyazott bizonyítékot nem bontunk tovább.
  if (esemeny.tipus === 'Ellentmondas') await bizonyitekEsemenyeinekMentese(tar, esemeny);

  if (utkozo) {
    console.warn('esemenyMentese - ELÁGAZÁS! Ugyanaz a szerző két eseményt írt alá ugyanarról a pontról', {
      szerzo: esemeny.szerzo,
      sorszam: esemeny.sorszam,
      egyik: utkozo.azonosito,
      masik: esemeny.azonosito
    });
    console.log('esemenyMentese - VÉGE (elmentve, de ELLENTMONDÁS)');
    return { mentve: true, elagazas: { egyik: utkozo, masik: esemeny }, ujTanusitvany };
  }

  console.log('esemenyMentese - VÉGE (elmentve)');
  return { mentve: true, ujTanusitvany };
}

/**
 * ⭐⭐ D128: egy készülék tanúsítványa a tárból — ha a tár tud ilyet (minden mai tár tud; egy régi, tanúsítvány nélküli
 * tárnál null, és akkor csak a lánc első eseménye mehet át).
 * @returns {Promise<Object|null>}
 */
export async function tarTanusitvanya(tar, keszulek) {
  if (typeof tar?.tanusitvany !== 'function') return null;
  // ⭐ Egy MÁSIK folyamat (az író, a második ablak) által beengedett tanúsítványt a készülék jegyzéke is tudja
  // (`tanusitvanyJegyzek.js` — a kapu oda is feljegyzi), ezért itt nem kell a tárat a fájlból frissíteni.
  return (await tar.tanusitvany(keszulek)) ?? null;
}

/**
 * ⭐⭐ D128: A KÍSÉRŐ TANÚSÍTVÁNY ADÓJA — egy küldés (egy csere, egy válasz) idejére: minden készülék ELSŐ küldött eseménye
 * mellé a tanúsítványát teszi (a burokba — `esemeny.js` `KISERO_MEZO`), ha az esemény nem a lánc első eseménye. A fogadó kapuja
 * ebből feljegyzi, a többi eseményhez már onnan veszi. `minden: true` — minden eseményhez (ahol a fogadó egyenként ellenőriz,
 * kapu nélkül: a kérelem és az összegzés válasza).
 * @param {Object} tar
 * @param {{minden?: boolean}} [beallitas]
 * @returns {Function} async (esemény) → esemény (a burokkal)
 */
export function kiseroAdo(tar, { minden = false } = {}) {
  const adott = new Set();
  return async (e) => {
    if (!e || typeof e !== 'object' || e.tanusitvany || e[KISERO_MEZO] || typeof e.keszulek !== 'string') return e;
    if (!minden && adott.has(e.keszulek)) return e;
    const t = await tarTanusitvanya(tar, e.keszulek);
    if (!t) return e;
    adott.add(e.keszulek);
    return kiseroval(e, t);
  };
}

/** Egy (a kapun már átment) `Ellentmondas` eseményben hordozott események — ugyanazon a kapun át. */
async function bizonyitekEsemenyeinekMentese(tar, bizonyitek) {
  for (const mezo of ['esemeny', 'masik', 'kovetkezo']) {
    const e = bizonyitek.adat?.[mezo];
    if (!e || typeof e !== 'object' || e.tipus === 'Ellentmondas') continue;
    const r = await esemenyMentese(tar, e);
    if (!r.mentve) console.warn('esemenyMentese - a bizonyíték eseménye nem jött be', { mezo, ok: r.ok });
  }
}

// ===================================
// LEKÉRDEZÉSEK
// ===================================

/**
 * Egy esemény lekérése az azonosítója alapján.
 * @param {Object} tar
 * @param {string} azonosito
 * @returns {Promise<Object|undefined>}
 */
export async function esemenyLekerese(tar, azonosito) {
  return tar.esemeny(azonosito);
}

/**
 * Egy LÁNC adott sorszámú eseményei (⭐⭐ D128: a lánc a készüléké — `lancKulcsa`).
 * (Rendes esetben legfeljebb egy — ha több, az elágazás.)
 * @param {Object} tar
 * @param {string} lanc - a lánc kulcsa (a készülék kulcsa)
 * @param {number} sorszam
 * @returns {Promise<Array<Object>>}
 */
export async function sorszamSzerint(tar, lanc, sorszam) {
  return tar.sorszamSzerint(lanc, sorszam);
}

/**
 * Egy LÁNC ÖSSZES eseménye, sorszám szerint növekvő sorrendben (⭐⭐ D128: egy készülék lánca).
 * @param {Object} tar
 * @param {string} lanc - a lánc kulcsa (a készülék kulcsa)
 * @returns {Promise<Array<Object>>}
 */
export async function sajatLancEsemenyei(tar, lanc) {
  const lista = (await tar.lancEsemenyei(lanc)).sort((a, b) => a.sorszam - b.sorszam);
  // ⭐⭐ D128 (①d, 9.10): a kizárt készülék vágás utáni eseményei nem a lánc részei — a láncot az örökös folytatja.
  const kizarasok = lista.length ? await tarKizarasai(tar, lista[0].szerzo) : new Map();
  return kizarasok.size ? lista.filter((e) => !kizartE(e, kizarasok)) : lista;
}

/**
 * ⭐⭐ D128: egy AZONOSSÁG minden eseménye — minden készülékéé (a tagság, a horgony, a profil az azonosságé).
 * ⚠️ Sorrend nélkül (két készülék sorszáma nem összevethető): a hívó szűr és rendez.
 * @param {Object} tar
 * @param {string} szerzo - az azonosság
 * @returns {Promise<Array<Object>>}
 */
export async function azonossagEsemenyei(tar, szerzo) {
  if (typeof tar.azonossagEsemenyei === 'function') return tar.azonossagEsemenyei(szerzo);
  return (await tar.betolt()).filter((e) => e.szerzo === szerzo);
}

/**
 * Egy koino ÖSSZES eseménye (az állapotszámításhoz).
 *
 * ⚠️ **EZ AZ EGYETLEN MŰVELET, AMI NEM SKÁLÁZIK — és ez tudatos.** Az `allapotSzamitasa`
 * tiszta függvény: azt számolja ki, amit kap. Kis koinoban ez a teljes halmaz, és úgy is
 * kell; nagyban viszont a hívó **szeletet** ad neki (`entitasEsemenyei`), és akkor ez a
 * függvény nem szerepel az útban.
 *
 * ⛔ **Új kódban ne ezt hívd** — kérdezz szeletet vagy láncot.
 *
 * @param {Object} tar
 * @param {string} koino
 * @returns {Promise<Array<Object>>}
 */
/**
 * ⭐⭐ D118 (③): a koino BEMENETE a koino-szabály szerint (`koinoLanc.js` — ②b) — a saját eseményei, a születések lánca
 * és az ősök vágás előtti eseményei. A koino képe ebből számol (`ketReteg.js`); szülő nélküli koinonál ugyanaz, mint a
 * `koinoEsemenyei`. ⚠️ Ugyanaz a végigolvasás, mint ott (lásd a fejlécét).
 * @returns {Promise<Array<Object>>}
 */
export async function koinoBemenete(tar, koino) {
  await tar.frissit?.();
  const minden = await tar.betolt();
  if (!azonositoAlaku(koino)) return minden.filter((e) => esemenyKoinoja(e) === koino);
  const { tartozik } = await koinoNezete(tar, koino);
  return minden.filter(tartozik);
}

export async function koinoEsemenyei(tar, koino) {
  // ⭐ Előbb amit MÁS folyamat fűzött a tárhoz (43. mérés) — különben a futó felület vagy
  // őrjárat elavult képet számolna. ⚠️ Nem minden tárnak van ilyenje (a próbák memóriás
  // tára egyetlen folyamaté), ezért feltételes.
  await tar.frissit?.();
  return (await tar.betolt()).filter((e) => esemenyKoinoja(e) === koino);
}

// ===================================
// A SZELET — egy entitás eseményei
// ===================================
//
// ✅ 3.2 ÓTA EZ CÉLZOTT KÉRDÉS. A 3.1-ben még `tar.betolt()`-tel ment, azzal a
// megjegyzéssel, hogy „ami itt most számít, az a HELYES KÉRDÉS — a megvalósítás mögötte
// kicserélhető". Így is lett: a tároló azóta **szelet szerint tartja nyilván** az
// eseményeket, és egyetlen hívó sem változott tőle. *(9. szabály: az illesztés az első
// naptól milliárdos, a megvalósítás mögötte lehet egyszerű — és cserélhető.)*

/**
 * Egy entitás (szelet) összes eseménye.
 *
 * A szelet-kulcs típus-független: `esemeny.entitas ?? esemeny.azonosito` — lásd az
 * `esemeny.js` `szelet()` függvényét.
 *
 * @param {Object} tar
 * @param {string} koino
 * @param {string} entitas
 * @returns {Promise<Array<Object>>}
 */
export async function entitasEsemenyei(tar, koino, entitas) {
  // ⭐ 3.2: célzott kérdés — a tároló szelet szerint tartja nyilván az eseményeket, tehát
  // ez már NEM olvassa végig a tárat. A koino-szűrés csak biztonsági öv (a fájl amúgy is
  // koinonként külön van).
  return (await tar.szeletEsemenyei(entitas)).filter((e) => esemenyKoinoja(e) === koino);
}

/**
 * Hányadik lesz a következő eseményem EZEN AZ ENTITÁSON?
 *
 * ⭐ MIÉRT KELL EZ? Mert szeletelt tárban a koino-szintű `sorszam` hézagjai NORMÁLISSÁ
 * válnak: ha csak azokat az eseményeket tárolom, amik az általam tartott entitásokra
 * vonatkoznak, akkor a szerző láncából jogosan hiányoznak darabok. Ezzel a hézag megszűnne
 * JEL lenni — pedig épp az volt a szelektív mutogatás nyoma.
 *
 * Az entitás-szintű sorszám visszaadja a jelet: az ENTITÁSON BELÜLI hézag újra gyanús, az
 * entitások közti pedig várt és ártalmatlan.
 *
 * @param {Object} tar
 * @param {string} koino
 * @param {string} lanc - ⭐⭐ D128: a lánc (a készülék) — az entitás-sorszám a lánc része, mint a sorszám
 * @param {string} entitas
 * @returns {Promise<number>}
 */
export async function kovetkezoEntitasSorszam(tar, koino, lanc, entitas) {
  const sajatjai = (await entitasEsemenyei(tar, koino, entitas))
    .filter((e) => lancKulcsa(e) === lanc);
  if (!sajatjai.length) return 1;
  return Math.max(...sajatjai.map((e) => e.entitasSorszam ?? 1)) + 1;
}

/**
 * ⭐ A HORGONY: pár IDEGEN esemény ebből a szeletből, amit már ismerünk.
 *
 * MIT OLD MEG? Az `ido` a szerző órája, tehát hazudható — egy visszadátumozott szavazat
 * beférhetne egy már lezárt döntésbe (`javaslatSzamitas.js` figyelmeztetése). Ha viszont az
 * eseményem hivatkozik egy MÁSIK ember eseményére, akkor bizonyíthatóan AZUTÁN keletkezett:
 * nem hivatkozhatnék olyasmire, ami akkor még nem létezett.
 *
 * ⚠️ AMIT NEM OLD MEG: aki semmit nem horgonyoz, arról továbbra sem tudjuk, mikor írt. A
 * horgony a hazugságot MEGDRÁGÍTJA és BIZONYÍTHATÓVÁ teszi, nem zárja ki — ugyanaz a szint,
 * amit a D42 bemondott összege ad, és ugyanaz a filozófia (D19).
 *
 * ⚠️ MIÉRT CSAK EBBŐL A SZELETBŐL? Mert a szeletelt tárban csak ezt látjuk biztosan — és
 * mert a döntés bemenete úgyis entitás-helyi. Egy másik szeletből vett horgonyt a másik gép
 * esetleg nem tudná ellenőrizni.
 *
 * @param {Object} tar
 * @param {string} koino
 * @param {string} entitas
 * @param {string} sajatSzerzo - az azonosságunk (a sajátjainkat kihagyjuk — ⭐⭐ D128: minden készülékünkét)
 * @param {number} [darab] - hány horgony (alap: 1 — ennyi elég a „azután" bizonyításához)
 * @returns {Promise<Array<string>>}
 */
export async function horgonyok(tar, koino, entitas, sajatSzerzo, darab = 1) {
  const idegenek = (await entitasEsemenyei(tar, koino, entitas))
    .filter((e) => e.szerzo !== sajatSzerzo);
  if (!idegenek.length) return [];

  // A LEGFRISSEBBEKET választjuk — azok kötik meg legszorosabban az időt. Az `ido` itt
  // csak RENDEZÉSRE szolgál (a horgony ereje az azonosítóból jön, nem az órából), ezért
  // ártalmatlan, hogy hazudható.
  return [...idegenek]
    .sort((a, b) => (b.ido - a.ido) || (a.azonosito < b.azonosito ? -1 : 1))
    .slice(0, darab)
    .map((e) => e.azonosito);
}

// ===================================
// A SAJÁT LÁNC VÉGE — a következő esemény helye
// ===================================

/**
 * ⭐⭐ D118 (⑤b): HOVA KERÜL a szerző új saját eseménye egy koinoban — a koinobeli LÁNCA végére (`koinoLanc.js`
 * `lancNezete`: a koino saját eseményei, és ha bekapcsolódott, a hozott előtag); a bekapcsolódásé a saját adatából (a szülőbeli
 * lánc-pontja után — a láncom ott még nem a gyermeké, a kapu ellenőrizte). ⛔ A nem bekapcsolódó szülőbeli múltja nem a
 * gyermekbeli lánca: az ott 1-ről indul (különben a tár legnagyobb sorszáma után folytatná, akármelyik koinoé — és ha a
 * múltja később érkezik, a két lánc azonos sorszámai elágazásnak látszanának). A művelet és az író (az ELAVULT) ezt hívja.
 * @param {Object} tar
 * @param {string} lancKulcs - ⭐⭐ D128: a saját lánc kulcsa (a készülékem kulcsa — `lancKulcsa`)
 * @param {string} koino
 * @param {string|null} [tipus]
 * @param {Object|null} [adat]
 * @returns {Promise<{elozo: string|null, sorszam: number}>}
 */
export async function ujSajatHelye(tar, lancKulcs, koino, tipus = null, adat = null) {
  if (tipus === 'Bekapcsolodas' && typeof adat?.lanc?.azonosito === 'string' && Number.isSafeInteger(adat.lanc.sorszam)) {
    return { elozo: adat.lanc.azonosito, sorszam: adat.lanc.sorszam + 1 };
  }
  // ⭐ A koino SZÜLETÉSE (új alakban a koino-mezője üres — a koino még nincs): a helyét a hívó adja a tárral — a gyermekéé a
  // létrehozó szülőbeli láncának vége után (`koino.js` `ujKoinoSzuletese` az ideiglenes tárba csak azt teszi), a szülő
  // nélkülié 1. ⛔ A koino láncán keresve semmit nem találna (mérve: a gyermek születése 1-es sorszámot kapott, és a
  // létrehozó hozott múltja nem jutott át a kapun).
  if (tipus === 'KoinoLetrehozas') return lancVege(tar, lancKulcs);
  const nezet = await lancNezete(tar, koino, lancKulcs);
  const lanc = (await sajatLancEsemenyei(tar, lancKulcs)).filter(nezet.tagja);
  if (!lanc.length) return { elozo: null, sorszam: 1 };
  const utolso = lanc[lanc.length - 1];
  return { elozo: utolso.azonosito, sorszam: utolso.sorszam + 1 };
}

/**
 * Megmondja, hova fűzzük a következő saját eseményt.
 *
 * @param {Object} tar
 * @param {string} lanc - ⭐⭐ D128: a lánc kulcsa (a készülék kulcsa)
 * @returns {Promise<{elozo: string|null, sorszam: number}>}
 */
export async function lancVege(tar, lanc) {
  console.log('lancVege - KEZDÉS', { lanc: lanc.slice(0, 8) + '…' });

  const esemenyek = await sajatLancEsemenyei(tar, lanc);
  if (esemenyek.length === 0) {
    console.log('lancVege - VÉGE (üres lánc, ez lesz az első)');
    return { elozo: null, sorszam: 1 };
  }

  const utolso = esemenyek[esemenyek.length - 1];
  console.log('lancVege - VÉGE', { utolsoSorszam: utolso.sorszam });
  return { elozo: utolso.azonosito, sorszam: utolso.sorszam + 1 };
}

// ===================================
// A LÁNC ÉPSÉGÉNEK ELLENŐRZÉSE
// ===================================

/**
 * Végigjárja egy szerző láncát, és megnézi, ép-e.
 *
 * Három dolgot néz:
 *   - HÉZAG: hiányzik-e egy sorszám (ilyenkor nem tudunk mindent — ez a hálózaton
 *     természetes állapot lesz, nem hiba);
 *   - ELÁGAZÁS: ugyanarra a sorszámra több esemény (ez CSALÁS, és bizonyított);
 *   - SZAKADÁS: az `elozo` nem a tényleges előző eseményre mutat.
 *
 * @param {Object} tar
 * @param {string} lanc - ⭐⭐ D128: a lánc kulcsa (a készülék kulcsa)
 * @returns {Promise<{ep: boolean, hosszu: number, hezagok: Array<number>, elagazasok: Array<number>, szakadasok: Array<number>}>}
 */
export async function lancEllenorzese(tar, lanc) {
  console.log('lancEllenorzese - KEZDÉS', { lanc: lanc.slice(0, 8) + '…' });

  const esemenyek = await sajatLancEsemenyei(tar, lanc);
  const hezagok = [];
  const elagazasok = [];
  const szakadasok = [];

  // Sorszám → események (rendesen egy, elágazásnál több)
  const sorszamonkent = new Map();
  for (const e of esemenyek) {
    if (!sorszamonkent.has(e.sorszam)) sorszamonkent.set(e.sorszam, []);
    sorszamonkent.get(e.sorszam).push(e);
  }

  const legnagyobb = esemenyek.length ? Math.max(...sorszamonkent.keys()) : 0;

  for (let sorszam = 1; sorszam <= legnagyobb; sorszam++) {
    const ittLevok = sorszamonkent.get(sorszam);

    if (!ittLevok) { hezagok.push(sorszam); continue; }
    if (ittLevok.length > 1) { elagazasok.push(sorszam); continue; }

    // Szakadás: az `elozo` a tényleges előző eseményre mutat-e?
    const e = ittLevok[0];
    const elozoek = sorszamonkent.get(sorszam - 1);
    if (sorszam === 1) {
      if (e.elozo !== null) szakadasok.push(sorszam);
    } else if (elozoek && elozoek.length === 1 && e.elozo !== elozoek[0].azonosito) {
      szakadasok.push(sorszam);
    }
  }

  const eredmeny = {
    ep: hezagok.length === 0 && elagazasok.length === 0 && szakadasok.length === 0,
    hosszu: legnagyobb,
    hezagok,
    elagazasok,
    szakadasok
  };

  console.log('lancEllenorzese - VÉGE', eredmeny);
  return eredmeny;
}
