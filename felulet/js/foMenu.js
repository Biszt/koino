// felulet/js/foMenu.js

// Felelősség: A FŐ MENÜ (D101, M6) — a prototípus `foOldal.js` menüje: ugyanazok a pontok, ugyanabban a rendben és
// csoportban, ugyanazokkal a modál-hívásokkal. A nyolc modál ág NÉLKÜLI változata innen nyílik (a kártyák menüje az
// ág-szűrtet nyitja), és innen az „Új kategória / gondolattípus” is.
//
// ===== ⭐ MIÉRT NEM A `foOldal.js` MAGA =====
//
// A prototípus főoldala a menün kívül a bejelentkezést, az alsó statisztika-sávot (a platform-szintű számokkal: hány
// e-ember, hány gondolat — a P2P-ben ilyen szám nincs, 9. szabály), a vissza/előre történetet és a pakli indítását is
// viszi. Abból itt csak a MENÜ kell (M6); a többi vagy nem létezik a koinoban (a bejelentkezés — D15), vagy a lapé
// (`index.html`, `koinoPakli.js`). ⭐ Ezért a menü-definíció és a menüpontok műveletei jönnek át — szó szerint, a
// prototípus `_hamburgerOpciokEpitese` és `_…Megnyitasa` metódusai szerint —, a `HamburgerMenu` komponens pedig
// változatlanul (a kártyák is azt használják).
//
// ===== ⚠️ AMI A P2P-BEN MÁS ÚT =====
//
//   · **Meghívóim** — a prototípusban kód, itt aláírt esemény (a meghívott horgonyára — Szakasz 4, szakasz5_terv 6.); ⭐⭐ D122
//     óta a prototípus ablaka (`koinoMeghivas.js`): a meghívó egy titkot hordoz, és a meghívó gépe magától hív meg;
//   · **eember beállítások** — a prototípusban fiók-adat és jelszó, itt a Profil (D93/5 — ⭐ D122: a profil-űrlap); a kulcs
//     mentése (D15) ma parancs (`mentes`). A **Kijelentkezés** kimarad:
//   a koinoban nincs bejelentkezés (D15).
//
// Használja: `index.html`.

import HamburgerMenu from './components/HamburgerMenu.js';
import fejlesztesreVarMegjelenitese from './components/FejlesztesreVar.js';
import GondolatModal from './components/modals/GondolatModal.js';
import KategoriaModal from './components/modals/KategoriaModal.js';
import GondolatTipusModal from './components/modals/GondolatTipusModal.js';
import KeresesModal from './components/modals/KeresesModal.js';
import RendezesModal from './components/modals/RendezesModal.js';
import StrukturaModal from './components/modals/StrukturaModal.js';
import SikidomModal from './components/modals/SikidomModal.js';
import TudatpontokModal from './components/modals/TudatpontokModal.js';
import ErtesitesekModal from './components/modals/ErtesitesekModal.js';
import ErtesitesiBeallitasModal from './components/modals/ErtesitesiBeallitasModal.js';
import { aktivEntitasLekerese, tokenLekerese } from './utils/authHelper.js';
import { apiGet } from './utils/apiHelper.js';
// ⭐ D112 ⑤: a felderítések ablaka (koinos többlet — a prototípusban nincs felderítés).
import { felderitesekMegnyitasa, felderitesInditasa } from './koinoFelderites.js';
// ⭐ D118 (⑥): a bekapcsolódás ablaka (koinos többlet — a prototípusban nincs bekapcsolódás).
import { bekapcsolodasMegnyitasa } from './koinoBekapcsolodas.js';
// ⭐⭐ D119 (①b): az új koino-verzió (gyermek-koino) űrlapja.
import { koinoVerzioMegnyitasa } from './koinoVerzio.js';
// ⭐⭐ D125: a program ezen a készüléken (a telepítés eredménye és a visszaút)
import { telepitesMegnyitasa } from './koinoTelepites.js';
// ⭐⭐ D126: a közösség feltöltött nézetei (a koino nézetei és egy új nézet feltöltése)
import { nezetekMegnyitasa, ujNezetMegnyitasa } from './koinoNezet.js';
// ⭐⭐ D121, D122: a meghívás a lapon — a „Meghívóim” (a prototípus ablaka) és a profil-űrlap („eember beállítások”)
import { meghivoimMegnyitasa, profilUrlapMegnyitasa } from './koinoMeghivas.js';
// ⭐⭐ D128 (④b): a „📱 Készülékeim” — a készülékek, az új készülék felvétele, a kizárás, a határ, a papír
import { keszulekeimMegnyitasa } from './koinoKeszulekek.js';
// ⭐⭐ D136 (②): a koino törlése erről a készülékről
import { eltavolitasMegnyitasa } from './koinoEltavolitas.js';

