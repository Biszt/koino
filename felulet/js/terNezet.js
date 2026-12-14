// felulet/js/terNezet.js

// Felelősség: A BELÉPŐ TÉR kirakása — koinó-KÁRTYÁK a `GET /api/ter`-ből.
//
// ===== ⚠️ MIÉRT ÚJ KÓD, ÉS NEM ÖRÖKÖLT =====
//
// A kártyák (`components/kartya/`) **változatlanul** jöttek a prototípusból, és ez az 5.3
// legnagyobb nyeresége volt. ⛔ **A tér logikájának viszont nincs őse:** a prototípus egyetlen
// központi szerver volt, ott a „koino" mint fogalom **nem létezett**. Ezért ez a fájl új.
//
// ⭐⭐ D138 ③ (Csaba, 2026-12-13): *„a koino-knak is kártyáknak kéne lenniük, saját hamburger ikonnal, fejléccel body-val”* — a tér
// eddig saját dobozokat rajzolt; most a koino is az ÖRÖKÖLT kártyából épül (`koinoKartya.js`): a pakli kártyáinak alakja és stílusa,
// a fejlécen a név és a ☰, a jelek két sorban, a törzsben a leírás; rákattintva belépsz. A ☰ pontjai a koino EGÉSZÉRE vonatkoznak
// (D138 2., 3.) — ezeket itt adjuk (`menuOpciok`), mert a tér tudja, melyik koinoban vagyunk. ⭐⭐ D138 ④: a tér SAJÁT ☰-ja (a készülék
// pontjai — a rendezés, az új koino, a csatlakozás, a társak, a program) a `terMenu.js`-é; a régi felső sáv megszűnt. ⭐⭐ D138 ⑤: a lap
// koinójának ☰-ja az alsó sávból is nyílik (a koino neve — `koinoSavMenu.js`): ugyanezek a pontok (`_menuOpciok`), ugyanabból a
// válaszból (`aktivKoino`).
//
// ⭐⭐ D138 ⑥ (6. pont — CSAK A VÁLTOZÁS RAJZOL): a tér magától frissül (`index.html`, 15 másodpercenként), de csak azt a kártyát
// rajzolja újra, amelyiknek az adata (vagy az „itt vagy”-a) változott; a többi a helyén marad — egy nyitott ☰ nem csukódik be, és az
// ⓘ-k nem tűnnek el egy pillanatra (a „pislantás” — D138 ①). Egy nyitott ☰-jú kártya akkor sem rajzolódik újra, ha változott: a
// következő frissítés újrapróbálja.
//
// ===== ⛔⛔ AMIT A LAPNAK KI KELL MONDANIA =====
//
// A tér **nem a világ összes koinoja**, csak amit ez a készülék ismer — idegen koinok
// böngészéséhez a kereső-réteg kell, ami szándékosan elhagyható és nincs megépítve.
// A program ezt a `csakAmitIsmerunk` mezőben megmondja, és a lap **kiírja**. *A hallgatás
// itt teljességet ígérne, amit nem tudunk tartani (D19).*

import { apiGet, apiPost } from './utils/apiHelper.js';
import { KoinoKartya, koinoReszleteiMegnyitasa, koinoOrjarataMegnyitasa } from './koinoKartya.js';
import { koinoVerzioMegnyitasa } from './koinoVerzio.js';
import { bekapcsolodasMegnyitasa } from './koinoBekapcsolodas.js';
import { felderitesInditasa, felderitesekMegnyitasa } from './koinoFelderites.js';
import { eltavolitasMegnyitasa } from './koinoEltavolitas.js';

// A ☰ pontjai, amelyekhez a koinónak a lap koinójának kell lennie (a programot a lap koinójáról kérdezik) — a többi kártyán szürkék.
const BELEPES_KELL = 'Ehhez előbb lépj be ebbe a koinoba — koppints a kártyára.';

export class TerNezet {

  /**
   * @param {HTMLElement} kontener - ide kerülnek a koino-kártyák
   * @param {Object} elemek - { allapotElem }
   * @param {Function} belepesUtan - ezt hívjuk, ha az e-ember belépett egy koinoba: `(azonosito, { ugyanaz })` — `ugyanaz`, ha abba a
   *   koinoba lépett, ahol már állt (a lap csak visszatér a paklihoz)
   */
  constructor(kontener, elemek = {}, belepesUtan = null) {
    console.log('TerNezet.constructor - KEZDÉS');

    this.kontener = kontener;
    this.elemek = elemek;
    this.belepesUtan = belepesUtan;

    this.rendezes = 'letrehozva';
    this.irany = 'csokkeno';
    this.aktiv = null;              // melyik koinoban állunk éppen
    this.kartyak = new Map();       // koino → { lenyomat, kartya, elem } — a kirajzolt kártyák (csak a változás rajzol)
    this.fut = false;               // egy betöltés úton van
    this.ujraKell = false;          // közben újabb betöltést kértek

    // A lista (a pakli lapos rendezésének tartója — ugyanaz a stílus) és az üres koino-lista üzenete
    this.uresElem = document.createElement('p');
    this.uresElem.className = 'koino-megjegyzes';
    this.uresElem.hidden = true;
    this.listaElem = document.createElement('div');
    this.listaElem.className = 'pakli-wrapper pakli-wrapper--lapos koino-ter-lista';
    this.kontener.replaceChildren(this.uresElem, this.listaElem);

    console.log('TerNezet.constructor - VÉGE');
  }

