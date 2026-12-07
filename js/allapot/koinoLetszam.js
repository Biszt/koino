// js/allapot/koinoLetszam.js

// Felelősség: ⭐⭐ D134 (K6 (A), Csaba, 2026-12-07): A KOINO LÉTSZÁMA — amit minden készülék UGYANÚGY elfogad. EGY hely, ahonnan a
// program (a parancssor képe — `koino.js`, és a lap képe — `pakli.js`) kérdezi, és ahová az ET-8 köt majd.
//
// ===== MIÉRT KELL =====
//
// Egy elfogadott általános egyezmény csak akkor kerül a koinonra (a közös tárhelyre), ha a TÁMOGATÓI legalább a koino létszámának
// `koinonTamogatas` %-a (K5 — `ketReteg.js` `koinonraKerul`). Csaba: *„néhány rossz akaró, el tudná árasztani, álltalános
// egyezményekkel, a koino-t.”* A koino teljes létszámát viszont egyetlen készülék sem tudja megszámolni (csak az ismert tagokat — 9.
// szabály: minden belépés a saját szeletében él), és a hír lassan terjed — a koinon pontja pedig az ÁLLAPOT része (D17: mindenki
// ugyanazt számolja). A közös számot az ET-8 (a köteg-gyökér és a konszenzus) napi véletlen köre írja majd alá, a létező pénz és a 2.
// lépcsősök száma mellett.
//
// ⛔ ADDIG ISMERETLEN (null) — és vele egyetlen általános egyezmény sem kerül a koinonra.
// ⚠️ CSAK PRÓBÁNAK: a `KOINO_PROBA_LETSZAM` környezeti változó (pozitív egész) megadja — mint a `KOINO_PROBANYELV` (D124): a koinon
// gépezete (a tömör alak, a darabok, a kosarak) így az ET-8 előtt is a valódi úton próbálható. Élesben senki nem állítja.
//
// ⛔ NEM a mag része: a mag a létszámot BEMENETKÉNT kapja (`haromFazis` `beallitas.koinoLetszam`), nem kérdez.
//
// Használják: koino.js (a kép, a `koinon` parancs, a tömör alak kiadása), js/allapot/pakli.js (a lap képe).

/**
 * A koino létszáma — ma ismeretlen (null); próbában a `KOINO_PROBA_LETSZAM`.
 * @returns {number|null}
 */
export function koinoLetszama() {
  const proba = Number(process.env.KOINO_PROBA_LETSZAM);
  if (Number.isSafeInteger(proba) && proba > 0) return proba;
  return null;
}