const MODAL_KONTENER = 'modal-kontener';

export class FoMenu {

  /**
   * @param {string} kontenerAzon - a menü konténere (a prototípusé: `hamburger-menu-kontener`)
   * @param {Object} pakli - a lap paklija (`KoinoPakli`) — a navigálás és a rendezés ezen fut
   * @param {Object} [opciok] - { terMegnyitasa } — a belépő tér (5.6) a lapé (`index.html`); a menü csak hívja
   */
  constructor(kontenerAzon, pakli, opciok = {}) {
    console.log('FoMenu.constructor - KEZDÉS', { kontenerAzon });
    this.kontenerAzon = kontenerAzon;
    this.pakli = pakli;
    this.terMegnyitasa = opciok.terMegnyitasa ?? null;
    this.token = tokenLekerese();
    this.hamburgerMenu = null;
    console.log('FoMenu.constructor - VÉGE');
  }

  async init() {
    console.log('FoMenu.init - KEZDÉS');
    this.hamburgerMenu = new HamburgerMenu(this.kontenerAzon, this._hamburgerOpciokEpitese());
    await this.hamburgerMenu.init();
    // ⭐ Az értesítések számlálója (a prototípus `_ertesitesBadgeFrissitese`-je). ⛔ 2026-10-15-ig itt 0 állt: a D101 ⑥
    // a postafiókot megépítette, de a fő menü számlálója nem kérdezte meg (a kártyáké igen) — az alsó sáv bekötésekor
    // derült ki.
    await this._ertesitesBadgeFrissitese();
    // A KÁRTYÁK ág-szűrt postafiókjából érkező jelzés (a `Kartya.js` küldi): olvasottnak jelölés után a menü számlálója is.
    document.addEventListener('koino:ertesitesValtozas', () => this._ertesitesBadgeFrissitese());
    console.log('FoMenu.init - VÉGE');
  }

  // =====================================
  // ÉRTESÍTÉS-BADGE FRISSÍTÉSE — a prototípus `_ertesitesBadgeFrissitese`-je
  // =====================================
  // Lekéri az olvasatlan értesítések számát, és a HamburgerMenu badge-eire írja (a gomb sarka + az „Értesítések”
  // menüpont). Hívjuk: betöltéskor, a postafiókban történt olvasottnak jelölés után, és ha egy csere újat hozott (az alsó
  // sáv). Hiba esetén csak naplózunk — a badge nem kritikus.
  async _ertesitesBadgeFrissitese() {
    console.log('FoMenu._ertesitesBadgeFrissitese - KEZDÉS');
    try {
      const valasz = await apiGet('ertesitesek/olvasatlan-szam', this.token);
      const olvasatlan = valasz?.adatok?.olvasatlan ?? 0;
      this.hamburgerMenu?.badgeFrissitese(olvasatlan);
      console.log('FoMenu._ertesitesBadgeFrissitese - VÉGE', { olvasatlan });
    } catch (hiba) {
      console.error('FoMenu._ertesitesBadgeFrissitese - HIBA', hiba.message);
    }
  }

