// felulet/js/koinoMagyarazat.js

// Felelősség: ⭐⭐ D129 (③) — AZ ⓘ JELEK ÉS A BUBORÉK — koinos többlet, a prototípusban nincs ilyen.
//
// Csaba (2026-11-19): „az információk, egy "i" jelre kattínva, előjön egy értehtő magyarázat, arra a részre. ilyen i betüket, szinte
// minden hova rakni kéne, a menübe, az összes modal ősszes részéhez, az alsósáv is kapjon i betüt, meg a fejléc is”.
//
//   · A HELYEK (`MAGYARAZAT_HELYEK`): egy CSS-választó (és ha kell, a felirat eleje) → egy kézikönyv-név. ⛔ Az örökölt, a
//     prototípussal BÁJTRA azonos fájlokhoz nem nyúlunk (`meres/kapuProba.js`): a jelet a lap KIRAJZOLÁSA UTÁN tesszük a helyére —
//     egy figyelő (`MutationObserver`) minden változás után megnézi, hol hiányzik (ahogy a `koinoModalok.js` is a modálok köré
//     írja a koinos többletet).
//   · A BUBORÉK (MA1 (A)): az ⓘ mellett nyílik, egy érintéssel bezárul, nem takarja el az ablakot (telefonon a lap alján); a
//     tartalma a kézikönyvé (`/api/kezikonyv/bejegyzes` — a program alap-tartalma, vagy a közösség módosítása, MA5 (A)): a cím,
//     a szöveg (MA2 (B): részletes), a részei (rájuk koppintva a buborék azokat mutatja — így egy sáv egyetlen ⓘ-je is mindent
//     elmagyaráz), honnan jön a szöveg, a rajta lévő pontok, és „📖 A kézikönyvben” — a gomb a pakliban a bejegyzéshez ugrik, ahol
//     tudatpontot tehetsz rá és jobbat javasolhatsz (MA6 (A), MA7 (A)).
//
// ⭐ A lap csak rajzol (7. szabály): a szöveget a program adja.
//
// Használja: `index.html` (betöltéskor indul).

import Modal from './components/modals/Modal.js';
import SzovegMezoMegjelenito from './components/szoveg/SzovegMezoMegjelenito.js';
import { apiGet } from './utils/apiHelper.js';
import { aktivEntitasMentese } from './utils/authHelper.js';

// ===================================
// A HELYEK
// ===================================

/**
 * Hova kerül ⓘ: a választó (a dokumentumban), ha kell a felirat (`felirat` — az elem szövegének eleje; ha `cimke` is van, annak
 * a belső elemnek a szövege, pontos egyezéssel), a kézikönyv-név, és hogyan (`mod`): `elejere` / `vegere` — az elem belsejébe,
 * elölre / hátra; `utana` — az elem mögé (testvérként: gomb mellé); ⭐ `szovegutan` (2026-12-03, a nagy ⓘ-bővítés) — az elem első
 * szövege mögé: egy mezőt magába foglaló címkében (`<label>A címe<input></label>`) a felirat és a mező közé.
 * ⭐ A próba (`meres/kezikonyvProba.js`) nézi, hogy minden itteni név szerepel-e a program alap-tartalmában.
 */
// ⚠️ Csak a FŐ menü (`#hamburger-menu-kontener`): a kártyáknak is van menüjük ugyanazzal az elemmel, és néhány pontjuk ugyanúgy
// hangzik (pl. „Értesítési beállítások” — ott a kártyáé); azok a kártyák magyarázatai közé tartoznak.
const menuPont = (felirat, nev) => ({ hely: '#hamburger-menu-kontener .hamburger-menu-pont', cimke: '.hamburger-menu-pont__felirat',
  felirat, nev: 'kezikonyv/menu/' + nev, mod: 'vegere' });
// ⭐ D129 (④b): a KÁRTYA menüje — ugyanaz az elem, a kártya saját tartójában (a pontjai a kártyát és az ágát érintik). ⭐⭐ D138 ③: a
// koinó-kártya is az örökölt kártya (a ☰-ja ugyanabban a tartóban) — a pakli kártyáinak ⓘ-i NEM kerülnek rá (`:not`)
const kartyaMenuPont = (felirat, nev) => ({ hely: '.pakli-kartya:not(.koino-ter-kartya) .pakli-kartya__hamburger-kontener .hamburger-menu-pont',
  cimke: '.hamburger-menu-pont__felirat', felirat, nev: 'kezikonyv/kartya/menu/' + nev, mod: 'vegere' });
// ⭐⭐ D138 ③: a KOINÓ-KÁRTYA menüje (a tér egy koinójának ☰-ja) — a koino egészére vonatkozó pontok; ahol ugyanaz az ablak nyílik,
// mint máshonnan, a bejegyzés is ugyanaz. ⭐⭐ D138 ⑤: a lap koinójának ☰-ja az alsó sávból (a koino neve — `koinoSavMenu.js`) UGYANEZ a
// menü — ugyanazok a pontok, ugyanazok az ⓘ-k.
const KOINO_MENU = ':is(.koino-ter-kartya, #koino-sav-menu-kontener)';
const koinoMenuPont = (felirat, nev) => ({ hely: KOINO_MENU + ' .hamburger-menu-pont', cimke: '.hamburger-menu-pont__felirat',
  felirat, nev: 'kezikonyv/ter/kartya/menu/' + nev, mod: 'vegere' });
// ⭐⭐ D138 ④: a TÉR menüje (a tér ☰-ja az alsó sávban, a fő menü helyén) — a készülék pontjai
const terMenuPont = (felirat, nev) => ({ hely: '#ter-menu-kontener .hamburger-menu-pont', cimke: '.hamburger-menu-pont__felirat',
  felirat, nev: 'kezikonyv/ter/menu/' + nev, mod: 'vegere' });