  /** A tér betöltése és kirakása — csak a változott kártyák rajzolódnak újra. */
  async betoltes() {
    if (this.fut) { this.ujraKell = true; return; }
    this.fut = true;
    console.log('TerNezet.betoltes - KEZDÉS', { rendezes: this.rendezes });
    try {
      do {
        this.ujraKell = false;
        await this._egyBetoltes();
      } while (this.ujraKell);
    } finally {
      this.fut = false;
    }
  }

  async _egyBetoltes() {
    const kereses = new URLSearchParams({ rendezes: this.rendezes, irany: this.irany });

    let ter;
    try {
      ter = await apiGet('ter?' + kereses.toString());
    } catch (hiba) {
      this._allapot('Nem sikerült lekérni a teret: ' + hiba.message, 'nem');
      return;
    }

    this.aktiv = ter.aktiv;
    let ujraRajzolt = 0;
    const maradt = new Set();
    let elozo = null;
    for (const koino of ter.kartyak) {
      const aktiv = koino.azonosito === this.aktiv;
      // ⚠️ a lap koinója is a lenyomatban — nemcsak a sajátja: a ☰ pontjai (a bekapcsolódás a szülőből, a belépéshez kötöttek) attól is
      // függnek, hol áll a lap
      const lenyomat = JSON.stringify([koino, this.aktiv]);
      let meglevo = this.kartyak.get(koino.azonosito);
      // ⭐ CSAK A VÁLTOZÁS RAJZOL — és egy nyitott ☰-jú kártya akkor sem (a következő frissítés újrapróbálja)
      if (!meglevo || (meglevo.lenyomat !== lenyomat && !meglevo.kartya.hamburgerMenu?.nyitottE)) {
        const kartya = new KoinoKartya(koino, {
          aktiv,
          belepes: () => this._belepes(koino.azonosito),
          menuOpciok: (k) => this._menuOpciok(k, aktiv)
        });
        const elem = await kartya.init();
        if (!elem) continue;
        if (meglevo) meglevo.elem.replaceWith(elem);
        meglevo = { lenyomat, kartya, elem };
        this.kartyak.set(koino.azonosito, meglevo);
        ujraRajzolt++;
      }
      maradt.add(koino.azonosito);
      // a sorrend: a kártya az előző után álljon (a meglévő elemet csak áthelyezzük — nem rajzoljuk újra)
      const helye = elozo ? elozo.nextElementSibling : this.listaElem.firstElementChild;
      if (helye !== meglevo.elem) this.listaElem.insertBefore(meglevo.elem, helye);
      elozo = meglevo.elem;
    }
    for (const [az, m] of this.kartyak) {
      if (maradt.has(az)) continue;
      m.elem.remove();
      this.kartyak.delete(az);
      ujraRajzolt++;
    }

    // ⭐ D119 (⑥): a friss készülék — a csatlakozás és az új koino útja
    this.uresElem.hidden = ter.kartyak.length > 0;
    if (!ter.kartyak.length) {
      // ⭐⭐ D121 (⑤): a meghívó — egy beillesztés, a többi magától. ⭐ (2026-12-05 — Csaba, az új teszt koino előtt): az új koino útja
      // is (eddig csak a csatlakozást mondta — annak, aki maga indít egyet, nem azt, hol kezdje); a meghívó előtagja szám nélkül (a mai a
      // 2-es, a szöveg az 1-est mondta).
      this.uresElem.textContent = 'Ez a készülék még egy koinot sem ismer. Te indítasz egy újat? „🌱 Új koino…” — a menüben (☰, a lap bal alsó '
        + 'sarkában). Ha meghívtak: a meghívót (egy „koino-meghivo:…” kezdetű sort) illeszd be a „🔗 Csatlakozás egy koinohoz…” ablakban — ugyanott; a '
        + 'többi magától megy.';
    }

    // ----- AZ ÁLLAPOT-SOR -----
    let szoveg = ter.koinok + ' koino';
    if (ter.csakAmitIsmerunk) {
      // ⛔⛔ A HATÁR KIMONDVA (D19) — lásd a fájl fejlécét.
      szoveg += ' · csak amit ez a készülék ismer';
    }
    this._allapot(szoveg);

    console.log('TerNezet._egyBetoltes - VÉGE', { koinok: ter.koinok, ujraRajzolt });
  }

  // ===================================
  // ⭐⭐ D138 ③: EGY KOINO ☰-JA — a koino egészére vonatkozó pontok
  // ===================================
  //
  // Amit egy koinónál nem lehet, az szürke, az okkal (mint a gondolat-kártyán a tudatpont-függő pontok): a koino-verzió és a felderítés
  // a lap KOINOJÁRÓL kérdez — ezekhez előbb be kell lépni; a bekapcsolódás a GYERMEK kártyáján áll (oda, ahová vezet), és a szülőjéből
  // indul.