  // =====================================
  // HAMBURGER OPCIÓK — a prototípus `_hamburgerOpciokEpitese`-je szerint
  // =====================================
  _hamburgerOpciokEpitese() {
    // A pontok logikai CSOPORTOKBA rendezve, a csoportok között elválasztó vonallal (a prototípusé):
    //   1) Nézetek/navigáció · 2) Értesítések · 3) Létrehozás · 4) Fiók  (· 5) Kilépés — a koinoban nincs, D15)
    return [
      // — 1) Nézetek / navigáció —
      { ikon: '🔍', felirat: 'Keresés', akcio: () => this._keresesMegnyitasa() },
      { ikon: '🗺️', felirat: 'Struktúra nézet', akcio: () => this._strukturaMegnyitasa() },
      // ÚJ, még fejlesztésre vár (a régi koino világtérkép újraépítése) — a prototípusban is
      { ikon: '🚧', felirat: 'Világtérkép', akcio: () => fejlesztesreVarMegjelenitese('Világtérkép', MODAL_KONTENER) },
      { ikon: '🔷', felirat: 'Síkidom nézet', akcio: () => this._sikidomMegnyitasa() },
      { ikon: '↕️', felirat: 'Rendezés', akcio: () => this._rendezesMegnyitasa() },
      // ⭐⭐ D126 (NZ5): a közösség feltöltött nézetei — a bekapcsoltak a pakli helyén nyílnak meg
      { ikon: '🧩', felirat: 'Nézetek…', akcio: () => nezetekMegnyitasa() },
      // ⭐ A koinos többlet (5.6): a belépő tér — a koinok, amiket ismerek (a prototípusban a „koino” mint fogalom nem volt)
      ...(this.terMegnyitasa ? [{ ikon: '🌐', felirat: 'A tér — a koinoim', akcio: () => this._terMegnyitasa() }] : []),
      // ⭐ D118 (⑥): a bekapcsolódás egy gyermek-koinoba (a sikeres bekapcsolódás után a tér nyitható — ott a családfa)
      { ikon: '🌿', felirat: 'Bekapcsolódás…', akcio: () => bekapcsolodasMegnyitasa({
        terMegnyitasa: this.terMegnyitasa ? () => this._terMegnyitasa() : null }) },
      // ⭐⭐ D119 (①b): egy gyermek-koino a koino-verzió kártyájával (a kód a futó program)
      { ikon: '🧬', felirat: 'Új koino-verzió (gyermek)…', akcio: () => koinoVerzioMegnyitasa({
        terMegnyitasa: this.terMegnyitasa ? () => this._terMegnyitasa() : null }) },
      // ⭐⭐ D125 (TK5): a program ezen a készüléken — a kódja, az utolsó telepítés, a visszaút az előzőre
      { ikon: '🧬', felirat: 'A program ezen a készüléken…', akcio: () => telepitesMegnyitasa() },
      // ⭐⭐ D136 (②): a koino törlése erről a készülékről — az egész program, vagy egy koino (a csomagok csak kérésre)
      { ikon: '🗑', felirat: 'A koino törlése erről a készülékről…', akcio: () => eltavolitasMegnyitasa() },
      // ⭐ D112 ⑤ (F5): a felderítések (pillanatképek) — az állás, újra, törlés; és az egész koino felderítése
      { ikon: '📷', felirat: 'Felderítések', akcio: () => felderitesekMegnyitasa() },
      { ikon: '📷', felirat: 'Az egész koino felderítése…', akcio: () => felderitesInditasa({ ag: 'gyoker' }) },
      // — 2) Értesítések —
      { ikon: '🔔', felirat: 'Értesítések', elvalaszto: true, badge: true, akcio: () => this._ertesitesekMegnyitasa() },
      { ikon: '🔔', felirat: 'Értesítési beállítások', akcio: () => this._ertesitesiBeallitasokGlobalis() },
      // — 3) Létrehozás —
      { ikon: '✏️', felirat: 'Új gondolat létrehozása', elvalaszto: true, akcio: () => this._ujGondolatModalMegnyitasa() },
      { ikon: '🏷️', felirat: 'Új kategória létrehozása', akcio: () => this._ujKategoriaModalMegnyitasa() },
      { ikon: '🧩', felirat: 'Új gondolat típus létrehozása', akcio: () => this._ujGondolatTipusModalMegnyitasa() },
      // ⭐⭐ D126: egy nézet feltöltése (egy HTML-fájl a kártya szövegében — a kártya és a pont rá)
      { ikon: '🧩', felirat: 'Új nézet…', akcio: () => ujNezetMegnyitasa() },
      // — 4) Fiók — ⭐⭐ D122: a „Meghívóim” a prototípus ablaka (a meghívott neve + a nyilatkozat; a 📋 egy sort másol: a telepítő
      // sort a meghívóval — a meghívott gépe a következő cserénél magától tag lesz), az „eember beállítások” a profil-űrlap.
      { ikon: '✉️', felirat: 'Meghívóim', elvalaszto: true, akcio: () => meghivoimMegnyitasa() },
      // ⭐⭐ D128 (④b): a saját készülékeim (a felvétel párosító kóddal, a kizárás, a határ, a papír)
      { ikon: '📱', felirat: 'Készülékeim', akcio: () => keszulekeimMegnyitasa() },
      { ikon: '🌟', felirat: 'Tudatpontok', akcio: () => this._tudatpontokMegnyitasa() },
      { ikon: '⚙️', felirat: 'eember beállítások', akcio: () => profilUrlapMegnyitasa() }
    ];
  }

