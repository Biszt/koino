// js/allapot/nezetNyilatkozat.js

// Felelősség: ⭐⭐ D137 ③ (D137 9.): A NÉZET NYILATKOZATA és a NÉZET-FELÜLET VÁLTOZATAI — egy helyen, a program rétegében:
//   · a VÁLTOZATOK (`NEZET_FELULETEK`): változatonként a kérdések (a program és a lap együtt) — egy modul a nyilatkozatában megnevezett
//     változatot kapja; egy meglévő változat nem változik (D137 8.: nyilvános szerződés);
//   · a NYILATKOZAT a nézet kódjának LEGELEJÉN (`nezetNyilatkozata`) és az ellenőrzött alakja (`nyilatkozatAlakja` — a könyvtár
//     jegyzéke is ezzel ellenőriz).
//   · ⭐⭐ D137 ④ (D137 8., Csaba: „Igen, jöhet”): a kérdések a BEÉPÍTETT nézetekből nőnek — a síkidomé (`gyerekek`: egy ág gyerekei,
//     pontküszöbbel) és a pakli szűrői (`entitasok`: ág, típus, gondolattípus, kategória, pontküszöb). ⚠️ Az 1-es változat a 2026-12-16-i
//     újrakezdéssel lesz először nyilvános — addig bővült; utána új kérdés jöhet, egy meglévő kérdés (a mezői is) nem változik.
//
// ⚠️ Miért itt, és nem a `js/felulet/nezetFelulet.js`-ben? A könyvtár (`nezetKartya.js`) a modul nyilatkozatát tárolja és ellenőrzi, a
// program pedig a felületet nem importálhatja (felulet_terv 3. pont, 1. szabály — a kapu próbája nézi). A `nezetFelulet.js` innen
// továbbadja: a keret, a kliens és a válaszok alakja ott marad. Hálózatot és más modult nem importál.
//
// Használják: js/felulet/nezetFelulet.js (továbbadja), js/allapot/nezetKartya.js (a könyvtár alakja), koino.js (a nézetFelulet.js-en
// át), meres/nezetProba.js.

/** ⭐ A nézet-felület LEGÚJABB változata (NZ4): ha egyszer törik, egy új szám — és a régi tovább él (D137 8.–9., mint a D124). */
export const NEZET_FELULET = 1;

/** A kérdések, amiket a program válaszol (a lap a `fajl`-t és a `megnyit`-ot maga — `NEZET_LAP_KERDESEI`). */
export const NEZET_KERDESEK = Object.freeze(['koino', 'en', 'entitasok', 'gyerekek', 'szoveg']);
/** A kérdések, amiket a lap maga válaszol. */
export const NEZET_LAP_KERDESEI = Object.freeze(['fajl', 'megnyit']);

/**
 * ⭐⭐ D137 ③: A FELÜLET VÁLTOZATAI — amit a program ismer: változatonként a kérdések (a program és a lap együtt). Egy modul a
 * nyilatkozatában megnevezett változatot kapja (a kliens, a kérdések, a válaszok alakja). ⛔ Egy meglévő változat nem változik (D137 8.:
 * nyilvános szerződés) — új kérdés jöhet bele, egy meglévő kérdés alakja nem; ha mégis, új szám.
 */
export const NEZET_FELULETEK = Object.freeze({
  1: Object.freeze({ kerdesek: Object.freeze([...NEZET_KERDESEK, ...NEZET_LAP_KERDESEI]) })
});

/**
 * ⭐⭐ D137 ③: mit jelent egy kérdés (a bekapcsolás ablaka, a parancs és a leírás ezt mondja — a nézet nyilatkozata szerint).
 */
