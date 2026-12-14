// felulet/js/koinoSavMenu.js

// Felelősség: ⭐⭐ D138 ⑤ — A KOINO NEVE AZ ALSÓ SÁVBAN, ÉS A ☰-JA. Koinos többlet: a prototípusban az alsó sáv elején egy állandó
// „koino” felirat állt (egyetlen központi szerver volt — a „koino” mint fogalom nem létezett).
//
// Csaba (2026-12-13, a D138 5. pontja — „a két rövidítés”): a ④-gyel a koino egészének pontjai (a bekapcsolódás, a gyermek-koino, a
// felderítések, a törlés) a koinó-kártya ☰-jába költöztek — a téren. Hogy a költözés ne vigye messzebb a gyakoriakat, a sáv elején a
// mai állandó felirat helyén a LAP koinójának neve áll, és rákattintva ennek a koinónak a ☰-ja nyílik: bentről is egy kattintás minden
// koino-szintű pont.
//
// ⭐ EGY PONT EGY HELYEN (D138 1.): ez nem egy második menü, hanem UGYANAZ — a pontjait a tér adja (`terNezet.js` `_menuOpciok`), ugyanabból
// a válaszból (`/api/ter` — `aktivKoino`), így ugyanazt mondja, ugyanaz szürke, az okkal, és az ⓘ-je is ugyanaz (`koinoMagyarazat.js`). A
// menü a megnyitáskor épül (a koino állása közben változhat — pl. az őrjárata elindult); az örökölt `HamburgerMenu` változatlan: a saját
// gombja rejtve (`koinoKartya.css`), a nevünk nyitja.
//
// Használja: `index.html`.

import HamburgerMenu from './components/HamburgerMenu.js';

export class KoinoSavMenu {

  /**
   * @param {string} gombAzon - a koino neve az alsó sávban (`info-koino`)
   * @param {string} kontenerAzon - a menü tartója az alsó sávban (`koino-sav-menu-kontener`)
   * @param {Object} terNezet - a tér (`TerNezet`) — a pontokat és a koino adatát ő adja
   */
  constructor(gombAzon, kontenerAzon, terNezet) {
    console.log('KoinoSavMenu.constructor - KEZDÉS', { gombAzon, kontenerAzon });
    this.gombAzon = gombAzon;
    this.kontenerAzon = kontenerAzon;
    this.terNezet = terNezet;
    this.hamburgerMenu = null;
    this.koino = null;               // a legutóbb kérdezett kártya-adat
    this.nyitasFut = false;          // egy megnyitás úton van (dupla kattintás ellen)
    console.log('KoinoSavMenu.constructor - VÉGE');
  }

  async init() {
    console.log('KoinoSavMenu.init - KEZDÉS');
    const gomb = document.getElementById(this.gombAzon);
    gomb?.addEventListener('click', () => this.valtas());
    // ha a koino születését még nem ismeri a készülék (a név még nincs), egy csere hozhatja — akkor újra kérdezünk
    document.addEventListener('koino:csereUjat', () => { if (this.koino && !this.koino.nev) this.nevFrissitese(); });
    await this.nevFrissitese();
    console.log('KoinoSavMenu.init - VÉGE');
  }

  // =====================================
  // A NÉV
  // =====================================

  /** A lap koinójának neve a sávba (a betöltéskor, és ha a lap egy másik koinóba lépett — `index.html`). */
  async nevFrissitese() {
    console.log('KoinoSavMenu.nevFrissitese - KEZDÉS');
    this.koino = await this.terNezet.aktivKoino();
    this._nevKiirasa();
    console.log('KoinoSavMenu.nevFrissitese - VÉGE', { nev: this.koino?.nev ?? null });
  }

  _nevKiirasa() {
    const gomb = document.getElementById(this.gombAzon);
    if (!gomb) return;
    const k = this.koino;
    const nevElem = gomb.querySelector('.also-sav__koino-nev') ?? gomb;
    if (!k) {
      nevElem.textContent = 'koino';
      gomb.title = 'A lap most egy koinoban sem áll — a koinoidat a téren látod (🌐 A tér).';
      gomb.setAttribute('aria-label', 'Koino: a lap most egy koinoban sem áll');
      return;
    }
    // ha a készülék a születését még nem ismeri, a neve sem tudható — az azonosító eleje (mint a családfában)
    const nev = k.nev ?? k.azonosito.slice(0, 8) + '…';
    nevElem.textContent = nev;
    gomb.title = (k.nev ? 'Ebben a koinoban állsz: ' + k.nev : 'Ebben a koinoban állsz (a születését ez a készülék még nem ismeri)')
      + '\nKattints: a koino menüje (☰) — ugyanaz, mint a téren a kártyájáé.';
    gomb.setAttribute('aria-label', 'A koino menüje: ' + nev);
  }

  // =====================================
  // A ☰
  // =====================================

  /** A név kattintása: ha a menü nyitva van, bezárul; különben (frissen) megnyílik. */
  async valtas() {
    if (this.hamburgerMenu?.nyitottE) {
      this.hamburgerMenu.bezaras();
      this._kinyitva(false);
      return;
    }
    await this.megnyitas();
  }

  async megnyitas() {
    if (this.nyitasFut) return;
    this.nyitasFut = true;
    console.log('KoinoSavMenu.megnyitas - KEZDÉS');
    try {
      // a régi (bezárt) menü pontjai ne maradjanak a tartóban, amíg az új épül — egy másik koinóba lépve még a régi koinóé lennének
      document.getElementById(this.kontenerAzon)?.replaceChildren();
      this.hamburgerMenu = null;
      // a pontok a MOSTANI állás szerint (a koino közben változhatott — pl. az őrjárata elindult, vagy beléptél egy gyermekbe)
      this.koino = await this.terNezet.aktivKoino();
      this._nevKiirasa();
      if (!this.koino) {
        console.log('KoinoSavMenu.megnyitas - VÉGE (nincs koino)');
        return;
      }
      this.hamburgerMenu = new HamburgerMenu(this.kontenerAzon, this.terNezet._menuOpciok(this.koino, true));
      await this.hamburgerMenu.init();
      // a menü bezárása (egy pont, az overlay) után a gomb állapota is
      this.hamburgerMenu.overlay?.addEventListener('click', () => this._kinyitva(false));
      this.hamburgerMenu.panel?.addEventListener('click', (e) => { if (e.target.closest('.hamburger-menu-pont:not(.hamburger-menu-pont--tiltva)')) this._kinyitva(false); });
      this.hamburgerMenu.megnyitas();
      this._kinyitva(true);
      console.log('KoinoSavMenu.megnyitas - VÉGE', { koino: this.koino.azonosito });
    } finally {
      this.nyitasFut = false;
    }
  }

  /** Bezárja, ha nyitva van (a lap hívja, ha a helyzet vált — `index.html` `lathatosag`). */
  bezaras() {
    if (this.hamburgerMenu?.nyitottE) this.hamburgerMenu.bezaras();
    this._kinyitva(false);
  }

  _kinyitva(nyitva) {
    document.getElementById(this.gombAzon)?.setAttribute('aria-expanded', nyitva ? 'true' : 'false');
  }
}

export default KoinoSavMenu;