  // =====================================
  // NAVIGÁLÁS — a prototípus `_navigalasEntitasra`-ja
  // =====================================
  async _navigalasEntitasra(entitasId, entitasTipus) {
    console.log('FoMenu._navigalasEntitasra', { entitasId, entitasTipus });
    // ⭐ (2026-12-05, a nagy ⓘ-bővítés D lelete) lapos rendezésből is ugrik: a pakli hierarchikusra vált (`koinoPakli.js`)
    await this.pakli.ugrasKartyara(entitasId, entitasTipus);
  }

  /** A pakli újratöltése a mentett kártyától (mint a prototípus `_pakliInditasa`-ja a modálok után). */
  async _pakliUjratoltese() {
    const { entitasId, entitasTipus } = aktivEntitasLekerese();
    await this.pakli.init(entitasId, entitasTipus);
  }

  // =====================================
  // A MENÜPONTOK — a prototípus metódusai szerint
  // =====================================

  async _ujGondolatModalMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    const modal = new GondolatModal(MODAL_KONTENER, { mod: 'letrehozas', onSiker: () => this._pakliUjratoltese() });
    await modal.init();
    modal.megnyitas();
  }

  async _ujKategoriaModalMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    const modal = new KategoriaModal(MODAL_KONTENER, { mod: 'letrehozas', onSiker: () => this._pakliUjratoltese() });
    await modal.init();
    modal.megnyitas();
  }

  async _ujGondolatTipusModalMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    const modal = new GondolatTipusModal(MODAL_KONTENER, { mod: 'letrehozas', onSiker: () => this._pakliUjratoltese() });
    await modal.init();
    modal.megnyitas();
  }

  // A fő menüs „Keresés” — az egész koinoban (ág nélkül). Találatra a pakli az entitásra navigál.
  async _keresesMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    const modal = new KeresesModal(MODAL_KONTENER, {
      token: this.token,
      onEntitasKivalasztas: (entitasId, entitasTipus) => this._navigalasEntitasra(entitasId, entitasTipus)
    });
    await modal.init();
    modal.megnyitas();
  }

  // A fő menüs „Rendezés” — globális (nincs ágazat-szűrő); a kártya-menük az ág-szűrtet nyitják.
  async _rendezesMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    const modal = new RendezesModal(MODAL_KONTENER, {
      aktualisMod: this.pakli?.rendezesMod ?? 'hierarchikus',
      aktualisIrany: this.pakli?.rendezesIrany ?? 'csokkeno',
      agazatCim: null,
      onAlkalmaz: (mod, irany) => {
        // (A `Pakli.rendezesBeallitasa` maga jelez — `koino:rendezesValtozas` —, a fejléc választója abból igazodik.)
        this.pakli.rendezesBeallitasa(mod, irany, null);
      }
    });
    await modal.init();
    modal.megnyitas();
  }

  // A belépő tér (a lapé — a menü csak megnyitja).
  async _terMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    await this.terMegnyitasa?.();
  }

  // A fő menüs „Struktúra nézet” — az egész koino (ág nélkül).
  async _strukturaMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    await this._strukturaModalLetrehozasa(null, null);
  }

  // A prototípus `_strukturaModalLetrehozasa`-ja: a fő menü ÉS a vissza/előre visszajátszás (az alsó sáv) is ezt hívja.
  // @param {string|null} agEntitasId - null: teljes fa (fő menü); id: ág-szűrt (kártya)
  // @param {string|null} cim - opcionális modal-cím (ág-szűrt struktúra nézetnél az ág neve)
  async _strukturaModalLetrehozasa(agEntitasId = null, cim = null) {
    const { entitasId: aktualisEntitasId } = aktivEntitasLekerese();
    const konfig = {
      token: this.token,
      aktualisEntitasId,
      onEntitasKivalasztas: (entitasId, entitasTipus) => this._navigalasEntitasra(entitasId, entitasTipus)
    };
    if (agEntitasId) konfig.agEntitasId = agEntitasId;
    if (cim) konfig.cim = cim;
    const modal = new StrukturaModal(MODAL_KONTENER, konfig);
    await modal.init();
    modal.megnyitas();
  }

  // A fő menüs „Síkidom nézet” — a VILÁG-tól (horgony nélkül).
  async _sikidomMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    await this._sikidomModalLetrehozasa(null, null);
  }

  // A prototípus `_sikidomModalLetrehozasa`-ja — háromféle indulás: `kamera` (pontos visszaállítás), `horgonyEntitasId`
  // (fókuszált), egyik sem (a VILÁG-tól, fő menü).
  async _sikidomModalLetrehozasa(horgonyEntitasId = null, cim = null, kamera = null) {
    const { entitasId: aktualisEntitasId } = aktivEntitasLekerese();
    const konfig = {
      token: this.token,
      aktualisEntitasId,
      onEntitasKivalasztas: (entitasId, entitasTipus) => this._navigalasEntitasra(entitasId, entitasTipus)
    };
    if (kamera) konfig.kamera = kamera;
    if (horgonyEntitasId) konfig.horgonyEntitasId = horgonyEntitasId;
    if (cim) konfig.cim = cim;
    const modal = new SikidomModal(MODAL_KONTENER, konfig);
    await modal.init();
    await modal.megnyitas();
  }

  // A prototípus `_nezetModalNyitasa`-ja: egy 'nezet' állapot (vissza/előre) újranyitása a mentett paraméterekkel.
  // @param {{nezet:string, agEntitasId:string|null, horgonyEntitasId:string|null, kamera:Object|null, cim:string|null}} allapot
  async _nezetModalNyitasa(allapot) {
    console.log('FoMenu._nezetModalNyitasa - KEZDÉS', { allapot });
    if (allapot.nezet === 'struktura') {
      await this._strukturaModalLetrehozasa(allapot.agEntitasId, allapot.cim);
    } else if (allapot.nezet === 'sikidom') {
      await this._sikidomModalLetrehozasa(allapot.horgonyEntitasId, allapot.cim, allapot.kamera);
    } else {
      console.warn('FoMenu._nezetModalNyitasa - ismeretlen nézet', { nezet: allapot.nezet });
    }
    console.log('FoMenu._nezetModalNyitasa - VÉGE');
  }

  // A fő menüs „Tudatpontok” — a saját aktív hozzárendelések teljes listája (ág nélkül).
  async _tudatpontokMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    const modal = new TudatpontokModal(MODAL_KONTENER, {
      token: this.token,
      onEntitasKivalasztas: (entitasId, entitasTipus) => this._navigalasEntitasra(entitasId, entitasTipus),
      // Pont-módosítás után az alsó sáv (szabad tudatpont) frissítése — ugyanaz a jelzés, amit a kártyák küldenek.
      onValtozas: () => document.dispatchEvent(new CustomEvent('koino:tudatpontValtozas')),
      // Bezáráskor (ha volt módosítás, de nem navigáltunk) a pakli újratöltése
      onBezarasValtozassal: () => this._pakliUjratoltese()
    });
    await modal.init();
    await modal.megnyitas();
  }

  // A fő menüs „Értesítések” — a postafiók (a készüléken számolva, D101 ⑥).
  async _ertesitesekMegnyitasa() {
    this.hamburgerMenu?.bezaras();
    const modal = new ErtesitesekModal(MODAL_KONTENER, {
      token: this.token,
      onEntitasKivalasztas: (entitasId, entitasTipus) => this._navigalasEntitasra(entitasId, entitasTipus),
      // Olvasottnak jelölés után (egy vagy mind) a badge-számláló frissítése
      onValtozas: () => this._ertesitesBadgeFrissitese()
    });
    await modal.init();
    await modal.megnyitas();
  }

  // A fő menüs „Értesítési beállítások” — a GLOBÁLIS alapbeállítás.
  async _ertesitesiBeallitasokGlobalis() {
    this.hamburgerMenu?.bezaras();
    const modal = new ErtesitesiBeallitasModal(MODAL_KONTENER, { globalis: true, token: this.token });
    await modal.init();
    await modal.megnyitas();
  }
}

export default FoMenu;