export const NEZET_KERDES_SZOVEGE = Object.freeze({
  koino: 'a koino nevét és szabályait',
  en: 'melyik a te kulcsod',
  entitasok: 'a koino kártyáit lapozva (szűrve is: ág, típus, kategória, pontküszöb) — a címüket, a helyüket a fában, a pontjaikat '
    + '(a tiédet is) és a javaslatok állását; ami hiányzik, azt a program elkéri, mint a paklinál',
  // ⭐⭐ D137 ④ (D137 7.–8.): a síkidom kérdése — ugyanazzal az adatgyűjtéssel
  gyerekek: 'egy kártya hajtásait (vagy a legfelső szintet) a pontjuk szerint, egy pontküszöb fölött; ha a készüléked nem ismeri mind, '
    + 'a program elkéri őket, mint a síkidomnál',
  szoveg: 'egy kártya szövegét',
  fajl: 'a kártyákhoz csatolt fájlokat (pl. a képeket)',
  megnyit: 'kérheti, hogy a lap megnyisson egy kártyát a pakliban (ott te cselekszel, nem a nézet)'
});

// ===================================
// ⭐⭐ D137 ③ (D137 9.): A NYILATKOZAT A FÁJL ELEJÉN
// ===================================
//
//   <!-- koino-nezet
//   {
//     "nev": "Naptár",
//     "felulet": 1,
//     "kerdesek": ["koino", "entitasok", "megnyit"]
//   }
//   -->
//   <!doctype html>
//   …
//
// ⭐ Egy HTML-megjegyzés (a böngésző semmit nem futtat és nem mutat belőle — a fájl önmagában is megnyitható), a LEGELEJÉN (csak üres
// hely előzheti meg), benne egy JSON-objektum, pontosan ezzel a három mezővel. ⛔ Szigorú: egy ismeretlen mező, egy ismeretlen
// kérdés, egy kétszer felsorolt kérdés megnevezett hiba — egy elírás ne maradjon csendben (egy AI-val írt nézetnél főleg nem).

/** A nyilatkozat jele (a megjegyzés első szava). */
export const NYILATKOZAT_JEL = 'koino-nezet';

/** A nyilatkozat (a megjegyzés) legfeljebb ennyi karakter. */
export const NYILATKOZAT_KORLAT = 4096;

/** A nézet neve a nyilatkozatban legfeljebb ennyi karakter (mint egy kártya címe a könyvtárban). */
export const NYILATKOZAT_NEV_KORLAT = 200;

const NYILATKOZAT_MEZOI = Object.freeze(['nev', 'felulet', 'kerdesek']);

/** A minta (a hibaüzenetek mondják — és a leírás). */
export const NYILATKOZAT_MINTA = '<!-- koino-nezet\n{ "nev": "A nézet neve", "felulet": ' + NEZET_FELULET
  + ', "kerdesek": ["koino", "entitasok"] }\n-->';

/**
 * ⭐ Egy nyilatkozat ellenőrzött alakja (egy objektumból — a fájlból olvasott, vagy a könyvtár jegyzékében tárolt). A kérdések a
 * változat sorrendjében (a kiírás így mindig ugyanaz).
 * @param {*} o
 * @returns {{nyilatkozat: {nev: string, felulet: number, kerdesek: Array<string>}}|{hiba: string}}
 */