export const MAGYARAZAT_HELYEK = Object.freeze([
  // ----- a menü: a panel tetején a menü egésze, és minden pontja (a gomb végén — a kattintása a menüpontot nem indítja) -----
  { hely: '#hamburger-menu-kontener .hamburger-menu-panel', nev: 'kezikonyv/menu', mod: 'elejere' },
  // (⭐⭐ D135: a „Síkidom nézet” és a „Világtérkép” a „👁️ Nézetek” ablakba költözött — a bejegyzésük a nézeteké alá. ⭐⭐ D138 ④: a koino
  // egészének pontjai a koinó-kártya ☰-jába, „A program ezen a készüléken…” a tér ☰-jába költözött — a bejegyzésük a téré alá)
  { hely: '#hamburger-menu-kontener .hamburger-menu-pont', cimke: '.hamburger-menu-pont__felirat', felirat: 'A tér — a koinoim',
    nev: 'kezikonyv/ter', mod: 'vegere' },
  menuPont('Keresés', 'kereses'), menuPont('Struktúra nézet', 'struktura'), menuPont('Rendezés', 'rendezes'), menuPont('Nézetek…', 'nezetek'),
  menuPont('Értesítések', 'ertesitesek'), menuPont('Értesítési beállítások', 'ertesitesi-beallitasok'),
  menuPont('Új gondolat létrehozása', 'uj-gondolat'), menuPont('Új kategória létrehozása', 'uj-kategoria'),
  menuPont('Új gondolat típus létrehozása', 'uj-gondolattipus'), menuPont('Új nézet…', 'uj-nezet'),
  menuPont('Meghívóim', 'meghivoim'), menuPont('Készülékeim', 'keszulekeim'), menuPont('Tudatpontok', 'tudatpontok'),
  menuPont('eember beállítások', 'eember-beallitasok'),
  // ----- ⭐⭐ D138 ④ a TÉR menüje: a panel tetején a menü egésze, és minden pontja; a „Rendezés a téren” ablak címe -----
  { hely: '#ter-menu-kontener .hamburger-menu-panel', nev: 'kezikonyv/ter/menu', mod: 'elejere' },
  terMenuPont('Rendezés a téren…', 'rendezes'), terMenuPont('Új koino…', 'uj-koino'),
  terMenuPont('Csatlakozás egy koinohoz…', 'csatlakozas'), terMenuPont('Társak…', 'tarsak'),
  terMenuPont('A program ezen a készüléken…', 'program'), terMenuPont('A program törlése erről a készülékről…', 'eltavolitas'),
  terMenuPont('A program frissítése…', 'frissites'),   // ⭐⭐ D139
  { hely: '.modal-cim', felirat: '↕️ Rendezés a téren', nev: 'kezikonyv/ter/menu/rendezes', mod: 'vegere' },
  // ----- a fejléc: a belépő sávja, az állapot-sor (⭐⭐ D138 ④: a tér sávja megszűnt) -----
  { hely: '#belepes-sav', nev: 'kezikonyv/fejlec/belepes', mod: 'elejere' },
  { hely: '#allapot', nev: 'kezikonyv/fejlec/allapot', mod: 'elejere' },
  // ----- az alsó sáv: egyetlen ⓘ a sáv elején (telefonon egy sor — a részei a buborékból nyílnak) -----
  { hely: '.also-sav__infok', nev: 'kezikonyv/also-sav', mod: 'elejere' },
  // ----- ⭐ D129 (④b) a kártyák: EGY ⓘ a számsor elején (a kártya egésze — a részei, a pakli is, a buborékból), a fülsáv, a
  // szavazás és a különválás, a kártya menüje (a panel tetején és minden pontján) -----
  { hely: '.pakli-kartya__ikon-sor--tudatpont', nev: 'kezikonyv/kartya', mod: 'elejere' },
  { hely: '.kartya-fulsav__sav', nev: 'kezikonyv/kartya/fulek', mod: 'vegere' },
  { hely: '.szavazas-ful__bevezeto', nev: 'kezikonyv/kartya/szavazas', mod: 'vegere' },
  { hely: '.szavazas-ful__kulonvalas-kerdes', nev: 'kezikonyv/kartya/szavazas/kulonvalas', mod: 'vegere' },
  { hely: '.pakli-kartya:not(.koino-ter-kartya) .pakli-kartya__hamburger-kontener .hamburger-menu-panel', nev: 'kezikonyv/kartya/menu',
    mod: 'elejere' },
  // ----- ⭐⭐ D138 ③ a KOINÓ-KÁRTYA (a tér): EGY ⓘ a számai elején (a kártya egésze — a részei a buborékból), a ☰ panel tetején és
  // minden pontján; a két saját ablaka (a címe mellett), a Részletek családfája és „Csatlakozom…” gombja -----
  { hely: '.koino-ter-kartya__szamok', nev: 'kezikonyv/ter/kartya', mod: 'elejere' },
  { hely: KOINO_MENU + ' .hamburger-menu-panel', nev: 'kezikonyv/ter/kartya/menu', mod: 'elejere' },
  koinoMenuPont('Részletek…', 'reszletek'), koinoMenuPont('Az őrjárat…', 'orjarat'),
  koinoMenuPont('Új gyermek-koino (koino-verzió)…', 'koino-verzio'), koinoMenuPont('Bekapcsolódom ide…', 'bekapcsolodas'),
  koinoMenuPont('Az egész koino felderítése…', 'felderites-egesz'), koinoMenuPont('Felderítések', 'felderitesek'),
  // (a törlés ablaka ugyanaz, mint a tér ☰-jából — csak ez a koino van előre kiválasztva: egy bejegyzés)
  { ...koinoMenuPont('Törlés erről a készülékről…', ''), nev: 'kezikonyv/ter/menu/eltavolitas' },
  { hely: '.modal-cim', felirat: 'ℹ️ Részletek — ', nev: 'kezikonyv/ter/kartya/menu/reszletek', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '🛰 Az őrjárat — ', nev: 'kezikonyv/ter/kartya/menu/orjarat', mod: 'vegere' },
  { hely: '.koino-ter-reszletek__csalad-sor:first-child', nev: 'kezikonyv/ter/kartya/menu/reszletek/csalad', mod: 'vegere' },
  { hely: '.koino-ter-reszletek__csatlakozom', nev: 'kezikonyv/ter/menu/csatlakozas', mod: 'vegere' },
  kartyaMenuPont('Értesítések', 'ertesitesek'), kartyaMenuPont('Tudatpontok', 'tudatpontok'),
  kartyaMenuPont('Részvételi beállítások', 'reszveteli-beallitasok'), kartyaMenuPont('Keresés', 'kereses'),
  kartyaMenuPont('Struktúra nézet', 'struktura'), kartyaMenuPont('Síkidom nézet', 'sikidom'),
  kartyaMenuPont('Világtérkép', 'vilagterkep'), kartyaMenuPont('Rendezés', 'rendezes'),
  kartyaMenuPont('Új gondolat létrehozása ebből', 'uj-gondolat'), kartyaMenuPont('Új alkategória létrehozása', 'uj-alkategoria'),
  kartyaMenuPont('Szerkesztési javaslat létrehozása', 'javaslat'), kartyaMenuPont('Tudatpont módosítás', 'tudatpont-modositas'),
  kartyaMenuPont('Általános javaslat létrehozása', 'altalanos-javaslat'),   // ⭐⭐ D134 (②c)
  kartyaMenuPont('Részletes adatok', 'reszletes-adatok'), kartyaMenuPont('Küszöb érték javaslat', 'kuszob-ertek-javaslat'),
  kartyaMenuPont('Értesítési beállítások', 'ertesitesi-beallitasok'), kartyaMenuPont('Felderítés…', 'felderites'),
  // ----- ⭐ D129 (④c) az ablakok: az ablak CÍME mellett egy ⓘ. Ahol a menüpont ⓘ-je már elmondja az ablakot, az ablaké UGYANARRA a
  // bejegyzésre mutat (egy magyarázat egy dologról — a közösség egy helyen javítja). Az örökölt ablakot a tartalma jelöli
  // (`:has(...)` — a kártyáról nyitott, ágra szűkített változat is), a koinosat a címe. -----
  { hely: '.modal-panel:has(.kereses-modal) .modal-cim', nev: 'kezikonyv/menu/kereses', mod: 'vegere' },
  { hely: '.modal-panel:has(.struktura-modal) .modal-cim', nev: 'kezikonyv/menu/struktura', mod: 'vegere' },
  // ⚠️ a Síkidom ablaka a címét elrejti (teljes képernyő) — az ⓘ a súgó-sor elején áll (a böngészős kipróbálás lelete)
  { hely: '.sikidom-modal__sugo', nev: 'kezikonyv/menu/nezetek/sikidom', mod: 'elejere' },
  { hely: '.modal-panel:has(.rendezes-modal) .modal-cim', nev: 'kezikonyv/menu/rendezes', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '👁️ Nézetek', nev: 'kezikonyv/menu/nezetek', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '👁️ Nézet bekapcsolása', nev: 'kezikonyv/menu/nezetek', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '👁️ Új nézet', nev: 'kezikonyv/menu/uj-nezet', mod: 'vegere' },
  // ⭐⭐ D137 ②: a saját nézet ablaka
  { hely: '.modal-cim', felirat: '👁️ Saját nézet', nev: 'kezikonyv/menu/nezetek/sajat', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '📄 Hogyan írj nézetet?', nev: 'kezikonyv/menu/nezetek/leiras', mod: 'vegere' },
  // ⭐⭐ D134 (②c): az általános javaslat ablaka — a címnél a menüpont bejegyzése, a mezőknél a sajátjuk, a kezdő pontnál a közös
  { hely: '.modal-cim', felirat: '📢 Általános javaslat', nev: 'kezikonyv/kartya/menu/altalanos-javaslat', mod: 'vegere' },
  { hely: '.koino-altalanos label.koino-altalanos__mezo:has([data-mezo="allaspont"])', nev: 'kezikonyv/kartya/menu/altalanos-javaslat/allaspont', mod: 'szovegutan' },
  { hely: '.koino-altalanos label.koino-altalanos__mezo:has([data-mezo="indoklas"])', nev: 'kezikonyv/kartya/menu/altalanos-javaslat/indoklas', mod: 'szovegutan' },
  { hely: '.koino-altalanos label.koino-altalanos__mezo:has([data-mezo="pont"])', nev: 'kezikonyv/ablak/kezdo-tudatpont', mod: 'szovegutan' },
  { hely: '.koino-altalanos button[data-muvelet="megerosites"]', nev: 'kezikonyv/kartya/menu/altalanos-javaslat/bekuldom', mod: 'utana' },
  // ----- ⭐ D129 (④c 2a) a létrehozó ablakok: a címnél a menüpont bejegyzése — CSAK létrehozáskor (a küszöb-szakasz látszik; a
  // gondolat ablakának módosító módja is van) —, és a közös részek: a szerkesztő, a küszöbök, a kezdő tudatpont -----
  { hely: '.modal-panel:has(#gondolat-modal-form #kuszob-mezok-szakasz:not([hidden])) .modal-cim', nev: 'kezikonyv/menu/uj-gondolat', mod: 'vegere' },
  { hely: '.modal-panel:has(#kategoria-kuszob-szakasz:not([hidden])) .modal-cim', nev: 'kezikonyv/menu/uj-kategoria', mod: 'vegere' },
  { hely: '.modal-panel:has(#gondolatTipus-kuszob-szakasz:not([hidden])) .modal-cim', nev: 'kezikonyv/menu/uj-gondolattipus', mod: 'vegere' },
  // (a blokktípusok sorának elején — az eszköztár maga sorok oszlopa: oda téve külön sort kapott volna)
  { hely: '.szoveg-szerkeszto .eszkoztar-sav--tipusok', nev: 'kezikonyv/ablak/szerkeszto', mod: 'elejere' },
  { hely: '.t-modal-kuszob-cim', nev: 'kezikonyv/ablak/kuszobok', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="kezdo-tudatpont"]', nev: 'kezikonyv/ablak/kezdo-tudatpont', mod: 'vegere' },
  { hely: 'label.javaslat-modal__cimke[for="javaslat-kezdo-tudatpont"]', nev: 'kezikonyv/ablak/kezdo-tudatpont', mod: 'vegere' },
  // ----- ⭐ D129 (④c 2b) a javaslat ablaka: a bevezető mondatnál az ablak egésze, a művelet-gombokban a felirat mellett a művelet
  // (az ⓘ kattintása a gombot nem nyomja meg) -----
  { hely: '.javaslat-modal__bevezeto', nev: 'kezikonyv/ablak/javaslat', mod: 'vegere' },
  { hely: '.javaslat-modal__tipus-gomb[data-tipus="Torles"] .javaslat-modal__tipus-gomb-felirat', nev: 'kezikonyv/ablak/javaslat/torles', mod: 'vegere' },
  { hely: '.javaslat-modal__tipus-gomb[data-tipus="Modositas"] .javaslat-modal__tipus-gomb-felirat', nev: 'kezikonyv/ablak/javaslat/modositas', mod: 'vegere' },
  { hely: '.javaslat-modal__tipus-gomb[data-tipus="Athelyezes"] .javaslat-modal__tipus-gomb-felirat', nev: 'kezikonyv/ablak/javaslat/athelyezes', mod: 'vegere' },
  { hely: '.javaslat-modal__tipus-gomb[data-tipus="Egyesites"] .javaslat-modal__tipus-gomb-felirat', nev: 'kezikonyv/ablak/javaslat/egyesites', mod: 'vegere' },
  { hely: '.javaslat-modal__tipus-gomb[data-tipus="Csomag"] .javaslat-modal__tipus-gomb-felirat', nev: 'kezikonyv/ablak/javaslat/csomag', mod: 'vegere' },
  // ----- ⭐ D129 (④c 2c) a döntés ablakai: a címnél a kártya-menü pontjának bejegyzése (az érték javaslatnál a küszöbök is), a
  // Részletek al-ablakai külön -----
  { hely: '.modal-panel:has(.ertek-javaslat-modal) .modal-cim', nev: 'kezikonyv/kartya/menu/kuszob-ertek-javaslat', mod: 'vegere' },
  { hely: '.modal-panel:has(#tudatpont-ertek) .modal-cim', nev: 'kezikonyv/kartya/menu/tudatpont-modositas', mod: 'vegere' },
  { hely: '.modal-panel:has(.szerepvalaszto) .modal-cim', nev: 'kezikonyv/kartya/menu/reszveteli-beallitasok', mod: 'vegere' },
  { hely: '.modal-panel:has(.reszletek-modal) .modal-cim', nev: 'kezikonyv/kartya/menu/reszletes-adatok', mod: 'vegere' },
  { hely: '.modal-panel:has(.hozzajarulok-modal) .modal-cim', nev: 'kezikonyv/ablak/hozzajarulok', mod: 'vegere' },
  { hely: '.modal-panel:has(.ertek-eloszlas-modal) .modal-cim', nev: 'kezikonyv/ablak/eloszlas', mod: 'vegere' },
  // ----- ⭐ D129 (④c 3) a fiókod ablakai: a címnél a menüpont bejegyzése (a kártyáról nyitott, ágra szűkített változatnál is) -----
  { hely: '.modal-panel:has(#tudatpontok-szabad) .modal-cim', nev: 'kezikonyv/menu/tudatpontok', mod: 'vegere' },
  { hely: '.modal-panel:has(#ertesitesek-lista) .modal-cim', nev: 'kezikonyv/menu/ertesitesek', mod: 'vegere' },
  { hely: '.modal-panel:has(#ertesites-beallitas-mezok) .modal-cim', nev: 'kezikonyv/menu/ertesitesi-beallitasok', mod: 'vegere' },
  { hely: '.modal-panel:has(#meghivo-info) .modal-cim', nev: 'kezikonyv/menu/meghivoim', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '📝 Az adataid', nev: 'kezikonyv/menu/eember-beallitasok', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '⚙️ eember beállítások', nev: 'kezikonyv/menu/eember-beallitasok', mod: 'vegere' },
  // ----- ⭐⭐ A NAGY ⓘ-BŐVÍTÉS (2026-12-03 — Csaba: „minden opció mellett lenne i betü, az összes modalt bele értve”;
  // `docs/magyarazat_bovites.md`): minden választás és mező a saját bejegyzésével, az ablakénak gyermekeként (a két lépéses
  // választásnál az első gombján). A1 — a program ablaka (a visszaút a telepítés ablakában is ugyanez) -----
  { hely: '.koino-telepites button[data-muvelet="vissza"]', nev: 'kezikonyv/ter/menu/program/vissza', mod: 'vegere' },
  { hely: '.koino-telepites button[data-muvelet="frissites-urlap"]', nev: 'kezikonyv/ter/menu/program/frissites', mod: 'vegere' },
  { hely: '.koino-telepites label.koino-csatlakozas__mezo:has(input[name="frissitesCim"])', nev: 'kezikonyv/ter/menu/program/frissites/cim', mod: 'szovegutan' },
  { hely: '.koino-telepites label.koino-csatlakozas__mezo:has(input[name="frissitesLeiras"])', nev: 'kezikonyv/ter/menu/program/frissites/leiras', mod: 'szovegutan' },
  { hely: '.koino-telepites label.koino-csatlakozas__mezo:has(input[name="frissitesPont"])', nev: 'kezikonyv/ter/menu/program/frissites/pont', mod: 'szovegutan' },
  { hely: '.koino-telepites h3.koino-telepites__alcim', felirat: '🛠 A saját változatod', nev: 'kezikonyv/ter/menu/program/sajat-valtozat', mod: 'vegere' },
  { hely: '.koino-telepites button[data-muvelet="masolat"]', nev: 'kezikonyv/ter/menu/program/sajat-valtozat/masolat', mod: 'vegere' },
  { hely: '.koino-telepites button[data-muvelet="masolat-megerosites"]', nev: 'kezikonyv/ter/menu/program/sajat-valtozat/uj-masolat', mod: 'vegere' },
  { hely: '.koino-telepites .koino-parancs__masol', nev: 'kezikonyv/ter/menu/program/sajat-valtozat/ai-mondat', mod: 'vegere' },
  { hely: '.koino-telepites button[data-muvelet="ujranez"]', nev: 'kezikonyv/ter/menu/program/sajat-valtozat/ujranez', mod: 'vegere' },
  { hely: '.koino-telepites label:has(input[data-mezo="proba"])', nev: 'kezikonyv/ter/menu/program/sajat-valtozat/gyors-probak', mod: 'vegere' },
  { hely: '.koino-telepites button[data-muvelet="kiprobal-elso"]', nev: 'kezikonyv/ter/menu/program/sajat-valtozat/kiprobalas', mod: 'vegere' },
  // ----- A2 — a telepítés a kártyáról -----
  { hely: '.koino-telepites button[data-muvelet="megerosites"]', nev: 'kezikonyv/ablak/telepites/telepitem', mod: 'vegere' },
  // ⛔ (a bővítés vége, mérve) a kérés után a gomb LETILTOTT („⏳ a kód kérve”) — a benne ülő ⓘ kattintását a böngésző elnyelné: mögötte
  { hely: '.koino-telepites .koino-torzs-kerheto', nev: 'kezikonyv/ablak/telepites/kod-elhozasa', mod: 'utana' },
  // ----- A3 — a csatlakozás (az „adataim” és a „társak” gomb a meglévő bejegyzésükre: egy dolog egy helyen); az őrjárat kézi
  // indítása (a tér kártyáján is) -----
  { hely: '.koino-csatlakozas label.koino-csatlakozas__mezo:has(input[name="koino"])', nev: 'kezikonyv/ter/menu/csatlakozas/meghivo', mod: 'szovegutan' },
  { hely: '.modal-panel:has(input[name="koino"]) label.koino-csatlakozas__mezo:has(input[name="becenev"])', nev: 'kezikonyv/ter/menu/csatlakozas/becenev', mod: 'szovegutan' },
  { hely: '.koino-csatlakozas button[data-muvelet="csatlakozom"]', nev: 'kezikonyv/ter/menu/csatlakozas/csatlakozom', mod: 'vegere' },
  { hely: '.koino-csatlakozas button[data-muvelet="adatok"]', nev: 'kezikonyv/menu/eember-beallitasok', mod: 'vegere' },
  { hely: '.koino-csatlakozas button[data-muvelet="tarsak"]', nev: 'kezikonyv/ter/menu/tarsak', mod: 'vegere' },
  { hely: '.koino-orjarat--nem + .koino-parancs .koino-parancs__masol', nev: 'kezikonyv/fogalom/orjarat/inditas', mod: 'vegere' },
  // ----- A4 — az új koino (az ablakot a profil-jelölője ismeri fel: a „nev” és a „becenev” mező más ablakban is van) -----
  { hely: '.modal-panel:has(input[name="profil"]) label.koino-csatlakozas__mezo:has(input[name="nev"])', nev: 'kezikonyv/ter/menu/uj-koino/nev', mod: 'szovegutan' },
  { hely: '.modal-panel:has(input[name="profil"]) label.koino-csatlakozas__mezo:has(input[name="leiras"])', nev: 'kezikonyv/ter/menu/uj-koino/leiras', mod: 'szovegutan' },
  { hely: '.modal-panel:has(input[name="profil"]) label.koino-csatlakozas__mezo:has(input[name="becenev"])', nev: 'kezikonyv/ter/menu/uj-koino/becenev', mod: 'szovegutan' },
  { hely: '.koino-csatlakozas label:has(input[name="profil"])', nev: 'kezikonyv/ter/menu/uj-koino/profil', mod: 'vegere' },
  { hely: '.koino-csatlakozas button[data-muvelet="letrehoz"]', nev: 'kezikonyv/ter/menu/uj-koino/letrehozom', mod: 'vegere' },
  // ----- A5 — a társak (a lista sorainál csak az elsőn — ugyanaz a bejegyzés) -----
  { hely: '.koino-tars:first-child button[data-muvelet="levesz"]', nev: 'kezikonyv/ter/menu/tarsak/levetel', mod: 'vegere' },
  { hely: '.koino-csatlakozas label.koino-csatlakozas__mezo:has(input[name="hoszt"])', nev: 'kezikonyv/ter/menu/tarsak/cim', mod: 'szovegutan' },
  { hely: '.koino-csatlakozas label.koino-csatlakozas__mezo:has(input[name="port"])', nev: 'kezikonyv/ter/menu/tarsak/port', mod: 'szovegutan' },
  { hely: '.modal-panel:has(input[name="hoszt"]) label.koino-csatlakozas__mezo:has(input[name="nev"])', nev: 'kezikonyv/ter/menu/tarsak/nev', mod: 'szovegutan' },
  { hely: '.koino-csatlakozas button[data-muvelet="felvesz"]', nev: 'kezikonyv/ter/menu/tarsak/felveszem', mod: 'vegere' },
  // ----- A6 — a bekapcsolódás (az „elhagyom” jelölők közül csak az elsőn) -----
  { hely: '.koino-bekapcsolodas-sor__allas', nev: 'kezikonyv/ter/kartya/menu/bekapcsolodas/keret', mod: 'vegere' },
  { hely: '.koino-bekapcsolodas-sor__pontok li:first-child label', nev: 'kezikonyv/ter/kartya/menu/bekapcsolodas/elhagyom', mod: 'vegere' },
  { hely: '.koino-bekapcsolodas-sor button[data-muvelet="megerosites"]', nev: 'kezikonyv/ter/kartya/menu/bekapcsolodas/bekapcsolodom', mod: 'utana' },
  { hely: '.koino-bekapcsolodas-sor button[data-muvelet="ter"]', nev: 'kezikonyv/ter', mod: 'vegere' },
  // ----- A7 — az új koino-verzió: a három mező, a szabályok (a csoport címénél és egyenként), a létrehozás -----
  { hely: '.koino-verzio-urlap label.koino-verzio-urlap__mezo:has([data-mezo="nev"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/nev', mod: 'szovegutan' },
  { hely: '.koino-verzio-urlap label.koino-verzio-urlap__mezo:has([data-mezo="leiras"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/leiras', mod: 'szovegutan' },
  { hely: '.koino-verzio-urlap label.koino-verzio-urlap__mezo:has([data-mezo="pont"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/pont', mod: 'szovegutan' },
  { hely: '.koino-verzio-urlap__szabalyok legend', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok', mod: 'vegere' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="tudatpontKeret"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/tudatpont-keret', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="kategoriaKorlat"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/kategoria-korlat', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="tanusitasKell"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/tanusitas', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="felhatalmazasKell"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/felhatalmazas', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="koinonPeldany"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/koinon-peldany', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="elfogadasiKuszob"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/elfogadasi-kuszob', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="reszveteliKuszob"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/reszveteli-kuszob', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="minimumDontesiIdo"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/min-dontesi-ido', mod: 'szovegutan' },
  { hely: 'label.koino-verzio-urlap__szabaly:has([data-szabaly="maximumDontesiIdo"])', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/szabalyok/max-dontesi-ido', mod: 'szovegutan' },
  { hely: '.koino-verzio-urlap button[data-muvelet="megerosites"]', nev: 'kezikonyv/ter/kartya/menu/koino-verzio/letrehozom', mod: 'utana' },
  { hely: '.koino-verzio-urlap button[data-muvelet="ter"]', nev: 'kezikonyv/ter', mod: 'vegere' },
  // ----- A8 — a koino-verzió és a programfrissítés kártyájának „🧬 Kód” füle (a fájlok listájából az elsőn) -----
  { hely: '.koino-kod .koino-kod__allas', nev: 'kezikonyv/kartya/kod', mod: 'vegere' },
  { hely: '.koino-kod__lista li:first-child .koino-kod__fajl', nev: 'kezikonyv/kartya/kod/fajl', mod: 'vegere' },
  { hely: '.koino-kod__telepites button[data-muvelet="telepites"]', nev: 'kezikonyv/kartya/kod/telepites', mod: 'vegere' },
  { hely: '.koino-kod__keres .koino-torzs-kerheto', nev: 'kezikonyv/ablak/telepites/kod-elhozasa', mod: 'utana' },
  // ----- A9 — a nézetek: a kártya „👁️ Kód” füle, a „👁️ Nézetek” lista (⚠️ itt MINDEN sor gombjai — a gombok soronként
  // mások, az állásuk szerint), a bekapcsolás „▶ Megnyitás most”-ja, az új nézet ablaka -----
  { hely: '.koino-nezet button[data-muvelet="megnyit"]', nev: 'kezikonyv/menu/nezetek/megnyitas', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="megnyit"]', nev: 'kezikonyv/menu/nezetek/megnyitas', mod: 'vegere' },
  { hely: '.koino-nezet button[data-muvelet="be"]', nev: 'kezikonyv/menu/nezetek/bekapcsolas', mod: 'vegere' },
  { hely: '.koino-nezet-ablak:has(.koino-nezet__siker) button[data-muvelet="bekapcsol"]', nev: 'kezikonyv/menu/nezetek/bekapcsolas', mod: 'vegere' },
  { hely: '.koino-nezet button[data-muvelet="ki"]', nev: 'kezikonyv/menu/nezetek/kikapcsolas', mod: 'vegere' },
  { hely: '.koino-nezet button[data-muvelet="ker"]', nev: 'kezikonyv/menu/nezetek/kod-keres', mod: 'vegere' },
  { hely: '.koino-nezet__kod summary', nev: 'kezikonyv/menu/nezetek/kod', mod: 'vegere' },
  // ⭐⭐ D135: a „👁️ Nézetek” ablak programmal jött nézetei (a sor címénél) és az „☆ Alapértelmezett” gomb (minden soron)
  { hely: '.koino-nezet-ablak .koino-nezet__elem[data-nezet="pakli"] strong', nev: 'kezikonyv/menu/nezetek/pakli', mod: 'vegere' },
  { hely: '.koino-nezet-ablak .koino-nezet__elem[data-nezet="sikidom"] strong', nev: 'kezikonyv/menu/nezetek/sikidom', mod: 'vegere' },
  { hely: '.koino-nezet-ablak .koino-nezet__elem[data-nezet="vilagterkep"] strong', nev: 'kezikonyv/menu/nezetek/vilagterkep', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="alap"]', nev: 'kezikonyv/menu/nezetek/alapertelmezett', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="uj"]', nev: 'kezikonyv/menu/uj-nezet', mod: 'vegere' },
  { hely: '.koino-nezet-ablak label.koino-nezet__mezo:has([data-mezo="fajl"])', nev: 'kezikonyv/menu/uj-nezet/fajl', mod: 'szovegutan' },
  { hely: '.koino-nezet-ablak label.koino-nezet__mezo:has([data-mezo="cim"])', nev: 'kezikonyv/menu/uj-nezet/nev', mod: 'szovegutan' },
  { hely: '.koino-nezet-ablak label.koino-nezet__mezo:has([data-mezo="leiras"])', nev: 'kezikonyv/menu/uj-nezet/leiras', mod: 'szovegutan' },
  { hely: '.koino-nezet-ablak label.koino-nezet__mezo:has([data-mezo="pont"])', nev: 'kezikonyv/menu/uj-nezet/pont', mod: 'szovegutan' },
  { hely: '.koino-nezet-ablak button[data-muvelet="megerosites"]', nev: 'kezikonyv/menu/uj-nezet/feltoltom', mod: 'utana' },
  // ⭐⭐ D137 ②: a könyvtár (a csoport címénél), a modulok gombjai (minden soron), és a saját nézet ablaka
  { hely: '.koino-nezet-ablak h4.koino-nezet__alcim[data-csoport="konyvtar"]', nev: 'kezikonyv/menu/nezetek/konyvtar', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="modul-be"]', nev: 'kezikonyv/menu/nezetek/konyvtar/bekapcsolas', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="modul-ki"]', nev: 'kezikonyv/menu/nezetek/kikapcsolas', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="torol"]', nev: 'kezikonyv/menu/nezetek/konyvtar/torles', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="torol-igen"]', nev: 'kezikonyv/menu/nezetek/konyvtar/torles', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="sajat"]', nev: 'kezikonyv/menu/nezetek/sajat', mod: 'vegere' },
  { hely: '.koino-nezet-sajat label.koino-nezet__mezo:has([data-mezo="sajat-fajl"])', nev: 'kezikonyv/menu/nezetek/sajat/fajl', mod: 'szovegutan' },
  { hely: '.koino-nezet-sajat label.koino-nezet__mezo:has([data-mezo="sajat-cim"])', nev: 'kezikonyv/menu/nezetek/sajat/nev', mod: 'szovegutan' },
  { hely: '.koino-nezet-sajat button[data-muvelet="felvesz"]', nev: 'kezikonyv/menu/nezetek/sajat/felvesz', mod: 'utana' },
  // ⭐⭐ D137 ③: a nyilatkozat (a „Mit kérdez” a kártya „👁️ Kód” fülén és az ablakokban; a hibája is), a leírás gombja (a Nézetek és a
  // két fájl-ablak gombsorában) és a leírás ablakának két gombja
  { hely: '.koino-nezet__kerdesek > strong', nev: 'kezikonyv/menu/nezetek/nyilatkozat', mod: 'vegere' },
  { hely: '.koino-nezet__nyilatkozat-hiba', nev: 'kezikonyv/menu/nezetek/nyilatkozat', mod: 'vegere' },
  { hely: '.koino-nezet-ablak button[data-muvelet="leiras"]', nev: 'kezikonyv/menu/nezetek/leiras', mod: 'vegere' },
  { hely: '.koino-nezet-leiras button[data-muvelet="masol"]', nev: 'kezikonyv/menu/nezetek/leiras/masolas', mod: 'vegere' },
  { hely: '.koino-nezet-leiras button[data-muvelet="minta"]', nev: 'kezikonyv/menu/nezetek/leiras/minta', mod: 'vegere' },
  // ----- A10 — a felderítés beállítása (a négy mező és az indítás a láblécben) és a felderítések (a lista első során) -----
  { hely: '.koino-felderites label.koino-felderites__mezo:has(#koino-felderites-k)', nev: 'kezikonyv/ablak/felderites/k', mod: 'szovegutan' },
  { hely: '.koino-felderites label.koino-felderites__mezo:has(#koino-felderites-melyseg)', nev: 'kezikonyv/ablak/felderites/melyseg', mod: 'szovegutan' },
  { hely: '.koino-felderites label.koino-felderites__mezo:has(#koino-felderites-torzs)', nev: 'kezikonyv/ablak/felderites/torzs', mod: 'vegere' },
  { hely: '.koino-felderites label.koino-felderites__mezo:has(#koino-felderites-mb)', nev: 'kezikonyv/ablak/felderites/mb', mod: 'szovegutan' },
  { hely: '#koino-felderites-indit', nev: 'kezikonyv/ablak/felderites/inditas', mod: 'vegere' },
  { hely: '.koino-felderitesek .koino-felderites-sor:first-child .koino-felderites-sor__allas', nev: 'kezikonyv/ter/kartya/menu/felderitesek/allas', mod: 'vegere' },
  { hely: '.koino-felderitesek .koino-felderites-sor:first-child button[data-muvelet="ujra"]', nev: 'kezikonyv/ter/kartya/menu/felderitesek/ujra', mod: 'vegere' },
  { hely: '.koino-felderitesek .koino-felderites-sor:first-child button[data-muvelet="torol"]', nev: 'kezikonyv/ter/kartya/menu/felderitesek/torles', mod: 'vegere' },
  // ----- ⭐⭐ B — a fiókod ablakai. ⚠️ Egy LETILTOTT gombban ülő ⓘ-re a böngésző a kattintást elnyeli (mérve, 2026-12-04, valódi
  // egérkattintással) — ahol a gomb tartósan le lehet tiltva (amíg egy mező üres), az ⓘ a gomb UTÁN áll (`utana`); és ott is, ahol a
  // gomb a saját szövegét átírja (a 📱 és a 💻 másolás után „✅”, majd a régi szöveg — az ⓘ-vel együtt, puszta szövegként). B1 — az
  // értesítések (a lista első során) és az értesítési beállítások -----
  { hely: '.ertesitesek-modal__sor:first-child .ertesitesek-modal__cim', nev: 'kezikonyv/menu/ertesitesek/ertesites', mod: 'vegere' },
  { hely: '.ertesitesek-modal__sor:first-child .ertesitesek-modal__torol', nev: 'kezikonyv/menu/ertesitesek/torles', mod: 'utana' },
  { hely: '#ertesitesek-mind-gomb', nev: 'kezikonyv/menu/ertesitesek/mind-olvasott', mod: 'vegere' },
  { hely: '#ertesitesek-tovabbiak', nev: 'kezikonyv/menu/ertesitesek/tovabbiak', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(input[value="ujJavaslat"]) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/uj-javaslat', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(input[value="javaslatElfogadas"]) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/elfogadva', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(input[value="javaslatElvetve"]) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/elvetve', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(input[value="szavazasiHatarido"]) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/hatarido', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(input[value="tudatpontValtozas"]) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/tudatpont-valtozas', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__kuszob-sor:has(#tk-sajat-direkt) .ertesitesi-beallitas-modal__kuszob-bazis', nev: 'kezikonyv/menu/ertesitesi-beallitasok/tudatpont-valtozas/sajat', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__kuszob-sor:has(#tk-ossz-direkt) .ertesitesi-beallitas-modal__kuszob-bazis', nev: 'kezikonyv/menu/ertesitesi-beallitasok/tudatpont-valtozas/ossz', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(input[value="ujGyerekEntitas"]) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/uj-gyerek', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(input[value="kuszobValtozas"]) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/kuszob-valtozas', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__tudatpont-szuro .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/csak-ahol-pontom-van', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__sor:has(#ertesites-email-kapcsolo) .ertesitesi-beallitas-modal__felirat', nev: 'kezikonyv/menu/ertesitesi-beallitasok/keszulek', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__utem-sor:has(#ertesites-email-mod-osszefoglalo) strong', nev: 'kezikonyv/menu/ertesitesi-beallitasok/osszefoglalo', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__orakoz-cimke', nev: 'kezikonyv/menu/ertesitesi-beallitasok/gyakorisag', mod: 'vegere' },
  { hely: '.ertesitesi-beallitas-modal__utem-sor:has(#ertesites-email-mod-azonnal) strong', nev: 'kezikonyv/menu/ertesitesi-beallitasok/azonnal', mod: 'vegere' },
  { hely: '#ertesites-beallitas-mentes-gomb', nev: 'kezikonyv/menu/ertesitesi-beallitasok/mentes', mod: 'vegere' },
  { hely: '#ertesites-beallitas-orokolt-gomb', nev: 'kezikonyv/menu/ertesitesi-beallitasok/vissza-az-orokoltre', mod: 'vegere' },
  // ----- B2 — a meghívóim (az „Új meghívó” tartósan tiltott lehet → utána; a gombok az első AKTÍV soron, az állás az első soron) -----
  { hely: '.meghivo-modal__nev-cimke', nev: 'kezikonyv/menu/meghivoim/nev', mod: 'vegere' },
  { hely: '.meghivo-modal__tanusitas > span', nev: 'kezikonyv/menu/meghivoim/nyilatkozat', mod: 'vegere' },
  { hely: '#meghivo-uj-gomb', nev: 'kezikonyv/menu/meghivoim/uj-meghivo', mod: 'utana' },
  { hely: '.meghivo-modal__elem:first-child .meghivo-modal__statusz', nev: 'kezikonyv/menu/meghivoim/allas', mod: 'vegere' },
  { hely: '.meghivo-modal__elem:nth-child(1 of .meghivo-modal__elem:has(.meghivo-modal__masol)) .meghivo-modal__masol:first-child', nev: 'kezikonyv/menu/meghivoim/masolas', mod: 'utana' },
  { hely: '.meghivo-modal__elem:nth-child(1 of .meghivo-modal__elem:has(.meghivo-modal__masol)) .meghivo-modal__masol:not(:first-child)', nev: 'kezikonyv/menu/meghivoim/windows', mod: 'utana' },
  { hely: '.meghivo-modal__elem:nth-child(1 of .meghivo-modal__elem:has(.meghivo-modal__masol)) .meghivo-modal__visszavon', nev: 'kezikonyv/menu/meghivoim/visszavonas', mod: 'utana' },
  // ----- B3 — a tudatpontok (a lista első során; a ✏️ a tudatpont módosítás ablakát nyitja — annak bejegyzése) és az adataid -----
  { hely: '#tudatpontok-szabad', nev: 'kezikonyv/menu/tudatpontok/szabad', mod: 'vegere' },
  { hely: '.tudatpontok-modal__elem:first-child .tudatpontok-modal__cim', nev: 'kezikonyv/menu/tudatpontok/sor', mod: 'vegere' },
  { hely: '.tudatpontok-modal__elem:first-child .tudatpontok-modal__modosit', nev: 'kezikonyv/kartya/menu/tudatpont-modositas', mod: 'utana' },
  { hely: '.tudatpontok-modal > .koino-tovabb', nev: 'kezikonyv/menu/tudatpontok/tovabbiak', mod: 'vegere' },
  { hely: '.koino-profil .form-mezo:has(input[name="nev"])', nev: 'kezikonyv/menu/eember-beallitasok/nev', mod: 'vegere' },
  { hely: '.koino-profil .form-mezo:has(input[name="becenev"])', nev: 'kezikonyv/menu/eember-beallitasok/becenev', mod: 'vegere' },
  { hely: '.koino-profil .form-mezo:has(input[name="orszag"])', nev: 'kezikonyv/menu/eember-beallitasok/orszag', mod: 'vegere' },
  { hely: '.koino-profil .form-mezo:has(input[name="regio"])', nev: 'kezikonyv/menu/eember-beallitasok/regio', mod: 'vegere' },
  { hely: '.koino-profil .form-mezo:has(input[name="telepules"])', nev: 'kezikonyv/menu/eember-beallitasok/telepules', mod: 'vegere' },
  { hely: '.koino-profil button[type="submit"]', nev: 'kezikonyv/menu/eember-beallitasok/mentes', mod: 'vegere' },
  { hely: '.modal-panel:has(.koino-profil) .modal-gomb', felirat: 'Most kihagyom', nev: 'kezikonyv/menu/eember-beallitasok/kihagyom', mod: 'vegere' },
  // ----- ⭐⭐ C1 — az új gondolat, kategória és gondolattípus (a címke nélküli mezők dobozában — a stílus teszi a mező mellé), és a
  // négy küszöb-mező (a közös „küszöbértékek” gyermekei — mind a négy ablakban, az érték javaslatéban is) -----
  { hely: '.t-modal-mezo:has(> #gondolat-cim)', nev: 'kezikonyv/menu/uj-gondolat/cim', mod: 'vegere' },
  { hely: '.t-modal-mezo:has(> #gondolat-tipus)', nev: 'kezikonyv/menu/uj-gondolat/tipus', mod: 'vegere' },
  { hely: '.t-modal-mezo:has(> #gondolat-kategoria-valaszto)', nev: 'kezikonyv/menu/uj-gondolat/kategoriak', mod: 'vegere' },
  { hely: '#gondolat-modal-mentes-gomb', nev: 'kezikonyv/menu/uj-gondolat/letrehozas', mod: 'vegere' },
  { hely: '.k-modal-mezo:has(> #kategoria-nev)', nev: 'kezikonyv/menu/uj-kategoria/nev', mod: 'vegere' },
  { hely: '#kategoria-ikon-gomb', nev: 'kezikonyv/menu/uj-kategoria/ikon', mod: 'vegere' },
  { hely: '#kategoria-modal-mentes-gomb', nev: 'kezikonyv/menu/uj-kategoria/letrehozas', mod: 'vegere' },
  { hely: '.tt-modal-mezo:has(> #gondolatTipus-nev)', nev: 'kezikonyv/menu/uj-gondolattipus/nev', mod: 'vegere' },
  { hely: '#gondolatTipus-ikon-gomb', nev: 'kezikonyv/menu/uj-gondolattipus/ikon', mod: 'vegere' },
  { hely: '#gondolatTipus-modal-mentes-gomb', nev: 'kezikonyv/menu/uj-gondolattipus/letrehozas', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="-tamogatottsag"]', nev: 'kezikonyv/ablak/kuszobok/tamogatottsag', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="-reszvetel"]', nev: 'kezikonyv/ablak/kuszobok/reszvetel', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="-min-ido-ertek"]', nev: 'kezikonyv/ablak/kuszobok/min-ido', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="-max-ido-ertek"]', nev: 'kezikonyv/ablak/kuszobok/max-ido', mod: 'vegere' },
  // ⭐⭐ D134 (②c): az általános javaslat küszöbei — a csoport címe és a három mező
  { hely: '.kuszob-mezok__csoport-cim--altalanos', nev: 'kezikonyv/ablak/kuszobok/altalanos', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="-alt-elfogadas"]', nev: 'kezikonyv/ablak/kuszobok/altalanos/tamogatottsag', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="-alt-reszveteli-kuszob"]', nev: 'kezikonyv/ablak/kuszobok/altalanos/reszvetel', mod: 'vegere' },
  { hely: 'label.kuszob-mezo__cimke[for$="-szavazasi-ido-ertek"]', nev: 'kezikonyv/ablak/kuszobok/altalanos/szavazasi-ido', mod: 'vegere' },
  // ----- C3 — a döntés ablakai: a küszöb érték javaslat (a jelenlegi medián — üresen is —, a mentés), a tudatpont módosítás (a
  // felmenők a szakasz címénél: a gomb letiltódhat, és a szövegét átírja), a részvételi szerep (a két szerep mindkét ablakban — az
  // első pontnál felugró választóban is), a részletes adatok (a „részletek” gombok al-ablakai — a sor felirata mellett; a küszöb-sorok
  // közül csak az elsőn) -----
  { hely: '.ertek-javaslat-modal__aktualis-cim', nev: 'kezikonyv/kartya/menu/kuszob-ertek-javaslat/aktualis', mod: 'vegere' },
  { hely: '#ertek-javaslat-aktualis:not(:has(.ertek-javaslat-modal__aktualis-cim))', nev: 'kezikonyv/kartya/menu/kuszob-ertek-javaslat/aktualis', mod: 'vegere' },
  { hely: '#ertek-javaslat-mentes-gomb', nev: 'kezikonyv/kartya/menu/kuszob-ertek-javaslat/mentes', mod: 'vegere' },
  { hely: 'label.tudatpont-modal__cimke[for="tudatpont-ertek"]', nev: 'kezikonyv/kartya/menu/tudatpont-modositas/pont', mod: 'vegere' },
  { hely: '#tudatpont-felmeno-cim', nev: 'kezikonyv/kartya/menu/tudatpont-modositas/felmenok', mod: 'vegere' },
  { hely: '#tudatpont-modal-mentes-gomb', nev: 'kezikonyv/kartya/menu/tudatpont-modositas/mentes', mod: 'vegere' },
  { hely: '.szerepvalaszto__opcio:has(input[value="passziv"]) > span', nev: 'kezikonyv/kartya/menu/reszveteli-beallitasok/passziv', mod: 'vegere' },
  { hely: '.szerepvalaszto__opcio:has(input[value="aktiv"]) > span', nev: 'kezikonyv/kartya/menu/reszveteli-beallitasok/aktiv', mod: 'vegere' },
  { hely: '#reszvetel-mentes-gomb', nev: 'kezikonyv/kartya/menu/reszveteli-beallitasok/mentes', mod: 'vegere' },
  { hely: '.reszletek-modal__sor > .reszletek-modal__cimke', felirat: 'Hozzájárulók', nev: 'kezikonyv/ablak/hozzajarulok', mod: 'vegere' },
  { hely: '.reszletek-modal__sor > .reszletek-modal__cimke', felirat: 'Min. döntési idő', nev: 'kezikonyv/ablak/eloszlas', mod: 'vegere' },
  // ----- ⭐⭐ C2 — a szerkesztési javaslat ablaka: a 2. lépés típusonkénti mezői (a kereső-mezők — `EntitasKeresoMezo` — címkéjét a
  // helyük különbözteti meg: a forma közvetlen mező-csoportjában az áthelyezésé és az egyesítésé — a felirat dönt —, a csomag első
  // tételében az entitásé és a célé), a források és a csomag listájában csak az első sor (a források mezőit a lista címe
  // magyarázza); a 3. lépésben az indoklás és a beküldés (a kezdő tudatpont közös ⓘ-je fent). A „Tovább →” és a „← Vissza”
  // általános lépegetés — nem kap. -----
  { hely: 'label.javaslat-modal__cimke[for="javaslat-modositas-cim"]', nev: 'kezikonyv/ablak/javaslat/modositas/cim', mod: 'vegere' },
  { hely: '.javaslat-modal__mezo-csoport:has(> #javaslat-modositas-szoveg-kontener) > .javaslat-modal__cimke', nev: 'kezikonyv/ablak/javaslat/modositas/szoveg', mod: 'vegere' },
  // ⭐⭐ D133 (2026-12-05): a módosítás típus- és kategória-mezője (csak gondolatnál épül — a C2-ben nem épült)
  { hely: 'label.javaslat-modal__cimke[for="javaslat-modositas-tipus"]', nev: 'kezikonyv/ablak/javaslat/modositas/tipus', mod: 'vegere' },
  { hely: 'label.javaslat-modal__cimke[for="javaslat-modositas-kategoria"]', nev: 'kezikonyv/ablak/javaslat/modositas/kategoriak', mod: 'vegere' },
  { hely: '#javaslat-forma-kontener > .javaslat-modal__mezo-csoport > .entitas-kereso-mezo > .entitas-kereso-mezo__cimke', felirat: 'Új szülő gondolat', nev: 'kezikonyv/ablak/javaslat/athelyezes/szulo', mod: 'vegere' },
  { hely: 'label.javaslat-modal__cimke[for="javaslat-egyesites-uj-tipus"]', nev: 'kezikonyv/ablak/javaslat/egyesites/tipus', mod: 'vegere' },
  { hely: 'label.javaslat-modal__cimke[for="javaslat-egyesites-uj-nev"]', nev: 'kezikonyv/ablak/javaslat/egyesites/nev', mod: 'vegere' },
  { hely: '#javaslat-forma-kontener > .javaslat-modal__mezo-csoport > .entitas-kereso-mezo > .entitas-kereso-mezo__cimke', felirat: 'Az új', nev: 'kezikonyv/ablak/javaslat/egyesites/szulo', mod: 'vegere' },
  { hely: '.javaslat-modal__mezo-csoport:has(> #javaslat-egyesites-forras-lista) > .javaslat-modal__cimke', nev: 'kezikonyv/ablak/javaslat/egyesites/forrasok', mod: 'vegere' },
  { hely: '.javaslat-modal__mezo-csoport:has(> #javaslat-egyesites-forras-lista) > .javaslat-modal__masodlagos-gomb', nev: 'kezikonyv/ablak/javaslat/egyesites/uj-forras', mod: 'vegere' },
  { hely: '.javaslat-modal__csomag-tetel:first-child > div > .entitas-kereso-mezo > .entitas-kereso-mezo__cimke', nev: 'kezikonyv/ablak/javaslat/csomag/tetel', mod: 'vegere' },
  { hely: '.javaslat-modal__csomag-tetel:first-child > .javaslat-modal__cimke', nev: 'kezikonyv/ablak/javaslat/csomag/muvelet', mod: 'vegere' },
  { hely: '.javaslat-modal__csomag-tetel:first-child > div > .javaslat-modal__cimke', nev: 'kezikonyv/ablak/javaslat/csomag/uj-cim', mod: 'vegere' },
  { hely: '.javaslat-modal__csomag-tetel:first-child > div > div > .entitas-kereso-mezo > .entitas-kereso-mezo__cimke', nev: 'kezikonyv/ablak/javaslat/csomag/uj-szulo', mod: 'vegere' },
  { hely: '.javaslat-modal__csomag-tetel:first-child > .javaslat-modal__masodlagos-gomb', nev: 'kezikonyv/ablak/javaslat/csomag/tetel-eltavolitasa', mod: 'vegere' },
  { hely: '#javaslat-forma-kontener > .javaslat-modal__masodlagos-gomb', nev: 'kezikonyv/ablak/javaslat/csomag/uj-tetel', mod: 'vegere' },
  { hely: '.javaslat-modal__mezo-csoport:has(> #indoklas-szerkeszto-kontener) > .javaslat-modal__cimke', nev: 'kezikonyv/ablak/javaslat/indoklas', mod: 'vegere' },
  { hely: '#javaslat-beküldes-gomb', nev: 'kezikonyv/ablak/javaslat/bekuldes', mod: 'vegere' },
  // ----- ⭐⭐ D — a nézetek ablakai (2026-12-05): a keresés (a mező MELLETT — a stílus teszi oda —, a három pipa, a találatok
  // listájából csak az első sor), a rendezés (a négy mód; a „Sorrend” két ellentétes választása EGY ⓘ a csoport címénél — mint
  // az értesítési gyakoriság gyorsválasztói; az „Alkalmaz”), a struktúra és a síkidom három vezérlő gombja (a gomb sarkában — a
  // stílus teszi oda; a vezérlőkön indított mozdulat a két nézetben nem húzás). -----
  { hely: '#kereses-mezo', nev: 'kezikonyv/menu/kereses/szoveg', mod: 'utana' },
  { hely: '.kereses-modal__tipus-pipa:has(> #kereses-tipus-gondolat)', nev: 'kezikonyv/menu/kereses/gondolat', mod: 'vegere' },
  { hely: '.kereses-modal__tipus-pipa:has(> #kereses-tipus-kategoria)', nev: 'kezikonyv/menu/kereses/kategoria', mod: 'vegere' },
  { hely: '.kereses-modal__tipus-pipa:has(> #kereses-tipus-gondolattipus)', nev: 'kezikonyv/menu/kereses/gondolattipus', mod: 'vegere' },
  { hely: '#kereses-lista > .kereses-modal__elem:first-child', nev: 'kezikonyv/menu/kereses/talalat', mod: 'vegere' },
  { hely: '.rendezes-modal__opcio:has(> input[value="hierarchikus"])', nev: 'kezikonyv/menu/rendezes/hierarchikus', mod: 'vegere' },
  { hely: '.rendezes-modal__opcio:has(> input[value="ido"])', nev: 'kezikonyv/menu/rendezes/ido', mod: 'vegere' },
  { hely: '.rendezes-modal__opcio:has(> input[value="sajatPont"])', nev: 'kezikonyv/menu/rendezes/sajat-pont', mod: 'vegere' },
  { hely: '.rendezes-modal__opcio:has(> input[value="agazatiPont"])', nev: 'kezikonyv/menu/rendezes/agazati-pont', mod: 'vegere' },
  { hely: '.rendezes-modal__irany > .rendezes-modal__legend', nev: 'kezikonyv/menu/rendezes/sorrend', mod: 'vegere' },
  { hely: '.modal-panel:has(.rendezes-modal) .modal-gomb', felirat: 'Alkalmaz', nev: 'kezikonyv/menu/rendezes/alkalmaz', mod: 'vegere' },
  { hely: '#struktura-zoom-be-gomb', nev: 'kezikonyv/menu/struktura/nagyitas', mod: 'vegere' },
  { hely: '#struktura-zoom-ki-gomb', nev: 'kezikonyv/menu/struktura/kicsinyites', mod: 'vegere' },
  { hely: '#struktura-illesztes-gomb', nev: 'kezikonyv/menu/struktura/egesz', mod: 'vegere' },
  { hely: '#sikidom-zoom-be-gomb', nev: 'kezikonyv/menu/nezetek/sikidom/nagyitas', mod: 'vegere' },
  { hely: '#sikidom-zoom-ki-gomb', nev: 'kezikonyv/menu/nezetek/sikidom/kicsinyites', mod: 'vegere' },
  { hely: '#sikidom-illesztes-gomb', nev: 'kezikonyv/menu/nezetek/sikidom/egesz', mod: 'vegere' },
  // ----- ⭐ D129 (④c 4) a koino ablakai (a koinosak — a címükről): a tér sávjának két ablaka, a bekapcsolódás, a koino-verzió, a
  // program és a telepítés a kártyáról, a felderítés (egy ágé és az egészé ugyanaz az ablak) és a felderítések -----
  { hely: '.modal-cim', felirat: '🔗 Csatlakozás egy koinohoz', nev: 'kezikonyv/ter/menu/csatlakozas', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '🤝 Társak', nev: 'kezikonyv/ter/menu/tarsak', mod: 'vegere' },
  // ⭐ D132 (③b — KV4 (A)): a „🌱 Új koino” ablaka (a tér sávjának új gombja — a sáv ⓘ-jének részei közt is; 2026-12-03)
  { hely: '.modal-cim', felirat: '🌱 Új koino', nev: 'kezikonyv/ter/menu/uj-koino', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '🌿 Bekapcsolódás egy gyermek-koinoba', nev: 'kezikonyv/ter/kartya/menu/bekapcsolodas', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '🧬 Új koino-verzió', nev: 'kezikonyv/ter/kartya/menu/koino-verzio', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '🧬 A program ezen a készüléken', nev: 'kezikonyv/ter/menu/program', mod: 'vegere' },
  // ----- ⭐⭐ D139: „🔄 A program frissítése” — a címe, a mag jelölője (FR3), a gombjai (a „Frissítem” letiltva is lehet: az ⓘ utána)
  { hely: '.modal-cim', felirat: '🔄 A program frissítése', nev: 'kezikonyv/ter/menu/frissites', mod: 'vegere' },
  { hely: '.koino-frissites label.koino-frissites__jelolo', nev: 'kezikonyv/ter/menu/frissites/mag', mod: 'szovegutan' },
  { hely: '.koino-frissites button[data-muvelet="frissitem"]', nev: 'kezikonyv/ter/menu/frissites/frissitem', mod: 'utana' },
  { hely: '.koino-frissites button[data-muvelet="ujra"]', nev: 'kezikonyv/ter/menu/frissites/ujra', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '⬇ Telepítés a kártyáról', nev: 'kezikonyv/ablak/telepites', mod: 'vegere' },
  { hely: '.modal-cim', felirat: 'Felderítés', nev: 'kezikonyv/ablak/felderites', mod: 'vegere' },
  { hely: '.modal-cim', felirat: '📷 Felderítések', nev: 'kezikonyv/ter/kartya/menu/felderitesek', mod: 'vegere' },
  // ----- ⭐⭐ D136 (②, ⑤): a „🗑 A koino törlése erről a készülékről” ablak — a címe, a két kör, a csomagok, a csere-kulcs
  // nyugtázása és a törlés gombja (a megerősítő „🗑 Igen, törlöm” is: a felirata nem „Igen”-nel kezdődik) -----
  { hely: '.modal-cim', felirat: '🗑 A koino törlése erről a készülékről', nev: 'kezikonyv/ter/menu/eltavolitas', mod: 'vegere' },
  { hely: '.koino-eltavolitas__kor label:has(input[value="egesz"])', nev: 'kezikonyv/ter/menu/eltavolitas/egesz', mod: 'vegere' },
  { hely: '.koino-eltavolitas__kor label:has(input[value="koino"])', nev: 'kezikonyv/ter/menu/eltavolitas/koino', mod: 'vegere' },
  { hely: '.koino-eltavolitas__csomagok label', nev: 'kezikonyv/ter/menu/eltavolitas/csomag', mod: 'vegere' },
  { hely: 'label.koino-eltavolitas__nyugta', nev: 'kezikonyv/ter/menu/eltavolitas/nyugta', mod: 'vegere' },
  { hely: '.koino-eltavolitas button[data-muvelet="megerosites"]', nev: 'kezikonyv/ter/menu/eltavolitas/torles', mod: 'vegere' },
  { hely: '.koino-eltavolitas button[data-muvelet="torles"]', nev: 'kezikonyv/ter/menu/eltavolitas/torles', mod: 'vegere' },
  // ----- a „📱 Készülékeim” ablak -----
  { hely: '.koino-keszulekek__leiras', nev: 'kezikonyv/ablak/keszulekeim', mod: 'vegere' },
  { hely: '.koino-keszulekek__keszulek .koino-keszulekek__fej', nev: 'kezikonyv/ablak/keszulekeim/keszulek', mod: 'vegere' },
  { hely: '.koino-keszulekek__hatar label', nev: 'kezikonyv/ablak/keszulekeim/hatar', mod: 'vegere' },
  // ⭐ (2026-12-06): a határ a felvételkor — ugyanaz a bejegyzés, mint a készülék sorában
  { hely: 'label.koino-keszulekek__uj-hatar', nev: 'kezikonyv/ablak/keszulekeim/hatar', mod: 'vegere' },
  { hely: '.koino-keszulekek button[data-kizar]', nev: 'kezikonyv/ablak/keszulekeim/kizaras', mod: 'utana' },
  { hely: '.koino-keszulekek h4', felirat: 'Új készülék', nev: 'kezikonyv/ablak/keszulekeim/felvetel', mod: 'vegere' },
  { hely: '.koino-keszulekek h4', felirat: 'A papír', nev: 'kezikonyv/ablak/keszulekeim/papir', mod: 'vegere' }
]);