  /**
   * @param {Object} koino - a tér kártyája
   * @param {boolean} aktiv - ebben a koinoban áll-e a lap
   * @returns {Array<Object>} a HamburgerMenu pontjai
   */
  _menuOpciok(koino, aktiv) {
    const tiltva = (feltetel, indok) => (feltetel ? { tiltva: true, tiltvaIndok: indok } : {});
    const frissit = () => this.betoltes();
    const opciok = [
      { ikon: 'ℹ️', felirat: 'Részletek…', akcio: () => koinoReszleteiMegnyitasa(koino, { aktiv: this.aktiv,
        belepes: (az) => this._belepes(az), utana: frissit }) },
      { ikon: '🛰', felirat: 'Az őrjárat…', akcio: () => koinoOrjarataMegnyitasa(koino) },
      { ikon: '🧬', felirat: 'Új gyermek-koino (koino-verzió)…', elvalaszto: true, ...tiltva(!aktiv, BELEPES_KELL),
        akcio: () => koinoVerzioMegnyitasa({ terMegnyitasa: frissit }) }
    ];
    if (koino.szulo) {
      const szuloben = koino.szulo === this.aktiv;
      opciok.push({ ikon: '🌿', felirat: 'Bekapcsolódom ide…',
        ...tiltva(koino.enTagVagyok || koino.enBekapcsolodtam || !szuloben, koino.enTagVagyok || koino.enBekapcsolodtam
          ? 'Ebben a koinoban már benne vagy.'
          : 'A bekapcsolódás a szülőjéből indul — előbb lépj be oda' + (koino.szuloNev ? ' („' + koino.szuloNev + '”)' : '') + '.'),
        akcio: () => bekapcsolodasMegnyitasa({ gyermek: koino.azonosito, terMegnyitasa: frissit }) });
    }
    opciok.push(
      { ikon: '📷', felirat: 'Az egész koino felderítése…', elvalaszto: true, ...tiltva(!aktiv, BELEPES_KELL),
        akcio: () => felderitesInditasa({ ag: 'gyoker' }) },
      { ikon: '📷', felirat: 'Felderítések', ...tiltva(!aktiv, BELEPES_KELL), akcio: () => felderitesekMegnyitasa() },
      { ikon: '🗑', felirat: 'Törlés erről a készülékről…', elvalaszto: true,
        akcio: () => eltavolitasMegnyitasa({ koino: koino.azonosito }) }
    );
    return opciok;
  }

  /**
   * ⭐⭐ D138 ⑤: a LAP koinójának kártya-adata — az alsó sáv nevének és ☰-jának (`koinoSavMenu.js`); a tér ehhez nem kell, hogy
   * látsszon. A tér ugyanazt a választ kapja (`/api/ter`), így a sáv ☰-ja ugyanazt mondja, mint a koino kártyájáé.
   * @returns {Promise<Object|null>} a kártya-adat, vagy null, ha a lap egy koinoban sem áll (vagy a tér nem kérdezhető)
   */
  async aktivKoino() {
    console.log('TerNezet.aktivKoino - KEZDÉS');
    let ter;
    try {
      ter = await apiGet('ter');
    } catch (hiba) {
      console.warn('TerNezet.aktivKoino - VÉGE (nem kérdezhető)', { hiba: hiba.message });
      return null;
    }
    this.aktiv = ter.aktiv;
    const koino = ter.kartyak.find((k) => k.azonosito === ter.aktiv) ?? null;
    console.log('TerNezet.aktivKoino - VÉGE', { aktiv: ter.aktiv, nev: koino?.nev ?? null });
    return koino;
  }

  // ===================================
  // BELÉPÉS EGY KOINOBA
  // ===================================

  async _belepes(azonosito) {
    console.log('TerNezet._belepes - KEZDÉS', { azonosito });
    // ⭐ D138 ③: ha már itt vagyunk, a kártya csak visszavisz a paklihoz (nincs mit váltani)
    if (azonosito === this.aktiv) {
      if (this.belepesUtan) await this.belepesUtan(azonosito, { ugyanaz: true });
      console.log('TerNezet._belepes - VÉGE (itt voltunk)', { azonosito });
      return;
    }
    try {
      await apiPost('ter/valt', { koino: azonosito });
    } catch (hiba) {
      this._allapot('Nem sikerült belépni: ' + hiba.message, 'nem');
      return;
    }
    this.aktiv = azonosito;
    if (this.belepesUtan) await this.belepesUtan(azonosito, { ugyanaz: false });
    console.log('TerNezet._belepes - VÉGE', { azonosito });
  }

  // ===================================
  // SEGÉD
  // ===================================

  _allapot(szoveg, osztaly = '') {
    if (!this.elemek.allapotElem) return;
    this.elemek.allapotElem.textContent = szoveg;
    this.elemek.allapotElem.className = 'allapot' + (osztaly ? ' ' + osztaly : '');
  }
}