export function nyilatkozatAlakja(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { hiba: 'A nyilatkozat egy JSON-objektum: { "nev": …, "felulet": …, "kerdesek": […] }.' };
  const idegen = Object.keys(o).filter((k) => !NYILATKOZAT_MEZOI.includes(k));
  if (idegen.length) {
    return { hiba: 'Ismeretlen mező a nyilatkozatban: ' + idegen.slice(0, 3).map((k) => '„' + String(k).slice(0, 40) + '”').join(', ')
      + ' — a nyilatkozat mezői: ' + NYILATKOZAT_MEZOI.join(', ') + '.' };
  }
  const nev = typeof o.nev === 'string' ? o.nev.trim() : '';
  if (!nev) return { hiba: 'A nyilatkozatból hiányzik a nézet neve („nev”).' };
  if (nev.length > NYILATKOZAT_NEV_KORLAT) return { hiba: 'A nézet neve túl hosszú (legfeljebb ' + NYILATKOZAT_NEV_KORLAT + ' karakter).' };
  if (!Number.isSafeInteger(o.felulet)) {
    return { hiba: 'A nyilatkozatból hiányzik, melyik nézet-felületre íródott („felulet” — egy egész szám, ma: ' + NEZET_FELULET + ').' };
  }
  const v = NEZET_FELULETEK[o.felulet];
  if (!v) {
    return { hiba: o.felulet > NEZET_FELULET
      ? 'Ez a nézet a nézet-felület ' + o.felulet + '. változatára íródott — ez a program legfeljebb a(z) ' + NEZET_FELULET
        + '.-et ismeri. Egy újabb program futtatja.'
      : 'A nézet-felület ' + o.felulet + '. változatát ez a program nem ismeri (ismert: ' + Object.keys(NEZET_FELULETEK).join(', ') + ').' };
  }
  if (!Array.isArray(o.kerdesek)) return { hiba: 'A nyilatkozatból hiányzik a kérdések listája („kerdesek” — pl. ["koino", "entitasok"]).' };
  const ismeretlen = o.kerdesek.filter((k) => !v.kerdesek.includes(k));
  if (ismeretlen.length) {
    return { hiba: 'Ismeretlen kérdés a nyilatkozatban: ' + ismeretlen.slice(0, 3).map((k) => '„' + String(k).slice(0, 40) + '”').join(', ')
      + ' — a nézet-felület ' + o.felulet + '. változatának kérdései: ' + v.kerdesek.join(', ') + '.' };
  }
  if (new Set(o.kerdesek).size !== o.kerdesek.length) return { hiba: 'A nyilatkozat egy kérdést kétszer sorol fel.' };
  return { nyilatkozat: { nev, felulet: o.felulet, kerdesek: v.kerdesek.filter((k) => o.kerdesek.includes(k)) } };
}

/**
 * ⭐⭐ D137 ③: A NYILATKOZAT a nézet kódjából — a fájl LEGELEJÉN álló `<!-- koino-nezet { … } -->` megjegyzés. Ha nincs, vagy hibás,
 * megnevezve (a hiba a mintát is mondja).
 * @param {string} kod - a nézet HTML-je (szövegként — `kodSzovege`)
 * @returns {{nyilatkozat: {nev: string, felulet: number, kerdesek: Array<string>}}|{hiba: string}}
 */
export function nezetNyilatkozata(kod) {
  const s = String(kod ?? '').replace(/^\uFEFF/, '');
  const eleje = s.search(/\S/);
  const minta = ' A fájl legelején ez kell (a nézet-felület leírása mondja el — „👁️ Nézetek” → „📄 Hogyan írj nézetet?”, vagy: '
    + 'node koino.js nezet leiras):\n' + NYILATKOZAT_MINTA;
  if (eleje < 0 || !s.startsWith('<!--', eleje)) {
    return { hiba: (s.includes('<!-- ' + NYILATKOZAT_JEL) ? 'A nyilatkozat nem a fájl LEGELEJÉN áll (csak üres hely előzheti meg — a <!doctype '
      + 'is utána jön).' : 'A fájl elején nincs nyilatkozat — így nem nézet.') + minta };
  }
  const nyito = s.slice(eleje + 4).match(/^\s*koino-nezet(?=[\s{])/);
  if (!nyito) return { hiba: 'A fájl első megjegyzése nem a nézet nyilatkozata (a jele: „' + NYILATKOZAT_JEL + '”).' + minta };
  const tol = eleje + 4 + nyito[0].length;
  const ig = s.indexOf('-->', tol);
  if (ig < 0) return { hiba: 'A nyilatkozat megjegyzése nincs lezárva (-->).' + minta };
  if (ig - eleje > NYILATKOZAT_KORLAT) return { hiba: 'A nyilatkozat túl hosszú (legfeljebb ' + NYILATKOZAT_KORLAT + ' karakter).' };
  let o;
  try {
    o = JSON.parse(s.slice(tol, ig));
  } catch (h) {
    return { hiba: 'A nyilatkozat nem érvényes JSON (' + String(h.message).slice(0, 120) + ').' + minta };
  }
  return nyilatkozatAlakja(o);
}