// ⭐ Kifelé is: a lap egy része (a pakli állapot-sora — `koinoPakli.js`) a saját szövegét a jel MEGHAGYÁSÁVAL írja át.
export const JEL_OSZTALY = 'koino-magyarazat__jel';

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ===================================
// A JELEK ELHELYEZÉSE
// ===================================

/** Egy ⓘ jel (gomb-szerepű elem — gomb a gombban nem lehet). */
function jelKeszitese(nev) {
  const jel = document.createElement('span');
  jel.className = JEL_OSZTALY;
  jel.textContent = 'ⓘ';
  jel.setAttribute('role', 'button');
  jel.setAttribute('tabindex', '0');
  jel.setAttribute('aria-label', 'Magyarázat');
  jel.title = 'Magyarázat';
  jel.dataset.nev = nev;
  return jel;
}

// ===================================
// ⭐⭐ (Csaba, 2026-12-15: „néhány helyen, a i betü, és a gomb, egybe esik, és ha úgy koppíntok, akkor az i betüt érzékeli. ez
// telefonon, és laptopon is így van.” — „a létrehozás gombot nézd.”): AZ ⓘ NEM KERÜL AKCIÓGOMBBA
// ===================================
//
// Eddig egy gombra szánt ⓘ a gomb BELSEJÉBE került (`vegere`): a „Létrehozás” gomb jobb fele az ⓘ volt (sötétzöld a sötétzöldön — alig
// látszott), és az oda eső kattintás a magyarázatot nyitotta a létrehozás helyett. ⭐ Most egy akciógomb (gomb, link, gomb-szerepű elem)
// ⓘ-je a gomb UTÁN áll, testvérként, kis távolsággal — a gomb egész felülete a gombé. Kivétel: a menü sorai (a sor széles, az ⓘ a jobb
// szélén ül, távol a felirattól), a listák kattintható sorai (az értesítések, a tudatpontok), a javaslat-típus csempéi és a struktúra / a síkidom vezérlő-gombjai (a sarkukban — külön stílus).

/** Ezekben az ⓘ a gombon BELÜL marad (a széles menüsor jobb szélén, a csempe sarkában). */
const GOMBON_BELUL = '.hamburger-menu-pont, .ertesitesek-modal__elem, .tudatpontok-modal__elem, .javaslat-modal__tipus-gomb, '
  + '.struktura-modal__vezerlo-gomb, .sikidom-modal__vezerlo-gomb';

/**
 * Az elem (vagy egy őse) egy akciógomb-e, aminek az ⓘ-je a gomb mögé kerül — a gomb, vagy null.
 * @param {Element} elem
 * @returns {Element|null}
 */
export function akciogombja(elem) {
  const g = elem.closest('button, a[href], [role="button"]');
  if (!g || g.classList.contains(JEL_OSZTALY) || g.matches(GOMBON_BELUL)) return null;
  return g;
}

/**
 * A hiányzó jelek a helyükre — minden lap-változás után fut (a figyelő), olcsón: csak ahol még nincs.
 * @param {ParentNode} [gyoker]
 * @returns {number} hány új jel került ki
 */
export function jelekElhelyezese(gyoker = document) {
  let uj = 0;
  for (const h of MAGYARAZAT_HELYEK) {
    for (const elem of gyoker.querySelectorAll(h.hely)) {
      if (h.felirat) {
        const szoveg = (h.cimke ? elem.querySelector(h.cimke)?.textContent : elem.textContent)?.trim() ?? '';
        if (h.cimke ? szoveg !== h.felirat : !szoveg.startsWith(h.felirat)) continue;
      }
      // ⭐ (2026-12-15) egy akciógomb ⓘ-je a gomb MÖGÖTT (lásd fent) — a többi mód csak a gombon kívüli elemekre
      const gomb = akciogombja(elem);
      const mogott = gomb ?? (h.mod === 'utana' ? elem : null);
      // ⭐ Ott van-e MÁR — a jelet nézzük, nem egy jelzést az elemen: a lap egyes részeit (a belépő sávja, az állapot-sor) minden
      // frissítéskor újraírja, és a jel ilyenkor eltűnik, az elem maga marad.
      const megvan = mogott
        ? mogott.nextElementSibling?.classList.contains(JEL_OSZTALY) && mogott.nextElementSibling.dataset.nev === h.nev
        : [...elem.children].some((c) => c.classList.contains(JEL_OSZTALY) && c.dataset.nev === h.nev);
      if (megvan) continue;
      const jel = jelKeszitese(h.nev);
      if (mogott) {
        if (gomb) jel.classList.add(JEL_OSZTALY + '--gomb-utan');
        mogott.after(jel);
      } else if (h.mod === 'elejere') elem.prepend(jel);
      else if (h.mod === 'szovegutan') {
        const szoveg = [...elem.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
        if (szoveg) szoveg.after(jel); else elem.prepend(jel);
      } else elem.append(jel);
      uj++;
    }
  }
  if (uj) console.log('koinoMagyarazat.jelekElhelyezese', { uj });
  return uj;
}

// ===================================
// A BUBORÉK
// ===================================

let nyitott = null;   // { buborek, jel }

/** A nyitott buborék bezárása. */
function buborekBezarasa() {
  if (!nyitott) return;
  clearTimeout(nyitott.ora);
  nyitott.buborek.remove();
  nyitott = null;
}

/** A buborék a jel mellé (alá, ha elfér; különben fölé) — telefonon a CSS a lap aljára teszi. */
function buborekHelyezese(buborek, jel) {
  const r = jel.getBoundingClientRect();
  const b = buborek.getBoundingClientRect();
  const lent = window.innerHeight - r.bottom;
  const top = lent >= b.height + 12 || lent >= r.top ? r.bottom + 6 : Math.max(8, r.top - b.height - 6);
  const left = Math.min(Math.max(8, r.left - 16), Math.max(8, window.innerWidth - b.width - 8));
  buborek.style.top = Math.round(top) + 'px';
  buborek.style.left = Math.round(left) + 'px';
}

/** A szöveg bekezdésekre (üres sor választ el). */
function bekezdesek(szoveg) {
  return String(szoveg ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    .map((p) => '<p>' + html(p).replace(/\n/g, '<br>') + '</p>').join('');
}

/**
 * ⭐ D129 (④b): a bejegyzés szövege a buborékba. A program a kártya alakjában adja: a szerkesztő blokkjait (a sima szöveg is
 * bekezdésenként — `kezikonyv.js` `bekezdesBlokkok`; a közösség módosítása a szerkesztőből jön, HTML-tartalmú blokkokkal) — ezt
 * UGYANAZ a megjelenítő rajzolja, mint a kártyát (a formázás, a link, a hivatkozás ugyanúgy; a tartalmat ő tisztítja). ⛔ Enélkül
 * a lapról módosított bejegyzés buborékja „[object Object]”-et írt volna.
 * @param {HTMLElement} kontener
 * @param {Object} b - a program válasza
 */
function szovegRajzolasa(kontener, b) {
  if (b.szovegHianyzik) {
    kontener.innerHTML = '<p>A szövege még nem érkezett meg erre a készülékre — a tartójától kéri a program.</p>';
    return;
  }
  if (b.szoveg === null || b.szoveg === undefined || typeof b.szoveg === 'string') {
    kontener.innerHTML = bekezdesek(b.szoveg);
    return;
  }
  new SzovegMezoMegjelenito(kontener, {
    blokkok: b.szoveg,
    onEntitasKivalasztas: (entitasId, entitasTipus) => {
      buborekBezarasa();
      window.aktivPakli?.entitasKivalasztasa?.(entitasId, entitasTipus);
    }
  });
}

/**
 * Egy bejegyzés a buborékban (a részei közt lépkedve ugyanabban a buborékban, „‹ vissza”-val).
 * @param {HTMLElement} jel - amelyik ⓘ nyitotta
 * @param {string} nev - a kézikönyv-név
 * @param {Array<string>} [elozok] - a visszalépéshez
 */
async function buborekNyitasa(jel, nev, elozok = []) {
  console.log('koinoMagyarazat.buborekNyitasa - KEZDÉS', { nev });
  if (!nyitott || nyitott.jel !== jel) {
    buborekBezarasa();
    const buborek = document.createElement('div');
    buborek.className = 'koino-magyarazat__buborek';
    buborek.setAttribute('role', 'dialog');
    buborek.setAttribute('aria-label', 'Magyarázat');
    document.body.append(buborek);
    nyitott = { buborek, jel };
  }
  const { buborek } = nyitott;
  // egy másik bejegyzésre lépve (a „Részei” vagy a vissza) az előző újrakérdezése leáll
  clearTimeout(nyitott.ora);
  nyitott.nev = null;
  buborek.innerHTML = '<p class="koino-magyarazat__betoltes">Betöltés…</p>';
  buborekHelyezese(buborek, jel);
  let b;
  try {
    b = await apiGet('kezikonyv/bejegyzes?nev=' + encodeURIComponent(nev));
  } catch (hiba) {
    buborek.innerHTML = '<div class="koino-magyarazat__fej"><span></span><button type="button" class="koino-magyarazat__bezar" '
      + 'aria-label="Bezárás">✕</button></div><p>Ehhez még nincs magyarázat (' + html(hiba.message) + ').</p>';
    buborek.querySelector('.koino-magyarazat__bezar').onclick = buborekBezarasa;
    return;
  }
  if (!nyitott || nyitott.buborek !== buborek) return;   // közben bezárták
  nyitott.nev = nev;
  buborekRajzolasa(buborek, jel, nev, elozok, b);
  buborekUjrakerdezese(jel, nev, elozok, b, BUBOREK_UJRA_KEZDO, 1);
  console.log('koinoMagyarazat.buborekNyitasa - VÉGE', { nev, forras: b.forras });
}

// ⭐⭐ D130 (③e, KO9 (A)): ha a bejegyzés nem a koinon-darabomba esik, a program a közösségi módosításait elkéri, és kimondja
// (`koinoMegjegyzes`, `betoltes`); a buborék a megjegyzést a lába fölé írja, és amíg úton van, csendben újrakérdez (4 mp-től egyre
// ritkábban, legfeljebb percenként, legfeljebb ~1 óráig — a Részletes adatok mintájára). Újra csak akkor rajzol, ha a válasz más lett;
// ha a buborék bezárult vagy másik bejegyzésé, leáll.
const BUBOREK_UJRA_KEZDO = 4000;
const BUBOREK_UJRA_MAX = 60000;
const BUBOREK_UJRA_PROBA = 60;

function buborekUjrakerdezese(jel, nev, elozok, b, koz, proba) {
  if (!nyitott || nyitott.jel !== jel || nyitott.nev !== nev) return;
  clearTimeout(nyitott.ora);
  if (b?.betoltes !== true || proba > BUBOREK_UJRA_PROBA) return;
  nyitott.ora = setTimeout(async () => {
    if (!nyitott || nyitott.jel !== jel || nyitott.nev !== nev) return;
    let uj = null;
    try {
      uj = await apiGet('kezikonyv/bejegyzes?nev=' + encodeURIComponent(nev));
    } catch (hiba) {
      console.warn('koinoMagyarazat.buborekUjrakerdezese - nem sikerült', { hiba: hiba.message });
    }
    if (!nyitott || nyitott.jel !== jel || nyitott.nev !== nev) return;
    if (uj && JSON.stringify(uj) !== JSON.stringify(b)) buborekRajzolasa(nyitott.buborek, jel, nev, elozok, uj);
    buborekUjrakerdezese(jel, nev, elozok, uj ?? b, Math.min(BUBOREK_UJRA_MAX, Math.round(koz * 1.5)), proba + 1);
  }, koz);
}

/** A buborék tartalma egy bejegyzésből (a megnyitáskor és az újrakérdezéskor ugyanez). */
function buborekRajzolasa(buborek, jel, nev, elozok, b) {
  // ⭐ (2026-12-05) `kezikonyvNelkul`: koino (vagy a koino kézikönyve) nélkül a program szövege jön — kártyája nincs, a közösség nem
  // módosíthatta; a „📖 A kézikönyvben” gomb ilyenkor elmarad (nincs hova ugrania)
  const forras = b.kezikonyvNelkul ? '📦 A program szövege — itt nincs koino-kézikönyv (még nincs koino ezen a készüléken, vagy ennek a '
      + 'koinonak nincs kézikönyve), így a közösség nem módosíthatta.'
    : !b.ismert ? 'Ezt a programod nem ismeri — a közösség hozta létre.'
    : b.forras === 'kozosseg' ? '✍️ A közösség módosította.' : '📦 A program szövege.';
  // ⭐⭐ a koinon pontja (mindig 1 — a közösség közös tárhelye őrzi) külön: a közösség pontjait mondjuk
  const kozossegi = Math.max(0, (b.osszesPont ?? 0) - (b.koinonPont ?? 0));
  const pont = kozossegi > 0
    ? ' · ' + kozossegi.toLocaleString() + ' tudatpont van rajta' + (b.sajatPont > 0 ? ' (tőled ' + b.sajatPont.toLocaleString() + ')' : '')
    : '';
  const reszek = (b.gyerekek ?? []).length
    ? '<div class="koino-magyarazat__reszek"><span>Részei:</span><ul>' + b.gyerekek.map((g) =>
      '<li><button type="button" class="koino-magyarazat__resz" data-nev="' + html(g.nev) + '">' + html(g.cim ?? g.nev) + '</button></li>')
      .join('') + '</ul></div>'
    : '';
  buborek.innerHTML = '<div class="koino-magyarazat__fej">'
    + (elozok.length ? '<button type="button" class="koino-magyarazat__vissza" aria-label="Vissza">‹</button>' : '')
    + '<h4 class="koino-magyarazat__cim">' + html(b.cim ?? nev) + '</h4>'
    + '<button type="button" class="koino-magyarazat__bezar" aria-label="Bezárás">✕</button></div>'
    + '<div class="koino-magyarazat__szoveg"></div>'
    + reszek
    + (b.programJavaslat ? '<p class="koino-magyarazat__ajanlat">⭐ A program új szöveget javasol ehhez — a kézikönyvben elindíthatod.</p>' : '')
    // ⭐⭐ D130 (③e): a program megjegyzése (a nem a darabomba eső bejegyzés közösségi módosításairól)
    + (b.koinoMegjegyzes ? '<p class="koino-magyarazat__megjegyzes">' + html(b.koinoMegjegyzes) + '</p>' : '')
    + '<div class="koino-magyarazat__lab"><span>' + html(forras + pont) + '</span>'
    + (b.azonosito ? '<button type="button" class="koino-magyarazat__gomb" title="A pakliban: tudatpontot tehetsz rá, és jobbat javasolhatsz">'
      + '📖 A kézikönyvben</button>' : '') + '</div>';
  szovegRajzolasa(buborek.querySelector('.koino-magyarazat__szoveg'), b);
  buborek.querySelector('.koino-magyarazat__bezar').onclick = buborekBezarasa;
  buborek.querySelector('.koino-magyarazat__vissza')?.addEventListener('click', () => buborekNyitasa(jel, elozok.at(-1), elozok.slice(0, -1)));
  for (const r of buborek.querySelectorAll('.koino-magyarazat__resz')) {
    r.addEventListener('click', () => buborekNyitasa(jel, r.dataset.nev, [...elozok, nev]));
  }
  buborek.querySelector('.koino-magyarazat__gomb')?.addEventListener('click', () => kezikonyvbenMegnyitas(b.azonosito));
  buborekHelyezese(buborek, jel);
}

/** A bejegyzés a pakliban: a nyitott ablakok bezárulnak, a pakli a bejegyzéshez ugrik. */
async function kezikonyvbenMegnyitas(azonosito) {
  console.log('koinoMagyarazat.kezikonyvbenMegnyitas', { azonosito });
  buborekBezarasa();
  for (let i = 0; i < 10 && Modal.vanNyitottModal(); i++) Modal.legfelsoModalBezarasa();
  aktivEntitasMentese(azonosito, 'Gondolat');
  await window.aktivPakli?.init?.(azonosito, 'Gondolat');
}

// ===================================
// AZ INDÍTÁS
// ===================================

/** A figyelő és a kattintások — egyszer, a lap betöltésekor. */
export function magyarazatInditasa() {
  console.log('koinoMagyarazat.magyarazatInditasa - KEZDÉS');
  jelekElhelyezese();
  let utemezve = false;
  new MutationObserver(() => {
    if (utemezve) return;
    utemezve = true;
    // ⛔ NEM `requestAnimationFrame`: a háttérben (egy nem látható fülön) a böngésző azt nem futtatja — a figyelő beragadt, és több
    // ⓘ nem került ki (a böngészős kipróbálás lelete). Az időzítő a háttérben is lefut.
    setTimeout(() => { utemezve = false; jelekElhelyezese(); }, 30);
  }).observe(document.body, { childList: true, subtree: true });

  // ⭐ Az ⓘ kattintása (és Enter/szóköz) — a szülő elem (gomb, címke, menüpont) ne kapja meg.
  const nyit = (esemeny) => {
    const jel = esemeny.target.closest?.('.' + JEL_OSZTALY);
    if (!jel) return false;
    esemeny.preventDefault();
    esemeny.stopPropagation();
    if (nyitott?.jel === jel) buborekBezarasa();
    else buborekNyitasa(jel, jel.dataset.nev);
    return true;
  };
  document.addEventListener('click', (e) => {
    if (nyit(e)) return;
    if (nyitott && !nyitott.buborek.contains(e.target)) buborekBezarasa();
  }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nyitott) { buborekBezarasa(); e.stopPropagation(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains(JEL_OSZTALY)) nyit(e);
  }, true);
  console.log('koinoMagyarazat.magyarazatInditasa - VÉGE');
}
